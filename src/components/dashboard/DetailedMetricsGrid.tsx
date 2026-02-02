import { ArrowUp, ArrowDown, MousePointer2, Eye, CircleDollarSign } from "lucide-react";
import { cn } from "../../lib/utils";

interface DetailedMetricProps {
    label: string;
    value: string;
    trend: number;
    icon: any;
    prefix?: string;
}

function MiniMetric({ label, value, trend, icon: Icon, prefix }: DetailedMetricProps) {
    const isPositive = trend > 0;

    return (
        <div className="bg-neutral-900/40 rounded-sm p-4 border border-flux-border/50 flex flex-col justify-between hover:border-flux-orange/30 hover:bg-neutral-900/60 transition-colors group relative overflow-hidden backdrop-blur-sm">
            <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-1.5 h-1.5 bg-flux-border rounded-bl-sm"></div>
            </div>

            <div className="flex justify-between items-start mb-3">
                <span className="text-[9px] text-neutral-500 uppercase tracking-widest font-mono">{label}</span>
                <Icon className="w-3 h-3 text-neutral-600 group-hover:text-flux-orange transition-colors" />
            </div>
            <div>
                <div className="text-lg font-display font-medium text-white mb-1 tracking-tight">
                    {prefix && <span className="text-xs text-neutral-500 mr-0.5">{prefix}</span>}
                    {value}
                </div>
                <div className={cn("flex items-center text-[9px] font-mono", isPositive ? "text-flux-active" : "text-red-500")}>
                    {isPositive ? <ArrowUp className="w-2 h-2 mr-1" /> : <ArrowDown className="w-2 h-2 mr-1" />}
                    {Math.abs(trend)}%
                </div>
            </div>
        </div>
    )
}

export function DetailedMetricsGrid() {
    return (
        <div className="p-1">


            <div className="grid grid-cols-3 gap-4">
                <MiniMetric
                    label="Impressões"
                    value="84.519"
                    trend={12.5}
                    icon={Eye}
                />
                <MiniMetric
                    label="Cliques"
                    value="4.656"
                    trend={8.2}
                    icon={MousePointer2}
                />
                <MiniMetric
                    label="CPC Médio"
                    value="1,35"
                    prefix="R$"
                    trend={-5.4}
                    icon={CircleDollarSign}
                />
            </div>
        </div>
    )
}
