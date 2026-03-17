import { db } from './firebaseConfig';
import {
    ref, set, get, update, onValue, remove, push,
    serverTimestamp, onDisconnect, DatabaseReference
} from 'firebase/database';
import { boardToFen } from './fenConverter';
import { INITIAL_BOARD } from './gameLogic';
import { Board } from '@/types/game';

// ============ Types ============

export interface RoomPlayer {
    id: string;
    name: string;
    joinedAt: number;
}

export interface RoomData {
    roomId: string;
    status: 'waiting' | 'playing' | 'ended';
    createdAt: object; // serverTimestamp
    sideSelection: 'random' | 'creator_chooses';
    creatorSide: 'red' | 'black' | null;
    players: {
        red: RoomPlayer | null;
        black: RoomPlayer | null;
    };
    board: string; // FEN
    turn: 'red' | 'black';
    lastMove: { fromR: number; fromC: number; toR: number; toC: number } | null;
    moveHistory: string[];
    winner: 'red' | 'black' | 'draw' | null;
    creatorId: string;
}

// ============ Utilities ============

/** Generate a 6-character room code */
function generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I,O,0,1 to avoid confusion
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
}

/** Get or create a unique player ID stored in sessionStorage */
export function getPlayerId(): string {
    if (typeof window === 'undefined') return '';
    let id = sessionStorage.getItem('cotuong_player_id');
    if (!id) {
        id = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
        sessionStorage.setItem('cotuong_player_id', id);
    }
    return id;
}

/** Get stored player name */
export function getStoredPlayerName(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('cotuong_player_name') || '';
}

/** Save player name */
export function savePlayerName(name: string): void {
    if (typeof window !== 'undefined') {
        localStorage.setItem('cotuong_player_name', name);
    }
}

// ============ Room Operations ============

/** Create a new room */
export async function createRoom(
    playerName: string,
    sideSelection: 'random' | 'creator_chooses',
    creatorSide: 'red' | 'black' | null
): Promise<string> {
    const playerId = getPlayerId();
    const roomId = generateRoomCode();

    // Determine sides
    let finalCreatorSide = creatorSide;
    if (sideSelection === 'random') {
        finalCreatorSide = Math.random() < 0.5 ? 'red' : 'black';
    }

    const creatorPlayer: RoomPlayer = {
        id: playerId,
        name: playerName,
        joinedAt: Date.now(),
    };

    const roomData: Partial<RoomData> = {
        roomId,
        status: 'waiting',
        createdAt: serverTimestamp(),
        sideSelection,
        creatorSide: finalCreatorSide,
        players: {
            red: finalCreatorSide === 'red' ? creatorPlayer : null,
            black: finalCreatorSide === 'black' ? creatorPlayer : null,
        },
        board: boardToFen(INITIAL_BOARD, true),
        turn: 'red',
        lastMove: null,
        moveHistory: [],
        winner: null,
        creatorId: playerId,
    };

    await set(ref(db, `rooms/${roomId}`), roomData);

    // Set up disconnect cleanup — remove room if creator leaves while waiting
    const roomRef = ref(db, `rooms/${roomId}`);
    onDisconnect(ref(db, `rooms/${roomId}/status`)).set('ended');

    return roomId;
}

/** Join an existing room */
export async function joinRoom(roomId: string, playerName: string): Promise<{
    success: boolean;
    error?: string;
    playerSide?: 'red' | 'black';
}> {
    const playerId = getPlayerId();
    const roomRef = ref(db, `rooms/${roomId}`);
    const snapshot = await get(roomRef);

    if (!snapshot.exists()) {
        return { success: false, error: 'Phòng không tồn tại. Kiểm tra lại mã phòng.' };
    }

    const room = snapshot.val() as RoomData;

    if (room.status !== 'waiting') {
        return { success: false, error: 'Phòng này đã bắt đầu hoặc kết thúc.' };
    }

    // Check if player is already in the room (rejoin)
    if (room.players.red?.id === playerId || room.players.black?.id === playerId) {
        const side = room.players.red?.id === playerId ? 'red' : 'black';
        return { success: true, playerSide: side };
    }

    // Find the empty slot
    const joinerSide: 'red' | 'black' = room.players.red ? 'black' : 'red';

    const joinerPlayer: RoomPlayer = {
        id: playerId,
        name: playerName,
        joinedAt: Date.now(),
    };

    await update(roomRef, {
        [`players/${joinerSide}`]: joinerPlayer,
        status: 'playing',
    });

    return { success: true, playerSide: joinerSide };
}

/** Subscribe to room changes */
export function subscribeToRoom(
    roomId: string,
    callback: (room: RoomData | null) => void
): () => void {
    const roomRef = ref(db, `rooms/${roomId}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.val() as RoomData);
        } else {
            callback(null);
        }
    });
    return unsubscribe;
}

/** Make a move in the room */
export async function makeRoomMove(
    roomId: string,
    playerId: string,
    fromR: number,
    fromC: number,
    toR: number,
    toC: number,
    newBoard: Board,
    isRedTurn: boolean,
    winner: 'red' | 'black' | 'draw' | null
): Promise<void> {
    const roomRef = ref(db, `rooms/${roomId}`);
    const uci = `${String.fromCharCode(97 + fromC)}${9 - fromR}${String.fromCharCode(97 + toC)}${9 - toR}`;

    const updates: Record<string, unknown> = {
        board: boardToFen(newBoard, !isRedTurn),
        turn: isRedTurn ? 'black' : 'red',
        lastMove: { fromR, fromC, toR, toC },
        [`moveHistory/${Date.now()}`]: uci,
    };

    if (winner) {
        updates.winner = winner;
        updates.status = 'ended';
    }

    await update(roomRef, updates);
}

/** Resign from the game */
export async function resignGame(roomId: string, playerSide: 'red' | 'black'): Promise<void> {
    const roomRef = ref(db, `rooms/${roomId}`);
    await update(roomRef, {
        winner: playerSide === 'red' ? 'black' : 'red',
        status: 'ended',
    });
}

/** Delete a room */
export async function deleteRoom(roomId: string): Promise<void> {
    await remove(ref(db, `rooms/${roomId}`));
}
