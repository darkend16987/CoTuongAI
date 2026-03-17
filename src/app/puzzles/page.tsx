'use client';

import React, { useState } from 'react';
import {
    Crown, Swords, Puzzle, Lightbulb, Eye, ChevronRight, CheckCircle2,
    Trophy, RotateCcw, AlertTriangle, Brain, AlertOctagon, TrendingUp,
    Target, MessageCircle, Users
} from 'lucide-react';
import XiangqiBoard from '@/components/XiangqiBoard';
import { usePuzzle } from '@/hooks/usePuzzle';
import { PUZZLES, getPuzzlesByDifficulty, getPuzzleCounts } from '@/lib/puzzles';
import { Puzzle as PuzzleType, PuzzleDifficulty } from '@/types/puzzle';
import { Log } from '@/types/game';
import Link from 'next/link';

const difficultyConfig = {
    easy: { label: 'Dễ', emoji: '⭐', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', count: 0 },
    medium: { label: 'Trung bình', emoji: '⭐⭐', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', count: 0 },
    hard: { label: 'Khó', emoji: '⭐⭐⭐', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', count: 0 },
};

const LogIcon: React.FC<{ type: string }> = ({ type }) => {
    switch (type) {
        case 'warning': return <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />;
        case 'mate': return <AlertOctagon size={14} className="text-red-400 shrink-0 mt-0.5" />;
        case 'hint': return <Lightbulb size={14} className="text-violet-400 shrink-0 mt-0.5" />;
        case 'evaluation': return <TrendingUp size={14} className="text-sky-400 shrink-0 mt-0.5" />;
        case 'success': return <Target size={14} className="text-emerald-400 shrink-0 mt-0.5" />;
        case 'strategy': return <Brain size={14} className="text-gold shrink-0 mt-0.5" />;
        default: return <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0 mt-0.5" />;
    }
};

const getLogStyle = (type: string): string => {
    switch (type) {
        case 'warning': return 'border-l-amber-500/60 bg-amber-500/5';
        case 'mate': return 'border-l-red-500/80 bg-red-500/8';
        case 'success': return 'border-l-emerald-500/60 bg-emerald-500/5';
        case 'hint': return 'border-l-violet-500/60 bg-violet-500/5';
        case 'evaluation': return 'border-l-sky-500/60 bg-sky-500/5';
        case 'strategy': return 'border-l-[var(--gold)]/60 bg-[var(--gold)]/5';
        default: return 'border-l-white/10 bg-white/[0.02]';
    }
};

export default function PuzzlesPage() {
    const [filterDifficulty, setFilterDifficulty] = useState<PuzzleDifficulty>('all');
    const [solvedPuzzles, setSolvedPuzzles] = useState<Set<string>>(new Set());

    const {
        board,
        selected,
        validMoves,
        lastMove,
        logs,
        currentPuzzle,
        moveIndex,
        totalMoves,
        isSolved,
        isFailed,
        hintsRevealed,
        solutionHint,
        loadPuzzle,
        handleSquareClick,
        revealHint,
        resetPuzzle,
        showSolution,
    } = usePuzzle();

    // Combine validMoves with solutionHint target for board display
    const displayValidMoves = solutionHint && !selected
        ? [{ r: solutionHint.to.r, c: solutionHint.to.c }]
        : validMoves;

    // If solutionHint is active and no piece is selected, highlight the source piece
    const displaySelected = solutionHint && !selected
        ? solutionHint.from
        : selected;

    const filteredPuzzles = getPuzzlesByDifficulty(filterDifficulty);
    const counts = getPuzzleCounts();

    const handlePuzzleSelect = (puzzle: PuzzleType) => {
        loadPuzzle(puzzle);
    };

    // Track solved puzzles
    React.useEffect(() => {
        if (isSolved && currentPuzzle) {
            setSolvedPuzzles(prev => { const next = new Set(Array.from(prev)); next.add(currentPuzzle.id); return next; });
        }
    }, [isSolved, currentPuzzle]);

    const playerMoveNumber = Math.floor(moveIndex / 2) + 1;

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
                            <p className="text-[10px] text-[var(--text-muted)] -mt-0.5">Thư viện Cờ Thế</p>
                        </div>
                    </div>

                    <nav className="flex items-center gap-1">
                        <Link href="/" className="nav-tab">
                            <Swords className="w-4 h-4" /> Đấu AI
                        </Link>
                        <div className="nav-tab active">
                            <Puzzle className="w-4 h-4" /> Cờ Thế
                        </div>
                        <Link href="/online" className="nav-tab">
                            <Users className="w-4 h-4" /> Online
                        </Link>
                    </nav>

                    <div className="flex gap-2">
                        {currentPuzzle && (
                            <>
                                <button onClick={revealHint} className="btn-primary" disabled={isSolved || isFailed}>
                                    <Lightbulb size={15} /> Gợi ý
                                </button>
                                <button onClick={resetPuzzle} className="btn-secondary">
                                    <RotateCcw size={15} /> Thử lại
                                </button>
                                {!isSolved && !isFailed && (
                                    <button onClick={showSolution} className="btn-secondary">
                                        <Eye size={15} /> Xem lời giải
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </header>

            <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left: Puzzle List */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Stats */}
                        <div className="glass-card p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <Trophy size={16} className="text-gold" />
                                <span className="text-sm font-semibold text-[var(--text-secondary)]">
                                    Tiến trình: {solvedPuzzles.size}/{PUZZLES.length}
                                </span>
                            </div>
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-gold to-gold-soft rounded-full transition-all duration-500"
                                    style={{ width: `${(solvedPuzzles.size / PUZZLES.length) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Difficulty Filter */}
                        <div className="glass-card p-4">
                            <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">Độ khó</h3>
                            <div className="flex flex-wrap gap-2">
                                {(['all', 'easy', 'medium', 'hard'] as PuzzleDifficulty[]).map(d => (
                                    <button
                                        key={d}
                                        onClick={() => setFilterDifficulty(d)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${filterDifficulty === d
                                            ? 'bg-gold/15 border-gold/25 text-gold'
                                            : 'bg-white/[0.02] border-white/5 text-[var(--text-secondary)] hover:border-gold/15'
                                            }`}
                                    >
                                        {d === 'all' ? `Tất cả (${counts.all})` :
                                            `${difficultyConfig[d].emoji} ${difficultyConfig[d].label} (${counts[d]})`}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Puzzle List */}
                        <div className="glass-card overflow-hidden">
                            <div className="px-4 py-3 border-b border-white/5">
                                <h3 className="text-sm font-semibold text-[var(--text-secondary)]">
                                    Danh sách thế cờ
                                </h3>
                            </div>
                            <div className="max-h-[500px] overflow-y-auto">
                                {filteredPuzzles.map((puzzle) => (
                                    <div
                                        key={puzzle.id}
                                        onClick={() => handlePuzzleSelect(puzzle)}
                                        className={`px-4 py-3 border-b border-white/[0.03] cursor-pointer transition-all hover:bg-white/[0.03] ${currentPuzzle?.id === puzzle.id ? 'bg-gold/5 border-l-2 border-l-gold' : ''
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    {solvedPuzzles.has(puzzle.id) ? (
                                                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                                                    ) : (
                                                        <div className={`w-3.5 h-3.5 rounded-full border ${puzzle.difficulty === 'easy' ? 'border-emerald-500/40' : puzzle.difficulty === 'medium' ? 'border-amber-500/40' : 'border-red-500/40'
                                                            }`} />
                                                    )}
                                                    <span className="text-sm font-medium truncate">
                                                        {puzzle.title}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-[var(--text-muted)] ml-5.5 line-clamp-1">
                                                    {puzzle.category}
                                                </p>
                                            </div>
                                            <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Middle: Board */}
                    <div className="lg:col-span-5 space-y-4">
                        {currentPuzzle ? (
                            <>
                                {/* Progress indicator */}
                                <div className="glass-card p-3 flex items-center justify-between">
                                    <span className="text-sm font-medium">
                                        <span className="text-[var(--text-muted)]">Nước đi</span>{' '}
                                        <span className="text-gold">{playerMoveNumber}</span>
                                        <span className="text-[var(--text-muted)]"> / {totalMoves}</span>
                                    </span>
                                    {isSolved && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                                            <CheckCircle2 size={12} /> Đã giải!
                                        </span>
                                    )}
                                    {isFailed && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-medium border border-amber-500/20">
                                            Đã xem lời giải
                                        </span>
                                    )}
                                </div>

                                <div className="relative flex justify-center">
                                    <XiangqiBoard
                                        board={board}
                                        selected={displaySelected}
                                        lastMove={lastMove}
                                        validMoves={displayValidMoves}
                                        hints={null}
                                        mateThreat={null}
                                        onSquareClick={handleSquareClick}
                                    />

                                    {/* Success overlay */}
                                    {isSolved && (
                                        <div className="absolute inset-0 bg-emerald-900/30 backdrop-blur-sm flex items-center justify-center rounded-xl animate-fade-in">
                                            <div className="glass-card px-8 py-6 text-center glow-gold">
                                                <Trophy size={48} className="text-gold mx-auto mb-3" />
                                                <h3 className="text-xl font-bold text-gradient-gold mb-2">Xuất sắc!</h3>
                                                <p className="text-sm text-[var(--text-secondary)]">
                                                    Bạn đã giải xong thế cờ này.
                                                </p>
                                                <button
                                                    onClick={resetPuzzle}
                                                    className="btn-primary mt-4"
                                                >
                                                    <RotateCcw size={14} /> Thử lại
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="glass-card p-12 text-center">
                                <Puzzle size={64} className="mx-auto mb-4 text-[var(--text-muted)] opacity-30" />
                                <h3 className="text-lg font-semibold mb-2">Chọn một thế cờ</h3>
                                <p className="text-sm text-[var(--text-muted)]">
                                    Chọn thế cờ từ danh sách bên trái để bắt đầu luyện tập.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right: Analysis Panel */}
                    <div className="lg:col-span-4">
                        {currentPuzzle ? (
                            <div className="glass-card overflow-hidden flex flex-col h-full min-h-[400px] max-h-[650px]">
                                {/* Puzzle Info */}
                                <div className="px-4 py-3 border-b border-white/5">
                                    <h3 className="font-semibold text-sm mb-1">{currentPuzzle.title}</h3>
                                    <p className="text-[11px] text-[var(--text-muted)]">{currentPuzzle.description}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${difficultyConfig[currentPuzzle.difficulty].bg} ${difficultyConfig[currentPuzzle.difficulty].color}`}>
                                            {difficultyConfig[currentPuzzle.difficulty].emoji} {difficultyConfig[currentPuzzle.difficulty].label}
                                        </span>
                                        <span className="text-[10px] text-[var(--text-muted)]">{currentPuzzle.category}</span>
                                    </div>
                                </div>

                                {/* Hint Status */}
                                <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                                    <span className="text-[11px] text-[var(--text-muted)]">
                                        Gợi ý: {hintsRevealed}/{currentPuzzle.hints.length}
                                    </span>
                                    <div className="flex gap-1">
                                        {currentPuzzle.hints.map((_, idx) => (
                                            <div
                                                key={idx}
                                                className={`w-2 h-2 rounded-full transition-all ${idx < hintsRevealed ? 'bg-violet-400' : 'bg-white/10'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Logs */}
                                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                    {logs.length === 0 ? (
                                        <div className="text-center text-[var(--text-muted)] py-8 text-sm">
                                            <Puzzle size={32} className="mx-auto mb-3 opacity-30" />
                                            <p className="italic opacity-70">Đang chờ nước đi...</p>
                                        </div>
                                    ) : (
                                        [...logs].reverse().map((log, idx) => (
                                            <div
                                                key={idx}
                                                className={`text-[13px] p-2.5 rounded-lg border-l-2 animate-fade-in ${getLogStyle(log.type)}`}
                                            >
                                                <div className="flex gap-2">
                                                    <LogIcon type={log.type} />
                                                    <p className="leading-relaxed text-[var(--text-primary)]">
                                                        {log.text}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="glass-card p-8 text-center">
                                <MessageCircle size={32} className="mx-auto mb-3 text-[var(--text-muted)] opacity-30" />
                                <p className="text-sm text-[var(--text-muted)]">
                                    Phân tích sẽ hiển thị khi bạn chọn thế cờ.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
