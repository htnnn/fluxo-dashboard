import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface MetricCardProps {
    label: string
    value: string | number | ReactNode
    trend?: string | number
    chart?: ReactNode
    className?: string
    trendDirection?: 'up' | 'down' | 'neutral'
}

export function MetricCard({ label, value, trend, chart, className, trendDirection = 'up' }: MetricCardProps) {
    return (
        <div className={cn(
            "group relative p-6 border border-flux-border backdrop-blur-sm bg-neutral-900/20 hover:bg-neutral-900/40 hover:border-flux-orange/50 transition-all duration-300 rounded-sm flex flex-col justify-between h-full",
            className
        )}>
            {/* Corner Accent */}
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-flux-orange"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>
            </div>

            <div className="flex flex-col gap-2">
                <h3 className="font-mono text-xs uppercase tracking-widest text-flux-text flex items-center gap-2">
                    {/* Optional dot indicator could go here */}
                    {label}
                </h3>

                <div className="flex items-baseline gap-3 mt-1">
                    <div className="font-display text-4xl font-semibold tracking-tight text-white group-hover:text-white transition-colors">
                        {value}
                    </div>

                    {trend && (
                        <span className={cn(
                            "font-mono text-xs font-medium px-1.5 py-0.5 rounded-sm border",
                            trendDirection === 'up' ? "text-flux-active border-flux-active/30 bg-flux-active/10" :
                                trendDirection === 'down' ? "text-destructive border-destructive/30 bg-destructive/10" : "text-flux-text border-flux-border"
                        )}>
                            {trend}
                        </span>
                    )}
                </div>
            </div>

            {chart && (
                <div className="mt-6 h-12 w-full opacity-80 group-hover:opacity-100 transition-opacity">
                    {chart}
                </div>
            )}
        </div>
    )
}
