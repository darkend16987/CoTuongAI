import { Board, PieceCode } from '@/types/game';

/**
 * Convert Board array to FEN string
 * FEN format: "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1"
 */
export const boardToFEN = (board: Board, turn: 'red' | 'black' = 'red'): string => {
    const rows: string[] = [];

    for (let r = 0; r < 10; r++) {
        let rowStr = '';
        let emptyCount = 0;

        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];

            if (piece === '') {
                emptyCount++;
            } else {
                if (emptyCount > 0) {
                    rowStr += emptyCount;
                    emptyCount = 0;
                }
                rowStr += piece;
            }
        }

        if (emptyCount > 0) {
            rowStr += emptyCount;
        }

        rows.push(rowStr);
    }

    const position = rows.join('/');
    const turnChar = turn === 'red' ? 'w' : 'b';

    // Full FEN: position turn castling en-passant halfmove fullmove
    // Xiangqi doesn't have castling/en-passant, so: "position turn - - 0 1"
    return `${position} ${turnChar} - - 0 1`;
};

/**
 * Convert FEN string to Board array
 */
export const fenToBoard = (fen: string): { board: Board; turn: 'red' | 'black' } => {
    const parts = fen.split(' ');
    const position = parts[0];
    const turn = parts[1] === 'w' ? 'red' : 'black';

    const rows = position.split('/');
    const board: Board = Array(10).fill(null).map(() => Array(9).fill('')) as Board;

    for (let r = 0; r < 10; r++) {
        let c = 0;
        const rowStr = rows[r];

        for (let i = 0; i < rowStr.length; i++) {
            const char = rowStr[i];

            if (/\d/.test(char)) {
                // Number = empty squares
                c += parseInt(char);
            } else {
                // Piece character
                board[r][c] = char as PieceCode;
                c++;
            }
        }
    }

    return { board, turn };
};

/**
 * Convert algebraic notation to coordinates
 * Example: "e2e4" -> { from: {r: 8, c: 4}, to: {r: 6, c: 4} }
 */
export const moveToCoords = (move: string): { from: { r: number; c: number }; to: { r: number; c: number } } | null => {
    if (move.length < 4) return null;

    const fromCol = move.charCodeAt(0) - 'a'.charCodeAt(0);
    const fromRow = 9 - (parseInt(move[1]) - 0);
    const toCol = move.charCodeAt(2) - 'a'.charCodeAt(0);
    const toRow = 9 - (parseInt(move[3]) - 0);

    return {
        from: { r: fromRow, c: fromCol },
        to: { r: toRow, c: toCol }
    };
};

/**
 * Convert coordinates to algebraic notation
 * Example: {r: 8, c: 4} -> "e2"
 */
export const coordsToMove = (from: { r: number; c: number }, to: { r: number; c: number }): string => {
    const fromCol = String.fromCharCode('a'.charCodeAt(0) + from.c);
    const fromRow = 9 - from.r;
    const toCol = String.fromCharCode('a'.charCodeAt(0) + to.c);
    const toRow = 9 - to.r;

    return `${fromCol}${fromRow}${toCol}${toRow}`;
};

/**
 * Convert Board state to FEN string
 * Example: INITIAL_BOARD -> "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w"
 */
export const boardToFen = (board: Board, isRedTurn: boolean): string => {
    const rows: string[] = [];

    for (let r = 0; r < 10; r++) {
        let row = '';
        let emptyCount = 0;

        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];
            if (!piece) {
                emptyCount++;
            } else {
                if (emptyCount > 0) {
                    row += emptyCount.toString();
                    emptyCount = 0;
                }
                row += piece;
            }
        }

        if (emptyCount > 0) {
            row += emptyCount.toString();
        }

        rows.push(row);
    }

    return `${rows.join('/')} ${isRedTurn ? 'w' : 'b'} - - 0 1`;
};

/**
 * Validate FEN string format
 */
export const isValidFEN = (fen: string): boolean => {
    try {
        const parts = fen.split(' ');
        if (parts.length < 2) return false;

        const rows = parts[0].split('/');
        if (rows.length !== 10) return false;

        for (const row of rows) {
            let count = 0;
            for (const char of row) {
                if (/\d/.test(char)) {
                    count += parseInt(char);
                } else if (/[rnbakcp]/i.test(char)) {
                    count++;
                } else {
                    return false;
                }
            }
            if (count !== 9) return false;
        }

        return true;
    } catch {
        return false;
    }
};