"use client";

import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Segmented } from "@/components/Segmented";
import { formatNumber, formatPKR } from "@/lib/format";
import type { LatestRate } from "@/lib/types";

interface QuickCalculatorsProps {
  gold24kTola: LatestRate | null;
  currencyRates: LatestRate[];
}

const CURRENCIES = ["PKR", "USD", "EUR", "GBP", "SAR", "AED"] as const;
type CurrencyCode = (typeof CURRENCIES)[number];

export function QuickCalculators({
  gold24kTola,
  currencyRates,
}: QuickCalculatorsProps) {
  const [weightStr, setWeightStr] = useState("2.5");
  const [unit, setUnit] = useState<"tola" | "gram">("tola");
  const [karat, setKarat] = useState<"24K" | "22K">("24K");

  const weight = Math.max(0, Number.parseFloat(weightStr) || 0);
  const live24kTola = gold24kTola?.price_pkr ?? 0;
  const pricePerGram24 = live24kTola > 0 ? live24kTola / 11.664 : 0;
  const pricePerGram =
    karat === "24K" ? pricePerGram24 : pricePerGram24 * (22 / 24);
  const grams = unit === "tola" ? weight * 11.664 : weight;
  const estimatedPkr = grams * pricePerGram;
  const perUnitRate = unit === "tola" ? pricePerGram * 11.664 : pricePerGram;

  const [amountStr, setAmountStr] = useState("100");
  const [fromCur, setFromCur] = useState<CurrencyCode>("USD");
  const [toCur, setToCur] = useState<CurrencyCode>("PKR");

  function getPkrPerUnit(code: CurrencyCode): number {
    if (code === "PKR") return 1;
    const match = currencyRates.find(
      (r) => r.symbol === code && r.market_scope === "pakistan_interbank"
    );
    return match?.price_pkr ?? 0;
  }

  const amount = Math.max(0, Number.parseFloat(amountStr) || 0);
  const fromPkr = getPkrPerUnit(fromCur);
  const toPkr = getPkrPerUnit(toCur);
  const converted =
    fromPkr > 0 && toPkr > 0 ? (amount * fromPkr) / toPkr : null;
  const unitRate = fromPkr > 0 && toPkr > 0 ? fromPkr / toPkr : null;

  function handleSwap() {
    setFromCur(toCur);
    setToCur(fromCur);
  }

  return (
    <div className="flex flex-col gap-3.5 h-full justify-between">
      {/* Gold Calculator Card */}
      <div
        style={{
          background: "var(--cardbg)",
          borderColor: "var(--hero-border)",
          boxShadow: "var(--sh)",
        }}
        className="rounded-[22px] border p-4 md:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[14px] font-semibold">Gold Price Calculator</p>
            <p style={{ color: "var(--mu)" }} className="text-[11px]">
              Check how much your gold is worth today
            </p>
          </div>
          <Link
            href="/calculators/gold"
            style={{ color: "var(--gd)" }}
            className="text-[12px] font-semibold hover:underline shrink-0"
          >
            Full tool →
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
          <div>
            <label
              htmlFor="quick-gold-weight"
              style={{ color: "var(--mu)" }}
              className="block text-[11px] font-medium mb-1"
            >
              Weight ({unit === "tola" ? "Tola" : "g"})
            </label>
            <input
              id="quick-gold-weight"
              aria-label="Gold weight"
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
              className="h-[44px] w-full rounded-[12px] border px-3 text-[16px] font-semibold tabular-nums"
            />
          </div>
          <Segmented
            value={unit}
            onChange={setUnit}
            fullWidth
            ariaLabel="Gold weight unit"
            options={[
              { value: "tola", label: "Tola" },
              { value: "gram", label: "Gram" },
            ]}
          />
          <Segmented
            value={karat}
            onChange={setKarat}
            fullWidth
            ariaLabel="Gold purity karat"
            options={[
              { value: "24K", label: "24K" },
              { value: "22K", label: "22K" },
            ]}
          />
        </div>

        <div
          style={{
            background: "var(--gold-tint)",
            borderColor: "var(--hero-border)",
          }}
          className="mt-3 rounded-[14px] border px-3.5 py-2.5 flex flex-wrap items-baseline justify-between gap-2"
        >
          <div>
            <div
              style={{ color: "var(--mu)" }}
              className="text-[10px] font-medium uppercase tracking-[0.12em]"
            >
              ESTIMATED VALUE
            </div>
            <div
              style={{ color: "var(--gd)" }}
              className="font-display text-[24px] md:text-[26px] font-bold leading-tight tabular-nums"
            >
              {live24kTola > 0 ? `PKR ${formatPKR(estimatedPkr, 0)}` : "—"}
            </div>
          </div>
          {live24kTola > 0 && (
            <div style={{ color: "var(--mu)" }} className="text-[11px] tabular-nums">
              {weight || 0} {unit === "tola" ? "Tola" : "g"} ({karat}) · PKR{" "}
              {formatPKR(perUnitRate, 0)}/{unit}
            </div>
          )}
        </div>
      </div>

      {/* Currency Converter Card */}
      <div className="aurum-card rounded-[22px] p-4 md:p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[14px] font-semibold">Currency Converter</p>
            <p style={{ color: "var(--mu)" }} className="text-[11px]">
              Instant interbank conversion
            </p>
          </div>
          <Link
            href="/calculators/currency"
            style={{ color: "var(--gd)" }}
            className="text-[12px] font-semibold hover:underline shrink-0"
          >
            Full tool →
          </Link>
        </div>

        <div className="mt-3">
          <label
            htmlFor="quick-fx-amount"
            style={{ color: "var(--mu)" }}
            className="block text-[11px] font-medium mb-1"
          >
            Amount to convert
          </label>
          <div className="flex items-center gap-2">
          <input
            id="quick-fx-amount"
            aria-label="Amount to convert"
            type="number"
            min="0"
            step="any"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] flex-1 min-w-0 rounded-[12px] border px-3 text-[15px] font-semibold tabular-nums"
          />

          <select
            id="quick-fx-from"
            aria-label="From currency"
            value={fromCur}
            onChange={(e) => setFromCur(e.target.value as CurrencyCode)}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] rounded-[12px] border px-2.5 text-[13px] font-semibold"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap currencies"
            style={{
              background: "var(--gf)",
              color: "var(--ongd)",
            }}
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-90"
          >
            <ArrowLeftRight size={15} strokeWidth={2} aria-hidden="true" />
          </button>
          </div>
        </div>

        <div className="mt-2.5">
          <span
            style={{ color: "var(--mu)" }}
            className="block text-[11px] font-medium mb-1"
          >
            Converted amount
          </span>
          <div className="flex items-center gap-2">
          <div
            style={{
              background: "var(--tint-subtle)",
              borderColor: "var(--border)",
              color: "var(--tx)",
            }}
            className="flex h-[44px] flex-1 items-center rounded-[12px] border px-3 text-[15px] font-semibold tabular-nums"
          >
            {converted !== null
              ? `${formatNumber(converted, toCur === "PKR" ? 0 : 2)} ${toCur}`
              : "—"}
          </div>

          <select
            id="quick-fx-to"
            aria-label="To currency"
            value={toCur}
            onChange={(e) => setToCur(e.target.value as CurrencyCode)}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] rounded-[12px] border px-2.5 text-[13px] font-semibold"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          </div>
        </div>

        <p style={{ color: "var(--mu)" }} className="mt-2 text-[11px] tabular-nums">
          {unitRate !== null
            ? `1 ${fromCur} = ${formatNumber(unitRate, 2)} ${toCur} (Interbank rate)`
            : "Interbank rates load after sync"}
        </p>
      </div>
    </div>
  );
}
