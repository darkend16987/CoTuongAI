import { Board, PieceCode, Position } from '@/types/game';

export const isRed = (code: string) => code && code === code.toUpperCase();

export const getPieceName = (code: string) => {
    const map: Record<string, string> = {
        'r': 'Xe đen', 'n': 'Mã đen', 'b': 'Tượng đen', 'a': 'Sĩ đen', 'k': 'Tướng đen', 'c': 'Pháo đen', 'p': 'Tốt đen',
        'R': 'Xe đỏ', 'N': 'Mã đỏ', 'B': 'Tượng đỏ', 'A': 'Sĩ đỏ', 'K': 'Tướng đỏ', 'C': 'Pháo đỏ', 'P': 'Tốt đỏ'
    };
    return map[code] || '';
};

// Initial board position
export const INITIAL_BOARD: Board = [
    ['r', 'n', 'b', 'a', 'k', 'a', 'b', 'n', 'r'],
    ['', '', '', '', '', '', '', '', ''],
    ['', 'c', '', '', '', '', '', 'c', ''],
    ['p', '', 'p', '', 'p', '', 'p', '', 'p'],
    ['', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['P', '', 'P', '', 'P', '', 'P', '', 'P'],
    ['', 'C', '', '', '', '', '', 'C', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['R', 'N', 'B', 'A', 'K', 'A', 'B', 'N', 'R'],
] as Board;

// Helper: Count obstacles between two positions
const countObstacles = (r1: number, c1: number, r2: number, c2: number, board: Board): number => {
    let count = 0;
    if (r1 === r2) { // Horizontal
        const min = Math.min(c1, c2);
        const max = Math.max(c1, c2);
        for (let c = min + 1; c < max; c++) {
            if (board[r1][c]) count++;
        }
    } else if (c1 === c2) { // Vertical
        const min = Math.min(r1, r2);
        const max = Math.max(r1, r2);
        for (let r = min + 1; r < max; r++) {
            if (board[r][c1]) count++;
        }
    }
    return count;
};

const hasObstacle = (r1: number, c1: number, r2: number, c2: number, board: Board): boolean => {
    return countObstacles(r1, c1, r2, c2, board) > 0;
};

// Check if two kings are facing each other (Flying General rule)
const areKingsFacing = (board: Board): boolean => {
    let redKing: Position | null = null;
    let blackKing: Position | null = null;

    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 'K') redKing = { r, c };
            if (board[r][c] === 'k') blackKing = { r, c };
        }
    }

    if (!redKing || !blackKing) return false;
    if (redKing.c !== blackKing.c) return false;

    return countObstacles(redKing.r, redKing.c, blackKing.r, blackKing.c, board) === 0;
};

// Basic validation function (movement rules only, no self-check check)
export const isBasicValidMove = (
    piece: PieceCode,
    fromR: number,
    fromC: number,
    toR: number,
    toC: number,
    board: Board
): boolean => {
    if (!piece) return false;

    const target = board[toR][toC];

    // Cannot capture own piece
    if (target && isRed(piece) === isRed(target)) return false;

    const type = piece.toLowerCase();
    const dR = Math.abs(toR - fromR);
    const dC = Math.abs(toC - fromC);

    let basicMoveValid = false;

    switch (type) {
        case 'k': // King (General)
            if (dR + dC !== 1) break;
            if (toC < 3 || toC > 5) break; // Must stay in palace
            if (isRed(piece)) {
                if (toR < 7) break; // Red palace: rows 7-9
            } else {
                if (toR > 2) break; // Black palace: rows 0-2
            }
            basicMoveValid = true;
            break;

        case 'a': // Advisor
            if (dR !== 1 || dC !== 1) break; // Must move diagonally
            if (toC < 3 || toC > 5) break; // Must stay in palace
            if (isRed(piece)) {
                if (toR < 7) break;
            } else {
                if (toR > 2) break;
            }
            basicMoveValid = true;
            break;

        case 'b': // Elephant (Bishop)
            if (dR !== 2 || dC !== 2) break; // Must move 2 squares diagonally
            // Check for blocking piece in the middle
            const midR = (fromR + toR) / 2;
            const midC = (fromC + toC) / 2;
            if (board[midR][midC]) break;
            // Cannot cross the river
            if (isRed(piece)) {
                if (toR < 5) break;
            } else {
                if (toR > 4) break;
            }
            basicMoveValid = true;
            break;

        case 'r': // Chariot (Rook)
            if (dR !== 0 && dC !== 0) break; // Must move in straight line
            if (hasObstacle(fromR, fromC, toR, toC, board)) break;
            basicMoveValid = true;
            break;

        case 'c': // Cannon
            if (dR !== 0 && dC !== 0) break; // Must move in straight line
            const obs = countObstacles(fromR, fromC, toR, toC, board);
            if (!target) {
                // Moving: no obstacles
                if (obs === 0) basicMoveValid = true;
            } else {
                // Capturing: exactly one obstacle (screen)
                if (obs === 1) basicMoveValid = true;
            }
            break;

        case 'n': // Horse (Knight)
            if (!((dR === 2 && dC === 1) || (dR === 1 && dC === 2))) break;
            // Check for blocking piece
            if (dR === 2) {
                const blockR = fromR + (toR - fromR) / 2;
                if (board[blockR][fromC]) break;
            } else {
                const blockC = fromC + (toC - fromC) / 2;
                if (board[fromR][blockC]) break;
            }
            basicMoveValid = true;
            break;

        case 'p': // Pawn (Soldier)
            if (dR + dC !== 1) break; // Must move one square
            if (isRed(piece)) {
                // Red pawns move upward (decreasing row)
                if (toR > fromR) break;
                if (fromR >= 5 && fromR === toR) break; // Cannot move sideways before crossing river
            } else {
                // Black pawns move downward (increasing row)
                if (toR < fromR) break;
                if (fromR <= 4 && fromR === toR) break; // Cannot move sideways before crossing river
            }
            basicMoveValid = true;
            break;
    }

    if (!basicMoveValid) return false;

    // Check Flying General rule for the move itself
    // Note: This only checks if the move REVEALS the general to the other general directly.
    const testBoard = board.map(row => [...row]) as Board;
    testBoard[toR][toC] = piece;
    testBoard[fromR][fromC] = '';

    if (areKingsFacing(testBoard)) return false;

    return true;
};

// Deprecated: Alias for backward compatibility if needed, but we should use isLegalMove
export const isValidMove = isBasicValidMove;

// Find king position
export const findKing = (board: Board, isRedKing: boolean): Position | null => {
    const kingCode = isRedKing ? 'K' : 'k';
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === kingCode) {
                return { r, c };
            }
        }
    }
    return null;
};

// Check if a king is in check
export const isKingInCheck = (board: Board, isRedKing: boolean): boolean => {
    const kingPos = findKing(board, isRedKing);

    // CRITICAL FIX: If king is missing, consider it "in check" (lost)
    // Actually, if king is missing, game should be over. 
    // This return value might be ambiguous, but returning true is safer than false.
    if (!kingPos) return true;

    // Check if any opponent piece can capture the king
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];
            if (piece && isRed(piece) !== isRedKing) {
                // Use Basic validation here to avoid recursion
                if (isBasicValidMove(piece, r, c, kingPos.r, kingPos.c, board)) {
                    return true;
                }
            }
        }
    }
    return false;
};

// Check if a move is legal (basic valid + does not leave own king in check)
export const isLegalMove = (
    piece: PieceCode,
    fromR: number,
    fromC: number,
    toR: number,
    toC: number,
    board: Board
): boolean => {
    // 1. Check basic rules
    if (!isBasicValidMove(piece, fromR, fromC, toR, toC, board)) return false;

    // Special Rule: If the move captures the opponent's General, it is valid immediately.
    // This allows winning the game even if the player is currently in check.
    const target = board[toR][toC];
    if (target && target.toLowerCase() === 'k') {
        return true;
    }

    // 2. Check if move leaves own king in check
    const isRedTurn = isRed(piece);
    const testBoard = board.map(row => [...row]) as Board;
    testBoard[toR][toC] = piece;
    testBoard[fromR][fromC] = '';

    if (isKingInCheck(testBoard, isRedTurn)) {
        return false;
    }

    return true;
};

// Check if current player has any legal moves
export const hasLegalMoves = (board: Board, isRedTurn: boolean): boolean => {
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];
            if (piece && isRed(piece) === isRedTurn) {
                for (let tr = 0; tr < 10; tr++) {
                    for (let tc = 0; tc < 9; tc++) {
                        if (isLegalMove(piece, r, c, tr, tc, board)) {
                            return true;
                        }
                    }
                }
            }
        }
    }
    return false;
};

// Check for checkmate
export const isCheckmate = (board: Board, isRedTurn: boolean): boolean => {
    // Check if king is missing first
    const kingPos = findKing(board, isRedTurn);
    if (!kingPos) return true;

    return isKingInCheck(board, isRedTurn) && !hasLegalMoves(board, isRedTurn);
};

// Check for stalemate
export const isStalemate = (board: Board, isRedTurn: boolean): boolean => {
    return !isKingInCheck(board, isRedTurn) && !hasLegalMoves(board, isRedTurn);
};

// Check if King is missing (Game Over condition)
export const isKingMissing = (board: Board): 'red' | 'black' | null => {
    let redKing = false;
    let blackKing = false;

    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 'K') redKing = true;
            if (board[r][c] === 'k') blackKing = true;
        }
    }

    if (!redKing) return 'red';   // Red King missing, Red lost
    if (!blackKing) return 'black'; // Black King missing, Black lost
    return null;
};