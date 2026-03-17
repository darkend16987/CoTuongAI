import React, { useRef, useEffect } from 'react';
import { AlertTriangle, ChevronRight, Brain, AlertOctagon, Lightbulb, TrendingUp, Target, MessageCircle } from 'lucide-react';
import { Log, Personality } from '@/types/game';

interface Props {
    logs: Log[];
    personality: Personality;
    setPersonality: (p: Personality) => void;
    personalities: Record<string, Personality>;
}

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

const MentorPanel: React.FC<Props> = ({ logs, personality, setPersonality, personalities }) => {
    const logsEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    return (
        <div className="flex flex-col gap-4 h-full">
            {/* Personality Selector */}
            <div className="glass-card p-4">
                <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-[var(--text-secondary)]">
                    <Brain size={15} className="text-gold" /> Chọn Sư phụ
                </h3>
                <div className="space-y-2">
                    {Object.values(personalities).map(p => (
                        <div
                            key={p.id}
                            onClick={() => setPersonality(p)}
                            className={`p-3 rounded-xl cursor-pointer border transition-all duration-200 ${personality.id === p.id
                                ? 'bg-gold/10 border-gold/25 shadow-sm'
                                : 'bg-white/[0.02] border-white/5 hover:border-gold/15 hover:bg-white/[0.04]'
                                }`}
                        >
                            <div className="flex justify-between items-center mb-0.5">
                                <span className="font-medium text-sm flex items-center gap-2">
                                    <span className={personality.id === p.id ? 'text-gold' : 'text-[var(--text-secondary)]'}>
                                        {p.icon}
                                    </span>
                                    <span className={personality.id === p.id ? 'text-gold' : ''}>
                                        {p.name}
                                    </span>
                                </span>
                                {personality.id === p.id && (
                                    <span className="w-2 h-2 rounded-full bg-gold animate-pulse"></span>
                                )}
                            </div>
                            <p className="text-xs text-[var(--text-muted)] ml-6">{p.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Analysis Logs */}
            <div className="glass-card overflow-hidden flex-1 flex flex-col min-h-[300px] max-h-[500px]">
                <div className="px-4 py-3 border-b border-white/5 flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-[var(--text-secondary)] flex items-center gap-2">
                        <MessageCircle size={14} className="text-gold" />
                        Phân tích
                    </h3>
                    <span className="text-[10px] text-[var(--text-muted)] bg-white/5 px-2 py-0.5 rounded-full">
                        {logs.length}
                    </span>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {logs.length === 0 ? (
                        <div className="text-center text-[var(--text-muted)] py-12 text-sm">
                            <Brain size={32} className="mx-auto mb-3 opacity-30" />
                            <p className="italic opacity-70">Chưa có nhận xét nào.</p>
                            <p className="text-xs mt-1 opacity-50">Hãy đi một nước để thầy phân tích!</p>
                        </div>
                    ) : (
                        <>
                            {[...logs].reverse().map((log, idx) => (
                                <div
                                    key={idx}
                                    className={`text-sm p-3 rounded-lg border-l-2 animate-fade-in ${getLogStyle(log.type)}`}
                                    style={{ animationDelay: `${idx * 30}ms` }}
                                >
                                    <div className="flex gap-2">
                                        <LogIcon type={log.type} />
                                        <p className="leading-relaxed text-[var(--text-primary)] text-[13px]">
                                            {log.text}
                                        </p>
                                    </div>
                                    {log.timestamp && (
                                        <p className="text-[9px] text-right mt-1.5 text-[var(--text-muted)]">
                                            {new Date(log.timestamp).toLocaleTimeString('vi-VN')}
                                        </p>
                                    )}
                                </div>
                            ))}
                            <div ref={logsEndRef} />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MentorPanel;