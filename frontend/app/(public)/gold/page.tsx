"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { GoldBoard } from "@/components/GoldBoard";
import { Header } from "@/components/Header";
import { HealthDrawer } from "@/components/HealthDrawer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { TickerStrip } from "@/components/TickerStrip";
import { formatPKR } from "@/lib/format";
import type { HealthScrapersPayload, RatesAllPayload } from "@/lib/types";

export default function GoldDetailPage() {
  const [rates, setRates] = useState<RatesAllPayload | null>(null);
  const [health, setHealth] = useState<HealthScrapersPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [healthOpen, setHealthOpen] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [rRes, hRes] = await Promise.all([
          fetch("/api/rates/all", { cache: "no-store" }),
          fetch("/api/health/scrapers", { cache: "no-store" }),
        ]);
        if (rRes.ok) setRates(await rRes.json());
        if (hRes.ok) setHealth(await hRes.json());
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const gold24kTola =
    rates?.gold.find(
      (r) => r.market_scope === "sarafa" && r.symbol === "GOLD_24K_TOLA"
    )?.price_pkr ?? null;

  const perGram24 = gold24kTola !== null ? gold24kTola / 11.664 : null;

  const unitRows = [
    { label: "24K (Pure 99.9%)", factor: 1 },
    { label: "22K (Jewellery)", factor: 22 / 24 },
    { label: "21K (Traditional)", factor: 21 / 24 },
    { label: "18K (Light)", factor: 18 / 24 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenHealth={() => setHealthOpen(true)}
        healthStatus={health?.overall ?? "healthy"}
      />
      <TickerStrip />

      <main className="flex-1">
        <div className="mx-auto max-w-[1200px] px-5 pt-6 md:px-8">
          <Link
            href="/"
            style={{ color: "var(--gd)" }}
            className="inline-flex min-h-[44px] items-center text-[13px] font-semibold hover:underline"
          >
            ← Back to all markets
          </Link>
        </div>

        <GoldBoard
          goldRates={rates?.gold ?? []}
          silverRates={rates?.silver ?? []}
          loading={loading}
          hideDetailsButton={true}
        />

        {/* Complete Unit Breakdown Table (1g, 10g, 1 Tola, 1 Oz, 1 Kg) */}
        <section className="mx-auto max-w-[1200px] px-5 pb-12 md:px-8">
          <div className="aurum-card rounded-[24px] p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p
                  style={{ color: "var(--gd)" }}
                  className="text-[11px] font-medium uppercase tracking-[0.16em]"
                >
                  COMPLETE WEIGHT BREAKDOWN
                </p>
                <h2 className="mt-1 font-display text-[24px] md:text-[30px] font-bold">
                  Pakistan Gold Rates by Weight
                </h2>
              </div>
              <Link
                href="/calculators/gold"
                style={{ background: "var(--gf)", color: "var(--ongd)" }}
                className="inline-flex h-[44px] items-center justify-center rounded-full px-5 text-[13px] font-semibold hover:opacity-90"
              >
                Open Gold Calculator →
              </Link>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr
                    style={{ color: "var(--mu)", borderColor: "var(--border)" }}
                    className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
                  >
                    <th className="pb-3 pr-3">PURITY</th>
                    <th className="pb-3 px-3 text-right">1 GRAM</th>
                    <th className="pb-3 px-3 text-right">10 GRAMS</th>
                    <th className="pb-3 px-3 text-right">1 TOLA (11.664G)</th>
                    <th className="pb-3 px-3 text-right">1 TROY OZ (31.1G)</th>
                    <th className="pb-3 pl-3 text-right">1 KILOGRAM</th>
                  </tr>
                </thead>
                <tbody style={{ borderColor: "var(--border)" }} className="divide-y">
                  {unitRows.map((row) => {
                    const g = perGram24 !== null ? perGram24 * row.factor : null;
                    return (
                      <tr key={row.label} style={{ borderColor: "var(--border)" }}>
                        <td className="py-4 pr-3 font-display text-[15px] font-bold">
                          {row.label}
                        </td>
                        <td className="py-4 px-3 text-right text-[14px] font-semibold tabular-nums">
                          {g !== null ? `PKR ${formatPKR(g, 0)}` : "—"}
                        </td>
                        <td className="py-4 px-3 text-right text-[14px] font-semibold tabular-nums">
                          {g !== null ? `PKR ${formatPKR(g * 10, 0)}` : "—"}
                        </td>
                        <td className="py-4 px-3 text-right text-[14px] font-semibold tabular-nums">
                          {g !== null ? `PKR ${formatPKR(g * 11.664, 0)}` : "—"}
                        </td>
                        <td className="py-4 px-3 text-right text-[14px] font-semibold tabular-nums">
                          {g !== null ? `PKR ${formatPKR(g * 31.1035, 0)}` : "—"}
                        </td>
                        <td className="py-4 pl-3 text-right text-[14px] font-semibold tabular-nums">
                          {g !== null ? `PKR ${formatPKR(g * 1000, 0)}` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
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
