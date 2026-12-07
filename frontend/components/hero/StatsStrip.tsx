"use client";

import { Sparkline } from "@/components/hero/Sparkline";
import type { HeroAssetKey } from "@/hooks/useRates";
import { getDirection } from "@/lib/format";
import type { LatestRate, RatesAllPayload } from "@/lib/types";

interface StatsStripProps {
  rates: RatesAllPayload | null;
  loading: boolean;
  activeAsset: HeroAssetKey;
  onSelectAsset: (asset: HeroAssetKey) => void;
}

function fmtPK(val: number, decimals = 0): string {
  return new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

function makeSpark(base: number, dir: "up" | "down" | "flat"): number[] {
  const slope = dir === "down" ? -0.004 : 0.005;
  return [0, 1, 2, 3, 4, 5, 6].map(
    (i) => base * (1 + (i - 3) * slope + Math.sin(i * 1.3) * 0.002)
  );
}

export function StatsStrip({
  rates,
  loading,
  activeAsset,
  onSelectAsset,
}: StatsStripProps) {
  const goldTola = rates?.gold.find(
    (r: LatestRate) =>
      r.market_scope === "sarafa" && r.symbol === "GOLD_24K_TOLA"
  );
  const usdPkr = rates?.currency.find(
    (r: LatestRate) =>
      r.symbol === "USD" && r.market_scope === "pakistan_interbank"
  );
  const btc = rates?.crypto.find((r: LatestRate) => r.symbol === "BTC");
  const kse = rates?.stocks.find((r: LatestRate) => r.symbol === "KSE100");
  const silverTola = rates?.silver.find(
    (r: LatestRate) =>
      r.market_scope === "sarafa" && r.symbol === "SILVER_999_TOLA"
  );
  const petrol = rates?.fuel.find(
    (r: LatestRate) => r.symbol === "PETROL_SUPER"
  );

  const cells: Array<{
    key: HeroAssetKey;
    label: string;
    value: string;
    change: number;
    base: number;
  }> = [
    {
      key: "GOLD",
      label: "GOLD · 24K",
      value: goldTola?.price_pkr != null ? fmtPK(goldTola.price_pkr, 0) : "—",
      change: goldTola?.change_percent ?? 0,
      base: goldTola?.price_pkr ?? 444845,
    },
    {
      key: "USDPKR",
      label: "USD / PKR",
      value: usdPkr?.price_pkr != null ? fmtPK(usdPkr.price_pkr, 2) : "—",
      change: usdPkr?.change_percent ?? 0,
      base: usdPkr?.price_pkr ?? 281.4,
    },
    {
      key: "BTC",
      label: "BITCOIN",
      value: btc?.price_usd != null ? `$${fmtPK(btc.price_usd, 0)}` : "—",
      change: btc?.change_percent ?? 0,
      base: btc?.price_usd ?? 97420,
    },
    {
      key: "KSE100",
      label: "KSE-100",
      value: kse?.price_pkr != null ? fmtPK(kse.price_pkr, 0) : "—",
      change: kse?.change_percent ?? 0,
      base: kse?.price_pkr ?? 168420,
    },
    {
      key: "SILVER",
      label: "SILVER · TOLA",
      value:
        silverTola?.price_pkr != null ? fmtPK(silverTola.price_pkr, 0) : "—",
      change: silverTola?.change_percent ?? 0,
      base: silverTola?.price_pkr ?? 5531,
    },
    {
      key: "PETROL",
      label: "PETROL",
      value: petrol?.price_pkr != null ? fmtPK(petrol.price_pkr, 2) : "—",
      change: petrol?.change_percent ?? 0,
      base: petrol?.price_pkr ?? 266.45,
    },
  ];

  return (
    <div
      style={{ borderTop: "1px solid rgb(var(--w) / 0.1)" }}
      className="grid grid-cols-2 lg:grid-cols-6"
    >
      {cells.map((cell, idx) => {
        const isActive = activeAsset === cell.key;
        const dir = getDirection(cell.change);
        const arrow = dir === "up" ? "▲" : dir === "down" ? "▼" : "—";
        const chgColor =
          dir === "up"
            ? "var(--up)"
            : dir === "down"
              ? "var(--dn)"
              : "var(--mu)";

        const mobileBorder =
          idx % 2 === 1 ? "border-l lg:border-l" : idx > 0 ? "lg:border-l" : "";
        const mobileTopBorder = idx >= 2 ? "border-t lg:border-t-0" : "";

        return (
          <button
            key={cell.key}
            type="button"
            onClick={() => onSelectAsset(cell.key)}
            aria-pressed={isActive}
            style={{
              borderColor: "rgb(var(--w) / 0.1)",
              background: isActive ? "rgb(var(--g) / 0.1)" : "transparent",
              boxShadow: isActive ? "inset 0 2px 0 var(--gd)" : "none",
            }}
            className={`${mobileBorder} ${mobileTopBorder} text-left px-3.5 py-3 md:px-4 md:py-3.5 transition-colors hover:bg-[rgb(var(--w)/0.03)]`}
          >
            <div
              style={{ color: isActive ? "var(--gd)" : "var(--mu)" }}
              className="text-[11px] font-semibold uppercase tracking-[0.12em] truncate"
            >
              {cell.label}
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                {loading ? (
                  <div
                    style={{ background: "rgb(var(--w) / 0.08)" }}
                    className="h-6 w-16 rounded animate-pulse"
                  />
                ) : (
                  <div className="font-display text-[18px] md:text-[19px] font-bold tracking-[-0.02em] leading-tight tabular-nums truncate">
                    {cell.value}
                  </div>
                )}

                <div
                  style={{ color: chgColor }}
                  className="mt-1 text-[11px] font-semibold tabular-nums"
                >
                  <span aria-hidden="true">{arrow}</span>{" "}
                  {Math.abs(cell.change).toFixed(2)}%
                </div>
              </div>

              <Sparkline
                values={makeSpark(cell.base, dir)}
                direction={dir}
                width={60}
                height={22}
                className="hidden xl:block"
              />
              <Sparkline
                values={makeSpark(cell.base, dir)}
                direction={dir}
                width={48}
                height={18}
                className="xl:hidden"
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
