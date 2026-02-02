import {
    ComposedChart,
    Line,
    Bar,
    XAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    YAxis,
    Rectangle
} from 'recharts';

interface ComboChartProps {
    data: any[];
    barKey: string;
    lineKey: string;
    barColor?: string;
    lineColor?: string;
}

// Custom Cursor to match Bar width exactly
const CustomCursor = (props: any) => {
    const { x, y, width, height } = props;
    // Bar size is defined as 32 in the chart, so we match it here
    const barWidth = 32;
    // Calculate offset to center the cursor on the mouse X position (which is centered on the band)
    const xOffset = x + (width / 2) - (barWidth / 2);

    return (
        <Rectangle
            fill="#ffffff"
            fillOpacity={0.1}
            x={xOffset}
            y={y}
            width={barWidth}
            height={height}
            radius={[4, 4, 4, 4]}
            stroke="none"
        />
    );
};

export function ComboChart({
    data,
    barKey,
    lineKey,
    barColor = "#3b3b3b",
    lineColor = "#FF5C00",
}: ComboChartProps) {
    return (
        <div className="w-full h-full bg-neutral-900/20 backdrop-blur-sm border border-flux-border rounded-sm p-6 relative hover:border-flux-orange/30 transition-colors duration-300 flex flex-col">
            {/* Background Grid Pattern within Chart */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

            {/* Header */}
            <div className="flex justify-between items-center mb-6 relative z-10 flex-none">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-sm shadow-sm" style={{ backgroundColor: barColor }}></div>
                        <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">M: Investido</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: lineColor }}></div>
                        <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">G: Investido</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-flux-active animate-pulse"></div>
                    <span className="text-[10px] font-mono text-flux-text/50 tracking-widest uppercase">LIVE_DATA</span>
                </div>
            </div>

            {/* Chart */}
            <div className="relative z-10 flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                        data={data}
                        margin={{
                            top: 20,
                            right: 20,
                            bottom: 10,
                            left: 20,
                        }}
                    >
                        <CartesianGrid stroke="#262626" vertical={false} strokeDasharray="3 3" opacity={0.5} />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#525252', fontSize: 10, fontFamily: 'monospace' }}
                            tickMargin={12}
                        />
                        <YAxis width={0} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0A0A0A',
                                borderColor: '#262626',
                                fontSize: '11px',
                                fontFamily: 'JetBrains Mono, monospace',
                                color: '#fff',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                            }}
                            itemStyle={{ color: '#fff' }}
                            cursor={<CustomCursor />}
                        />
                        <Bar
                            dataKey={barKey}
                            barSize={32}
                            fill={barColor}
                            radius={[2, 2, 0, 0]}
                            fillOpacity={0.8}
                        />
                        <Area type="monotone" dataKey={lineKey} fill={`url(#gradient-${lineKey})`} stroke={lineColor} strokeWidth={2} />
                        <defs>
                            <linearGradient id={`gradient-${lineKey}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={lineColor} stopOpacity={0.2} />
                                <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Line
                            type="monotone"
                            dataKey={lineKey}
                            stroke={lineColor}
                            strokeWidth={2}
                            dot={{ r: 4, fill: '#0A0A0A', stroke: lineColor, strokeWidth: 2 }}
                            activeDot={{ r: 6, fill: lineColor, stroke: '#fff', strokeWidth: 1 }}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
