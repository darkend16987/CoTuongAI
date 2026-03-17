'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Crown, Swords, Puzzle, Users, Copy, CheckCircle2, ArrowLeft,
    LogOut, Flag, Wifi, WifiOff, Clock, ChevronRight, Gamepad2,
    UserPlus, Dice6, Hand, Brain, AlertTriangle, AlertOctagon,
    TrendingUp, Target, MessageCircle, Lightbulb
} from 'lucide-react';
import XiangqiBoard from '@/components/XiangqiBoard';
import { useOnlineGame, OnlineGamePhase } from '@/hooks/useOnlineGame';
import {
    createRoom, joinRoom, getStoredPlayerName, savePlayerName
} from '@/lib/roomService';
import { Log } from '@/types/game';
import Link from 'next/link';

// Log styling (shared with puzzles page)
const LogIcon: React.FC<{ type: string }> = ({ type }) => {
    switch (type) {
        case 'warning': return <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />;
        case 'mate': return <AlertOctagon size={14} className="text-red-400 shrink-0 mt-0.5" />;
        case 'hint': return <Lightbulb size={14} className="text-violet-400 shrink-0 mt-0.5" />;
        case 'success': return <Target size={14} className="text-emerald-400 shrink-0 mt-0.5" />;
        case 'strategy': return <Brain size={14} className="text-gold shrink-0 mt-0.5" />;
        default: return <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0 mt-0.5" />;
    }
};

const getLogStyle = (type: string): string => {
    switch (type) {
        case 'warning': return 'border-l-amber-500/60 bg-amber-500/5';
        case 'success': return 'border-l-emerald-500/60 bg-emerald-500/5';
        case 'hint': return 'border-l-violet-500/60 bg-violet-500/5';
        default: return 'border-l-white/10 bg-white/[0.02]';
    }
};

export default function OnlinePage() {
    const game = useOnlineGame();
    const [playerName, setPlayerName] = useState(getStoredPlayerName() || '');
    const [joinCode, setJoinCode] = useState('');
    const [sideSelection, setSideSelection] = useState<'random' | 'creator_chooses'>('random');
    const [creatorSide, setCreatorSide] = useState<'red' | 'black'>('red');
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [game.logs]);

    // Create room handler
    const handleCreate = async () => {
        if (!playerName.trim()) { setError('Vui lòng nhập tên!'); return; }
        setError('');
        setIsCreating(true);
        savePlayerName(playerName.trim());

        try {
            const roomId = await createRoom(
                playerName.trim(),
                sideSelection,
                sideSelection === 'creator_chooses' ? creatorSide : null
            );
            game.subscribeRoom(roomId, sideSelection === 'random'
                ? (Math.random() < 0.5 ? 'red' : 'black')
                : creatorSide
            );
        } catch (err) {
            setError('Không thể tạo phòng. Kiểm tra kết nối mạng.');
        }
        setIsCreating(false);
    };

    // Join room handler
    const handleJoin = async () => {
        if (!playerName.trim()) { setError('Vui lòng nhập tên!'); return; }
        if (!joinCode.trim()) { setError('Vui lòng nhập mã phòng!'); return; }
        setError('');
        setIsJoining(true);
        savePlayerName(playerName.trim());

        try {
            const result = await joinRoom(joinCode.trim().toUpperCase(), playerName.trim());
            if (result.success && result.playerSide) {
                game.subscribeRoom(joinCode.trim().toUpperCase(), result.playerSide);
            } else {
                setError(result.error || 'Không thể vào phòng.');
            }
        } catch (err) {
            setError('Không thể vào phòng. Kiểm tra kết nối mạng.');
        }
        setIsJoining(false);
    };

    // Copy room code
    const handleCopy = () => {
        if (game.joinedRoomId) {
            navigator.clipboard.writeText(game.joinedRoomId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    // Confirm resign
    const handleResign = () => {
        if (confirm('Bạn có chắc muốn xin thua?')) {
            game.resign();
        }
    };

    return (
        <main className="min-h-screen">
            {/* Header */}
            <header className="border-b border-white/5 bg-dark-primary/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold to-gold-soft flex items-center justify-center">
                            <Crown className="w-5 h-5 text-dark-primary" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gradient-gold tracking-tight">
                                Cờ Tướng AI
                            </h1>
                            <p className="text-[10px] text-[var(--text-muted)] -mt-0.5">Học cờ cùng Trí tuệ Nhân tạo</p>
                        </div>
                    </div>

                    <nav className="flex items-center gap-1">
                        <Link href="/" className="nav-tab">
                            <Swords className="w-4 h-4" /> Đấu AI
                        </Link>
                        <Link href="/puzzles" className="nav-tab">
                            <Puzzle className="w-4 h-4" /> Cờ Thế
                        </Link>
                        <div className="nav-tab active">
                            <Users className="w-4 h-4" /> Online
                        </div>
                    </nav>
                </div>
            </header>

            <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
                {game.phase === 'lobby' && (
                    <LobbyView
                        playerName={playerName}
                        setPlayerName={setPlayerName}
                        joinCode={joinCode}
                        setJoinCode={setJoinCode}
                        sideSelection={sideSelection}
                        setSideSelection={setSideSelection}
                        creatorSide={creatorSide}
                        setCreatorSide={setCreatorSide}
                        error={error}
                        isCreating={isCreating}
                        isJoining={isJoining}
                        onCreateRoom={handleCreate}
                        onJoinRoom={handleJoin}
                    />
                )}

                {game.phase === 'waiting' && (
                    <WaitingView
                        roomId={game.joinedRoomId || ''}
                        playerSide={game.playerSide}
                        copied={copied}
                        onCopy={handleCopy}
                        onLeave={game.leaveRoom}
                    />
                )}

                {(game.phase === 'playing' || game.phase === 'ended') && (
                    <GameView
                        game={game}
                        logsEndRef={logsEndRef}
                        onResign={handleResign}
                        onLeave={game.leaveRoom}
                    />
                )}
            </div>
        </main>
    );
}

// ============ LOBBY VIEW ============
interface LobbyProps {
    playerName: string;
    setPlayerName: (v: string) => void;
    joinCode: string;
    setJoinCode: (v: string) => void;
    sideSelection: 'random' | 'creator_chooses';
    setSideSelection: (v: 'random' | 'creator_chooses') => void;
    creatorSide: 'red' | 'black';
    setCreatorSide: (v: 'red' | 'black') => void;
    error: string;
    isCreating: boolean;
    isJoining: boolean;
    onCreateRoom: () => void;
    onJoinRoom: () => void;
}

function LobbyView(props: LobbyProps) {
    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Hero */}
            <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-gold/20 to-gold-soft/10 border border-gold/20 mb-4">
                    <Gamepad2 className="w-10 h-10 text-gold" />
                </div>
                <h2 className="text-2xl font-bold text-gradient-gold mb-2">Đấu Online</h2>
                <p className="text-[var(--text-muted)] text-sm">Tạo phòng hoặc nhập mã để chơi với bạn bè</p>
            </div>

            {/* Player Name */}
            <div className="glass-card p-5">
                <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">
                    Tên người chơi
                </label>
                <input
                    type="text"
                    value={props.playerName}
                    onChange={e => props.setPlayerName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    maxLength={20}
                    className="w-full px-4 py-3 rounded-xl bg-dark-tertiary border border-white/5 text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-gold/30 focus:ring-1 focus:ring-gold/20 transition-all"
                />
            </div>

            {/* Error */}
            {props.error && (
                <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                    <AlertTriangle size={16} /> {props.error}
                </div>
            )}

            {/* Two panels: Create or Join */}
            <div className="grid md:grid-cols-2 gap-4">
                {/* Create Room */}
                <div className="glass-card p-5 space-y-4">
                    <div className="flex items-center gap-2 text-gold font-semibold">
                        <UserPlus size={18} /> Tạo phòng mới
                    </div>

                    <div>
                        <label className="text-xs text-[var(--text-muted)] block mb-2">Chọn bên</label>
                        <div className="flex gap-2">
                            <button
                                onClick={() => props.setSideSelection('random')}
                                className={`flex-1 px-3 py-2.5 rounded-lg text-xs font-medium border transition-all flex items-center justify-center gap-1.5 ${
                                    props.sideSelection === 'random'
                                        ? 'bg-gold/15 border-gold/25 text-gold'
                                        : 'bg-white/[0.02] border-white/5 text-[var(--text-secondary)] hover:border-gold/15'
                                }`}
                            >
                                <Dice6 size={14} /> Ngẫu nhiên
                            </button>
                            <button
                                onClick={() => props.setSideSelection('creator_chooses')}
                                className={`flex-1 px-3 py-2.5 rounded-lg text-xs font-medium border transition-all flex items-center justify-center gap-1.5 ${
                                    props.sideSelection === 'creator_chooses'
                                        ? 'bg-gold/15 border-gold/25 text-gold'
                                        : 'bg-white/[0.02] border-white/5 text-[var(--text-secondary)] hover:border-gold/15'
                                }`}
                            >
                                <Hand size={14} /> Tự chọn
                            </button>
                        </div>
                    </div>

                    {props.sideSelection === 'creator_chooses' && (
                        <div className="flex gap-2">
                            <button
                                onClick={() => props.setCreatorSide('red')}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-medium border transition-all ${
                                    props.creatorSide === 'red'
                                        ? 'bg-red-500/15 border-red-500/25 text-red-400'
                                        : 'bg-white/[0.02] border-white/5 text-[var(--text-secondary)]'
                                }`}
                            >
                                🔴 Quân Đỏ (Đi trước)
                            </button>
                            <button
                                onClick={() => props.setCreatorSide('black')}
                                className={`flex-1 py-2.5 rounded-lg text-xs font-medium border transition-all ${
                                    props.creatorSide === 'black'
                                        ? 'bg-slate-500/15 border-slate-500/25 text-slate-300'
                                        : 'bg-white/[0.02] border-white/5 text-[var(--text-secondary)]'
                                }`}
                            >
                                ⚫ Quân Đen (Đi sau)
                            </button>
                        </div>
                    )}

                    <button
                        onClick={props.onCreateRoom}
                        disabled={props.isCreating || !props.playerName.trim()}
                        className="w-full btn-primary py-3 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {props.isCreating ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-dark-primary/30 border-t-dark-primary rounded-full animate-spin" />
                                Đang tạo...
                            </span>
                        ) : (
                            'Tạo phòng'
                        )}
                    </button>
                </div>

                {/* Join Room */}
                <div className="glass-card p-5 space-y-4">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <LogOut size={18} /> Vào phòng
                    </div>

                    <div>
                        <label className="text-xs text-[var(--text-muted)] block mb-2">Mã phòng</label>
                        <input
                            type="text"
                            value={props.joinCode}
                            onChange={e => props.setJoinCode(e.target.value.toUpperCase())}
                            placeholder="Nhập mã 6 ký tự..."
                            maxLength={6}
                            className="w-full px-4 py-3 rounded-xl bg-dark-tertiary border border-white/5 text-white text-center text-lg font-mono tracking-[0.3em] uppercase placeholder-[var(--text-muted)] placeholder:text-sm placeholder:tracking-normal focus:outline-none focus:border-emerald-500/30 focus:ring-1 focus:ring-emerald-500/20 transition-all"
                        />
                    </div>

                    <button
                        onClick={props.onJoinRoom}
                        disabled={props.isJoining || !props.playerName.trim() || props.joinCode.length < 6}
                        className="w-full py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-500 hover:to-emerald-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {props.isJoining ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Đang vào...
                            </span>
                        ) : (
                            'Vào phòng'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ============ WAITING VIEW ============
interface WaitingProps {
    roomId: string;
    playerSide: 'red' | 'black' | null;
    copied: boolean;
    onCopy: () => void;
    onLeave: () => void;
}

function WaitingView(props: WaitingProps) {
    return (
        <div className="max-w-lg mx-auto text-center space-y-6 py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-gold/20 to-gold-soft/10 border border-gold/20 mb-4">
                <Clock className="w-10 h-10 text-gold animate-pulse" />
            </div>
            <h2 className="text-xl font-bold text-white">Đang đợi đối thủ...</h2>
            <p className="text-[var(--text-muted)] text-sm">Chia sẻ mã phòng cho bạn bè để bắt đầu trận đấu</p>

            {/* Room Code */}
            <div className="glass-card p-6 space-y-3">
                <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Mã phòng</p>
                <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl font-mono font-bold text-gold tracking-[0.4em]">
                        {props.roomId}
                    </span>
                    <button
                        onClick={props.onCopy}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
                        title="Sao chép mã"
                    >
                        {props.copied ? <CheckCircle2 size={18} className="text-emerald-400" /> : <Copy size={18} className="text-[var(--text-muted)]" />}
                    </button>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                    Bạn chơi {props.playerSide === 'red' ? '🔴 Quân Đỏ (Đi trước)' : '⚫ Quân Đen (Đi sau)'}
                </p>
            </div>

            <button onClick={props.onLeave} className="btn-secondary text-sm">
                <ArrowLeft size={15} /> Rời phòng
            </button>
        </div>
    );
}

// ============ GAME VIEW ============
interface GameViewProps {
    game: ReturnType<typeof useOnlineGame>;
    logsEndRef: React.RefObject<HTMLDivElement>;
    onResign: () => void;
    onLeave: () => void;
}

function GameView({ game, logsEndRef, onResign, onLeave }: GameViewProps) {
    const isEnded = game.phase === 'ended';
    const didIWin = game.room?.winner === game.playerSide;
    const isDraw = game.room?.winner === 'draw';

    return (
        <div className="grid lg:grid-cols-12 gap-4">
            {/* Left: Player Info */}
            <div className="lg:col-span-3 space-y-3">
                {/* My info */}
                <div className={`glass-card p-4 border ${game.isMyTurn ? 'border-gold/30 glow-gold' : 'border-white/5'}`}>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Bạn</span>
                        {game.isMyTurn && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-gold/15 text-gold rounded-full border border-gold/20">
                                Lượt bạn
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xl">{game.playerSide === 'red' ? '🔴' : '⚫'}</span>
                        <div>
                            <p className="font-semibold text-sm">{game.myName}</p>
                            <p className="text-[10px] text-[var(--text-muted)]">
                                {game.playerSide === 'red' ? 'Quân Đỏ' : 'Quân Đen'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Opponent info */}
                <div className={`glass-card p-4 border ${!game.isMyTurn && !isEnded ? 'border-emerald-500/30' : 'border-white/5'}`}>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Đối thủ</span>
                        {!game.isMyTurn && !isEnded && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 rounded-full border border-emerald-500/20">
                                Lượt đi
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xl">{game.playerSide === 'red' ? '⚫' : '🔴'}</span>
                        <div>
                            <p className="font-semibold text-sm">{game.opponentName}</p>
                            <p className="text-[10px] text-[var(--text-muted)]">
                                {game.playerSide === 'red' ? 'Quân Đen' : 'Quân Đỏ'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Room code */}
                <div className="glass-card p-3 flex items-center justify-between">
                    <span className="text-xs text-[var(--text-muted)]">Phòng:</span>
                    <span className="font-mono text-xs text-gold tracking-wider">{game.joinedRoomId}</span>
                </div>

                {/* Actions */}
                <div className="space-y-2">
                    {!isEnded && (
                        <button onClick={onResign} className="w-full btn-secondary text-xs py-2.5 text-amber-400 border-amber-500/20 hover:bg-amber-500/10">
                            <Flag size={13} /> Xin thua
                        </button>
                    )}
                    <button onClick={onLeave} className="w-full btn-secondary text-xs py-2.5">
                        <ArrowLeft size={13} /> {isEnded ? 'Về sảnh' : 'Rời phòng'}
                    </button>
                </div>
            </div>

            {/* Center: Board */}
            <div className="lg:col-span-5 space-y-3">
                {/* Game result overlay */}
                {isEnded && (
                    <div className={`glass-card p-4 text-center ${didIWin ? 'border-emerald-500/30' : isDraw ? 'border-amber-500/30' : 'border-red-500/30'}`}>
                        <span className="text-2xl mb-1">{didIWin ? '🏆' : isDraw ? '🤝' : '😞'}</span>
                        <p className={`font-bold text-lg ${didIWin ? 'text-emerald-400' : isDraw ? 'text-amber-400' : 'text-red-400'}`}>
                            {didIWin ? 'Bạn thắng!' : isDraw ? 'Hòa cờ!' : 'Bạn thua!'}
                        </p>
                    </div>
                )}

                {/* Turn indicator */}
                {!isEnded && (
                    <div className={`glass-card p-3 text-center text-sm font-medium ${
                        game.isMyTurn
                            ? 'border-gold/30 text-gold bg-gold/5'
                            : 'text-[var(--text-muted)]'
                    }`}>
                        {game.isMyTurn ? '🎯 Lượt của bạn — Hãy đi nước cờ!' : '⏳ Đang đợi đối thủ...'}
                    </div>
                )}

                <div className="relative flex justify-center">
                    <XiangqiBoard
                        board={game.board}
                        selected={game.selected}
                        lastMove={game.lastMove}
                        validMoves={game.validMoves}
                        hints={null}
                        mateThreat={null}
                        onSquareClick={game.handleSquareClick}
                    />
                </div>
            </div>

            {/* Right: Move Log */}
            <div className="lg:col-span-4 space-y-3">
                <div className="glass-card overflow-hidden">
                    <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            <MessageCircle size={14} className="text-gold" /> Nhật ký trận đấu
                        </h3>
                        <Wifi size={14} className="text-emerald-400" />
                    </div>
                    <div className="max-h-[500px] overflow-y-auto p-3 space-y-1.5">
                        {game.logs.length === 0 ? (
                            <p className="text-xs text-[var(--text-muted)] text-center py-8">
                                Trận đấu bắt đầu — đi nước cờ đầu tiên!
                            </p>
                        ) : (
                            game.logs.slice().reverse().map((log, i) => (
                                <div
                                    key={i}
                                    className={`flex gap-2 px-3 py-2 rounded-lg border-l-2 text-xs ${getLogStyle(log.type)}`}
                                >
                                    <LogIcon type={log.type} />
                                    <span className="text-[var(--text-secondary)] leading-relaxed">
                                        {log.text}
                                    </span>
                                </div>
                            ))
                        )}
                        <div ref={logsEndRef} />
                    </div>
                </div>
            </div>
        </div>
    );
}
