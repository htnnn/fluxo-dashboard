import { useState } from "react";
import { cn } from "../../lib/utils";

interface HeatmapGridProps {
    data: {
        dia: string;
        hora: number;
        intensidade: number;
        conversoes: number;
    }[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

export function HeatmapGrid({ data }: HeatmapGridProps) {
    const [hoveredCell, setHoveredCell] = useState<{ dia: string, hora: number, val: number } | null>(null);

    if (!data.length) return null;

    // Create a map for easier lookup: "DIA-HORA" -> data
    const dataMap = new Map();
    data.forEach(d => dataMap.set(`${d.dia}-${d.hora}`, d));

    return (
        <div className="w-full h-full flex flex-col gap-1 relative">

            {/* HUD INFO PANEL - Replaces floating tooltip */}
            <div className="absolute top-[-30px] right-0 h-6 flex items-center gap-4 text-[10px] font-mono uppercase tracking-widest transition-opacity duration-200">
                {hoveredCell ? (
                    <>
                        <div className="flex items-center gap-2 text-flux-text">
                            <span>{hoveredCell.dia}</span>
                            <span className="text-flux-orange">{hoveredCell.hora}H</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-flux-text">CONV:</span>
                            <span className="text-white font-bold bg-flux-active/20 px-1 rounded-sm">{hoveredCell.val}</span>
                        </div>
                    </>
                ) : (
                    <span className="text-flux-text/30">SELECIONE UMA CÉLULA</span>
                )}
            </div>

            <div className="w-full overflow-x-auto pb-2 custom-scrollbar">
                {/* Hours Header */}
                <div className="flex gap-[2px] ml-8 min-w-[500px]">
                    {HOURS.map(h => (
                        <div key={h} className="w-full flex-1 text-[8px] font-mono text-flux-text text-center opacity-50">
                            {h % 3 === 0 ? h : ''}
                        </div>
                    ))}
                </div>

                {/* Grid */}
                <div className="flex flex-col gap-[2px] flex-1 min-w-[500px]">
                    {DAYS.map(day => (
                        <div key={day} className="flex gap-[2px] items-center h-6">
                            <span className="text-[8px] text-flux-text w-8 font-mono font-medium opacity-70">{day}</span>
                            {HOURS.map(hour => {
                                const cellData = dataMap.get(`${day}-${hour}`) || { intensidade: 0, conversoes: 0 };
                                const isHovered = hoveredCell?.dia === day && hoveredCell?.hora === hour;

                                return (
                                    <div
                                        key={`${day}-${hour}`}
                                        onMouseEnter={() => setHoveredCell({ dia: day, hora: hour, val: cellData.conversoes })}
                                        onMouseLeave={() => setHoveredCell(null)}
                                        className={cn(
                                            "flex-1 h-full rounded-[1px] transition-all duration-200 cursor-crosshair relative",
                                            isHovered ? "ring-1 ring-white z-10 scale-110 shadow-[0_0_10px_rgba(255,92,0,0.5)]" : "hover:ring-1 hover:ring-flux-orange/30"
                                        )}
                                        style={{
                                            backgroundColor: `hsl(22 100% 50% / ${Math.max(cellData.intensidade * 0.9, 0.1)})`
                                        }}
                                    />
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-between items-center mt-auto pt-2 border-t border-flux-border/30">
                <span className="text-[9px] text-flux-text font-mono uppercase">Intensidade</span>
                <div className="h-1 w-32 bg-gradient-to-r from-flux-orange/10 to-flux-orange rounded-full"></div>
            </div>
        </div>
    )
}
