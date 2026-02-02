import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface TrendLineChartProps {
    data: any[]
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        // Tailwind vars not always available in JS execution context without helper, using inline styles or hardcoded for safety in tooltips
        return (
            <div className="bg-black/90 border border-flux-border p-3 rounded-sm shadow-[0_0_15px_rgba(0,0,0,0.5)] backdrop-blur-md">
                <p className="text-flux-text font-mono text-[10px] uppercase tracking-wider mb-2 border-b border-flux-border pb-1">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-xs font-mono mb-1">
                        <div
                            className="w-1.5 h-1.5"
                            style={{ backgroundColor: entry.color }}
                        />
                        <span className="text-flux-text uppercase tracking-wider">{entry.name}:</span>
                        <span className="font-bold text-white">{entry.value}</span>
                    </div>
                ))}
            </div>
        )
    }
    return null
}

export function TrendLineChart({ data }: TrendLineChartProps) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis
                    dataKey="data"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#A3A3A3', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    dy={10}
                />
                <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#A3A3A3', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#525252', strokeWidth: 1 }} />

                <Line
                    type="monotone"
                    dataKey="cpm"
                    stroke="#FF5C00"
                    strokeWidth={2}
                    dot={{ fill: '#000', stroke: '#FF5C00', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#FF5C00', stroke: '#fff' }}
                    name="CPM"
                />
                <Line
                    type="monotone"
                    dataKey="meta"
                    stroke="#00FF88"
                    strokeDasharray="5 5"
                    dot={false}
                    name="META"
                />
            </LineChart>
        </ResponsiveContainer>
    )
}
