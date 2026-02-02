import { useState } from 'react';
import { ChevronDown, Filter, Layers, LayoutGrid, Search } from "lucide-react";
import { DateRangePicker, type DateRange } from "../ui/DateRangePicker";
import { cn } from "../../lib/utils";

interface FilterBarProps {
    onDateChange?: (range: DateRange) => void;
}

export function FilterBar({ onDateChange }: FilterBarProps) {
    // Local state for dropdown interactivity
    const [openFilter, setOpenFilter] = useState<string | null>(null);

    const toggleFilter = (filter: string) => {
        if (openFilter === filter) {
            setOpenFilter(null);
        } else {
            setOpenFilter(filter);
        }
    };

    return (
        <div className="w-full h-16 border-b border-flux-border bg-flux-black/50 backdrop-blur-md flex items-center justify-between px-6 z-40 sticky top-0">

            {/* LEFT: CONTA / FONTE */}
            <div className="flex items-center gap-4">
                {/* Conta Selector */}
                <div
                    onClick={() => toggleFilter('conta')}
                    className={cn(
                        "relative flex items-center gap-2 bg-neutral-900/80 border rounded-full px-4 py-1.5 transition-colors cursor-pointer group select-none",
                        openFilter === 'conta' ? "border-flux-orange/50" : "border-flux-border hover:border-flux-orange/50"
                    )}
                >
                    <div className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center">
                        <LayoutGrid className="w-2.5 h-2.5" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] text-flux-text uppercase tracking-wider leading-none mb-0.5">Conta</span>
                        <span className="text-xs text-white font-medium leading-none group-hover:text-flux-orange transition-colors">[CA] - SC - 03</span>
                    </div>
                    <ChevronDown className={cn("w-3 h-3 text-flux-text ml-2 transition-transform", openFilter === 'conta' && "rotate-180")} />

                    {/* Dropdown Menu */}
                    {openFilter === 'conta' && (
                        <div className="absolute top-full left-0 mt-2 w-64 bg-[#0A0A0A] border border-flux-border rounded-sm shadow-xl p-2 flex flex-col gap-1 z-50">
                            <div className="px-3 py-2 bg-neutral-900/50 rounded-sm mb-1">
                                <span className="text-[10px] text-flux-text uppercase tracking-wider">Trocar Conta</span>
                            </div>
                            {['[CA] - SC - 01', '[CA] - SC - 02', '[CA] - SC - 03'].map((item) => (
                                <div key={item} className="px-3 py-2 hover:bg-white/5 rounded-sm text-xs text-white cursor-pointer flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    {item}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Fonte Selector */}
                <div className="flex items-center gap-2 bg-neutral-900/80 border border-flux-border rounded-full px-4 py-1.5 hover:border-flux-orange/50 transition-colors cursor-pointer group">
                    <div className="w-4 h-4 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center">
                        <Layers className="w-2.5 h-2.5" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] text-flux-text uppercase tracking-wider leading-none mb-0.5">Dados Padrão</span>
                        <span className="text-xs text-white font-medium leading-none group-hover:text-flux-orange transition-colors">Todas as Fontes</span>
                    </div>
                    <ChevronDown className="w-3 h-3 text-flux-text ml-2" />
                </div>
            </div>

            {/* CENTER: ESTRATEGIA */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-1.5 border-b border-flux-orange/30 cursor-pointer">
                    <Filter className="w-3 h-3 text-flux-orange" />
                    <span className="text-xs text-white font-mono uppercase">Estratégia: Mensagens</span>
                    <ChevronDown className="w-3 h-3 text-flux-text/50" />
                </div>
                <div className="flex items-center gap-2 px-4 py-1.5 border-b border-transparent hover:border-flux-border transition-colors cursor-pointer">
                    <span className="text-xs text-flux-text font-mono uppercase">Cat. Conversão</span>
                    <ChevronDown className="w-3 h-3 text-flux-text/50" />
                </div>
            </div>

            {/* RIGHT: DATA */}
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-flux-border flex items-center justify-center hover:bg-flux-active/10 hover:border-flux-active hover:text-flux-active text-flux-text transition-all cursor-pointer">
                    <Search className="w-3 h-3" />
                </div>

                <DateRangePicker onChange={onDateChange} />
            </div>
        </div>
    )
}
