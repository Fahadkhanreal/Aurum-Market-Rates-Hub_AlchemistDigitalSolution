"use client";

import { ArrowLeftRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HealthDrawer } from "@/components/HealthDrawer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { TickerStrip } from "@/components/TickerStrip";
import { formatNumber } from "@/lib/format";
import type { HealthScrapersPayload, RatesAllPayload } from "@/lib/types";

const CURRENCIES = ["PKR", "USD", "EUR", "GBP", "SAR", "AED"] as const;
type CurrencyCode = (typeof CURRENCIES)[number];

export default function FullCurrencyConverterPage() {
  const [rates, setRates] = useState<RatesAllPayload | null>(null);
  const [health, setHealth] = useState<HealthScrapersPayload | null>(null);
  const [healthOpen, setHealthOpen] = useState(false);

  const [amountStr, setAmountStr] = useState("100");
  const [fromCur, setFromCur] = useState<CurrencyCode>("USD");
  const [toCur, setToCur] = useState<CurrencyCode>("PKR");

  useEffect(() => {
    async function load() {
      const [rRes, hRes] = await Promise.all([
        fetch("/api/rates/all", { cache: "no-store" }),
        fetch("/api/health/scrapers", { cache: "no-store" }),
      ]);
      if (rRes.ok) setRates(await rRes.json());
      if (hRes.ok) setHealth(await hRes.json());
    }
    load();
  }, []);

  function getPkrPerUnit(code: CurrencyCode): number {
    if (code === "PKR") return 1;
    const match = rates?.currency.find(
      (r) => r.symbol === code && r.market_scope === "pakistan_interbank"
    );
    return match?.price_pkr ?? 0;
  }

  const amount = Math.max(0, Number.parseFloat(amountStr) || 0);
  const fromPkr = getPkrPerUnit(fromCur);
  const toPkr = getPkrPerUnit(toCur);
  const converted = fromPkr > 0 && toPkr > 0 ? (amount * fromPkr) / toPkr : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenHealth={() => setHealthOpen(true)}
        healthStatus={health?.overall ?? "healthy"}
      />
      <TickerStrip />
      <main className="flex-1 mx-auto w-full max-w-[800px] px-5 py-10 md:px-8 md:py-14">
        <p
          style={{ color: "var(--gd)" }}
          className="text-[11px] font-medium uppercase tracking-[0.16em]"
        >
          FOREIGN EXCHANGE TOOL
        </p>
        <h1 className="mt-2 font-display text-[32px] md:text-[44px] font-bold">
          Multi-Currency Converter
        </h1>
        <p style={{ color: "var(--mu)" }} className="mt-2 text-[15px]">
          Convert between PKR, USD, EUR, GBP, SAR, and AED using live interbank rates.
        </p>

        <div className="aurum-card mt-8 rounded-[24px] p-6 md:p-8 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="number"
              min="0"
              step="any"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              aria-label="Amount"
              style={{
                background: "var(--input-bg)",
                borderColor: "var(--border-strong)",
                color: "var(--tx)",
              }}
              className="h-[52px] flex-1 rounded-[14px] border px-4 text-[20px] font-semibold tabular-nums"
            />
            <select
              value={fromCur}
              onChange={(e) => setFromCur(e.target.value as CurrencyCode)}
              aria-label="From currency"
              style={{
                background: "var(--input-bg)",
                borderColor: "var(--border-strong)",
                color: "var(--tx)",
              }}
              className="h-[52px] rounded-[14px] border px-4 text-[15px] font-semibold"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setFromCur(toCur);
                setToCur(fromCur);
              }}
              aria-label="Swap currencies"
              style={{ background: "var(--gf)", color: "var(--ongd)" }}
              className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full self-center"
            >
              <ArrowLeftRight size={18} strokeWidth={2} />
            </button>
            <select
              value={toCur}
              onChange={(e) => setToCur(e.target.value as CurrencyCode)}
              aria-label="To currency"
              style={{
                background: "var(--input-bg)",
                borderColor: "var(--border-strong)",
                color: "var(--tx)",
              }}
              className="h-[52px] rounded-[14px] border px-4 text-[15px] font-semibold"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              background: "var(--gold-tint)",
              borderColor: "var(--hero-border)",
            }}
            className="rounded-[18px] border p-6"
          >
            <div
              style={{ color: "var(--mu)" }}
              className="text-[11px] font-medium uppercase tracking-[0.14em]"
            >
              CONVERTED AMOUNT
            </div>
            <div
              style={{ color: "var(--gd)" }}
              className="mt-2 font-display text-[36px] md:text-[44px] font-bold tabular-nums"
            >
              {converted !== null
                ? `${formatNumber(converted, toCur === "PKR" ? 0 : 2)} ${toCur}`
                : "—"}
            </div>
          </div>
        </div>
      </main>
      <Footer onOpenHealth={() => setHealthOpen(true)} />
      <MobileTabBar />
      <HealthDrawer
        open={healthOpen}
        onClose={() => setHealthOpen(false)}
        health={health}
      />
    </div>
  );
}
