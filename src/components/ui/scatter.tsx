"use client";

interface Point {
  x: number;
  y: number;
  label: string;
  size?: number;
  color?: string;
}

export function ScatterPlot({
  points,
  width = 400,
  height = 200,
  xLabel = "",
  yLabel = "",
  className
}: {
  points: Point[];
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  className?: string;
}) {
  if (!points.length) {
    return (
      <div className={"flex items-center justify-center text-xs text-text-muted " + (className ?? "")}
           style={{ minHeight: height }}>
        Not enough data yet.
      </div>
    );
  }
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xMin = Math.min(...xs, 0);
  const xMax = Math.max(...xs, 1);
  const yMin = Math.min(...ys, 0);
  const yMax = Math.max(...ys, 10);
  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;

  const padding = 30;
  const w = width - padding * 2;
  const h = height - padding * 2;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="none">
      {/* grid */}
      {[0.25, 0.5, 0.75].map((t) => (
        <g key={t}>
          <line
            x1={padding}
            x2={width - padding}
            y1={padding + h * t}
            y2={padding + h * t}
            stroke="rgba(124,108,255,0.08)"
            strokeDasharray="2 4"
          />
          <line
            x1={padding + w * t}
            x2={padding + w * t}
            y1={padding}
            y2={height - padding}
            stroke="rgba(124,108,255,0.08)"
            strokeDasharray="2 4"
          />
        </g>
      ))}
      {/* axes */}
      <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(124,108,255,0.25)" />
      <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="rgba(124,108,255,0.25)" />
      {/* points */}
      {points.map((p, i) => {
        const cx = padding + ((p.x - xMin) / xRange) * w;
        const cy = padding + h - ((p.y - yMin) / yRange) * h;
        return (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r={p.size ?? 8}
              fill={p.color ?? "#7c6cff"}
              fillOpacity={0.7}
              stroke={p.color ?? "#7c6cff"}
              strokeOpacity={0.9}
            />
            <text
              x={cx + (p.size ?? 8) + 4}
              y={cy + 3}
              fill="rgba(232,236,255,0.7)"
              fontSize="9"
            >
              {p.label}
            </text>
          </g>
        );
      })}
      {/* labels */}
      <text x={width / 2} y={height - 6} fill="rgba(108,117,159,0.8)" fontSize="9" textAnchor="middle">{xLabel}</text>
      <text x={12} y={height / 2} fill="rgba(108,117,159,0.8)" fontSize="9" textAnchor="middle" transform={`rotate(-90 12 ${height / 2})`}>{yLabel}</text>
    </svg>
  );
}
