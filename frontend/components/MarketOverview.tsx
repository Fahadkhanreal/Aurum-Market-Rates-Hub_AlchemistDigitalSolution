"use client";

import {
  ArrowUpRight,
  Bitcoin,
  CircleDollarSign,
  Coins,
  Fuel,
  Gem,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useState, type ComponentType } from "react";
import { ChangeIndicator } from "@/components/ChangeIndicator";
import { Sparkline } from "@/components/hero/Sparkline";
import {
  formatNumber,
  formatPKR,
  formatPKTTime,
  formatUSD,
  getDirection,
} from "@/lib/format";
import type { LatestRate, RatesAllPayload } from "@/lib/types";

interface MarketOverviewProps {
  rates: RatesAllPayload | null;
  loading: boolean;
}

type FilterGroup = "all" | "metals" | "fx" | "markets" | "fuel";

interface OverviewCardItem {
  key: string;
  group: Exclude<FilterGroup, "all">;
  category: string;
  title: string;
  unitNote: string;
  prefix?: string;
  suffix?: string;
  value: string;
  rawBase: number;
  change: number | null | undefined;
  source: string;
  time: string;
  href: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

function findRate(
  list: LatestRate[] | undefined,
  predicate: (r: LatestRate) => boolean
): LatestRate | undefined {
  return list?.find(predicate);
}

function makeCardSpark(base: number, dir: "up" | "down" | "flat"): number[] {
  const slope = dir === "down" ? -0.004 : 0.005;
  return [0, 1, 2, 3, 4, 5, 6].map(
    (i) => base * (1 + (i - 3) * slope + Math.sin(i * 1.4) * 0.0025)
  );
}

const FILTERS: Array<{ key: FilterGroup; label: string }> = [
  { key: "all", label: "All (8)" },
  { key: "metals", label: "Gold & Silver" },
  { key: "fx", label: "Currency" },
  { key: "markets", label: "Crypto & PSX" },
  { key: "fuel", label: "Fuel" },
];

export function MarketOverview({ rates, loading }: MarketOverviewProps) {
  const [filter, setFilter] = useState<FilterGroup>("all");

  const intlGold = findRate(
    rates?.gold,
    (r) => r.market_scope === "international" && r.symbol === "XAUUSD"
  );
  const pakGold24 = findRate(
    rates?.gold,
    (r) => r.market_scope === "sarafa" && r.symbol === "GOLD_24K_TOLA"
  );
  const intlSilver = findRate(
    rates?.silver,
    (r) => r.market_scope === "international" && r.symbol === "XAGUSD"
  );
  const pakSilver = findRate(
    rates?.silver,
    (r) => r.market_scope === "sarafa" && r.symbol === "SILVER_999_TOLA"
  );
  const usdPkr = findRate(
    rates?.currency,
    (r) => r.symbol === "USD" && r.market_scope === "pakistan_interbank"
  );
  const btc = findRate(rates?.crypto, (r) => r.symbol === "BTC");
  const petrol = findRate(rates?.fuel, (r) => r.symbol === "PETROL_SUPER");
  const kse = findRate(rates?.stocks, (r) => r.symbol === "KSE100");

  const cards: OverviewCardItem[] = [
    {
      key: "xauusd",
      group: "metals",
      category: "Gold",
      title: "International Gold",
      unitNote: "per ounce",
      value: intlGold?.price_usd != null ? formatUSD(intlGold.price_usd, 2) : "—",
      rawBase: intlGold?.price_usd ?? 3800,
      change: intlGold?.change_percent,
      source: intlGold?.source_name ?? "Pending sync",
      time: formatPKTTime(intlGold?.updated_at),
      href: "/#gold",
      icon: Gem,
    },
    {
      key: "pakgold",
      group: "metals",
      category: "Gold · PK",
      title: "Pakistan Gold (24K)",
      unitNote: "per tola",
      prefix: "PKR",
      value: pakGold24?.price_pkr != null ? formatPKR(pakGold24.price_pkr, 0) : "—",
      rawBase: pakGold24?.price_pkr ?? 393000,
      change: pakGold24?.change_percent,
      source: pakGold24?.source_name ?? "Pending sync",
      time: formatPKTTime(pakGold24?.updated_at),
      href: "/gold",
      icon: Coins,
    },
    {
      key: "xagusd",
      group: "metals",
      category: "Silver",
      title: "International Silver",
      unitNote: "per ounce",
      value: intlSilver?.price_usd != null ? formatUSD(intlSilver.price_usd, 2) : "—",
      rawBase: intlSilver?.price_usd ?? 46,
      change: intlSilver?.change_percent,
      source: intlSilver?.source_name ?? "Pending sync",
      time: formatPKTTime(intlSilver?.updated_at),
      href: "/#silver",
      icon: Gem,
    },
    {
      key: "paksilver",
      group: "metals",
      category: "Silver · PK",
      title: "Pakistan Silver (999)",
      unitNote: "per tola",
      prefix: "PKR",
      value: pakSilver?.price_pkr != null ? formatPKR(pakSilver.price_pkr, 0) : "—",
      rawBase: pakSilver?.price_pkr ?? 4800,
      change: pakSilver?.change_percent,
      source: pakSilver?.source_name ?? "Pending sync",
      time: formatPKTTime(pakSilver?.updated_at),
      href: "/#silver",
      icon: Coins,
    },
    {
      key: "usdpkr",
      group: "fx",
      category: "Currency",
      title: "US Dollar Rate",
      unitNote: "1 USD in PKR",
      prefix: "PKR",
      value: usdPkr?.price_pkr != null ? formatNumber(usdPkr.price_pkr, 2) : "—",
      rawBase: usdPkr?.price_pkr ?? 276,
      change: usdPkr?.change_percent,
      source: usdPkr?.source_name ?? "Pending sync",
      time: formatPKTTime(usdPkr?.updated_at),
      href: "/#fx",
      icon: CircleDollarSign,
    },
    {
      key: "btc",
      group: "markets",
      category: "Crypto",
      title: "Bitcoin (BTC)",
      unitNote: "in USD",
      value: btc?.price_usd != null ? formatUSD(btc.price_usd, 0) : "—",
      rawBase: btc?.price_usd ?? 45700,
      change: btc?.change_percent,
      source: btc?.source_name ?? "Pending sync",
      time: formatPKTTime(btc?.updated_at),
      href: "/#crypto",
      icon: Bitcoin,
    },
    {
      key: "petrol",
      group: "fuel",
      category: "Fuel",
      title: "Petrol (Super)",
      unitNote: "per litre",
      prefix: "PKR",
      value: petrol?.price_pkr != null ? formatNumber(petrol.price_pkr, 2) : "—",
      rawBase: petrol?.price_pkr ?? 313,
      change: petrol?.change_percent,
      source: petrol?.source_name ?? "Pending sync",
      time: formatPKTTime(petrol?.updated_at),
      href: "/#fuel",
      icon: Fuel,
    },
    {
      key: "kse100",
      group: "markets",
      category: "Stocks",
      title: "PSX KSE-100",
      unitNote: "stock index",
      suffix: "pts",
      value: kse?.price_pkr != null ? formatPKR(kse.price_pkr, 0) : "—",
      rawBase: kse?.price_pkr ?? 173789,
      change: kse?.change_percent,
      source: kse?.source_name ?? "Pending sync",
      time: formatPKTTime(kse?.updated_at),
      href: "/#stocks",
      icon: TrendingUp,
    },
  ];

  const visibleCards =
    filter === "all" ? cards : cards.filter((c) => c.group === filter);

  return (
    <section
      id="overview"
      className="scroll-mt-24 mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-12"
    >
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
              LIVE SNAPSHOT
            </p>
          </div>
          <h2 className="mt-1.5 font-display text-[30px] md:text-[36px] font-bold tracking-[-0.015em]">
            Market overview
          </h2>
        </div>

        {/* Interactive Filter Pills */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filter market overview cards"
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                style={{
                  background: active ? "var(--gf)" : "var(--tint-subtle)",
                  color: active ? "var(--ongd)" : "var(--mu)",
                  borderColor: active ? "var(--gf)" : "var(--border-strong)",
                }}
                className="h-[36px] shrink-0 rounded-full border px-3.5 text-[12px] font-semibold transition-colors"
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-4">
        {visibleCards.map((card) => {
          const Icon = card.icon;
          const dir = getDirection(card.change);
          const cornerGlow =
            dir === "up"
              ? "radial-gradient(90% 80% at 100% 0%, rgba(52, 211, 153, 0.08), transparent 65%)"
              : dir === "down"
                ? "radial-gradient(90% 80% at 100% 0%, rgba(248, 113, 113, 0.08), transparent 65%)"
                : "none";

          return (
            <Link
              key={card.key}
              href={card.href}
              onClick={() => {
                if (card.href === "/#silver") {
                  window.dispatchEvent(
                    new CustomEvent("aurum:metal", { detail: "silver" })
                  );
                } else if (card.href === "/#gold") {
                  window.dispatchEvent(
                    new CustomEvent("aurum:metal", { detail: "gold" })
                  );
                }
              }}
              style={{ backgroundImage: cornerGlow }}
              className="group aurum-card rounded-[20px] p-4 md:p-[22px] flex flex-col justify-between hover:-translate-y-1"
            >
              <div>
                {/* Top row: Category icon+pill + change pill */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{
                      background: "var(--gold-tint)",
                      color: "var(--gd)",
                      borderColor: "var(--hero-border)",
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em]"
                  >
                    <Icon size={12} strokeWidth={1.8} />
                    <span>{card.category}</span>
                  </span>

                  {loading ? (
                    <div className="h-5 w-14 rounded-full animate-pulse bg-white/10" />
                  ) : (
                    <ChangeIndicator
                      change={card.change}
                      pill
                      className="text-[11px] px-2.5 py-1"
                    />
                  )}
                </div>

                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[13px] md:text-[14px] font-semibold leading-snug">
                      {card.title}
                    </div>
                    <div style={{ color: "var(--mu)" }} className="text-[11px]">
                      {card.unitNote}
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.8}
                    style={{ color: "var(--gd)" }}
                    className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 mt-0.5"
                    aria-hidden="true"
                  />
                </div>

                {/* Price + Live Mini Sparkline */}
                {loading ? (
                  <div className="mt-3 h-7 w-28 rounded-lg animate-pulse bg-white/10" />
                ) : (
                  <div className="mt-3 flex items-end justify-between gap-2">
                    <div className="flex items-baseline gap-1 flex-wrap min-w-0">
                      {card.prefix && (
                        <span
                          style={{ color: "var(--mu)" }}
                          className="text-[11px] md:text-[12px] font-semibold"
                        >
                          {card.prefix}
                        </span>
                      )}
                      <span className="font-display text-[19px] md:text-[23px] font-bold leading-tight tabular-nums truncate">
                        {card.value}
                      </span>
                      {card.suffix && (
                        <span
                          style={{ color: "var(--mu)" }}
                          className="text-[11px] font-medium"
                        >
                          {card.suffix}
                        </span>
                      )}
                    </div>

                    <Sparkline
                      values={makeCardSpark(card.rawBase, dir)}
                      direction={dir}
                      width={52}
                      height={20}
                      className="hidden sm:block"
                    />
                  </div>
                )}
              </div>

              <div
                style={{
                  borderColor: "var(--border)",
                  color: "var(--mu)",
                }}
                className="mt-4 border-t pt-3 text-[11px] flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-aurum-pulse shrink-0"
                    style={{
                      backgroundColor: dir === "down" ? "var(--am)" : "var(--up)",
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{card.source}</span>
                </span>
                <span className="tabular-nums shrink-0">{card.time}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Mobile View Details button */}
      <div className="mt-5 md:hidden">
        <Link
          href="/gold"
          style={{
            borderColor: "var(--gd)",
            color: "var(--gd)",
          }}
          className="inline-flex h-[48px] w-full items-center justify-center rounded-full border text-[14px] font-semibold"
        >
          View Details →
        </Link>
      </div>
    </section>
  );
}
