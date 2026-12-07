"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChangeIndicator } from "@/components/ChangeIndicator";
import { Segmented } from "@/components/Segmented";
import { formatNumber, formatPKR, formatUSD } from "@/lib/format";
import type { HistoryPoint, LatestRate, RatesAllPayload } from "@/lib/types";

interface TrendChartProps {
  rates: RatesAllPayload | null;
  initialPoints?: HistoryPoint[];
}

type SymbolKey = "GOLD_24K_TOLA" | "USDPKR" | "BTC" | "KSE100";

const SYMBOL_CONFIG: Record<
  SymbolKey,
  {
    pill: string;
    title: string;
    unit: string;
    currency: "PKR" | "USD" | "PTS";
  }
> = {
  GOLD_24K_TOLA: {
    pill: "Gold",
    title: "Gold 24K (per tola)",
    unit: "PKR",
    currency: "PKR",
  },
  USDPKR: {
    pill: "USD/PKR",
    title: "US Dollar to PKR",
    unit: "PKR",
    currency: "PKR",
  },
  BTC: {
    pill: "Bitcoin",
    title: "Bitcoin Price (USD)",
    unit: "USD",
    currency: "USD",
  },
  KSE100: {
    pill: "KSE-100",
    title: "PSX KSE-100 Index",
    unit: "pts",
    currency: "PTS",
  },
};

export function TrendChart({ rates, initialPoints = [] }: TrendChartProps) {
  const [symbol, setSymbol] = useState<SymbolKey>("GOLD_24K_TOLA");
  const [days, setDays] = useState<"7" | "30">("7");
  const [points, setPoints] = useState<HistoryPoint[]>(initialPoints);
  const [loadedKey, setLoadedKey] = useState<string>(
    initialPoints.length > 0 ? "GOLD_24K_TOLA-7" : ""
  );

  const currentKey = `${symbol}-${days}`;
  const loading = loadedKey !== currentKey;

  useEffect(() => {
    if (currentKey === "GOLD_24K_TOLA-7" && initialPoints.length > 0) {
      return;
    }
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/rates/history/${symbol}?days=${days}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (active) setPoints([]);
          return;
        }
        const json: HistoryPoint[] = await res.json();
        if (active) {
          setPoints(Array.isArray(json) ? json : []);
        }
      } catch {
        if (active) setPoints([]);
      } finally {
        if (active) setLoadedKey(`${symbol}-${days}`);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [symbol, days, currentKey, initialPoints.length]);

  const cfg = SYMBOL_CONFIG[symbol];

  const currentRate: LatestRate | undefined = (() => {
    if (!rates) return undefined;
    if (symbol === "GOLD_24K_TOLA") {
      return rates.gold.find((r) => r.symbol === "GOLD_24K_TOLA");
    }
    if (symbol === "USDPKR") {
      return rates.currency.find(
        (r) => r.symbol === "USD" && r.market_scope === "pakistan_interbank"
      );
    }
    if (symbol === "BTC") {
      return rates.crypto.find((r) => r.symbol === "BTC");
    }
    return rates.stocks.find((r) => r.symbol === "KSE100");
  })();

  const chartData = points.map((p, idx) => {
    const val =
      cfg.currency === "USD"
        ? (p.priceUsd ?? 0)
        : (p.pricePkr ?? p.priceUsd ?? 0);
    const d = new Date(p.t);
    const label = Number.isNaN(d.getTime())
      ? p.t
      : new Intl.DateTimeFormat("en-GB", {
          day: "numeric",
          month: "short",
        }).format(d);
    return { idx, date: label, value: val };
  });

  // Pick unique date indices so X-axis never repeats the same date
  const uniqueDateTicks: number[] = [];
  const seenDates = new Set<string>();
  for (const pt of chartData) {
    if (!seenDates.has(pt.date)) {
      seenDates.add(pt.date);
      uniqueDateTicks.push(pt.idx);
    }
  }
  const xTicks =
    uniqueDateTicks.length > 7
      ? uniqueDateTicks.filter(
          (_, i) =>
            i === 0 ||
            i === uniqueDateTicks.length - 1 ||
            i % Math.ceil(uniqueDateTicks.length / 5) === 0
        )
      : uniqueDateTicks;

  const periodChange = (() => {
    if (chartData.length >= 2) {
      const first = chartData[0].value;
      const last = chartData[chartData.length - 1].value;
      if (first > 0) return ((last - first) / first) * 100;
    }
    return currentRate?.change_percent ?? null;
  })();

  const formattedCurrent = (() => {
    if (!currentRate) return "—";
    if (cfg.currency === "USD") {
      return currentRate.price_usd != null ? formatUSD(currentRate.price_usd, 0) : "—";
    }
    if (symbol === "USDPKR") {
      return currentRate.price_pkr != null
        ? `PKR ${formatNumber(currentRate.price_pkr, 2)}`
        : "—";
    }
    if (symbol === "KSE100") {
      return currentRate.price_pkr != null
        ? `${formatPKR(currentRate.price_pkr, 0)} pts`
        : "—";
    }
    return currentRate.price_pkr != null
      ? `PKR ${formatPKR(currentRate.price_pkr, 0)}`
      : "—";
  })();

  function formatTick(val: number): string {
    if (cfg.currency === "USD") {
      return val >= 1000 ? `$${Math.round(val / 1000)}k` : `$${val}`;
    }
    if (symbol === "USDPKR") {
      return `${val.toFixed(1)}`;
    }
    return val >= 1000 ? `${Math.round(val / 1000)}k` : `${val}`;
  }

  const periodLow =
    chartData.length > 0 ? Math.min(...chartData.map((d) => d.value)) : null;
  const periodHigh =
    chartData.length > 0 ? Math.max(...chartData.map((d) => d.value)) : null;

  function formatSummaryVal(val: number | null): string {
    if (val === null) return "—";
    if (cfg.currency === "USD") return formatUSD(val, 0);
    if (symbol === "USDPKR") return `PKR ${formatNumber(val, 2)}`;
    if (symbol === "KSE100") return `${formatPKR(val, 0)} pts`;
    return `PKR ${formatPKR(val, 0)}`;
  }

  return (
    <div className="aurum-card h-full rounded-[24px] p-5 md:p-6 flex flex-col justify-between">
      <div>
        {/* Top row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span
                className="h-[2px] w-4 rounded-full"
                style={{ backgroundColor: "var(--gd)" }}
                aria-hidden="true"
              />
              <span
                style={{ color: "var(--gd)" }}
                className="text-[11px] font-semibold uppercase tracking-[0.14em]"
              >
                MARKET TRENDS
              </span>
            </div>
            <p className="text-[15px] font-semibold">{cfg.title}</p>
            <p style={{ color: "var(--mu)" }} className="text-[12px]">
              Past {days} days price movement
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-[28px] md:text-[32px] font-bold tabular-nums">
                {formattedCurrent}
              </span>
              <ChangeIndicator change={periodChange} />
            </div>
          </div>

          <div className="w-full sm:w-auto">
            <Segmented
              value={days}
              onChange={setDays}
              fullWidth
              ariaLabel="Select chart timeframe"
              options={[
                { value: "7", label: "7 Days" },
                { value: "30", label: "30 Days" },
              ]}
            />
          </div>
        </div>

        {/* Symbol selector pills */}
        <div
          className="mt-5 flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Select asset for trend chart"
        >
          {(Object.keys(SYMBOL_CONFIG) as SymbolKey[]).map((key) => {
            const active = symbol === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSymbol(key)}
                style={{
                  background: active ? "var(--gold-tint)" : "transparent",
                  color: active ? "var(--gd)" : "var(--mu)",
                  borderColor: active ? "var(--gd)" : "var(--border-strong)",
                }}
                className="h-[44px] shrink-0 rounded-full border px-4 text-[13px] font-semibold transition-colors"
              >
                {SYMBOL_CONFIG[key].pill}
              </button>
            );
          })}
        </div>
      </div>

      {/* Area Chart */}
      <div className="mt-4 h-[200px] md:h-[250px] w-full">
        {loading ? (
          <div
            style={{ background: "var(--tint-subtle)" }}
            className="h-full w-full rounded-2xl animate-pulse"
          />
        ) : chartData.length < 2 ? (
          <div
            style={{ borderColor: "var(--border)", color: "var(--mu)" }}
            className="h-full w-full rounded-2xl border border-dashed flex items-center justify-center text-[13px] px-4 text-center"
          >
            Historical trend points will appear after scheduled syncs accumulate data.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="trendGoldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gd)" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="var(--gd)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="idx"
                ticks={xTicks}
                tickFormatter={(idx) => chartData[Number(idx)]?.date ?? ""}
                tick={{ fill: "var(--mu)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatTick}
                tick={{ fill: "var(--mu)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={48}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border-strong)",
                  borderRadius: "12px",
                  color: "var(--tx)",
                  fontSize: "12px",
                }}
                labelFormatter={(idx) => chartData[Number(idx)]?.date ?? ""}
                formatter={(value: unknown) => {
                  const num = Number(value);
                  if (cfg.currency === "USD") {
                    return [formatUSD(num, 2), cfg.pill];
                  }
                  if (symbol === "USDPKR") {
                    return [`PKR ${formatNumber(num, 2)}`, cfg.pill];
                  }
                  return [`${formatPKR(num, 0)} ${cfg.unit}`, cfg.pill];
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--gd)"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="url(#trendGoldGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {chartData.length >= 2 && (
        <div
          style={{ borderColor: "var(--border)", color: "var(--mu)" }}
          className="mt-3 border-t pt-2.5 flex items-center justify-between text-[12px] tabular-nums"
        >
          <span>
            {days}D Low:{" "}
            <strong style={{ color: "var(--tx)" }}>
              {formatSummaryVal(periodLow)}
            </strong>
          </span>
          <span>
            {days}D High:{" "}
            <strong style={{ color: "var(--tx)" }}>
              {formatSummaryVal(periodHigh)}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
