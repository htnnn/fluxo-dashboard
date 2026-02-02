
export function SparkLine({ data, color = "#FF5C00" }: { data: number[], color?: string }) {
    if (!data || data.length === 0) return null;

    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const height = 50;
    const width = 100;

    // Normalize points
    const points = data.map((v, i) => {
        const x = i * (width / (data.length - 1));
        const y = height - ((v - min) / range) * height; // Invert Y
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible opacity-80 hover:opacity-100 transition-opacity drop-shadow-[0_0_5px_rgba(255,92,0,0.3)]">
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}
