"use client";

import { Gem, Globe2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChangeIndicator } from "@/components/ChangeIndicator";
import { Segmented } from "@/components/Segmented";
import { formatPKR, formatUSD } from "@/lib/format";
import type { LatestRate } from "@/lib/types";

interface GoldBoardProps {
  goldRates: LatestRate[];
  silverRates: LatestRate[];
  loading: boolean;
  hideDetailsButton?: boolean;
}

export function GoldBoard({
  goldRates,
  silverRates,
  loading,
  hideDetailsButton = false,
}: GoldBoardProps) {
  const [metal, setMetal] = useState<"gold" | "silver">("gold");

  useEffect(() => {
    function syncFromHash() {
      if (window.location.hash === "#silver") {
        setMetal("silver");
      } else if (window.location.hash === "#gold") {
        setMetal("gold");
      }
    }
    function onMetalEvent(e: Event) {
      const detail = (e as CustomEvent<"gold" | "silver">).detail;
      if (detail === "gold" || detail === "silver") {
        setMetal(detail);
      }
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("aurum:metal", onMetalEvent);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("aurum:metal", onMetalEvent);
    };
  }, []);

  const isGold = metal === "gold";
  const activeList = isGold ? goldRates : silverRates;

  const intl = activeList.find((r) => r.market_scope === "international");
  const intlUsd = intl?.price_usd ?? null;
  const intlPerGram = intlUsd !== null ? intlUsd / 31.1035 : null;
  const intlPer10g = intlPerGram !== null ? intlPerGram * 10 : null;
  const intlPerTolaUsd = intlPerGram !== null ? intlPerGram * 11.664 : null;

  const sarafaList = activeList.filter((r) => r.market_scope === "sarafa");
  const isFormulaFallback = sarafaList.some((r) =>
    r.source_name.toLowerCase().includes("formula")
  );

  const goldRows = [
    { label: "24K", note: "Pure 99.9%", tag: "Benchmark", karat: 24 },
    { label: "22K", note: "Jewellery", tag: "Popular", karat: 22 },
    { label: "21K", note: "Traditional", tag: null, karat: 21 },
    { label: "18K", note: "Light", tag: null, karat: 18 },
  ].map((row) => {
    const tola = sarafaList.find(
      (r) => r.purity_karat === row.karat && r.unit === "tola"
    );
    const tenG = sarafaList.find(
      (r) => r.purity_karat === row.karat && r.unit === "10g"
    );
    return {
      label: row.label,
      note: row.note,
      tag: row.tag,
      tola: tola?.price_pkr ?? null,
      tenG: tenG?.price_pkr ?? null,
      change: tola?.change_percent ?? tenG?.change_percent ?? null,
    };
  });

  const silverRows = [
    { label: "Pure 999", note: "Fine silver", tag: "Benchmark", karat: 999 },
    { label: "Sterling 925", note: "Jewellery", tag: "Popular", karat: 925 },
  ].map((row) => {
    const tola = sarafaList.find(
      (r) => r.purity_karat === row.karat && r.unit === "tola"
    );
    const tenG = sarafaList.find(
      (r) => r.purity_karat === row.karat && r.unit === "10g"
    );
    return {
      label: row.label,
      note: row.note,
      tag: row.tag,
      tola: tola?.price_pkr ?? null,
      tenG: tenG?.price_pkr ?? null,
      change: tola?.change_percent ?? tenG?.change_percent ?? null,
    };
  });

  const rows = isGold ? goldRows : silverRows;

  return (
    <section
      id="gold"
      className="scroll-mt-24 relative mx-auto max-w-[1200px] px-5 py-10 md:px-8 md:py-16"
    >
      <span id="silver" aria-hidden="true" className="absolute -top-20" />

      {/* Header row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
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
              PRECIOUS METALS
            </p>
          </div>
          <h2 className="mt-2 font-display text-[30px] md:text-[40px] font-bold leading-[1.1] tracking-[-0.015em]">
            International vs. Pakistan
          </h2>
        </div>

        <div className="w-full md:w-auto">
          <Segmented
            value={metal}
            onChange={setMetal}
            fullWidth
            ariaLabel="Switch between Gold and Silver"
            options={[
              { value: "gold", label: "Gold" },
              { value: "silver", label: "Silver" },
            ]}
          />
        </div>
      </div>

      {/* Two cards side by side */}
      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Global Spot Price */}
        <div className="aurum-card rounded-[22px] md:rounded-[24px] p-6 md:p-8 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ color: "var(--mu)" }}
                className="inline-flex items-center gap-2 text-[11px] md:text-[12px] font-medium uppercase tracking-[0.12em]"
              >
                <Globe2 size={14} strokeWidth={1.8} style={{ color: "var(--gd)" }} />
                <span>Global Spot Price · {isGold ? "Gold" : "Silver"}</span>
              </span>
              <span
                style={{
                  background: "var(--gold-tint)",
                  borderColor: "var(--hero-border)",
                  color: "var(--gd)",
                }}
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
              >
                {isGold ? "XAU / USD" : "XAG / USD"}
              </span>
            </div>

            {loading ? (
              <div className="mt-5 h-14 w-48 rounded-xl animate-pulse bg-white/10" />
            ) : (
              <div className="mt-4 font-display text-[42px] md:text-[54px] font-bold leading-none tracking-[-0.02em] tabular-nums">
                {intlUsd !== null ? formatUSD(intlUsd, 2) : "—"}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 text-[13px]">
              <ChangeIndicator change={intl?.change_percent} pill className="text-[12px] px-2.5 py-0.5" />
              <span style={{ color: "var(--mu)" }}>per troy ounce (31.1g)</span>
            </div>
          </div>

          <div
            style={{ borderColor: "var(--border)" }}
            className="mt-7 border-t divide-y"
          >
            <div
              style={{ borderColor: "var(--border)" }}
              className="flex items-center justify-between py-3 text-[14px]"
            >
              <span style={{ color: "var(--mu)" }}>Per 1 gram</span>
              <span className="font-semibold tabular-nums">
                {intlPerGram !== null ? formatUSD(intlPerGram, 2) : "—"}
              </span>
            </div>
            <div
              style={{ borderColor: "var(--border)" }}
              className="flex items-center justify-between py-3 text-[14px]"
            >
              <span style={{ color: "var(--mu)" }}>Per 10 grams</span>
              <span className="font-semibold tabular-nums">
                {intlPer10g !== null ? formatUSD(intlPer10g, 2) : "—"}
              </span>
            </div>
            <div
              style={{ borderColor: "var(--border)" }}
              className="flex items-center justify-between py-3 text-[14px]"
            >
              <span style={{ color: "var(--mu)" }}>Per 1 tola (11.664g)</span>
              <span className="font-semibold tabular-nums">
                {intlPerTolaUsd !== null ? formatUSD(intlPerTolaUsd, 2) : "—"}
              </span>
            </div>
            <div
              style={{ borderColor: "var(--border)" }}
              className="flex items-center justify-between pt-3 text-[13px]"
            >
              <span style={{ color: "var(--mu)" }}>Live source</span>
              <span className="font-medium">
                {intl?.source_name ?? "Pending sync"}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Pakistan Market Rates */}
        <div className="aurum-card rounded-[22px] md:rounded-[24px] p-6 md:p-8 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ color: "var(--mu)" }}
                className="inline-flex items-center gap-2 text-[11px] md:text-[12px] font-medium uppercase tracking-[0.12em]"
              >
                <Gem size={14} strokeWidth={1.8} style={{ color: "var(--gd)" }} />
                <span>Pakistan Market Rates</span>
              </span>
              <span
                style={{
                  background: "var(--tint-subtle)",
                  borderColor: "var(--border)",
                  color: "var(--mu)",
                }}
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
              >
                PKR · Sarafa
              </span>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    style={{
                      color: "var(--mu)",
                      borderColor: "var(--border)",
                    }}
                    className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
                  >
                    <th className="pb-3 pr-3">PURITY</th>
                    <th className="pb-3 px-3 text-right">PER TOLA</th>
                    <th className="pb-3 px-3 text-right">PER 10 GRAMS</th>
                    <th className="hidden md:table-cell pb-3 pl-3 text-right">24H</th>
                  </tr>
                </thead>
                <tbody style={{ borderColor: "var(--border)" }} className="divide-y">
                  {rows.map((row) => (
                    <tr key={row.label} style={{ borderColor: "var(--border)" }}>
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            style={{
                              background: "var(--gold-tint)",
                              color: "var(--gd)",
                              borderColor: "var(--hero-border)",
                            }}
                            className="inline-flex items-center justify-center rounded-lg border px-2.5 py-1 font-display text-[13px] md:text-[14px] font-bold"
                          >
                            {row.label}
                          </span>
                          <div>
                            <div className="text-[13px] font-medium leading-tight">
                              {row.note}
                            </div>
                            {row.tag && (
                              <div
                                style={{ color: "var(--gd)" }}
                                className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                              >
                                {row.tag}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right text-[15px] md:text-[18px] font-semibold tabular-nums whitespace-nowrap">
                        {loading
                          ? "..."
                          : row.tola !== null
                            ? `PKR ${formatPKR(row.tola, 0)}`
                            : "—"}
                      </td>
                      <td className="py-3.5 px-3 text-right text-[15px] md:text-[18px] font-semibold tabular-nums whitespace-nowrap">
                        {loading
                          ? "..."
                          : row.tenG !== null
                            ? `PKR ${formatPKR(row.tenG, 0)}`
                            : "—"}
                      </td>
                      <td className="hidden md:table-cell py-3.5 pl-3 text-right">
                        <ChangeIndicator change={row.change} pill className="text-[11px] px-2.5 py-0.5" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p style={{ color: "var(--mu)" }} className="text-[12px] max-w-[440px]">
              {isFormulaFallback
                ? "Calculated from live global rate & USD/PKR (1 Tola = 11.664g)."
                : "Live Pakistan Sarafa market rates (1 Tola = 11.664g)."}
            </p>
            {!hideDetailsButton && (
              <Link
                href="/gold"
                style={{
                  background: "var(--gf)",
                  color: "var(--ongd)",
                }}
                className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full px-5 text-[13px] font-semibold transition-opacity hover:opacity-90"
              >
                View Details →
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
