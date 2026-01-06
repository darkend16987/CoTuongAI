/**
 * Web Worker for AI Engine - Optimized Xiangqi AI
 * Runs in separate thread to avoid blocking UI
 * Pure JavaScript implementation with time-limited search
 */

let currentBoard: string[][] = [];
let currentTurn: 'red' | 'black' = 'red';
let searchStartTime: number = 0;
let maxSearchTime: number = 2000; // 2 seconds default
let nodesSearched: number = 0;
let shouldStop: boolean = false;

// Message types
type WorkerMessage =
    | { id: number; type: 'INIT' }
    | { id: number; type: 'POSITION'; fen: string }
    | { id: number; type: 'GO'; depth: number }
    | { id: number; type: 'EVALUATE'; fen: string; depth: number }
    | { id: number; type: 'TOP_MOVES'; count: number; depth: number }
    | { id: number; type: 'STOP' };

// Piece values for Xiangqi
const PIECE_VALUES: Record<string, number> = {
    'K': 10000, 'k': 10000, // King/General
    'R': 900, 'r': 900,     // Rook/Chariot
    'C': 450, 'c': 450,     // Cannon
    'N': 400, 'n': 400,     // Knight/Horse
    'B': 200, 'b': 200,     // Elephant/Bishop
    'A': 200, 'a': 200,     // Advisor
    'P': 100, 'p': 100      // Pawn/Soldier
};

// Move ordering priorities (higher = search first)
const PIECE_PRIORITY: Record<string, number> = {
    'R': 5, 'r': 5,
    'C': 4, 'c': 4,
    'N': 3, 'n': 3,
    'P': 2, 'p': 2,
    'B': 1, 'b': 1,
    'A': 1, 'a': 1,
    'K': 0, 'k': 0
};

/**
 * Parse FEN string to board array
 */
function fenToBoard(fen: string): { board: string[][]; turn: 'red' | 'black' } {
    const parts = fen.split(' ');
    const position = parts[0];
    const turn = parts[1] === 'w' || parts[1] === 'r' ? 'red' : 'black';

    const board: string[][] = [];
    const rows = position.split('/');

    for (const row of rows) {
        const boardRow: string[] = [];
        for (const char of row) {
            if (/\d/.test(char)) {
                for (let i = 0; i < parseInt(char); i++) {
                    boardRow.push('');
                }
            } else {
                boardRow.push(char);
            }
        }
        board.push(boardRow);
    }

    return { board, turn };
}

/**
 * Check if piece is red
 */
function isRed(piece: string): boolean {
    return piece === piece.toUpperCase() && piece !== '';
}

/**
 * Check if position is within palace (for King and Advisor)
 */
function inPalace(r: number, c: number, isRedSide: boolean): boolean {
    const rows = isRedSide ? [7, 8, 9] : [0, 1, 2];
    const cols = [3, 4, 5];
    return rows.includes(r) && cols.includes(c);
}

/**
 * Check if position is on own side (for Elephant)
 */
function onOwnSide(r: number, isRedSide: boolean): boolean {
    return isRedSide ? r >= 5 : r <= 4;
}

/**
 * Generate all legal moves for a piece
 */
function generateMoves(board: string[][], r: number, c: number): Array<{ to: { r: number; c: number }; captureValue: number }> {
    const piece = board[r][c];
    if (!piece) return [];

    const moves: Array<{ to: { r: number; c: number }; captureValue: number }> = [];
    const isRedPiece = isRed(piece);
    const pieceType = piece.toUpperCase();

    // Helper to add move if valid
    const addMove = (tr: number, tc: number) => {
        if (tr < 0 || tr > 9 || tc < 0 || tc > 8) return;
        const target = board[tr][tc];
        if (target && isRed(target) === isRedPiece) return; // Can't capture own piece
        const captureValue = target ? (PIECE_VALUES[target] || 0) : 0;
        moves.push({ to: { r: tr, c: tc }, captureValue });
    };

    switch (pieceType) {
        case 'K': // King/General
            const kingMoves = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            for (const [dr, dc] of kingMoves) {
                const nr = r + dr, nc = c + dc;
                if (inPalace(nr, nc, isRedPiece)) {
                    addMove(nr, nc);
                }
            }
            break;

        case 'A': // Advisor
            const advisorMoves = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
            for (const [dr, dc] of advisorMoves) {
                const nr = r + dr, nc = c + dc;
                if (inPalace(nr, nc, isRedPiece)) {
                    addMove(nr, nc);
                }
            }
            break;

        case 'B': // Elephant/Bishop
            const elephantMoves = [[2, 2], [2, -2], [-2, 2], [-2, -2]];
            const elephantBlocks = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
            for (let i = 0; i < elephantMoves.length; i++) {
                const [dr, dc] = elephantMoves[i];
                const [br, bc] = elephantBlocks[i];
                const nr = r + dr, nc = c + dc;
                const blockR = r + br, blockC = c + bc;
                if (onOwnSide(nr, isRedPiece) && nr >= 0 && nr <= 9 && nc >= 0 && nc <= 8 && !board[blockR]?.[blockC]) {
                    addMove(nr, nc);
                }
            }
            break;

        case 'N': // Knight/Horse
            const knightMoves = [
                [-2, -1], [-2, 1], [2, -1], [2, 1],
                [-1, -2], [-1, 2], [1, -2], [1, 2]
            ];
            const knightBlocks = [
                [-1, 0], [-1, 0], [1, 0], [1, 0],
                [0, -1], [0, 1], [0, -1], [0, 1]
            ];
            for (let i = 0; i < knightMoves.length; i++) {
                const [dr, dc] = knightMoves[i];
                const [br, bc] = knightBlocks[i];
                const nr = r + dr, nc = c + dc;
                const blockR = r + br, blockC = c + bc;
                if (blockR >= 0 && blockR <= 9 && blockC >= 0 && blockC <= 8 && !board[blockR]?.[blockC]) {
                    addMove(nr, nc);
                }
            }
            break;

        case 'R': // Rook/Chariot
            // Horizontal
            for (let nc = c + 1; nc <= 8; nc++) {
                addMove(r, nc);
                if (board[r][nc]) break;
            }
            for (let nc = c - 1; nc >= 0; nc--) {
                addMove(r, nc);
                if (board[r][nc]) break;
            }
            // Vertical
            for (let nr = r + 1; nr <= 9; nr++) {
                addMove(nr, c);
                if (board[nr][c]) break;
            }
            for (let nr = r - 1; nr >= 0; nr--) {
                addMove(nr, c);
                if (board[nr][c]) break;
            }
            break;

        case 'C': // Cannon
            // Horizontal - right
            let jumped = false;
            for (let nc = c + 1; nc <= 8; nc++) {
                if (!jumped) {
                    if (board[r][nc]) jumped = true;
                    else addMove(r, nc);
                } else {
                    if (board[r][nc]) {
                        if (isRed(board[r][nc]) !== isRedPiece) addMove(r, nc);
                        break;
                    }
                }
            }
            // Horizontal - left
            jumped = false;
            for (let nc = c - 1; nc >= 0; nc--) {
                if (!jumped) {
                    if (board[r][nc]) jumped = true;
                    else addMove(r, nc);
                } else {
                    if (board[r][nc]) {
                        if (isRed(board[r][nc]) !== isRedPiece) addMove(r, nc);
                        break;
                    }
                }
            }
            // Vertical - down
            jumped = false;
            for (let nr = r + 1; nr <= 9; nr++) {
                if (!jumped) {
                    if (board[nr][c]) jumped = true;
                    else addMove(nr, c);
                } else {
                    if (board[nr][c]) {
                        if (isRed(board[nr][c]) !== isRedPiece) addMove(nr, c);
                        break;
                    }
                }
            }
            // Vertical - up
            jumped = false;
            for (let nr = r - 1; nr >= 0; nr--) {
                if (!jumped) {
                    if (board[nr][c]) jumped = true;
                    else addMove(nr, c);
                } else {
                    if (board[nr][c]) {
                        if (isRed(board[nr][c]) !== isRedPiece) addMove(nr, c);
                        break;
                    }
                }
            }
            break;

        case 'P': // Pawn/Soldier
            const forward = isRedPiece ? -1 : 1;
            addMove(r + forward, c);
            // After crossing river, can move horizontally
            const hasCrossed = isRedPiece ? r <= 4 : r >= 5;
            if (hasCrossed) {
                addMove(r, c + 1);
                addMove(r, c - 1);
            }
            break;
    }

    return moves;
}

/**
 * Get all legal moves for a side, ordered by potential value
 */
function getAllMoves(board: string[][], isRedTurn: boolean): Array<{ from: { r: number; c: number }; to: { r: number; c: number }; score: number }> {
    const allMoves: Array<{ from: { r: number; c: number }; to: { r: number; c: number }; score: number }> = [];

    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];
            if (piece && isRed(piece) === isRedTurn) {
                const moves = generateMoves(board, r, c);
                const piecePriority = PIECE_PRIORITY[piece] || 0;
                for (const move of moves) {
                    // Score for move ordering: captures are prioritized
                    const moveScore = move.captureValue * 10 + piecePriority;
                    allMoves.push({ from: { r, c }, to: move.to, score: moveScore });
                }
            }
        }
    }

    // Sort moves by score (descending) for better alpha-beta pruning
    allMoves.sort((a, b) => b.score - a.score);

    return allMoves;
}

/**
 * Convert move to UCI format
 */
function moveToUci(move: { from: { r: number; c: number }; to: { r: number; c: number } }): string {
    const files = 'abcdefghi';
    const fromFile = files[move.from.c];
    const fromRank = 9 - move.from.r;
    const toFile = files[move.to.c];
    const toRank = 9 - move.to.r;
    return `${fromFile}${fromRank}${toFile}${toRank}`;
}

/**
 * Evaluate position (from red's perspective)
 */
function evaluatePosition(board: string[][]): number {
    let score = 0;

    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];
            if (!piece) continue;

            const value = PIECE_VALUES[piece] || 0;
            const isRedPiece = isRed(piece);

            // Base value
            score += isRedPiece ? value : -value;

            // Position bonus for pawns that crossed river
            if (piece.toUpperCase() === 'P') {
                const hasCrossed = isRedPiece ? r <= 4 : r >= 5;
                if (hasCrossed) {
                    score += isRedPiece ? 50 : -50;
                }
            }

            // Central control bonus
            if (c >= 3 && c <= 5) {
                score += isRedPiece ? 5 : -5;
            }
        }
    }

    return score;
}

/**
 * Make a move on the board (in-place for efficiency, returns captured piece)
 */
function makeMove(board: string[][], move: { from: { r: number; c: number }; to: { r: number; c: number } }): string {
    const captured = board[move.to.r][move.to.c];
    board[move.to.r][move.to.c] = board[move.from.r][move.from.c];
    board[move.from.r][move.from.c] = '';
    return captured;
}

/**
 * Undo a move on the board
 */
function unmakeMove(board: string[][], move: { from: { r: number; c: number }; to: { r: number; c: number } }, captured: string): void {
    board[move.from.r][move.from.c] = board[move.to.r][move.to.c];
    board[move.to.r][move.to.c] = captured;
}

/**
 * Check if time limit exceeded
 */
function isTimeUp(): boolean {
    return shouldStop || (Date.now() - searchStartTime > maxSearchTime);
}

/**
 * Minimax with alpha-beta pruning and time limit
 */
function minimax(board: string[][], depth: number, alpha: number, beta: number, isMaximizing: boolean): number {
    nodesSearched++;

    // Check time limit every 1000 nodes
    if (nodesSearched % 1000 === 0 && isTimeUp()) {
        return evaluatePosition(board);
    }

    if (depth === 0) {
        return evaluatePosition(board);
    }

    const moves = getAllMoves(board, isMaximizing);

    if (moves.length === 0) {
        return isMaximizing ? -10000 : 10000;
    }

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const move of moves) {
            if (isTimeUp()) break;

            const captured = makeMove(board, move);
            const evalScore = minimax(board, depth - 1, alpha, beta, false);
            unmakeMove(board, move, captured);

            maxEval = Math.max(maxEval, evalScore);
            alpha = Math.max(alpha, evalScore);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (const move of moves) {
            if (isTimeUp()) break;

            const captured = makeMove(board, move);
            const evalScore = minimax(board, depth - 1, alpha, beta, true);
            unmakeMove(board, move, captured);

            minEval = Math.min(minEval, evalScore);
            beta = Math.min(beta, evalScore);
            if (beta <= alpha) break;
        }
        return minEval;
    }
}

/**
 * Initialize engine
 */
function initializeEngine(id: number): void {
    postMessage({
        id,
        type: 'SUCCESS',
        message: 'Xiangqi AI Engine initialized'
    });
}

/**
 * Set position from FEN
 */
function setPosition(id: number, fen: string): void {
    try {
        const { board, turn } = fenToBoard(fen);
        currentBoard = board;
        currentTurn = turn;

        postMessage({
            id,
            type: 'SUCCESS',
            message: 'Position set'
        });
    } catch (error: any) {
        postMessage({
            id,
            type: 'ERROR',
            error: error.message
        });
    }
}

/**
 * Get best move with iterative deepening
 */
function getBestMove(id: number, depth: number): void {
    try {
        shouldStop = false;
        searchStartTime = Date.now();
        nodesSearched = 0;

        // Set max search time based on depth (more depth = more time allowed)
        maxSearchTime = Math.min(depth * 500, 3000); // Max 3 seconds

        const isRedTurn = currentTurn === 'red';
        const moves = getAllMoves(currentBoard, isRedTurn);

        if (moves.length === 0) {
            postMessage({
                id,
                type: 'ERROR',
                error: 'No legal moves available'
            });
            return;
        }

        // If only one move, return it immediately
        if (moves.length === 1) {
            postMessage({
                id,
                type: 'SUCCESS',
                move: moveToUci(moves[0]),
                score: 0,
                depth: 1,
                pv: [moveToUci(moves[0])]
            });
            return;
        }

        let bestMove = moves[0];
        let bestScore = isRedTurn ? -Infinity : Infinity;

        // Iterative deepening with time check
        const maxDepth = Math.min(depth, 3);

        for (let d = 1; d <= maxDepth; d++) {
            if (isTimeUp()) break;

            let iterationBestMove = moves[0];
            let iterationBestScore = isRedTurn ? -Infinity : Infinity;

            for (const move of moves) {
                if (isTimeUp()) break;

                const captured = makeMove(currentBoard, move);
                const score = minimax(currentBoard, d - 1, -Infinity, Infinity, !isRedTurn);
                unmakeMove(currentBoard, move, captured);

                if (isRedTurn ? score > iterationBestScore : score < iterationBestScore) {
                    iterationBestScore = score;
                    iterationBestMove = move;
                }
            }

            if (!isTimeUp()) {
                bestMove = iterationBestMove;
                bestScore = iterationBestScore;
            }
        }

        const searchTime = Date.now() - searchStartTime;

        postMessage({
            id,
            type: 'SUCCESS',
            move: moveToUci(bestMove),
            score: bestScore,
            depth: maxDepth,
            pv: [moveToUci(bestMove)],
            nodes: nodesSearched,
            time: searchTime
        });
    } catch (error: any) {
        postMessage({
            id,
            type: 'ERROR',
            error: error.message
        });
    }
}

/**
 * Evaluate current position
 */
function evaluateCurrentPosition(id: number, fen: string, depth: number): void {
    try {
        const { board, turn } = fenToBoard(fen);
        const score = evaluatePosition(board);

        postMessage({
            id,
            type: 'SUCCESS',
            score: turn === 'red' ? score : -score,
            depth: depth
        });
    } catch (error: any) {
        postMessage({
            id,
            type: 'ERROR',
            error: error.message
        });
    }
}

/**
 * Get top N moves
 */
function getTopMoves(id: number, count: number, depth: number): void {
    try {
        shouldStop = false;
        searchStartTime = Date.now();
        maxSearchTime = 2000; // 2 second limit
        nodesSearched = 0;

        const isRedTurn = currentTurn === 'red';
        const moves = getAllMoves(currentBoard, isRedTurn);

        if (moves.length === 0) {
            postMessage({
                id,
                type: 'SUCCESS',
                moves: []
            });
            return;
        }

        const actualDepth = Math.min(depth, 2);
        const evaluations: Array<{ move: { from: { r: number; c: number }; to: { r: number; c: number } }; score: number }> = [];

        for (const move of moves) {
            if (isTimeUp()) break;

            const captured = makeMove(currentBoard, move);
            const score = minimax(currentBoard, actualDepth - 1, -Infinity, Infinity, !isRedTurn);
            unmakeMove(currentBoard, move, captured);

            evaluations.push({ move, score });
        }

        // Sort by score
        evaluations.sort((a, b) => isRedTurn ? b.score - a.score : a.score - b.score);

        const topMoves = evaluations.slice(0, count).map(e => ({
            move: moveToUci(e.move),
            score: e.score,
            depth: actualDepth,
            pv: [moveToUci(e.move)]
        }));

        postMessage({
            id,
            type: 'SUCCESS',
            moves: topMoves
        });
    } catch (error: any) {
        postMessage({
            id,
            type: 'ERROR',
            error: error.message
        });
    }
}

// Message handler
self.onmessage = (e: MessageEvent<WorkerMessage>) => {
    const msg = e.data;

    try {
        switch (msg.type) {
            case 'INIT':
                initializeEngine(msg.id);
                break;

            case 'POSITION':
                setPosition(msg.id, msg.fen);
                break;

            case 'GO':
                getBestMove(msg.id, msg.depth);
                break;

            case 'EVALUATE':
                evaluateCurrentPosition(msg.id, msg.fen, msg.depth);
                break;

            case 'TOP_MOVES':
                getTopMoves(msg.id, msg.count, msg.depth);
                break;

            case 'STOP':
                shouldStop = true;
                postMessage({
                    id: msg.id,
                    type: 'SUCCESS',
                    message: 'Stopped'
                });
                break;

            default:
                console.warn('Unknown message type:', msg);
        }
    } catch (error: any) {
        postMessage({
            id: msg.id,
            type: 'ERROR',
            error: error.message
        });
    }
};

// Handle errors
self.onerror = (error) => {
    console.error('Worker error:', error);
};