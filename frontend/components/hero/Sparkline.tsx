interface SparklineProps {
  values: number[];
  direction: "up" | "down" | "flat";
  width?: number;
  height?: number;
  className?: string;
}

export function Sparkline({
  values,
  direction,
  width = 80,
  height = 26,
  className = "",
}: SparklineProps) {
  const pts = values.length >= 2 ? values : [10, 10.4, 10.2, 10.8, 10.5, 11];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const pad = 2;

  const coords = pts.map((v, i) => {
    const x = (i / (pts.length - 1)) * width;
    const y = height - pad - ((v - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const stroke =
    direction === "up"
      ? "var(--up)"
      : direction === "down"
        ? "var(--dn)"
        : "var(--mu)";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <polyline
        points={coords.join(" ")}
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
