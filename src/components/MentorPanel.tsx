import React from 'react';
import { AlertTriangle, ChevronRight, Brain, AlertOctagon } from 'lucide-react';
import { Log, Personality } from '@/types/game';

interface Props {
    logs: Log[];
    personality: Personality;
    setPersonality: (p: Personality) => void;
    personalities: Record<string, Personality>;
}

const MentorPanel: React.FC<Props> = ({ logs, personality, setPersonality, personalities }) => {
    return (
        <div className="flex flex-col gap-4 h-full">
            {/* Personality Selector */}
            <div className="bg-white p-4 rounded-lg shadow border-l-4 border-indigo-500">
                <h3 className="font-bold text-stone-800 mb-3 flex items-center gap-2">
                    <Brain size={18} className="text-indigo-600" /> Chọn "Sư phụ"
                </h3>
                <div className="space-y-2">
                    {Object.values(personalities).map(p => (
                        <div
                            key={p.id}
                            onClick={() => setPersonality(p)}
                            className={`p-3 rounded-md cursor-pointer border transition-all ${personality.id === p.id
                                ? 'bg-indigo-50 border-indigo-500'
                                : 'bg-stone-50 border-stone-200 hover:border-indigo-300'
                                }`}
                        >
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold text-sm flex items-center gap-2">
                                    {p.icon} {p.name}
                                </span>
                            </div>
                            <p className="text-xs text-stone-500">{p.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Logs Panel */}
            <div className="bg-white rounded-lg shadow overflow-hidden flex-1 flex flex-col min-h-[300px] max-h-[500px]">
                <div className="p-3 bg-stone-100 border-b flex justify-between items-center">
                    <h3 className="font-bold text-sm text-stone-700">Phân tích</h3>
                    <span className="text-xs text-stone-500">{logs.length} tin nhắn</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
                    {logs.map((log, idx) => (
                        <div
                            key={idx}
                            className={`text-sm p-3 rounded border-l-4 animate-in fade-in slide-in-from-bottom-2 ${log.type === 'warning'
                                    ? 'bg-amber-50 border-amber-500 text-amber-800'
                                    : log.type === 'mate'
                                        ? 'bg-red-100 border-red-600 text-red-900 font-bold'
                                        : log.type === 'success'
                                            ? 'bg-green-50 border-green-500 text-green-800'
                                            : log.type === 'hint'
                                                ? 'bg-violet-50 border-violet-500 text-violet-800'
                                                : log.type === 'evaluation'
                                                    ? 'bg-blue-50 border-blue-500 text-blue-800 font-medium'
                                                    : 'bg-white border-stone-300 text-stone-700'
                                }`}
                        >
                            <div className="flex gap-2">
                                {log.type === 'warning' && <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                                {log.type === 'mate' && <AlertOctagon size={16} className="mt-0.5 shrink-0" />}
                                {log.type === 'hint' && <Brain size={16} className="mt-0.5 shrink-0" />}
                                {log.type === 'evaluation' && <AlertTriangle size={16} className="mt-0.5 shrink-0 rotate-180" />}
                                {log.type === 'info' && <ChevronRight size={16} className="mt-0.5 shrink-0 text-stone-400" />}
                                <p className="leading-relaxed">{log.text}</p>
                            </div>
                            {log.timestamp && (
                                <p className="text-[10px] text-right mt-1 opacity-60">
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                </p>
                            )}
                        </div>
                    ))}
                    {logs.length === 0 && (
                        <div className="text-center text-stone-400 py-8 text-sm italic">
                            Chưa có nhận xét nào.
                            <br />
                            Hãy đi một nước để thầy phân tích!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MentorPanel;