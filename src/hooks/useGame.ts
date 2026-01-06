import { useState, useCallback, useEffect, useRef } from 'react';
import { Board, Log, Move, Position, MateThreat, Personality, MoveHistoryEntry, PieceCode } from '@/types/game';
import { INITIAL_BOARD, isLegalMove, isRed, getPieceName, isKingInCheck, isCheckmate, isKingMissing } from '@/lib/gameLogic';
import { boardToFEN, moveToCoords, coordsToMove } from '@/lib/fenConverter';
import { getEngine } from '@/lib/aiEngine';

interface UseGameReturn {
    // State
    board: Board;
    turn: 'red' | 'black';
    selected: Position | null;
    validMoves: Position[];
    lastMove: Move | null;
    logs: Log[];
    mateThreat: MateThreat | null;
    analyzing: boolean;
    engineReady: boolean;
    evaluation: number | null;
    hints: Move | null;
    canUndo: boolean;

    // Actions
    handleSquareClick: (r: number, c: number) => void;
    resetGame: () => void;
    getHint: () => Promise<void>;
    undoMove: () => void;
    setPersonality: (p: Personality) => void;
}

// ... (Helper functions getMoveExplanation and getMoveQuality remain same) ...
// Helper: Get strategic explanation for a move
function getMoveExplanation(
    board: Board,
    move: Move,
    piece: string,
    capturedPiece: string | null,
    evaluation: number
): string {
    const pieceType = piece.toUpperCase();
    const pieceName = getPieceName(piece);
    const fromPos = `${String.fromCharCode(97 + move.from.c)}${9 - move.from.r}`;
    const toPos = `${String.fromCharCode(97 + move.to.c)}${9 - move.to.r}`;

    let explanation = `Di chuyển ${pieceName} từ ${fromPos} đến ${toPos}. `;

    // Capture explanation
    if (capturedPiece) {
        explanation += `Ăn ${getPieceName(capturedPiece)} của đối phương! `;
    }

    // Position-based advice
    const isRedPiece = isRed(piece);
    const hasCrossedRiver = isRedPiece ? move.to.r <= 4 : move.to.r >= 5;

    switch (pieceType) {
        case 'R': // Rook
            if (move.to.c === 4) {
                explanation += 'Xe chiếm cột giữa - vị trí kiểm soát tốt!';
            } else if (move.to.c === 0 || move.to.c === 8) {
                explanation += 'Xe giữ cột biên - hỗ trợ tấn công cánh.';
            }
            break;

        case 'C': // Cannon
            if (hasCrossedRiver) {
                explanation += 'Pháo qua sông - tăng áp lực tấn công!';
            } else {
                explanation += 'Pháo chuẩn bị thế công.';
            }
            break;

        case 'N': // Knight
            if (hasCrossedRiver) {
                explanation += 'Mã qua sông - đe dọa trực tiếp!';
            } else if (move.to.c >= 3 && move.to.c <= 5) {
                explanation += 'Mã vào vị trí trung tâm - kiểm soát nhiều ô.';
            }
            break;

        case 'P': // Pawn
            if (hasCrossedRiver) {
                explanation += 'Tốt qua sông được thêm nước đi ngang - mạnh hơn nhiều!';
            } else {
                explanation += 'Tiến tốt để kiểm soát không gian.';
            }
            break;

        case 'B': // Elephant
            explanation += 'Tượng bảo vệ Tướng, giữ thế phòng thủ.';
            break;

        case 'A': // Advisor
            explanation += 'Sĩ bảo vệ Tướng trong cung.';
            break;

        case 'K': // King
            explanation += 'Di chuyển Tướng cẩn thận trong cung.';
            break;
    }

    // Evaluation-based advice
    if (evaluation > 200) {
        explanation += ' Thế cờ ưu thế cho Đỏ.';
    } else if (evaluation < -200) {
        explanation += ' Thế cờ ưu thế cho Đen.';
    }

    return explanation;
}

// Helper: Evaluate move quality
function getMoveQuality(scoreBefore: number, scoreAfter: number, isPlayerRed: boolean): { quality: string; emoji: string } {
    const diff = isPlayerRed ? (scoreAfter - scoreBefore) : (scoreBefore - scoreAfter);

    if (diff > 200) return { quality: 'Nước đi xuất sắc!', emoji: '🌟' };
    if (diff > 50) return { quality: 'Nước đi tốt', emoji: '✅' };
    if (diff > -50) return { quality: 'Nước đi ổn', emoji: '👍' };
    if (diff > -200) return { quality: 'Nước đi hơi yếu', emoji: '⚠️' };
    return { quality: 'Nước đi cần xem lại!', emoji: '❌' };
}

export const useGame = (initialPersonality: Personality): UseGameReturn => {
    const [board, setBoard] = useState<Board>(INITIAL_BOARD);
    const [turn, setTurn] = useState<'red' | 'black'>('red');
    const [selected, setSelected] = useState<Position | null>(null);
    const [validMoves, setValidMoves] = useState<Position[]>([]);
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [logs, setLogs] = useState<Log[]>([{ type: 'info', text: 'Chào mừng! Đang khởi động AI...' }]);
    const [mateThreat, setMateThreat] = useState<MateThreat | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [engineReady, setEngineReady] = useState(false);
    const [evaluation, setEvaluation] = useState<number | null>(null);
    const [personality, setPersonalityState] = useState<Personality>(initialPersonality);
    const [hints, setHints] = useState<Move | null>(null);
    const [gameOver, setGameOver] = useState(false);
    const [moveHistory, setMoveHistory] = useState<MoveHistoryEntry[]>([]);

    // Ref to track if AI move is in progress
    const aiMoveInProgress = useRef(false);

    // Check if undo is available
    const canUndo = personality.id === 'patient' && moveHistory.length > 0 && !analyzing && turn === 'red';

    // ... (useEffect for initEngine remains same) ...
    // Initialize AI Engine
    useEffect(() => {
        const initEngine = async () => {
            try {
                const engine = getEngine();
                await engine.initialize();

                setEngineReady(true);
                addLog({ type: 'success', text: 'AI đã sẵn sàng! Hãy chọn quân Đỏ để bắt đầu.' });

                // Set initial position
                const fen = boardToFEN(INITIAL_BOARD, 'red');
                await engine.setPosition(fen);

                const evalResult = await engine.evaluate(fen, 5);
                setEvaluation(evalResult.score);

            } catch (error) {
                console.error('Failed to initialize engine:', error);
                addLog({ type: 'warning', text: 'Không thể khởi động AI. Vui lòng refresh trang.' });
            }
        };

        initEngine();

        return () => {
            const engine = getEngine();
            engine.terminate();
        };
    }, []);

    // Helper: Add log
    const addLog = useCallback((log: Log) => {
        setLogs(prev => [{ ...log, timestamp: Date.now() }, ...prev]);
    }, []);

    // Helper: Get all valid moves for a piece (USING isLegalMove NOW)
    const getMoves = useCallback((r: number, c: number): Position[] => {
        const piece = board[r][c];
        const moves: Position[] = [];

        for (let i = 0; i < 10; i++) {
            for (let j = 0; j < 9; j++) {
                if (isLegalMove(piece, r, c, i, j, board)) {
                    moves.push({ r: i, c: j });
                }
            }
        }

        return moves;
    }, [board]);

    // Undo last move
    const undoMove = useCallback(() => {
        if (!canUndo || moveHistory.length === 0) return;

        const lastEntry = moveHistory[moveHistory.length - 1];

        setBoard(lastEntry.board);
        setTurn('red');
        setEvaluation(lastEntry.evaluation);
        setLastMove(null);
        setSelected(null);
        setValidMoves([]);
        setHints(null);
        setGameOver(false); // Reset game over on undo
        setMateThreat(null);

        setMoveHistory(prev => prev.slice(0, -1));

        addLog({
            type: 'info',
            text: '↩️ Đã đi lại nước trước. Hãy thử nước đi khác!'
        });

        if (engineReady) {
            const engine = getEngine();
            const fen = boardToFEN(lastEntry.board, 'red');
            engine.setPosition(fen).catch(console.error);
        }
    }, [canUndo, moveHistory, engineReady, addLog]);

    // Execute AI move
    const executeAIMove = useCallback(async (currentBoard: Board) => {
        if (!engineReady || aiMoveInProgress.current || gameOver) return;

        // Check if Game Over (King missing) before AI thinks
        const missingKing = isKingMissing(currentBoard);
        if (missingKing) {
            const resultText = missingKing === 'black' ? 'Đỏ thắng!' : 'Đen thắng!';
            addLog({ type: 'mate', text: `Ván cờ kết thúc! ${resultText}` });
            setGameOver(true);
            return;
        }

        aiMoveInProgress.current = true;
        setAnalyzing(true);

        try {
            const engine = getEngine();
            const fen = boardToFEN(currentBoard, 'black');
            await engine.setPosition(fen);

            const aiMove = await engine.getBestMove(personality.depth);
            const coords = moveToCoords(aiMove.move);

            if (coords) {
                const newBoard = currentBoard.map(row => [...row]) as Board;
                const piece = newBoard[coords.from.r][coords.from.c];
                const captured = newBoard[coords.to.r][coords.to.c];

                newBoard[coords.to.r][coords.to.c] = piece;
                newBoard[coords.from.r][coords.from.c] = '';

                setTimeout(() => {
                    setBoard(newBoard);
                    setLastMove(coords);

                    const captureText = captured ? ` và ăn ${getPieceName(captured)}` : '';
                    addLog({
                        type: 'info',
                        text: `${getPieceName(piece)} di chuyển${captureText}.`
                    });
                    addLog({
                        type: 'evaluation',
                        text: `AI đã đi (Đánh giá: ${aiMove.score > 0 ? '+' : ''}${aiMove.score})`
                    });

                    // Check for checkmate/gameover
                    const missingKingAfter = isKingMissing(newBoard);
                    if (missingKingAfter) {
                        const resultText = missingKingAfter === 'black' ? 'Đỏ thắng!' : 'Đen thắng!';
                        addLog({ type: 'mate', text: `Ván cờ kết thúc! ${resultText}` });
                        setGameOver(true);
                    } else {
                        const inCheck = isKingInCheck(newBoard, true); // Check Red king
                        const isCheckMate = isCheckmate(newBoard, true);

                        if (isCheckMate) {
                            addLog({ type: 'mate', text: 'CHIẾU HẾT! Đen thắng!' });
                            setGameOver(true);
                        } else if (inCheck) {
                            addLog({ type: 'warning', text: 'Chiếu tướng! Hãy bảo vệ Tướng!' });
                        }
                    }

                    setTurn('red');
                    setAnalyzing(false);
                    aiMoveInProgress.current = false;

                    const newFen = boardToFEN(newBoard, 'red');
                    engine.evaluate(newFen, 5).then(evalResult => {
                        setEvaluation(evalResult.score);
                    }).catch(console.error);
                }, 500);
            } else {
                setAnalyzing(false);
                aiMoveInProgress.current = false;
                // If AI has no moves, it loses
                addLog({ type: 'mate', text: 'AI hết nước đi! Đỏ thắng!' });
                setGameOver(true);
            }
        } catch (error) {
            console.error('AI move failed:', error);
            setAnalyzing(false);
            aiMoveInProgress.current = false;
            addLog({ type: 'warning', text: 'AI gặp sự cố. Vui lòng thử lại.' });
            setTurn('red');
        }
    }, [engineReady, personality, addLog, gameOver]);

    // Execute player move
    const executePlayerMove = useCallback(async (move: Move) => {
        if (gameOver) return;

        const prevEvaluation = evaluation;

        const historyEntry: MoveHistoryEntry = {
            board: board.map(row => [...row]) as Board,
            move,
            turn: 'red',
            evaluation: prevEvaluation,
            capturedPiece: board[move.to.r][move.to.c] as PieceCode
        };
        setMoveHistory(prev => [...prev, historyEntry]);

        const newBoard = board.map(row => [...row]) as Board;
        const piece = newBoard[move.from.r][move.from.c];
        const captured = newBoard[move.to.r][move.to.c];

        newBoard[move.to.r][move.to.c] = piece;
        newBoard[move.from.r][move.from.c] = '';

        setBoard(newBoard);
        setSelected(null);
        setValidMoves([]);
        setLastMove(move);
        setMateThreat(null);
        setHints(null);

        const captureText = captured ? ` và ăn ${getPieceName(captured)}` : '';
        addLog({
            type: 'info',
            text: `${getPieceName(piece)} di chuyển${captureText}.`
        });

        // Check for Game Over (King missing) immediately after player move
        const missingKing = isKingMissing(newBoard);
        if (missingKing) {
            const resultText = missingKing === 'black' ? 'Đỏ thắng!' : 'Đen thắng!';
            addLog({ type: 'mate', text: `Ván cờ kết thúc! ${resultText}` });
            setGameOver(true);
            return;
        }

        const inCheck = isKingInCheck(newBoard, false); // Check Black king
        const isCheckMate = isCheckmate(newBoard, false);

        if (isCheckMate) {
            addLog({ type: 'mate', text: 'CHIẾU HẾT! Đỏ thắng!' });
            setGameOver(true);
            return;
        } else if (inCheck) {
            addLog({ type: 'warning', text: 'Chiếu tướng!' });
        }

        setTurn('black');

        if (engineReady) {
            try {
                const engine = getEngine();
                const fen = boardToFEN(newBoard, 'black');
                await engine.setPosition(fen);

                const evalResult = await engine.evaluate(fen, 5);
                setEvaluation(evalResult.score);

                // Feedback
                if (prevEvaluation !== null && (personality.id === 'patient' || personality.id === 'strict')) {
                    const { quality, emoji } = getMoveQuality(prevEvaluation, evalResult.score, true);
                    addLog({
                        type: 'evaluation',
                        text: `${emoji} ${quality} (${evalResult.score > 0 ? '+' : ''}${evalResult.score})`
                    });
                }
            } catch (error) {
                console.error('Engine update failed:', error);
            }
        }

        setTimeout(() => {
            executeAIMove(newBoard);
        }, 200);
    }, [board, engineReady, addLog, executeAIMove, gameOver, evaluation, personality]);

    // Handle square click
    const handleSquareClick = useCallback(async (r: number, c: number) => {
        if (analyzing || turn !== 'red' || gameOver) return;

        if (selected) {
            if (selected.r === r && selected.c === c) {
                setSelected(null);
                setValidMoves([]);
                return;
            }

            // Check if move is in validMoves (which are now properly legal moves)
            const isMoveValid = validMoves.some(m => m.r === r && m.c === c);

            if (isMoveValid) {
                const move = { from: selected, to: { r, c } };
                await executePlayerMove(move);
            } else {
                const piece = board[r][c];
                if (piece && isRed(piece)) {
                    setSelected({ r, c });
                    setValidMoves(getMoves(r, c));
                } else {
                    setSelected(null);
                    setValidMoves([]);
                }
            }
        } else {
            const piece = board[r][c];
            if (piece && isRed(piece)) {
                setSelected({ r, c });
                setValidMoves(getMoves(r, c));
            }
        }
    }, [analyzing, turn, selected, validMoves, board, getMoves, executePlayerMove, gameOver]);

    // ... (getHint and resetGame remain similar but use Updated logic below) ...
    // Get hint
    const getHint = useCallback(async () => {
        if (!engineReady || analyzing || turn !== 'red') return;

        try {
            setAnalyzing(true);
            const engine = getEngine();

            const fen = boardToFEN(board, 'red');
            await engine.setPosition(fen);

            const aiMove = await engine.getBestMove(personality.depth);
            const coords = moveToCoords(aiMove.move);

            if (coords) {
                setHints(coords);

                const piece = board[coords.from.r][coords.from.c];
                const capturedPiece = board[coords.to.r][coords.to.c];

                const explanation = getMoveExplanation(
                    board,
                    coords,
                    piece,
                    capturedPiece || null,
                    aiMove.score
                );

                addLog({
                    type: 'hint',
                    text: `💡 GỢI Ý: ${explanation}`
                });
            }

            setAnalyzing(false);
        } catch (error) {
            console.error('Get hint failed:', error);
            setAnalyzing(false);
            addLog({ type: 'warning', text: 'Không thể lấy gợi ý. Vui lòng thử lại.' });
        }
    }, [engineReady, analyzing, turn, board, personality, addLog]);

    // Reset game
    const resetGame = useCallback(async () => {
        setBoard(INITIAL_BOARD);
        setTurn('red');
        setSelected(null);
        setValidMoves([]);
        setLastMove(null);
        setMateThreat(null);
        setHints(null);
        setEvaluation(null);
        setGameOver(false);
        setAnalyzing(false);
        setMoveHistory([]);
        aiMoveInProgress.current = false;
        setLogs([{ type: 'info', text: 'Ván mới bắt đầu! Chọn quân Đỏ để đi.' }]);

        if (engineReady) {
            const engine = getEngine();
            const fen = boardToFEN(INITIAL_BOARD, 'red');
            await engine.setPosition(fen);

            const evalResult = await engine.evaluate(fen, 5);
            setEvaluation(evalResult.score);
        }
    }, [engineReady]);

    return {
        // State
        board,
        turn,
        selected,
        validMoves,
        lastMove,
        logs,
        mateThreat,
        analyzing,
        engineReady,
        evaluation,
        hints,
        canUndo,

        // Actions
        handleSquareClick,
        resetGame,
        getHint,
        undoMove,
        setPersonality: setPersonalityState,
    };
};
