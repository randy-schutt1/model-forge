"use client";

interface Props {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  highlight?: number;
  className?: string;
}

export function MiniBarChart({
  data,
  width = 600,
  height = 200,
  color = "#7c6cff",
  highlight,
  className
}: Props) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const gap = 4;
  const barW = (width - gap * (data.length - 1)) / data.length;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
    >
      {data.map((v, i) => {
        const h = (v / max) * (height - 12);
        const x = i * (barW + gap);
        const y = height - h;
        const isHi = highlight === i;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={3}
              fill={isHi ? "#22d3ee" : color}
              opacity={isHi ? 1 : 0.85}
            />
          </g>
        );
      })}
    </svg>
  );
}

export function AreaSpark({
  data,
  width = 800,
  height = 220,
  color = "#7c6cff",
  className
}: Props) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1 || 1);
  const points = data
    .map((v, i) => `${i * stepX},${height - ((v - min) / range) * (height - 12) - 6}`)
    .join(" L");
  const areaPath = `M0,${height} L${points} L${width},${height} Z`;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#areaGrad)" />
      <path
        d={`M${points}`}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
