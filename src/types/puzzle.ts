import { Board, PieceCode } from './game';

export interface Puzzle {
    id: string;
    title: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    fen: string;
    solution: string[];       // Correct move sequence (UCI format) alternating player/opponent
    hints: string[];           // Progressive hints
    explanation: string;       // Solution explanation
    playerSide: 'red' | 'black';  // Which side the player controls (usually red)
    category: string;          // e.g., '杀法' (checkmate pattern), '残局' (endgame)
}

export interface PuzzleProgress {
    puzzleId: string;
    solved: boolean;
    attempts: number;
    hintsUsed: number;
    bestTime?: number;
}

export type PuzzleDifficulty = 'all' | 'easy' | 'medium' | 'hard';
