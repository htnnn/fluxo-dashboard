import { Radar, RadarChart, PolarGrid, PolarAngleAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface RadarMultiChartProps {
    data: any[];
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-black/90 border border-flux-border p-3 rounded-sm shadow-[0_0_15px_rgba(0,0,0,0.5)] backdrop-blur-md font-mono">
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-xs mb-1">
                        <span style={{ color: entry.stroke }} className="uppercase tracking-wider">{entry.name}:</span>
                        <span className="font-bold text-white">{entry.value}</span>
                    </div>
                ))}
            </div>
        )
    }
    return null
}

export function RadarMultiChart({ data }: RadarMultiChartProps) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                <PolarGrid stroke="#262626" strokeOpacity={1} />
                <PolarAngleAxis
                    dataKey="metrica"
                    tick={{ fill: '#A3A3A3', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Radar
                    name="Instagram"
                    dataKey="instagram"
                    stroke="#FF5C00"
                    strokeWidth={2}
                    fill="#FF5C00"
                    fillOpacity={0.2}
                />
                <Radar
                    name="LinkedIn"
                    dataKey="linkedin"
                    stroke="#00D4FF"
                    strokeWidth={2}
                    fill="#00D4FF"
                    fillOpacity={0.2}
                />
            </RadarChart>
        </ResponsiveContainer>
    );
}
