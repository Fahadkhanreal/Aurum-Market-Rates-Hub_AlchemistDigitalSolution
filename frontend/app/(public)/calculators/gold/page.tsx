"use client";

import { useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HealthDrawer } from "@/components/HealthDrawer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Segmented } from "@/components/Segmented";
import { TickerStrip } from "@/components/TickerStrip";
import { formatPKR } from "@/lib/format";
import type { HealthScrapersPayload, RatesAllPayload } from "@/lib/types";

export default function FullGoldCalculatorPage() {
  const [rates, setRates] = useState<RatesAllPayload | null>(null);
  const [health, setHealth] = useState<HealthScrapersPayload | null>(null);
  const [healthOpen, setHealthOpen] = useState(false);

  const [weightStr, setWeightStr] = useState("2.5");
  const [unit, setUnit] = useState<"tola" | "gram">("tola");
  const [karat, setKarat] = useState<"24K" | "22K" | "21K" | "18K">("24K");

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

  const gold24kTola =
    rates?.gold.find(
      (r) => r.market_scope === "sarafa" && r.symbol === "GOLD_24K_TOLA"
    )?.price_pkr ?? 0;

  const weight = Math.max(0, Number.parseFloat(weightStr) || 0);
  const grams = unit === "tola" ? weight * 11.664 : weight;
  const karatNum = Number.parseInt(karat, 10);
  const perGram24 = gold24kTola > 0 ? gold24kTola / 11.664 : 0;
  const perGram = perGram24 * (karatNum / 24);
  const totalPkr = grams * perGram;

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
          PRECIOUS METALS TOOL
        </p>
        <h1 className="mt-2 font-display text-[32px] md:text-[44px] font-bold">
          Gold Purity & Weight Calculator
        </h1>
        <p style={{ color: "var(--mu)" }} className="mt-2 text-[15px]">
          Live valuation using Pakistani Sarafa 24K base rate (1 Tola = 11.664 grams).
        </p>

        <div
          style={{
            background: "var(--cardbg)",
            borderColor: "var(--hero-border)",
            boxShadow: "var(--sh)",
          }}
          className="mt-8 rounded-[24px] border p-6 md:p-8 flex flex-col gap-5"
        >
          <div>
            <label
              htmlFor="full-gold-weight"
              style={{ color: "var(--mu)" }}
              className="block text-[12px] font-medium mb-2"
            >
              Weight ({unit === "tola" ? "Tola" : "Grams"})
            </label>
            <input
              id="full-gold-weight"
              type="number"
              min="0"
              step="0.01"
              value={weightStr}
              onChange={(e) => setWeightStr(e.target.value)}
              style={{
                background: "var(--input-bg)",
                borderColor: "var(--border-strong)",
                color: "var(--tx)",
              }}
              className="h-[52px] w-full rounded-[14px] border px-4 text-[22px] font-semibold tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Segmented
              value={unit}
              onChange={setUnit}
              fullWidth
              ariaLabel="Weight unit"
              options={[
                { value: "tola", label: "Tola" },
                { value: "gram", label: "Gram" },
              ]}
            />
            <Segmented
              value={karat}
              onChange={setKarat}
              fullWidth
              ariaLabel="Purity karat"
              options={[
                { value: "24K", label: "24K" },
                { value: "22K", label: "22K" },
                { value: "21K", label: "21K" },
                { value: "18K", label: "18K" },
              ]}
            />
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
              ESTIMATED VALUE ({grams.toFixed(3)} GRAMS · {karat})
            </div>
            <div
              style={{ color: "var(--gd)" }}
              className="mt-2 font-display text-[40px] md:text-[48px] font-bold tabular-nums"
            >
              {gold24kTola > 0 ? `PKR ${formatPKR(totalPkr, 0)}` : "—"}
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
