import { Activity } from "lucide-react";
import { cn } from "../../lib/utils";

interface SummaryKpiCardProps {
    title: string;
    value: string;
    subValue: string; // e.g. "73.9%" or "R$ 11,97"
    trend?: number; // percentage change
    metaValue: string;
    googleValue: string;
    color?: "orange" | "green" | "red";
}

export function SummaryKpiCard({
    title,
    value,
    subValue,
    trend: _trend,
    metaValue,
    googleValue,
    color = "orange"
}: SummaryKpiCardProps) {

    // Color mapping
    const colorStyles = {
        orange: {
            text: "text-flux-orange",
            bg: "bg-flux-orange",
            border: "border-flux-orange",
            glow: "shadow-[0_0_10px_rgba(255,92,0,0.2)]"
        },
        green: {
            text: "text-flux-active",
            bg: "bg-flux-active",
            border: "border-flux-active",
            glow: "shadow-[0_0_10px_rgba(0,255,136,0.2)]"
        },
        red: {
            text: "text-red-500",
            bg: "bg-red-500",
            border: "border-red-500",
            glow: "shadow-[0_0_10px_rgba(239,68,68,0.2)]"
        }
    };

    const s = colorStyles[color];

    return (
        <div className="group relative p-6 rounded-sm border border-flux-border bg-neutral-900/20 backdrop-blur-sm hover:border-flux-orange/30 hover:bg-neutral-900/40 transition-all duration-300">
            {/* Header */}
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-flux-text/70">{title}</span>
                <Activity className={cn("w-3 h-3 opacity-30 group-hover:opacity-100 transition-opacity", s.text)} />
            </div>

            {/* Main Value */}
            <div className="mb-2">
                <span className="text-3xl font-display font-semibold text-white tracking-tight">{value}</span>
            </div>

            {/* Sub Value & Trend - Progress Bar Look */}
            <div className="flex items-center gap-3 mb-6">
                <div className="flex-1 h-1 bg-neutral-800/50 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full w-[70%] shadow-[0_0_10px_currentColor]", s.bg)} />
                </div>
                <span className={cn("text-[10px] font-mono font-bold tracking-wider", s.text)}>{subValue}</span>
            </div>

            {/* Platform Breakdown */}
            <div className="space-y-3 pt-4 border-t border-flux-border/30 border-dashed">
                {/* Meta */}
                <div className="flex justify-between items-center group/meta">
                    <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-sm bg-[#1877F2]/5 flex items-center justify-center border border-[#1877F2]/20 group-hover/meta:border-[#1877F2]/50 transition-colors">
                            {/* Simple Meta Icon representation */}
                            <svg className="w-3 h-3 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
                        </div>
                        <span className="text-[10px] text-neutral-500 font-mono tracking-wide uppercase">Meta Ads</span>
                    </div>
                    <span className="text-xs font-mono text-neutral-300 group-hover/meta:text-white transition-colors">{metaValue}</span>
                </div>

                {/* Google */}
                <div className="flex justify-between items-center group/google">
                    <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-sm bg-white/5 flex items-center justify-center border border-white/20 group-hover/google:border-white/50 transition-colors">
                            {/* Simple Google Icon representation */}
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" /></svg>
                        </div>
                        <span className="text-[10px] text-neutral-500 font-mono tracking-wide uppercase">Google Ads</span>
                    </div>
                    <span className="text-xs font-mono text-neutral-300 group-hover/google:text-white transition-colors">{googleValue}</span>
                </div>
            </div>

            {/* Status Indicator Dot */}
            <div className="absolute top-6 right-6 flex items-center gap-2">
                <div className={cn("w-1 h-1 rounded-full", s.bg, s.glow)}></div>
            </div>
        </div>
    )
}
