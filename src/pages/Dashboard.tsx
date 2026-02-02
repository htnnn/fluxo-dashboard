
import { useState, useMemo, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Sidebar } from '../components/layout/Sidebar'
// import { DateRangePicker } from '../components/ui/DateRangePicker' 
import { FilterBar } from '../components/dashboard/FilterBar'
import { SummaryKpiCard } from '../components/dashboard/SummaryKpiCard'
import { DetailedMetricsGrid } from '../components/dashboard/DetailedMetricsGrid'
import { ComboChart } from '../components/charts/ComboChart'
import { LeadScoreChart } from '../components/charts/LeadScoreChart'

// Existing charts for reuse
import { WaterfallFunnelChart } from '../components/charts/WaterfallFunnelChart'
import { dashboardData } from '../data/mockData'
import type { DateRange } from '../components/ui/DateRangePicker'

// Helper to generate mock data based on date range
const generateMockData = (range: DateRange | null) => {
    // Default to 7 months if no range (initial state)
    if (!range) {
        return [
            { name: 'Jan', meta: 4000, google: 2400 },
            { name: 'Fev', meta: 3000, google: 1398 },
            { name: 'Mar', meta: 2800, google: 4200 },
            { name: 'Abr', meta: 2780, google: 3908 },
            { name: 'Mai', meta: 1890, google: 4800 },
            { name: 'Jun', meta: 2390, google: 3800 },
            { name: 'Jul', meta: 3490, google: 4300 },
        ];
    }

    const daysDiff = Math.ceil((range.end.getTime() - range.start.getTime()) / (1000 * 60 * 60 * 24));

    // If range is > 60 days, show monthly view
    if (daysDiff > 60) {
        return [
            { name: 'Jan', meta: 4000, google: 2400 },
            { name: 'Fev', meta: 3000, google: 1398 },
            { name: 'Mar', meta: 2800, google: 4200 },
            { name: 'Abr', meta: 2780, google: 3908 },
            { name: 'Mai', meta: 1890, google: 4800 },
            { name: 'Jun', meta: 2390, google: 3800 },
            { name: 'Jul', meta: 3490, google: 4300 },
            { name: 'Ago', meta: 3600, google: 4100 },
            { name: 'Set', meta: 3800, google: 4500 },
        ];
    }

    // Otherwise generate daily/weekly points
    const data = [];
    const points = Math.min(daysDiff, 30); // Max 30 points to avoid crowding
    const step = Math.max(1, Math.floor(daysDiff / points));

    for (let i = 0; i < daysDiff; i += step) {
        const date = new Date(range.start);
        date.setDate(date.getDate() + i);

        // Randomize data slightly based on base values
        const metaBase = 3000 + Math.random() * 2000;
        const googleBase = 2500 + Math.random() * 2500;

        data.push({
            name: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(date),
            meta: Math.floor(metaBase),
            google: Math.floor(googleBase),
        });
    }
    return data;
}

export function Dashboard() {
    const [dateRange, setDateRange] = useState<DateRange | null>(null);
    const { session } = useAuth();

    // Test Backend Connection & Onboarding Check
    useEffect(() => {
        async function fetchProfile() {
            if (!session?.access_token) return;

            try {
                const response = await fetch('http://localhost:3000/users/me', {
                    headers: {
                        'Authorization': `Bearer ${session.access_token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    console.log("Backend Profile:", data);

                    // ONBOARDING CHECK
                    if (data.onboardingCompleted === false) {
                        window.location.href = '/onboarding';
                    }
                }
            } catch (error) {
                console.error("Backend Connection Failed:", error);
            }
        }
        fetchProfile();
    }, [session]);

    // Memoize data generation to avoid flickering
    const comboData = useMemo(() => generateMockData(dateRange), [dateRange]);

    const leadScoreData = [
        { score: 'A', label: 'Quente (Ready)', percentage: 25, leads: 432, color: '#00FF88' },
        { score: 'B', label: 'Morno (Nurture)', percentage: 40, leads: 691, color: '#FF5C00' },
        { score: 'C', label: 'Frio (Aware)', percentage: 15, leads: 259, color: '#00C2FF' },
        { score: 'D', label: 'Desqualif.', percentage: 20, leads: 345, color: '#FF3366' },
    ]

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans antialiased selection:bg-flux-orange selection:text-white relative flex overflow-hidden">

            {/* SIDEBAR */}
            <Sidebar />

            {/* MAIN CONTENT WRAPPER */}
            <div className="flex-1 ml-64 min-h-screen flex flex-col relative overflow-y-auto custom-scrollbar">

                {/* TOP FILTER BAR */}
                <FilterBar onDateChange={setDateRange} />

                {/* DASHBOARD CONTENT */}
                <div className="p-6 space-y-6">

                    <div className="flex justify-between items-end mb-4">
                        <h2 className="text-2xl font-display font-semibold text-white">Dashboard de Performance</h2>
                        <span className="text-[10px] font-mono text-flux-text/50 uppercase">Last updated: 26/12/2025</span>
                    </div>

                    {/* TOP ROW: KPIs + SCORE (4 Columns) */}
                    <div className="grid grid-cols-4 gap-4">
                        <SummaryKpiCard
                            title="Investido"
                            value="R$ 5.011,59"
                            subValue="73.9%"
                            trend={0}
                            metaValue="R$ 661,02"
                            googleValue="R$ 4.350,57"
                            color="red"
                        />
                        <SummaryKpiCard
                            title="Resultado"
                            value="419"
                            subValue="81.6%"
                            trend={0}
                            metaValue="3"
                            googleValue="416"
                            color="red"
                        />
                        <SummaryKpiCard
                            title="C/Resultado"
                            value="R$ 11,97"
                            subValue="90.6%"
                            trend={0}
                            metaValue="R$ 220,34"
                            googleValue="R$ 10,47"
                            color="green"
                        />
                        {/* LEAD SCORE fills the 4th slot */}
                        <LeadScoreChart data={leadScoreData} />
                    </div>

                    {/* MAIN COLUMN (Stacked Content) */}
                    <div className="flex flex-col gap-6">

                        {/* DETAILED GRID - Width full */}
                        <DetailedMetricsGrid />

                        {/* CHARTS ROW */}
                        <div className="h-[300px]">
                            <ComboChart data={comboData} barKey="meta" lineKey="google" barColor="#333" lineColor="#ffffff" />
                        </div>

                        {/* Funnel */}
                        <div className="h-[350px] bg-[#0A0A0A] border border-neutral-800 rounded-sm p-4">
                            <h3 className="text-xs font-mono text-flux-text uppercase mb-4">Funil de Conversão (Acumulado)</h3>
                            <WaterfallFunnelChart data={dashboardData.funil.etapas} />
                        </div>

                    </div>

                </div>
            </div>
        </div >
    )
}
