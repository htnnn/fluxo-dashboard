// import { cn } from "../../lib/utils"

interface KPIGaugeChartProps {
    value: number
    max?: number
    label?: string
    color?: string
}

export function KPIGaugeChart({ value, max = 100, label, color = "var(--primary)" }: KPIGaugeChartProps) {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    // Circumference of a circle with r=40 is 2 * PI * 40 ≈ 251.32
    const circumference = 251.32;
    const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;

    // Determine color based on value thresholds if not provided? 
    // Or just use prop.
    // For now simple prop usage.

    return (
        <div className="relative w-32 h-32 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {/* Background Circle */}
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    className="opacity-20"
                />
                {/* Progress Circle */}
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke={color}
                    strokeWidth="8"
                    strokeDasharray={strokeDasharray}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-foreground" style={{ color: color }}>
                    {value}%
                </span>
                {label && (
                    <span className="text-[10px] text-muted-foreground uppercase">{label}</span>
                )}
            </div>
        </div>
    )
}
