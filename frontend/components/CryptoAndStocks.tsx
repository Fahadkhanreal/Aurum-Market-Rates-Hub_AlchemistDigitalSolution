"use client";

import { Line, LineChart, ResponsiveContainer } from "recharts";
import { ChangeIndicator } from "@/components/ChangeIndicator";
import { formatPKR, formatUSD } from "@/lib/format";
import type { HistoryPoint, LatestRate } from "@/lib/types";

interface CryptoAndStocksProps {
  cryptoRates: LatestRate[];
  stockRates: LatestRate[];
  kseSparkline: HistoryPoint[];
  loading: boolean;
}

const CRYPTO_ORDER = [
  { symbol: "BTC", label: "Bitcoin (BTC)", decimals: 0, pkrDecimals: 0 },
  { symbol: "ETH", label: "Ethereum (ETH)", decimals: 0, pkrDecimals: 0 },
  {
    symbol: "USDT",
    label: "Tether (USDT · Stablecoin)",
    decimals: 2,
    pkrDecimals: 2,
  },
];

export function CryptoAndStocks({
  cryptoRates,
  stockRates,
  kseSparkline,
  loading,
}: CryptoAndStocksProps) {
  const kse = stockRates.find((r) => r.symbol === "KSE100");
  const ksePoints = kse?.change_value ?? null;
  const ksePositive = ksePoints !== null && ksePoints >= 0;

  const sparkData = kseSparkline.map((pt, i) => ({
    idx: i,
    val: pt.pricePkr ?? 0,
  }));

  return (
    <section
      id="crypto"
      className="scroll-mt-24 mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-12"
    >
      <div className="inline-flex items-center gap-2.5">
        <span
          className="h-[2px] w-5 rounded-full"
          style={{ backgroundColor: "var(--gd)" }}
          aria-hidden="true"
        />
        <p
          style={{ color: "var(--gd)" }}
          className="text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em]"
        >
          CRYPTO & EQUITIES
        </p>
      </div>
      <h2 className="mt-2 font-display text-[30px] md:text-[40px] font-bold leading-[1.1] tracking-[-0.015em]">
        Digital assets & the KSE-100
      </h2>

      <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Three crypto cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7 order-2 lg:order-1">
          {CRYPTO_ORDER.map((c) => {
            const rate = cryptoRates.find((r) => r.symbol === c.symbol);
            return (
              <div
                key={c.symbol}
                className="aurum-card rounded-[20px] p-5 flex items-center justify-between sm:flex-col sm:items-stretch sm:justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: "var(--mu)" }}
                      className="text-[12px] font-medium"
                    >
                      {c.label}
                    </span>
                    <div className="hidden sm:block shrink-0">
                      <ChangeIndicator change={rate?.change_percent} />
                    </div>
                  </div>

                  <div className="mt-2 sm:mt-4 font-display text-[22px] sm:text-[28px] font-semibold leading-tight tabular-nums">
                    {loading
                      ? "..."
                      : rate?.price_usd != null
                        ? formatUSD(rate.price_usd, c.decimals)
                        : "—"}
                  </div>
                  <div
                    style={{ color: "var(--mu)" }}
                    className="mt-1 text-[13px] tabular-nums"
                  >
                    {loading
                      ? "..."
                      : rate?.price_pkr != null
                        ? `PKR ${formatPKR(rate.price_pkr, c.pkrDecimals)}`
                        : "PKR —"}
                  </div>
                </div>

                <div className="sm:hidden">
                  <ChangeIndicator change={rate?.change_percent} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Wider KSE-100 card (appears first on mobile) */}
        <div
          id="stocks"
          className="scroll-mt-24 aurum-hero-card rounded-[22px] p-6 lg:col-span-5 order-1 lg:order-2 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ color: "var(--mu)" }}
                className="text-[12px] font-medium"
              >
                Pakistan Stock Exchange (KSE-100)
              </span>
              <ChangeIndicator change={kse?.change_percent} pill />
            </div>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-[32px] md:text-[34px] font-bold leading-none tabular-nums">
                    {loading
                      ? "..."
                      : kse?.price_pkr != null
                        ? formatPKR(kse.price_pkr, 0)
                        : "—"}
                  </span>
                  <span style={{ color: "var(--mu)" }} className="text-[13px] font-medium">
                    pts
                  </span>
                </div>
                <div
                  style={{
                    color:
                      ksePoints === null
                        ? "var(--mu)"
                        : ksePositive
                          ? "var(--up)"
                          : "var(--dn)",
                  }}
                  className="mt-1.5 text-[13px] font-semibold tabular-nums"
                >
                  {ksePoints !== null
                    ? `${ksePositive ? "+" : ""}${formatPKR(ksePoints, 0)} pts today`
                    : "Awaiting PSX sync"}
                </div>
              </div>

              <div className="h-[52px] w-[140px]">
                {sparkData.length > 1 && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sparkData}>
                      <Line
                        type="monotone"
                        dataKey="val"
                        stroke="var(--gd)"
                        strokeWidth={2.4}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
