import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

interface RevenueDonutChartProps {
    data: any[]
}

const COLORS = ['#FF5C00', '#00FF88', '#00D4FF', '#FFD700'];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload
        return (
            <div className="bg-black/90 border border-flux-border p-3 rounded-sm shadow-[0_0_15px_rgba(0,0,0,0.5)] backdrop-blur-md font-mono">
                <div className="flex items-center gap-2 mb-2 border-b border-flux-border pb-1">
                    <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: data.fill || payload[0].fill }}></div>
                    <span className="font-medium text-white text-xs uppercase">{data.servico}</span>
                </div>
                <div className="text-xl font-bold text-white tracking-tighter">
                    R$ {data.valor.toLocaleString('pt-BR')}
                </div>
                <div className="text-[10px] text-flux-text mt-1">
                    {data.percentual}% do total
                </div>
            </div>
        )
    }
    return null
}

export function RevenueDonutChart({ data }: RevenueDonutChartProps) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="valor"
                    stroke="none"
                >
                    {data.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="rect"
                    formatter={(value) => <span className="text-flux-text text-[10px] uppercase tracking-wide ml-1 font-mono">{value}</span>}
                />
            </PieChart>
        </ResponsiveContainer>
    )
}
