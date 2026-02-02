
interface LeadScoreProps {
    data: {
        score: string; // 'A', 'B', 'C', 'D'
        label: string;
        percentage: number;
        leads: number;
        color: string;
    }[];
}

export function LeadScoreChart({ data }: LeadScoreProps) {
    return (
        <div className="w-full h-full bg-neutral-900/20 backdrop-blur-sm border border-flux-border rounded-sm p-6 relative overflow-hidden group hover:border-flux-orange/30 transition-colors duration-300">

            <div className="flex justify-between items-start mb-6 z-10 relative">
                <div>
                    <h3 className="text-sm font-display font-semibold text-white uppercase tracking-tight">Qualidade de Leads</h3>
                </div>
                <div className="px-2 py-1 rounded-sm bg-flux-active/10 border border-flux-active/30 text-flux-active text-[10px] font-mono tracking-widest">
                    A+ SCORE
                </div>
            </div>

            {/* Distribution Bar */}
            <div className="flex h-2 w-full rounded-full overflow-hidden mb-8 z-10 relative bg-neutral-800/50">
                {data.map((item, i) => (
                    <div
                        key={i}
                        style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                        className="h-full hover:opacity-100 opacity-80 transition-all cursor-pointer relative group/bar shadow-[0_0_10px_currentColor]"
                    >
                        {/* Tooltip */}
                        <div className="opacity-0 group-hover/bar:opacity-100 absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] font-mono px-3 py-1.5 rounded border border-flux-border whitespace-nowrap pointer-events-none z-50">
                            {item.label}: <span className="text-white font-bold">{item.leads}</span> ({item.percentage}%)
                        </div>
                    </div>
                ))}
            </div>

            {/* Legend Grid */}
            <div className="grid grid-cols-2 gap-3 z-10 relative">
                {data.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-sm bg-neutral-900/40 border border-flux-border/30 hover:border-flux-border transition-colors group/item">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-sm flex items-center justify-center font-display font-bold text-white text-lg border border-white/5 group-hover/item:border-white/20 transition-colors" style={{ backgroundColor: `${item.color}10`, color: item.color }}>
                                {item.score}
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[9px] text-neutral-500 uppercase tracking-widest mb-0.5">{item.label}</span>
                                <span className="text-xs text-white font-mono">{item.leads}</span>
                            </div>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-600 group-hover/item:text-white transition-colors">{item.percentage}%</span>
                    </div>
                ))}
            </div>

            {/* Background Decoration */}
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-flux-active/5 rounded-full blur-3xl pointer-events-none opacity-50"></div>
        </div>
    )
}
