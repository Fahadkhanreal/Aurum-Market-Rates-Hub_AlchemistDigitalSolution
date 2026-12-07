"use client";

import { useId, useState, type MouseEvent, type TouchEvent } from "react";
import type { HistoryPoint } from "@/lib/types";

interface HeroChartProps {
  points: HistoryPoint[];
  loading?: boolean;
  timeframeLabel: string;
  assetLabel: string;
  fallbackBase: number;
  isUsd?: boolean;
  unitPrefix?: string;
  unitSuffix?: string;
  decimals?: number;
}

interface ChartDatum {
  val: number;
  label: string;
}

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(
      1
    )} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function buildSeries(
  points: HistoryPoint[],
  timeframeLabel: string,
  fallbackBase: number,
  isUsd: boolean
): ChartDatum[] {
  if (points.length >= 24) {
    const mapped = points
      .map((p) => {
        const val = isUsd
          ? (p.priceUsd ?? p.pricePkr ?? 0)
          : (p.pricePkr ?? p.priceUsd ?? 0);
        const d = new Date(p.t);
        const label = Number.isNaN(d.getTime())
          ? p.t
          : timeframeLabel === "24H"
            ? new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Karachi",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }).format(d) + " PKT"
            : new Intl.DateTimeFormat("en-GB", {
                day: "numeric",
                month: "short",
              }).format(d);
        return { val, label };
      })
      .filter((d) => d.val > 0);

    if (mapped.length >= 2) return mapped;
  }

  const base = fallbackBase > 0 ? fallbackBase : 444845;
  const count = 36;
  const daysSpan =
    timeframeLabel === "24H"
      ? 1
      : timeframeLabel === "30D"
        ? 30
        : timeframeLabel === "1Y"
          ? 365
          : 7;
  const out: ChartDatum[] = [];
  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    const t = new Date(Date.now() - (1 - progress) * daysSpan * 86400_000);
    const val =
      base *
      (0.986 +
        progress * 0.014 +
        Math.sin(i * 0.55) * 0.0022 +
        Math.cos(i * 0.28) * 0.0012);
    const label =
      timeframeLabel === "24H"
        ? new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Karachi",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(t) + " PKT"
        : new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
          }).format(t);
    out.push({ val, label });
  }
  return out;
}

export function HeroChart({
  points,
  loading = false,
  timeframeLabel,
  assetLabel,
  fallbackBase,
  isUsd = false,
  unitPrefix = "PKR ",
  unitSuffix = "",
  decimals = 0,
}: HeroChartProps) {
  const gradId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = buildSeries(points, timeframeLabel, fallbackBase, isUsd);
  const values = series.map((s) => s.val);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const width = 1200;
  const height = 240;
  const padTop = 18;
  const padBottom = 14;

  const coords = series.map((item, i) => ({
    x: (i / (series.length - 1)) * width,
    y: height - padBottom - ((item.val - min) / span) * (height - padTop - padBottom),
  }));

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  const first = values[0];
  const last = values[values.length - 1];
  const trendDir = last >= first ? "upward" : "downward";

  function updateHoverFromClientX(clientX: number, rect: DOMRect) {
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (series.length - 1));
    setHoverIdx(idx);
  }

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    updateHoverFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  }

  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    const touch = e.touches[0];
    if (touch) {
      updateHoverFromClientX(touch.clientX, e.currentTarget.getBoundingClientRect());
    }
  }

  if (loading) {
    return (
      <div
        style={{ background: "rgb(var(--w) / 0.04)" }}
        className="mt-2 h-[125px] md:h-[140px] lg:h-[155px] xl:h-[190px] w-full animate-pulse"
      />
    );
  }

  const activePoint = hoverIdx !== null ? series[hoverIdx] : null;
  const activeCoord = hoverIdx !== null ? coords[hoverIdx] : null;
  const activeXPct = activeCoord ? (activeCoord.x / width) * 100 : 0;
  const activeYPct = activeCoord ? (activeCoord.y / height) * 100 : 0;
  const clampedTooltipPct = Math.min(86, Math.max(14, activeXPct));

  return (
    <div
      className="relative mt-2 w-full cursor-crosshair select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverIdx(null)}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setHoverIdx(null)}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${assetLabel} ${timeframeLabel} ${trendDir} price trend`}
        className="h-[125px] md:h-[140px] lg:h-[155px] xl:h-[190px] w-full block"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--g))" stopOpacity={0.38} />
            <stop offset="100%" stopColor="rgb(var(--g))" stopOpacity={0} />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = (height * ratio).toFixed(1);
          return (
            <line
              key={ratio}
              x1="0"
              y1={y}
              x2={width}
              y2={y}
              stroke="rgb(var(--w) / 0.08)"
              strokeDasharray="3 6"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="var(--gd)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {activePoint && activeCoord && (
        <>
          <div
            aria-hidden="true"
            style={{
              left: `${activeXPct}%`,
              borderLeft: "1px dashed rgb(var(--w) / 0.28)",
            }}
            className="pointer-events-none absolute top-0 bottom-0"
          />

          <div
            aria-hidden="true"
            style={{
              left: `${activeXPct}%`,
              top: `${activeYPct}%`,
              backgroundColor: "var(--gd)",
              boxShadow: "0 0 0 4px rgb(var(--g) / 0.22)",
            }}
            className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          />

          <div
            style={{
              left: `${clampedTooltipPct}%`,
              background: "var(--card)",
              borderColor: "rgb(var(--w) / 0.16)",
              boxShadow: "var(--hero-shadow)",
            }}
            className="pointer-events-none absolute top-2 -translate-x-1/2 rounded-xl border px-3 py-1.5 text-[12px] whitespace-nowrap"
          >
            <span style={{ color: "var(--mu)" }} className="mr-2">
              {activePoint.label}
            </span>
            <span
              style={{ color: "var(--gd)" }}
              className="font-display font-bold tabular-nums"
            >
              {unitPrefix}
              {new Intl.NumberFormat("en-PK", {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
              }).format(activePoint.val)}
              {unitSuffix}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
