// src/store/useGameStore.ts
// Sử dụng Zustand để quản lý trạng thái toàn cục (Phase 2 sẽ dùng nhiều).

import { create } from 'zustand';

interface GameState {
    fen: string;
    turn: 'red' | 'black';
    setFen: (fen: string) => void;
    toggleTurn: () => void;
}

const useGameStore = create<GameState>((set) => ({
    fen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1', // Start position
    turn: 'red',
    setFen: (newFen) => set({ fen: newFen }),
    toggleTurn: () => set((state) => ({ turn: state.turn === 'red' ? 'black' : 'red' })),
}));

export default useGameStore;