import { useState } from "react";
import { cn } from "../../lib/utils";

interface WaterfallFunnelProps {
    data: {
        nome: string;
        custo: number;
        leads: number;
        custoUnitario: number;
        custoAcumulado: number;
    }[];
}

export function WaterfallFunnelChart({ data }: WaterfallFunnelProps) {
    const [hoveredStage, setHoveredStage] = useState<{
        nome: string;
        custo: number;
        leads: number;
        custoUnitario: number;
        custoAcumulado: number;
    } | null>(null);

    // Find max accumulated cost for scaling
    // We scale based on plotting area height
    const maxCost = Math.max(...data.map(d => d.custoAcumulado), 0);

    return (
        <div className="w-full flex flex-col justify-end relative h-[320px]">

            {/* HUD DETAIL PANEL */}
            <div className="absolute top-[-20px] left-0 right-0 h-6 flex items-center justify-end gap-6 text-[10px] font-mono uppercase tracking-widest transition-opacity duration-200">
                {hoveredStage ? (
                    <>
                        <div className="flex items-center gap-2 text-flux-text">
                            <span>STAGE:</span>
                            <span className="text-white border-b border-flux-orange">{hoveredStage.nome}</span>
                        </div>
                        <div className="flex items-center gap-2 text-flux-text">
                            <span>LEADS:</span>
                            <span className="text-white font-bold">{hoveredStage.leads}</span>
                        </div>
                        <div className="flex items-center gap-2 text-flux-text">
                            <span>CPA:</span>
                            <span className="text-flux-active">R$ {hoveredStage.custoUnitario}</span>
                        </div>
                        <div className="flex items-center gap-2 text-flux-text">
                            <span>COST:</span>
                            <span className="text-white">R$ {(hoveredStage.custo / 1000).toFixed(1)}k</span>
                        </div>
                    </>
                ) : (
                    <span className="text-flux-text/30">HOVER TO INSPECT</span>
                )}
            </div>

            {/* PLOT AREA (Bars) */}
            <div className="flex-1 flex items-end justify-between gap-4 px-2 pb-2 relative">
                {data.map((stage, i) => {
                    const heightPerc = (stage.custoAcumulado / maxCost) * 100;
                    const barHeight = Math.max(heightPerc, 2); // min 2% visibility
                    const isHovered = hoveredStage?.nome === stage.nome;

                    return (
                        <div
                            key={i}
                            className="flex flex-col items-center flex-1 h-full justify-end group cursor-crosshair relative"
                            onMouseEnter={() => setHoveredStage(stage)}
                            onMouseLeave={() => setHoveredStage(null)}
                        >
                            {/* Value Label (Above Bar) */}
                            <span className={cn(
                                "text-[10px] font-mono font-bold mb-2 transition-colors",
                                isHovered ? "text-white" : "text-flux-text"
                            )}>
                                {stage.custoAcumulado}k
                            </span>

                            {/* Bar */}
                            <div
                                className={cn(
                                    "w-full rounded-sm transition-all duration-300 relative",
                                    i === data.length - 1
                                        ? (isHovered ? "bg-flux-active/60 shadow-[0_0_15px_rgba(0,255,136,0.5)] border-t-2 border-white" : "bg-flux-active/20 border-t-2 border-flux-active")
                                        : (isHovered ? "bg-flux-orange/60 shadow-[0_0_15px_rgba(255,92,0,0.5)] border-t-2 border-white" : "bg-flux-orange/20 border-t-2 border-flux-orange")
                                )}
                                style={{ height: `${barHeight}%` }}
                            />
                        </div>
                    )
                })}
            </div>

            {/* X-AXIS LABELS AREA (Separate Row) */}
            <div className="h-8 flex justify-between px-2 gap-4 border-t border-flux-border/30 pt-2">
                {data.map((stage, i) => {
                    const isHovered = hoveredStage?.nome === stage.nome;
                    return (
                        <div key={i} className="flex-1 text-center group cursor-pointer"
                            onMouseEnter={() => setHoveredStage(stage)}
                            onMouseLeave={() => setHoveredStage(null)}
                        >
                            <span className={cn(
                                "text-[9px] uppercase tracking-wide truncate w-full block font-mono transition-colors",
                                isHovered ? "text-flux-orange" : "text-flux-text"
                            )}>
                                {stage.nome}
                            </span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
