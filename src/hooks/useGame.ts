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

// Piece Vietnamese names for analysis text
const PIECE_FULL_NAMES: Record<string, string> = {
    'R': 'Xe', 'r': 'Xe', 'N': 'Mã', 'n': 'Mã',
    'C': 'Pháo', 'c': 'Pháo', 'P': 'Tốt', 'p': 'Tốt',
    'B': 'Tượng', 'b': 'Tượng', 'A': 'Sĩ', 'a': 'Sĩ',
    'K': 'Tướng', 'k': 'Tướng'
};

const posToLabel = (r: number, c: number) =>
    `${String.fromCharCode(97 + c)}${9 - r}`;

// Helper: Detailed strategic explanation for a move
function getMoveExplanation(
    board: Board,
    move: Move,
    piece: string,
    capturedPiece: string | null,
    evaluation: number
): string {
    const pieceType = piece.toUpperCase();
    const pieceName = PIECE_FULL_NAMES[piece] || getPieceName(piece);
    const fromPos = posToLabel(move.from.r, move.from.c);
    const toPos = posToLabel(move.to.r, move.to.c);

    let explanation = `${pieceName} ${fromPos} → ${toPos}. `;

    // Capture explanation with value assessment
    if (capturedPiece) {
        const capturedName = PIECE_FULL_NAMES[capturedPiece] || getPieceName(capturedPiece);
        const capturedValue = getPieceValue(capturedPiece);
        const attackerValue = getPieceValue(piece);

        explanation += `Ăn ${capturedName}! `;
        if (capturedValue > attackerValue) {
            explanation += `(Đổi lợi: ${pieceName} giá trị thấp hơn ${capturedName}) `;
        } else if (capturedValue === attackerValue) {
            explanation += `(Đổi ngang) `;
        }
    }

    // Position-based detailed advice
    const isRedPiece = isRed(piece);
    const hasCrossedRiver = isRedPiece ? move.to.r <= 4 : move.to.r >= 5;

    switch (pieceType) {
        case 'R':
            if (move.to.c === 4) {
                explanation += 'Xe chiếm cột giữa — kiểm soát trục chính, đe dọa trực diện vào cung Tướng đối phương.';
            } else if (move.to.c === 0 || move.to.c === 8) {
                explanation += 'Xe giữ cột biên — hỗ trợ Tốt tiến hoặc chuẩn bị tấn công cánh.';
            } else if (move.from.r === move.to.r) {
                explanation += 'Xe ngang — kiểm soát hàng ngang, có thể phong tỏa quân đối phương.';
            } else {
                explanation += 'Xe dọc — cơ động linh hoạt, sẵn sàng tấn công hoặc phòng thủ.';
            }
            // Check if rook is attacking palace area
            if (hasCrossedRiver && move.to.c >= 3 && move.to.c <= 5) {
                explanation += ' Đang đe dọa vùng cung Tướng!';
            }
            break;

        case 'C':
            if (capturedPiece) {
                explanation += 'Pháo phát huy sức mạnh — cần quân "lồng" để ăn, chiến thuật đặc trưng.';
            } else if (hasCrossedRiver) {
                explanation += 'Pháo qua sông — tăng áp lực tấn công, tìm quân lồng để chiếu hoặc ăn quân.';
            } else if (move.to.c === 4) {
                explanation += 'Pháo trấn giữa — vị trí chiến lược, hỗ trợ cả tấn công lẫn phòng thủ.';
            } else {
                explanation += 'Pháo cơ động — chuẩn bị thế công, tìm vị trí có quân lồng hiệu quả.';
            }
            break;

        case 'N':
            if (hasCrossedRiver) {
                if (move.to.c >= 3 && move.to.c <= 5 && (isRedPiece ? move.to.r <= 2 : move.to.r >= 7)) {
                    explanation += 'Mã sát cung — đe dọa chiếu Tướng, buộc đối phương phải phòng thủ!';
                } else {
                    explanation += 'Mã qua sông — khống chế nhiều ô, đe dọa trực tiếp!';
                }
            } else if (move.to.c >= 3 && move.to.c <= 5) {
                explanation += 'Mã vào trung tâm — kiểm soát nhiều ô chiến thuật, linh hoạt điều chuyển.';
            } else {
                explanation += 'Mã triển khai — di chuyển ra vị trí hoạt động tốt hơn.';
            }
            break;

        case 'P':
            if (hasCrossedRiver) {
                if (move.from.c !== move.to.c) {
                    explanation += 'Tốt đi ngang sau khi qua sông — được thêm nước đi ngang, tăng sức mạnh đáng kể!';
                } else {
                    explanation += 'Tốt tiến sâu vào trận địa — mỗi bước tiến là thêm áp lực cho đối phương.';
                }
                if (move.to.c >= 3 && move.to.c <= 5 && (isRedPiece ? move.to.r <= 2 : move.to.r >= 7)) {
                    explanation += ' Tốt sắp vào cung — cực kỳ nguy hiểm!';
                }
            } else {
                explanation += 'Tiến Tốt qua sông — mục tiêu chiến lược quan trọng để tăng sức mạnh.';
            }
            break;

        case 'B':
            explanation += 'Tượng phòng thủ — bảo vệ Tướng, che chắn đường chiếu dọc và chiếu chéo.';
            break;

        case 'A':
            explanation += 'Sĩ bảo vệ Tướng trong cung — tạo lá chắn trực tiếp.';
            // Check if advisor move creates or breaks formation
            if (move.to.c === 4) {
                explanation += ' Sĩ ở giữa cung — vị trí linh hoạt.';
            }
            break;

        case 'K':
            explanation += 'Tướng di chuyển trong cung — cẩn thận, đảm bảo an toàn tuyệt đối.';
            break;
    }

    return explanation;
}

// Helper: Get piece material value for comparison
function getPieceValue(piece: string): number {
    const values: Record<string, number> = {
        'R': 900, 'r': 900, 'C': 450, 'c': 450,
        'N': 400, 'n': 400, 'B': 200, 'b': 200,
        'A': 200, 'a': 200, 'P': 100, 'p': 100,
        'K': 10000, 'k': 10000
    };
    return values[piece] || 0;
}

// Helper: Evaluate move quality with detailed feedback
function getMoveQuality(scoreBefore: number, scoreAfter: number, isPlayerRed: boolean): { quality: string; emoji: string; detail: string } {
    const diff = isPlayerRed ? (scoreAfter - scoreBefore) : (scoreBefore - scoreAfter);

    if (diff > 300) return { quality: 'Nước đi xuất sắc!', emoji: '🌟', detail: 'Bạn đã tạo được ưu thế lớn về vật chất hoặc vị trí.' };
    if (diff > 100) return { quality: 'Nước đi rất tốt', emoji: '✨', detail: 'Cải thiện đáng kể thế trận.' };
    if (diff > 30) return { quality: 'Nước đi tốt', emoji: '✅', detail: 'Duy trì áp lực và phát triển đúng hướng.' };
    if (diff > -30) return { quality: 'Nước đi ổn', emoji: '👍', detail: 'Không mất ưu thế, giữ vững thế cờ.' };
    if (diff > -100) return { quality: 'Nước đi hơi yếu', emoji: '⚠️', detail: 'Mất một chút ưu thế. Có nước đi tốt hơn.' };
    if (diff > -200) return { quality: 'Nước đi cần xem lại', emoji: '⛔', detail: 'Giảm đáng kể ưu thế. Hãy cân nhắc kỹ hơn.' };
    return { quality: 'Sai lầm nghiêm trọng!', emoji: '❌', detail: 'Mất ưu thế lớn! Nên đi lại nếu có thể.' };
}

// Helper: Generate continuation text (predict likely follow-up moves)
function generateContinuationText(board: Board, move: Move, piece: string): string {
    const isRedPiece = isRed(piece);
    const pieceType = piece.toUpperCase();
    const hints: string[] = [];

    // Simulate move
    const testBoard = board.map(row => [...row]) as Board;
    testBoard[move.to.r][move.to.c] = piece as PieceCode;
    testBoard[move.from.r][move.from.c] = '' as PieceCode;

    // Check if move creates a check
    const givesCheck = isKingInCheck(testBoard, !isRedPiece);
    if (givesCheck) {
        hints.push('→ Chiếu tướng! Đối phương buộc phải ứng phó');
    }

    // Positional follow-ups based on piece type
    if (pieceType === 'R') {
        // Rook follow-up: control open files
        if (move.to.r <= 2 && isRedPiece) {
            hints.push('→ Xe có thể tiếp tục kiểm soát hàng đáy đối phương');
        }
    } else if (pieceType === 'C') {
        // Cannon: look for screens
        if (move.to.r <= 4 && isRedPiece) {
            hints.push('→ Pháo có thể tìm quân lồng để chiếu hoặc ăn quân');
        }
    } else if (pieceType === 'N') {
        // Knight: suggest next jumps
        const nextTargets = [];
        const knightMoves = [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2]];
        for (const [dr, dc] of knightMoves) {
            const nr = move.to.r + dr;
            const nc = move.to.c + dc;
            if (nr >= 0 && nr <= 9 && nc >= 0 && nc <= 8) {
                const target = testBoard[nr][nc];
                if (target && isRed(target) !== isRedPiece) {
                    nextTargets.push(`${PIECE_FULL_NAMES[target] || 'quân'} tại ${posToLabel(nr, nc)}`);
                }
            }
        }
        if (nextTargets.length > 0) {
            hints.push(`→ Mã đang đe dọa: ${nextTargets.slice(0, 2).join(', ')}`);
        }
    }

    return hints.length > 0 ? '\n' + hints.join('\n') : '';
}

export const useGame = (initialPersonality: Personality): UseGameReturn => {
    const [board, setBoard] = useState<Board>(INITIAL_BOARD);
    const [turn, setTurn] = useState<'red' | 'black'>('red');
    const [selected, setSelected] = useState<Position | null>(null);
    const [validMoves, setValidMoves] = useState<Position[]>([]);
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [logs, setLogs] = useState<Log[]>([{ type: 'info', text: '🏮 Chào mừng bạn đến với Cờ Tướng AI! Đang khởi động engine...' }]);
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

    // Initialize AI Engine
    useEffect(() => {
        const initEngine = async () => {
            try {
                const engine = getEngine();
                await engine.initialize();

                setEngineReady(true);
                addLog({ type: 'success', text: '✅ AI đã sẵn sàng! Hãy chọn quân Đỏ để bắt đầu.' });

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

    // Helper: Get all valid moves for a piece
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
        setGameOver(false);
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

        const missingKing = isKingMissing(currentBoard);
        if (missingKing) {
            const resultText = missingKing === 'black' ? '🎉 Đỏ thắng!' : '😓 Đen thắng!';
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

                    const pieceName = PIECE_FULL_NAMES[piece] || getPieceName(piece);
                    const captureText = captured ? ` ăn ${PIECE_FULL_NAMES[captured] || getPieceName(captured)}` : '';
                    addLog({
                        type: 'info',
                        text: `🤖 AI: ${pieceName} ${posToLabel(coords.from.r, coords.from.c)} → ${posToLabel(coords.to.r, coords.to.c)}${captureText}`
                    });

                    // Detailed AI analysis
                    if (personality.id !== 'patient') {
                        const explanation = getMoveExplanation(currentBoard, coords, piece, captured || null, aiMove.score);
                        addLog({
                            type: 'strategy',
                            text: `📊 Phân tích AI: ${explanation}`
                        });
                    }

                    // Check for checkmate/gameover
                    const missingKingAfter = isKingMissing(newBoard);
                    if (missingKingAfter) {
                        const resultText = missingKingAfter === 'black' ? '🎉 Đỏ thắng!' : '😓 Đen thắng!';
                        addLog({ type: 'mate', text: `Ván cờ kết thúc! ${resultText}` });
                        setGameOver(true);
                    } else {
                        const inCheck = isKingInCheck(newBoard, true);
                        const isCheckMate = isCheckmate(newBoard, true);

                        if (isCheckMate) {
                            addLog({ type: 'mate', text: '💀 CHIẾU HẾT! Đen thắng!' });
                            setGameOver(true);
                        } else if (inCheck) {
                            addLog({ type: 'warning', text: '⚡ Chiếu tướng! Hãy bảo vệ Tướng ngay!' });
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
                addLog({ type: 'mate', text: '🎉 AI hết nước đi! Đỏ thắng!' });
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

        const pieceName = PIECE_FULL_NAMES[piece] || getPieceName(piece);
        const captureText = captured ? ` ăn ${PIECE_FULL_NAMES[captured] || getPieceName(captured)}` : '';
        addLog({
            type: 'info',
            text: `♟️ Bạn: ${pieceName} ${posToLabel(move.from.r, move.from.c)} → ${posToLabel(move.to.r, move.to.c)}${captureText}`
        });

        // Check for Game Over
        const missingKing = isKingMissing(newBoard);
        if (missingKing) {
            const resultText = missingKing === 'black' ? '🎉 Đỏ thắng!' : '😓 Đen thắng!';
            addLog({ type: 'mate', text: `Ván cờ kết thúc! ${resultText}` });
            setGameOver(true);
            return;
        }

        const inCheck = isKingInCheck(newBoard, false);
        const isCheckMate = isCheckmate(newBoard, false);

        if (isCheckMate) {
            addLog({ type: 'mate', text: '🎉 CHIẾU HẾT! Đỏ thắng!' });
            setGameOver(true);
            return;
        } else if (inCheck) {
            addLog({ type: 'warning', text: '⚡ Chiếu tướng!' });
        }

        setTurn('black');

        if (engineReady) {
            try {
                const engine = getEngine();
                const fen = boardToFEN(newBoard, 'black');
                await engine.setPosition(fen);

                const evalResult = await engine.evaluate(fen, 5);
                setEvaluation(evalResult.score);

                // Detailed move quality feedback
                if (prevEvaluation !== null) {
                    const { quality, emoji, detail } = getMoveQuality(prevEvaluation, evalResult.score, true);
                    addLog({
                        type: 'evaluation',
                        text: `${emoji} ${quality} (${evalResult.score > 0 ? '+' : ''}${evalResult.score}) — ${detail}`
                    });

                    // Strategic explanation for the player's move
                    if (personality.id === 'strict' || personality.id === 'master') {
                        const explanation = getMoveExplanation(board, move, piece, captured || null, evalResult.score);
                        const continuation = generateContinuationText(board, move, piece);
                        addLog({
                            type: 'strategy',
                            text: `📖 ${explanation}${continuation}`
                        });
                    }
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

    // Get hint — Enhanced: show top 3 moves with detailed analysis
    const getHint = useCallback(async () => {
        if (!engineReady || analyzing || turn !== 'red') return;

        try {
            setAnalyzing(true);
            const engine = getEngine();

            const fen = boardToFEN(board, 'red');
            await engine.setPosition(fen);

            // Get top 3 moves for comparison
            const topMoves = await engine.getTopMoves(3, personality.depth);
            const movesArray = (topMoves as any).moves || [];

            if (movesArray.length > 0) {
                // Show the best move on the board
                const bestCoords = moveToCoords(movesArray[0].move);
                if (bestCoords) {
                    setHints(bestCoords);
                }

                // Generate detailed analysis for each candidate
                addLog({
                    type: 'hint',
                    text: `💡 GỢI Ý — ${movesArray.length} nước đi tốt nhất:`
                });

                movesArray.forEach((m: { move: string; score: number }, idx: number) => {
                    const coords = moveToCoords(m.move);
                    if (coords) {
                        const piece = board[coords.from.r][coords.from.c];
                        const capturedPiece = board[coords.to.r][coords.to.c];
                        const pieceName = PIECE_FULL_NAMES[piece] || getPieceName(piece);

                        const icons = ['1️⃣', '2️⃣', '3️⃣'];
                        const icon = icons[idx] || `${idx + 1}.`;

                        const explanation = getMoveExplanation(board, coords, piece, capturedPiece || null, m.score);
                        const continuation = idx === 0 ? generateContinuationText(board, coords, piece) : '';

                        addLog({
                            type: idx === 0 ? 'hint' : 'strategy',
                            text: `${icon} ${pieceName} ${posToLabel(coords.from.r, coords.from.c)} → ${posToLabel(coords.to.r, coords.to.c)} (${m.score > 0 ? '+' : ''}${m.score})\n${explanation}${continuation}`
                        });
                    }
                });
            } else {
                // Fallback to single best move
                const aiMove = await engine.getBestMove(personality.depth);
                const coords = moveToCoords(aiMove.move);

                if (coords) {
                    setHints(coords);
                    const piece = board[coords.from.r][coords.from.c];
                    const capturedPiece = board[coords.to.r][coords.to.c];
                    const explanation = getMoveExplanation(board, coords, piece, capturedPiece || null, aiMove.score);
                    const continuation = generateContinuationText(board, coords, piece);

                    addLog({
                        type: 'hint',
                        text: `💡 GỢI Ý: ${explanation}${continuation}`
                    });
                }
            }

            setAnalyzing(false);
        } catch (error) {
            console.error('Get hint failed:', error);
            setAnalyzing(false);

            // Fallback
            try {
                const engine = getEngine();
                const aiMove = await engine.getBestMove(personality.depth);
                const coords = moveToCoords(aiMove.move);
                if (coords) {
                    setHints(coords);
                    const piece = board[coords.from.r][coords.from.c];
                    const capturedPiece = board[coords.to.r][coords.to.c];
                    const explanation = getMoveExplanation(board, coords, piece, capturedPiece || null, aiMove.score);
                    addLog({
                        type: 'hint',
                        text: `💡 GỢI Ý: ${explanation}`
                    });
                }
            } catch {
                addLog({ type: 'warning', text: 'Không thể lấy gợi ý. Vui lòng thử lại.' });
            }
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
        setLogs([{ type: 'info', text: '🏮 Ván mới bắt đầu! Chọn quân Đỏ để đi.' }]);

        if (engineReady) {
            const engine = getEngine();
            const fen = boardToFEN(INITIAL_BOARD, 'red');
            await engine.setPosition(fen);

            const evalResult = await engine.evaluate(fen, 5);
            setEvaluation(evalResult.score);
        }
    }, [engineReady]);

    return {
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
        handleSquareClick,
        resetGame,
        getHint,
        undoMove,
        setPersonality: setPersonalityState,
    };
};
