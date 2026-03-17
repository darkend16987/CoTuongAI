'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Board, Position, Move, Log, PieceCode } from '@/types/game';
import { fenToBoard } from '@/lib/fenConverter';
import { isLegalMove, isRed, getPieceName, INITIAL_BOARD, findKing, hasLegalMoves } from '@/lib/gameLogic';
import {
    RoomData, RoomPlayer,
    subscribeToRoom, makeRoomMove, resignGame, deleteRoom, getPlayerId
} from '@/lib/roomService';

export type OnlineGamePhase = 'lobby' | 'waiting' | 'playing' | 'ended';

interface UseOnlineGameReturn {
    // Game state
    board: Board;
    selected: Position | null;
    validMoves: Position[];
    lastMove: Move | null;
    logs: Log[];

    // Room state
    phase: OnlineGamePhase;
    room: RoomData | null;
    playerSide: 'red' | 'black' | null;
    isMyTurn: boolean;
    opponentName: string;
    myName: string;

    // Actions
    setRoomId: (id: string) => void;
    roomId: string;
    handleSquareClick: (r: number, c: number) => void;
    resign: () => void;
    leaveRoom: () => void;

    // Connection
    joinedRoomId: string | null;
    setJoinedRoomId: (id: string | null) => void;
    subscribeRoom: (roomId: string, side: 'red' | 'black') => void;
}

export const useOnlineGame = (): UseOnlineGameReturn => {
    const [board, setBoard] = useState<Board>(INITIAL_BOARD);
    const [selected, setSelected] = useState<Position | null>(null);
    const [validMoves, setValidMoves] = useState<Position[]>([]);
    const [lastMove, setLastMove] = useState<Move | null>(null);
    const [logs, setLogs] = useState<Log[]>([]);

    const [phase, setPhase] = useState<OnlineGamePhase>('lobby');
    const [room, setRoom] = useState<RoomData | null>(null);
    const [playerSide, setPlayerSide] = useState<'red' | 'black' | null>(null);
    const [roomId, setRoomId] = useState('');
    const [joinedRoomId, setJoinedRoomId] = useState<string | null>(null);

    const unsubscribeRef = useRef<(() => void) | null>(null);

    const playerId = typeof window !== 'undefined' ? getPlayerId() : '';

    const isMyTurn = room?.turn === playerSide && room?.status === 'playing';

    const opponentName = playerSide === 'red'
        ? room?.players?.black?.name || 'Đang đợi...'
        : room?.players?.red?.name || 'Đang đợi...';

    const myName = playerSide === 'red'
        ? room?.players?.red?.name || ''
        : room?.players?.black?.name || '';

    const addLog = useCallback((log: Log) => {
        setLogs(prev => [{ ...log, timestamp: Date.now() }, ...prev]);
    }, []);

    // Get legal moves for a piece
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

    // Subscribe to room updates
    const subscribeRoom = useCallback((rId: string, side: 'red' | 'black') => {
        // Clean up previous subscription
        if (unsubscribeRef.current) {
            unsubscribeRef.current();
        }

        setPlayerSide(side);
        setJoinedRoomId(rId);

        const unsub = subscribeToRoom(rId, (roomData) => {
            if (!roomData) {
                addLog({ type: 'warning', text: '⚠️ Phòng đã bị xóa.' });
                setPhase('lobby');
                setRoom(null);
                return;
            }

            setRoom(roomData);

            // Parse board from FEN
            const { board: newBoard } = fenToBoard(roomData.board);
            setBoard(newBoard);

            // Update last move
            if (roomData.lastMove) {
                setLastMove({
                    from: { r: roomData.lastMove.fromR, c: roomData.lastMove.fromC },
                    to: { r: roomData.lastMove.toR, c: roomData.lastMove.toC },
                });
            }

            // Update phase
            if (roomData.status === 'waiting') {
                setPhase('waiting');
            } else if (roomData.status === 'playing') {
                setPhase('playing');
            } else if (roomData.status === 'ended') {
                setPhase('ended');
            }

            // Clear selection on opponent move
            setSelected(null);
            setValidMoves([]);
        });

        unsubscribeRef.current = unsub;
    }, [addLog]);

    // Clean up on unmount
    useEffect(() => {
        return () => {
            if (unsubscribeRef.current) {
                unsubscribeRef.current();
            }
        };
    }, []);

    // Handle square click
    const handleSquareClick = useCallback((r: number, c: number) => {
        if (!room || room.status !== 'playing' || room.turn !== playerSide) return;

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
                const newBoard = board.map(row => [...row]) as Board;
                const piece = newBoard[move.from.r][move.from.c];
                const captured = newBoard[move.to.r][move.to.c];
                newBoard[move.to.r][move.to.c] = piece;
                newBoard[move.from.r][move.from.c] = '' as PieceCode;

                // Check for checkmate/king capture
                let winner: 'red' | 'black' | 'draw' | null = null;
                if (captured && captured.toLowerCase() === 'k') {
                    winner = isPlayerRed ? 'red' : 'black';
                } else if (!hasLegalMoves(newBoard, !isPlayerRed)) {
                    winner = isPlayerRed ? 'red' : 'black';
                }

                // Update board locally for responsiveness
                setBoard(newBoard);
                setLastMove(move);
                setSelected(null);
                setValidMoves([]);

                const pName = getPieceName(piece);
                const fromLabel = `${String.fromCharCode(97 + move.from.c)}${9 - move.from.r}`;
                const toLabel = `${String.fromCharCode(97 + move.to.c)}${9 - move.to.r}`;
                addLog({
                    type: 'info',
                    text: `${isPlayerRed ? '🔴' : '⚫'} ${pName} ${fromLabel} → ${toLabel}${captured ? ` (ăn ${getPieceName(captured)})` : ''}`
                });

                // Send to Firebase
                makeRoomMove(
                    room.roomId,
                    playerId,
                    move.from.r, move.from.c,
                    move.to.r, move.to.c,
                    newBoard,
                    isPlayerRed,
                    winner
                );

                if (winner) {
                    addLog({ type: 'success', text: winner === playerSide ? '🎉 Bạn thắng!' : '😞 Bạn thua!' });
                }
            } else {
                // Try selecting a different piece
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
            const piece = board[r][c];
            if (piece && (isPlayerRed ? isRed(piece) : !isRed(piece))) {
                setSelected({ r, c });
                setValidMoves(getMoves(r, c, board));
            }
        }
    }, [room, playerSide, selected, validMoves, board, playerId, addLog, getMoves]);

    // Resign
    const resign = useCallback(() => {
        if (room && playerSide) {
            resignGame(room.roomId, playerSide);
            addLog({ type: 'warning', text: '🏳️ Bạn đã xin thua.' });
        }
    }, [room, playerSide, addLog]);

    // Leave room
    const leaveRoom = useCallback(() => {
        if (unsubscribeRef.current) {
            unsubscribeRef.current();
            unsubscribeRef.current = null;
        }
        if (room?.status === 'waiting' && room.creatorId === playerId) {
            deleteRoom(room.roomId);
        }
        setPhase('lobby');
        setRoom(null);
        setPlayerSide(null);
        setJoinedRoomId(null);
        setSelected(null);
        setValidMoves([]);
        setLastMove(null);
        setLogs([]);
        setBoard(INITIAL_BOARD);
    }, [room, playerId]);

    return {
        board, selected, validMoves, lastMove, logs,
        phase, room, playerSide, isMyTurn, opponentName, myName,
        roomId, setRoomId, handleSquareClick, resign, leaveRoom,
        joinedRoomId, setJoinedRoomId, subscribeRoom,
    };
};
