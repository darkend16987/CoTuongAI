import React from 'react';

export type PieceCode =
    | 'k' | 'a' | 'b' | 'n' | 'r' | 'c' | 'p' // Black
    | 'K' | 'A' | 'B' | 'N' | 'R' | 'C' | 'P' // Red
    | '';

export type Board = PieceCode[][];

export interface Position {
    r: number;
    c: number;
}

export interface Move {
    from: Position;
    to: Position;
}

export interface Log {
    type: 'info' | 'warning' | 'mate' | 'success' | 'hint' | 'evaluation' | 'strategy';
    text: string;
    timestamp?: number;
}

export interface Personality {
    id: string;
    name: string;
    desc: string;
    depth: number;
    icon: React.ReactNode;
}

export interface MateThreat {
    moves: number;
    kingPos: Position;
}

// For undo functionality
export interface MoveHistoryEntry {
    board: Board;
    move: Move;
    turn: 'red' | 'black';
    evaluation: number | null;
    capturedPiece: PieceCode;
}