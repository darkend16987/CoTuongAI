import { useState, useCallback, useMemo } from 'react';
import { Board, Position, Move, Log, PieceCode } from '@/types/game';
import { Puzzle, PuzzleProgress } from '@/types/puzzle';
import { fenToBoard } from '@/lib/fenConverter';
import { isLegalMove, isRed, getPieceName } from '@/lib/gameLogic';

interface UsePuzzleReturn {
    // State
    board: Board;
    selected: Position | null;
    validMoves: Position[];
    lastMove: Move | null;
    logs: Log[];
    currentPuzzle: Puzzle | null;
    moveIndex: number;
    totalMoves: number;
    isSolved: boolean;
    isFailed: boolean;
    hintsRevealed: number;
    playerSide: 'red' | 'black';
    solutionHint: Move | null;

    // Actions
    loadPuzzle: (puzzle: Puzzle) => void;
    handleSquareClick: (r: number, c: number) => void;
    revealHint: () => void;
    resetPuzzle: () => void;
    showSolution: () => void;
}

export const usePuzzle = (): UsePuzzleReturn => {
    const [board, setBoard] = useState<Board>(Array(10).fill(null).map(() => Array(9).fill('')) as Board);
    const [selected, setSelected] = useState<Position | null>(null);
    const [validMoves, setValidMoves] = useState<Position[]>([]);
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [logs, setLogs] = useState<Log[]>([]);
    const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null);
    const [moveIndex, setMoveIndex] = useState(0);
    const [isSolved, setIsSolved] = useState(false);
    const [isFailed, setIsFailed] = useState(false);
    const [hintsRevealed, setHintsRevealed] = useState(0);
    const [solutionHint, setSolutionHint] = useState<Move | null>(null);

    const playerSide = currentPuzzle?.playerSide || 'red';
    const totalMoves = currentPuzzle ? Math.ceil(currentPuzzle.solution.length / 2) : 0;

    const addLog = useCallback((log: Log) => {
        setLogs(prev => [{ ...log, timestamp: Date.now() }, ...prev]);
    }, []);

    const getMoves = useCallback((r: number, c: number, currentBoard: Board): Position[] => {
        const piece = currentBoard[r][c];
        const moves: Position[] = [];
        for (let i = 0; i < 10; i++) {
            for (let j = 0; j < 9; j++) {
                if (isLegalMove(piece, r, c, i, j, currentBoard)) {
                    moves.push({ r: i, c: j });
                }
            }
        }
        return moves;
    }, []);

    // Convert UCI move string to coordinates
    const uciToCoords = (uci: string): Move | null => {
        if (uci.length < 4) return null;
        const fromC = uci.charCodeAt(0) - 'a'.charCodeAt(0);
        const fromR = 9 - parseInt(uci[1]);
        const toC = uci.charCodeAt(2) - 'a'.charCodeAt(0);
        const toR = 9 - parseInt(uci[3]);
        return { from: { r: fromR, c: fromC }, to: { r: toR, c: toC } };
    };

    // Format coordinates for display (e.g., "d4" -> "cột d, hàng 4")
    const formatPos = (r: number, c: number): string => {
        return `${String.fromCharCode(97 + c)}${9 - r}`;
    };

    // Load a puzzle
    const loadPuzzle = useCallback((puzzle: Puzzle) => {
        const { board: newBoard } = fenToBoard(puzzle.fen);
        setBoard(newBoard);
        setCurrentPuzzle(puzzle);
        setMoveIndex(0);
        setIsSolved(false);
        setIsFailed(false);
        setHintsRevealed(0);
        setSelected(null);
        setValidMoves([]);
        setLastMove(null);
        setSolutionHint(null);
        setLogs([
            { type: 'info', text: `🧩 ${puzzle.title}`, timestamp: Date.now() },
            { type: 'info', text: puzzle.description, timestamp: Date.now() },
            { type: 'info', text: `Độ khó: ${puzzle.difficulty === 'easy' ? '⭐ Dễ' : puzzle.difficulty === 'medium' ? '⭐⭐ Trung bình' : '⭐⭐⭐ Khó'}`, timestamp: Date.now() },
        ]);
    }, []);

    // Handle square click (player move in puzzle)
    const handleSquareClick = useCallback((r: number, c: number) => {
        if (!currentPuzzle || isSolved || isFailed) return;

        const isPlayerRed = playerSide === 'red';

        if (selected) {
            if (selected.r === r && selected.c === c) {
                setSelected(null);
                setValidMoves([]);
                return;
            }

            const isMoveValid = validMoves.some(m => m.r === r && m.c === c);

            if (isMoveValid) {
                const move = { from: selected, to: { r, c } };

                // Check if this matches the expected solution move
                const expectedUci = currentPuzzle.solution[moveIndex];
                const expectedCoords = uciToCoords(expectedUci);

                if (expectedCoords &&
                    move.from.r === expectedCoords.from.r &&
                    move.from.c === expectedCoords.from.c &&
                    move.to.r === expectedCoords.to.r &&
                    move.to.c === expectedCoords.to.c) {
                    // Correct move!
                    const newBoard = board.map(row => [...row]) as Board;
                    const piece = newBoard[move.from.r][move.from.c];
                    newBoard[move.to.r][move.to.c] = piece;
                    newBoard[move.from.r][move.from.c] = '';

                    setBoard(newBoard);
                    setLastMove(move);
                    setSelected(null);
                    setValidMoves([]);

                    const nextMoveIndex = moveIndex + 1;
                    setMoveIndex(nextMoveIndex);

                    if (nextMoveIndex >= currentPuzzle.solution.length) {
                        // Puzzle solved!
                        setIsSolved(true);
                        addLog({ type: 'success', text: '🎉 Chính xác! Bạn đã giải xong thế cờ!' });
                        addLog({ type: 'strategy', text: `📖 Giải thích: ${currentPuzzle.explanation}` });
                    } else {
                        addLog({ type: 'success', text: '✅ Nước đi đúng! Tiếp tục...' });

                        // Auto-play opponent's response after a delay
                        if (nextMoveIndex < currentPuzzle.solution.length) {
                            const opponentUci = currentPuzzle.solution[nextMoveIndex];
                            const opponentCoords = uciToCoords(opponentUci);

                            if (opponentCoords) {
                                setTimeout(() => {
                                    const autoBoard = newBoard.map(row => [...row]) as Board;
                                    const oppPiece = autoBoard[opponentCoords.from.r][opponentCoords.from.c];
                                    autoBoard[opponentCoords.to.r][opponentCoords.to.c] = oppPiece;
                                    autoBoard[opponentCoords.from.r][opponentCoords.from.c] = '';

                                    setBoard(autoBoard);
                                    setLastMove(opponentCoords);
                                    setMoveIndex(nextMoveIndex + 1);

                                    addLog({ type: 'info', text: '🤖 Đối phương đáp trả...' });

                                    // Check if puzzle is complete after opponent move
                                    if (nextMoveIndex + 1 >= currentPuzzle.solution.length) {
                                        setIsSolved(true);
                                        addLog({ type: 'success', text: '🎉 Chính xác! Bạn đã giải xong thế cờ!' });
                                        addLog({ type: 'strategy', text: `📖 Giải thích: ${currentPuzzle.explanation}` });
                                    }
                                }, 600);
                            }
                        }
                    }
                } else {
                    // Wrong move!
                    addLog({ type: 'warning', text: '❌ Nước đi sai! Hãy thử lại.' });
                    setSelected(null);
                    setValidMoves([]);
                }
            } else {
                // Select a different piece
                const piece = board[r][c];
                if (piece && (isPlayerRed ? isRed(piece) : !isRed(piece))) {
                    setSelected({ r, c });
                    setValidMoves(getMoves(r, c, board));
                } else {
                    setSelected(null);
                    setValidMoves([]);
                }
            }
        } else {
            // Select a piece
            const piece = board[r][c];
            if (piece && (isPlayerRed ? isRed(piece) : !isRed(piece))) {
                setSelected({ r, c });
                setValidMoves(getMoves(r, c, board));
            }
        }
    }, [currentPuzzle, isSolved, isFailed, selected, validMoves, moveIndex, board, playerSide, addLog, getMoves]);

    // Reveal next hint — now also shows arrow on board for the next expected move
    const revealHint = useCallback(() => {
        if (!currentPuzzle) return;
        if (hintsRevealed < currentPuzzle.hints.length) {
            addLog({
                type: 'hint',
                text: `💡 Gợi ý ${hintsRevealed + 1}: ${currentPuzzle.hints[hintsRevealed]}`
            });
            setHintsRevealed(prev => prev + 1);

            // On last hint, show the arrow for the next expected move on the board
            if (hintsRevealed === currentPuzzle.hints.length - 1 && moveIndex < currentPuzzle.solution.length) {
                const nextMove = uciToCoords(currentPuzzle.solution[moveIndex]);
                if (nextMove) {
                    setSolutionHint(nextMove);
                    const piece = board[nextMove.from.r][nextMove.from.c];
                    const pieceName = piece ? getPieceName(piece) : '?';
                    addLog({
                        type: 'hint',
                        text: `🎯 Gợi ý trên bàn cờ: ${pieceName} ${formatPos(nextMove.from.r, nextMove.from.c)} → ${formatPos(nextMove.to.r, nextMove.to.c)}`
                    });
                }
            }
        } else {
            // All text hints used — show board arrow
            if (moveIndex < currentPuzzle.solution.length) {
                const nextMove = uciToCoords(currentPuzzle.solution[moveIndex]);
                if (nextMove) {
                    setSolutionHint(nextMove);
                    const piece = board[nextMove.from.r][nextMove.from.c];
                    const pieceName = piece ? getPieceName(piece) : '?';
                    addLog({
                        type: 'hint',
                        text: `🎯 Gợi ý trên bàn cờ: ${pieceName} ${formatPos(nextMove.from.r, nextMove.from.c)} → ${formatPos(nextMove.to.r, nextMove.to.c)}`
                    });
                }
            } else {
                addLog({ type: 'info', text: 'Đã hiện hết gợi ý rồi!' });
            }
        }
    }, [currentPuzzle, hintsRevealed, moveIndex, board, addLog]);

    // Reset current puzzle
    const resetPuzzle = useCallback(() => {
        if (currentPuzzle) {
            loadPuzzle(currentPuzzle);
        }
    }, [currentPuzzle, loadPuzzle]);

    // Show full solution with detailed piece descriptions
    const showSolution = useCallback(() => {
        if (!currentPuzzle) return;

        addLog({ type: 'strategy', text: `📖 Giải thích: ${currentPuzzle.explanation}` });

        // Replay all solution moves on a copy of the board to get piece names
        const { board: originalBoard } = fenToBoard(currentPuzzle.fen);
        let replayBoard = originalBoard.map(row => [...row]) as Board;

        currentPuzzle.solution.forEach((uciStr, idx) => {
            const coords = uciToCoords(uciStr);
            if (coords) {
                const piece = replayBoard[coords.from.r][coords.from.c];
                const pieceName = piece ? getPieceName(piece) : '?';
                const isPlayer = idx % 2 === 0;
                const fromLabel = formatPos(coords.from.r, coords.from.c);
                const toLabel = formatPos(coords.to.r, coords.to.c);
                const target = replayBoard[coords.to.r][coords.to.c];
                const targetName = target ? ` (ăn ${getPieceName(target)})` : '';

                addLog({
                    type: 'hint',
                    text: `${isPlayer ? '🔴' : '⚫'} Nước ${Math.floor(idx / 2) + 1}${!isPlayer ? ' (đáp)' : ''}: ${pieceName} ${fromLabel} → ${toLabel}${targetName}`
                });

                // Execute move on replay board
                replayBoard[coords.to.r][coords.to.c] = piece;
                replayBoard[coords.from.r][coords.from.c] = '' as PieceCode;
            }
        });

        // Show the first move arrow on the board
        const firstMove = uciToCoords(currentPuzzle.solution[0]);
        if (firstMove) setSolutionHint(firstMove);

        setIsFailed(true);
    }, [currentPuzzle, addLog]);

    return {
        board,
        selected,
        validMoves,
        lastMove,
        logs,
        currentPuzzle,
        moveIndex,
        totalMoves,
        isSolved,
        isFailed,
        hintsRevealed,
        playerSide,
        solutionHint,
        loadPuzzle,
        handleSquareClick,
        revealHint,
        resetPuzzle,
        showSolution,
    };
};
