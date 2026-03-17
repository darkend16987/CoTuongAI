'use client';

import React, { useState } from 'react';
import { BookOpen, RefreshCw, Skull, Brain, Zap, Shield, Lightbulb, Activity, RotateCcw, Swords, Puzzle, Crown, Users } from 'lucide-react';
import XiangqiBoard from '@/components/XiangqiBoard';
import MentorPanel from '@/components/MentorPanel';
import { Personality } from '@/types/game';
import { useGame } from '@/hooks/useGame';
import Link from 'next/link';

// AI Personalities
const AI_PERSONALITIES: Record<string, Personality> = {
    PATIENT: {
        id: 'patient',
        name: 'Thầy Từ Tốn',
        desc: 'Giải thích chậm, cho phép đi lại.',
        depth: 5,
        icon: <Shield className="w-4 h-4" />
    },
    STRICT: {
        id: 'strict',
        name: 'Thầy Nghiêm Khắc',
        desc: 'Bắt lỗi gắt, cảnh báo blunder.',
        depth: 10,
        icon: <Zap className="w-4 h-4" />
    },
    MASTER: {
        id: 'master',
        name: 'Đại Sư',
        desc: 'Phân tích sâu, chiến thuật cao.',
        depth: 15,
        icon: <Brain className="w-4 h-4" />
    },
};

export default function Home() {
    const [personality, setPersonality] = useState<Personality>(AI_PERSONALITIES.PATIENT);

    const {
        board,
        turn,
        selected,
        validMoves,
        lastMove,
        logs,
        mateThreat,
        analyzing,
        engineReady,
        evaluation,
        hints,
        canUndo,
        handleSquareClick,
        resetGame,
        getHint,
        undoMove,
        setPersonality: updatePersonality
    } = useGame(personality);

    const handlePersonalityChange = (p: Personality) => {
        setPersonality(p);
        updatePersonality(p);
    };

    // Evaluation bar percentage (-1000 to +1000 -> 0% to 100%)
    const evalPercentage = evaluation !== null
        ? Math.min(100, Math.max(0, 50 + (evaluation / 20)))
        : 50;

    const evalLabel = evaluation !== null
        ? evaluation > 200 ? 'Đỏ ưu thế' : evaluation < -200 ? 'Đen ưu thế' : 'Cân bằng'
        : 'Đang phân tích...';

    return (
        <main className="min-h-screen">
            {/* Header */}
            <header className="border-b border-white/5 bg-dark-primary/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
                    {/* Logo */}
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

                    {/* Navigation */}
                    <nav className="flex items-center gap-1">
                        <div className="nav-tab active">
                            <Swords className="w-4 h-4" /> Đấu AI
                        </div>
                        <Link href="/puzzles" className="nav-tab">
                            <Puzzle className="w-4 h-4" /> Cờ Thế
                        </Link>
                        <Link href="/online" className="nav-tab">
                            <Users className="w-4 h-4" /> Online
                        </Link>
                    </nav>

                    {/* Actions */}
                    <div className="flex gap-2">
                        {canUndo && (
                            <button onClick={undoMove} className="btn-secondary">
                                <RotateCcw size={15} /> Đi lại
                            </button>
                        )}

                        <button
                            onClick={getHint}
                            disabled={analyzing || turn !== 'red' || !engineReady}
                            className="btn-primary"
                        >
                            <Lightbulb size={15} /> Gợi ý
                        </button>

                        <button onClick={resetGame} className="btn-secondary">
                            <RefreshCw size={15} /> Ván mới
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left: Board Section */}
                    <div className="lg:col-span-8 space-y-4">
                        {/* Evaluation Bar */}
                        {engineReady && evaluation !== null && (
                            <div className="glass-card p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-2">
                                        <Activity size={14} className="text-gold" />
                                        Đánh giá thế cờ
                                    </span>
                                    <span className={`text-sm font-bold font-mono ${evaluation > 200 ? 'text-red-400' : evaluation < -200 ? 'text-slate-300' : 'text-gold'}`}>
                                        {evaluation > 0 ? '+' : ''}{evaluation}
                                    </span>
                                </div>
                                <div className="relative h-5 eval-bar-track rounded-full overflow-hidden">
                                    <div
                                        className="absolute top-0 left-0 h-full eval-bar-fill rounded-full"
                                        style={{ width: `${evalPercentage}%` }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-[10px] font-semibold text-white/90 drop-shadow">
                                            {evalLabel}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Board */}
                        <div className="relative flex justify-center">
                            <XiangqiBoard
                                board={board}
                                selected={selected}
                                lastMove={lastMove}
                                validMoves={validMoves}
                                hints={hints}
                                mateThreat={mateThreat}
                                onSquareClick={handleSquareClick}
                            />

                            {/* Mate Threat Alert */}
                            {mateThreat && (
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-xl shadow-2xl animate-bounce flex items-center gap-2 border border-white/20 z-20 whitespace-nowrap glow-crimson">
                                    <Skull size={24} />
                                    <span className="font-bold">
                                        NGUY HIỂM! CHIẾU BÍ TRONG {mateThreat.moves} NƯỚC
                                    </span>
                                </div>
                            )}

                            {/* Analyzing Overlay */}
                            {analyzing && (
                                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center rounded-xl">
                                    <div className="glass-card px-6 py-4 flex items-center gap-3 glow-gold">
                                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-gold border-t-transparent"></div>
                                        <span className="font-medium text-sm">
                                            {turn === 'red' ? 'Đang phân tích...' : 'AI đang suy nghĩ...'}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Engine Not Ready */}
                            {!engineReady && (
                                <div className="absolute inset-0 bg-dark-primary/90 backdrop-blur-md flex items-center justify-center rounded-xl">
                                    <div className="glass-card px-8 py-6 text-center max-w-sm glow-gold">
                                        <div className="animate-spin rounded-full h-10 w-10 border-2 border-gold border-t-transparent mx-auto mb-4"></div>
                                        <h3 className="font-bold text-lg mb-2 text-gradient-gold">Đang khởi động AI...</h3>
                                        <p className="text-sm text-[var(--text-secondary)]">
                                            Engine đang được tải. Vui lòng đợi trong giây lát.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Turn Indicator */}
                        <div className="glass-card p-3 text-center">
                            <span className={`inline-flex items-center gap-2 px-5 py-2 rounded-full font-medium text-sm transition-all duration-300 ${turn === 'red'
                                    ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                                    : 'bg-slate-500/15 text-slate-300 border border-slate-500/20'
                                }`}>
                                <span className={`w-2.5 h-2.5 rounded-full ${turn === 'red' ? 'bg-red-500 animate-pulse' : 'bg-slate-400 animate-pulse'}`}></span>
                                {turn === 'red' ? 'Lượt của bạn' : 'Lượt của AI'}
                            </span>
                        </div>
                    </div>

                    {/* Right: Mentor Panel */}
                    <div className="lg:col-span-4 h-full">
                        <MentorPanel
                            logs={logs}
                            personality={personality}
                            setPersonality={handlePersonalityChange}
                            personalities={AI_PERSONALITIES}
                        />
                    </div>
                </div>
            </div>
        </main>
    );
}