import { useState } from 'react'
import { Calendar, Check } from 'lucide-react'
import { cn } from '../../lib/utils'

export type DateRange = {
    start: Date
    end: Date
    label: string
}

const PRESET_RANGES: DateRange[] = [
    {
        start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        end: new Date(),
        label: '7D'
    },
    {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date(),
        label: '30D'
    },
    {
        start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        end: new Date(),
        label: '90D'
    },
    {
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        end: new Date(),
        label: 'MÊS'
    }
]

export function DateRangePicker({ onChange }: { onChange?: (range: DateRange) => void }) {
    const [activeRange, setActiveRange] = useState(0)
    const [isCustom, setIsCustom] = useState(false)
    const [customStart, setCustomStart] = useState('')
    const [customEnd, setCustomEnd] = useState('')

    const handleRangeChange = (index: number) => {
        setActiveRange(index)
        setIsCustom(false)
        onChange?.(PRESET_RANGES[index])
    }

    const handleCustomDateChange = (type: 'start' | 'end', value: string) => {
        if (type === 'start') setCustomStart(value)
        else setCustomEnd(value)
    }

    const applyCustomRange = () => {
        if (customStart && customEnd) {
            onChange?.({
                start: new Date(customStart),
                end: new Date(customEnd),
                label: 'CUSTOM'
            })
        }
    }

    return (
        <div className="flex items-center gap-1 border border-flux-border rounded-sm p-1 bg-black/50 backdrop-blur-sm w-fit">
            {/* Presets */}
            {PRESET_RANGES.map((range, i) => (
                <button
                    key={i}
                    onClick={() => handleRangeChange(i)}
                    className={cn(
                        "px-3 py-1.5 rounded-sm text-[10px] font-mono font-medium uppercase tracking-wider transition-all duration-200 border border-transparent",
                        activeRange === i && !isCustom
                            ? "bg-flux-orange/10 text-flux-orange border-flux-orange/30 shadow-[0_0_10px_rgba(255,92,0,0.1)]"
                            : "text-flux-text hover:text-white hover:bg-white/5"
                    )}
                >
                    [{range.label}]
                </button>
            ))}

            {/* Custom Date */}
            <button
                onClick={() => setIsCustom(true)}
                className={cn(
                    "px-3 py-1.5 rounded-sm flex items-center gap-2 text-[10px] font-mono font-medium uppercase tracking-wider transition-all duration-200 border border-transparent",
                    isCustom
                        ? "bg-flux-orange/10 text-flux-orange border-flux-orange/30"
                        : "text-flux-text hover:text-white hover:bg-white/5"
                )}
            >
                <Calendar className="w-3 h-3" />
                CUSTOM
            </button>

            {/* Custom Date Inputs */}
            {isCustom && (
                <div className="flex items-center gap-2 ml-2 pl-2 border-l border-flux-border animate-in fade-in slide-in-from-left-2 duration-300">
                    <input
                        type="date"
                        value={customStart}
                        onChange={(e) => handleCustomDateChange('start', e.target.value)}
                        className="bg-transparent border-b border-flux-border px-1 py-0.5 text-[10px] font-mono text-white focus:border-flux-orange focus:outline-none w-24 color-scheme-dark"
                        style={{ colorScheme: 'dark' }}
                    />
                    <span className="text-flux-text font-mono text-xs">→</span>
                    <input
                        type="date"
                        value={customEnd}
                        onChange={(e) => handleCustomDateChange('end', e.target.value)}
                        className="bg-transparent border-b border-flux-border px-1 py-0.5 text-[10px] font-mono text-white focus:border-flux-orange focus:outline-none w-24 color-scheme-dark"
                        style={{ colorScheme: 'dark' }}
                    />
                    <button
                        onClick={applyCustomRange}
                        disabled={!customStart || !customEnd}
                        className="ml-1 p-1 rounded-sm bg-flux-orange/20 text-flux-orange hover:bg-flux-orange hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Check className="w-3 h-3" />
                    </button>
                </div>
            )}
        </div>
    )
}
