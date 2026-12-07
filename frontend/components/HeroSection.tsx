"use client";

import { ArrowRight, Code2 } from "lucide-react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { ChangeIndicator } from "@/components/ChangeIndicator";
import {
  formatNumber,
  formatPKR,
  formatPKTTime,
  formatUSD,
} from "@/lib/format";
import type { HistoryPoint, LatestRate } from "@/lib/types";

interface HeroSectionProps {
  gold24kTola: LatestRate | null;
  gold24k10g: LatestRate | null;
  intlGold: LatestRate | null;
  usdPkr: LatestRate | null;
  btc: LatestRate | null;
  kse100: LatestRate | null;
  petrol: LatestRate | null;
  updatedAt: string | null;
  sparkline: HistoryPoint[];
  loading: boolean;
}

export function HeroSection({
  gold24kTola,
  gold24k10g,
  intlGold,
  usdPkr,
  btc,
  kse100,
  petrol,
  updatedAt,
  sparkline,
  loading,
}: HeroSectionProps) {
  const chartData = sparkline.map((pt, i) => {
    const d = new Date(pt.t);
    const label = Number.isNaN(d.getTime())
      ? `Day ${i + 1}`
      : new Intl.DateTimeFormat("en-GB", {
          day: "numeric",
          month: "short",
        }).format(d);
    return {
      idx: i,
      date: label,
      val: pt.pricePkr ?? pt.priceUsd ?? 0,
    };
  });

  const watchlist = [
    {
      code: "FX",
      label: "USD / PKR",
      sub: "Interbank rate",
      value:
        usdPkr?.price_pkr != null ? formatNumber(usdPkr.price_pkr, 2) : "—",
      change: usdPkr?.change_percent,
      href: "/#fx",
    },
    {
      code: "PSX",
      label: "KSE-100",
      sub:
        kse100?.change_value != null
          ? `${kse100.change_value >= 0 ? "+" : ""}${formatPKR(
              kse100.change_value,
              0
            )} pts`
          : "Pakistan Stock Exchange",
      value: kse100?.price_pkr != null ? formatPKR(kse100.price_pkr, 0) : "—",
      change: kse100?.change_percent,
      href: "/#stocks",
    },
    {
      code: "BTC",
      label: "BITCOIN",
      sub:
        btc?.price_pkr != null
          ? `PKR ${(btc.price_pkr / 1_000_000).toFixed(2)}M`
          : "USD Spot",
      value: btc?.price_usd != null ? formatUSD(btc.price_usd, 0) : "—",
      change: btc?.change_percent,
      href: "/#crypto",
    },
    {
      code: "PSO",
      label: "PETROL · SUPER",
      sub: "PKR / Litre",
      value:
        petrol?.price_pkr != null ? formatNumber(petrol.price_pkr, 2) : "—",
      change: petrol?.change_percent,
      href: "/#fuel",
    },
  ];

  return (
    <section className="relative overflow-hidden">
      {/* Subtle ambient gold glow behind terminal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 50% 0%, rgba(226, 184, 87, 0.09), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-5 pt-6 pb-8 md:px-8 md:pt-9 md:pb-10">
        {/* Top Editorial Command Bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="h-2 w-2 rounded-full animate-aurum-pulse shrink-0"
                style={{ backgroundColor: "var(--up)" }}
                aria-hidden="true"
              />
              <span
                style={{ color: "var(--gd)" }}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] tabular-nums"
              >
                LIVE TERMINAL · UPDATED{" "}
                {updatedAt ? formatPKTTime(updatedAt) : "SYNCING"}
              </span>
            </div>

            <h1 className="mt-2 font-display text-[32px] md:text-[46px] font-bold leading-[1.08] tracking-[-0.025em]">
              Global Markets.{" "}
              <span style={{ color: "var(--gd)" }}>Pakistan Rates.</span>
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="#embed"
              style={{
                background: "var(--tint-subtle)",
                borderColor: "var(--border-strong)",
                color: "var(--tx)",
              }}
              className="hidden sm:inline-flex h-[44px] items-center justify-center gap-2 rounded-full border px-5 text-[13px] font-semibold transition-colors hover:opacity-85"
            >
              <Code2 size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>Embed Ticker</span>
            </a>
            <a
              href="#overview"
              style={{
                background: "var(--gf)",
                color: "var(--ongd)",
              }}
              className="inline-flex h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold transition-opacity hover:opacity-90"
            >
              <span>All Markets</span>
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 12-Column Live Terminal Bento Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
          {/* Left 7 Columns: Flagship Gold 24K Chart Card */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="aurum-hero-card h-full rounded-[24px] p-5 md:p-7 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{
                        background: "var(--gold-tint)",
                        borderColor: "var(--hero-border)",
                        color: "var(--gd)",
                      }}
                      className="rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]"
                    >
                      XAU · 24K
                    </span>
                    <span
                      style={{ color: "var(--mu)" }}
                      className="text-[11px] md:text-[12px] font-medium uppercase tracking-[0.12em]"
                    >
                      PAKISTAN SARAFA · PER TOLA
                    </span>
                  </div>

                  {loading ? (
                    <div className="h-6 w-20 rounded-full animate-pulse bg-white/10" />
                  ) : (
                    <ChangeIndicator change={gold24kTola?.change_percent} pill />
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-baseline gap-2.5">
                    <span
                      style={{ color: "var(--mu)" }}
                      className="text-[16px] md:text-[20px] font-medium"
                    >
                      PKR
                    </span>
                    {loading ? (
                      <div className="h-14 w-52 rounded-xl animate-pulse bg-white/10" />
                    ) : (
                      <span className="font-display text-[44px] md:text-[64px] font-bold leading-none tracking-[-0.025em] tabular-nums">
                        {gold24kTola?.price_pkr != null
                          ? formatPKR(gold24kTola.price_pkr, 0)
                          : "—"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-[12px] md:text-[13px]">
                    <Link
                      href="/gold"
                      style={{
                        background: "var(--tint-subtle)",
                        borderColor: "var(--border)",
                      }}
                      className="rounded-xl border px-3 py-2 hover:opacity-90"
                    >
                      <div
                        style={{ color: "var(--mu)" }}
                        className="text-[10px] uppercase tracking-[0.1em]"
                      >
                        INTL XAU/USD
                      </div>
                      <div className="font-display font-bold tabular-nums mt-0.5">
                        {intlGold?.price_usd != null
                          ? formatUSD(intlGold.price_usd, 2)
                          : "—"}
                      </div>
                    </Link>

                    <Link
                      href="/gold"
                      style={{
                        background: "var(--tint-subtle)",
                        borderColor: "var(--border)",
                      }}
                      className="rounded-xl border px-3 py-2 hover:opacity-90"
                    >
                      <div
                        style={{ color: "var(--mu)" }}
                        className="text-[10px] uppercase tracking-[0.1em]"
                      >
                        PER 10 GRAMS
                      </div>
                      <div className="font-display font-bold tabular-nums mt-0.5">
                        {gold24k10g?.price_pkr != null
                          ? formatPKR(gold24k10g.price_pkr, 0)
                          : "—"}
                      </div>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Interactive 7-day Gold Area Chart */}
              <div className="mt-5 h-[120px] md:h-[155px] w-full">
                {chartData.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 8, right: 4, left: 4, bottom: 2 }}
                    >
                      <defs>
                        <linearGradient id="heroGoldGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--gd)" stopOpacity={0.34} />
                          <stop offset="100%" stopColor="var(--gd)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <YAxis hide domain={["auto", "auto"]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--hero-border)",
                          borderRadius: "10px",
                          color: "var(--tx)",
                          fontSize: "12px",
                          padding: "6px 10px",
                        }}
                        labelFormatter={(_, payload) =>
                          payload?.[0]?.payload?.date ?? ""
                        }
                        formatter={(value: unknown) => [
                          `PKR ${formatPKR(Number(value), 0)}`,
                          "24K Tola",
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="val"
                        stroke="var(--gd)"
                        strokeWidth={2.6}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="url(#heroGoldGrad)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div
                    style={{ borderColor: "var(--border)" }}
                    className="h-full w-full rounded-xl border border-dashed flex items-center justify-center text-[12px]"
                  >
                    <span style={{ color: "var(--mu)" }}>
                      {loading ? "Loading trend..." : "Trend builds after sync"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: 2x2 Live Market Watchlist Matrix */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {watchlist.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="aurum-card rounded-[20px] p-4 md:p-5 flex flex-col justify-between hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{
                        background: "var(--gold-tint)",
                        color: "var(--gd)",
                        borderColor: "var(--hero-border)",
                      }}
                      className="rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-[0.1em]"
                    >
                      {item.code}
                    </span>
                    <ChangeIndicator
                      change={item.change}
                      pill
                      className="text-[11px] px-2 py-0.5"
                    />
                  </div>

                  <div
                    style={{ color: "var(--mu)" }}
                    className="mt-3.5 text-[10px] md:text-[11px] font-medium uppercase tracking-[0.1em]"
                  >
                    {item.label}
                  </div>
                  <div className="mt-1 font-display text-[22px] md:text-[28px] font-bold leading-tight tabular-nums">
                    {loading ? "..." : item.value}
                  </div>
                </div>

                <div
                  style={{ color: "var(--mu)", borderColor: "var(--border)" }}
                  className="mt-3 border-t pt-2.5 text-[11px] truncate"
                >
                  {item.sub}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
