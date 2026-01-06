'use client';

import React, { useState } from 'react';
import { BookOpen, RefreshCw, Skull, Brain, Zap, Shield, Lightbulb, Activity, RotateCcw } from 'lucide-react';
import XiangqiBoard from '@/components/XiangqiBoard';
import MentorPanel from '@/components/MentorPanel';
import { Personality } from '@/types/game';
import { useGame } from '@/hooks/useGame';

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

    return (
        <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto bg-stone-100">
            {/* Header */}
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2 text-stone-800">
                    <BookOpen className="text-red-700" />
                    Xiangqi Master
                    <span className="text-xs bg-indigo-100 text-indigo-800 px-2 rounded-full">
                        Phase 2
                    </span>
                </h1>

                <div className="flex gap-2">
                    {canUndo && (
                        <button
                            onClick={undoMove}
                            className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded shadow hover:bg-amber-600 transition-colors"
                        >
                            <RotateCcw size={16} /> Đi lại
                        </button>
                    )}

                    <button
                        onClick={getHint}
                        disabled={analyzing || turn !== 'red' || !engineReady}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded shadow hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Lightbulb size={16} /> Gợi ý
                    </button>

                    <button
                        onClick={resetGame}
                        className="flex gap-2 px-4 py-2 bg-white border rounded shadow hover:bg-stone-50 text-stone-700 transition-colors"
                    >
                        <RefreshCw size={16} /> Ván mới
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Board Section */}
                <div className="lg:col-span-8 space-y-4">
                    {/* Evaluation Bar */}
                    {engineReady && evaluation !== null && (
                        <div className="bg-white p-4 rounded-lg shadow">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-stone-600 flex items-center gap-2">
                                    <Activity size={16} className="text-indigo-600" />
                                    Đánh giá thế cờ
                                </span>
                                <span className={`text-sm font-bold ${evaluation > 200 ? 'text-red-600' : evaluation < -200 ? 'text-stone-700' : 'text-amber-600'}`}>
                                    {evaluation > 0 ? '+' : ''}{evaluation}
                                </span>
                            </div>
                            <div className="relative h-6 bg-stone-200 rounded-full overflow-hidden">
                                <div
                                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-stone-700 to-red-600 transition-all duration-500"
                                    style={{ width: `${evalPercentage}%` }}
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-medium text-white mix-blend-difference">
                                        {evaluation > 200 ? 'Đỏ ưu thế' : evaluation < -200 ? 'Đen ưu thế' : 'Cân bằng'}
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
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-xl animate-bounce flex items-center gap-2 border-2 border-white z-20 whitespace-nowrap">
                                <Skull size={24} />
                                <span className="font-bold">
                                    NGUY HIỂM! CHIẾU BÍ TRONG {mateThreat.moves} NƯỚC
                                </span>
                            </div>
                        )}

                        {/* Analyzing Overlay */}
                        {analyzing && (
                            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center rounded-lg">
                                <div className="bg-white px-6 py-4 rounded-lg shadow-xl flex items-center gap-3">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                                    <span className="font-medium text-stone-700">
                                        {turn === 'red' ? 'Bạn đang suy nghĩ...' : 'AI đang tính toán...'}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Engine Not Ready */}
                        {!engineReady && (
                            <div className="absolute inset-0 bg-stone-900/80 backdrop-blur-sm flex items-center justify-center rounded-lg">
                                <div className="bg-white px-8 py-6 rounded-lg shadow-xl text-center max-w-sm">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                                    <h3 className="font-bold text-lg mb-2">Đang khởi động AI...</h3>
                                    <p className="text-sm text-stone-600">
                                        Fairy-Stockfish đang được load. Vui lòng đợi trong giây lát.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Turn Indicator */}
                    <div className="bg-white p-4 rounded-lg shadow text-center">
                        <span className={`inline-block px-4 py-2 rounded-full font-medium ${turn === 'red'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-stone-200 text-stone-800'
                            }`}>
                            {turn === 'red' ? '🔴 Lượt của bạn' : '⚫ Lượt của AI'}
                        </span>
                    </div>
                </div>

                {/* Mentor Panel */}
                <div className="lg:col-span-4 h-full">
                    <MentorPanel
                        logs={logs}
                        personality={personality}
                        setPersonality={handlePersonalityChange}
                        personalities={AI_PERSONALITIES}
                    />
                </div>
            </div>
        </main>
    );
}