interface Slice {
  label: string;
  value: number;
  color: string;
}

export function Donut({
  data,
  size = 160,
  thickness = 24,
  centerLabel
}: {
  data: Slice[];
  size?: number;
  thickness?: number;
  centerLabel?: React.ReactNode;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(124,108,255,0.08)" strokeWidth={thickness} fill="none" />
        {data.map((d, i) => {
          const dash = (d.value / total) * c;
          const seg = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={d.color}
              strokeWidth={thickness}
              fill="none"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += dash;
          return seg;
        })}
      </svg>
      {centerLabel != null && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{centerLabel}</div>
      )}
    </div>
  );
}
