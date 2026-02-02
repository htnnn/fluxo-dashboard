import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface HorizontalBarChartProps {
    data: any[]
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-black/90 border border-flux-border p-3 rounded-sm shadow-[0_0_15px_rgba(0,0,0,0.5)] backdrop-blur-md font-mono">
                <p className="text-flux-text mb-1 text-[10px] uppercase tracking-wider">{label}</p>
                <p className="text-flux-orange font-bold text-lg tracking-tight">
                    R$ {payload[0].value.toLocaleString('pt-BR')}
                </p>
            </div>
        )
    }
    return null
}

const COLORS = ['#FF5C00', '#00D4FF', '#00FF88', '#FFD700'];

export function HorizontalBarChart({ data }: HorizontalBarChartProps) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart
                layout="vertical"
                data={data}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                barSize={32}
            >
                <XAxis type="number" hide />
                <YAxis
                    dataKey="servico"
                    type="category"
                    width={120}
                    tick={{ fill: '#A3A3A3', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                    axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 92, 0, 0.1)' }} />
                <Bar dataKey="valor" radius={[0, 4, 4, 0]}>
                    {data.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    )
}
