"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, type TouchEvent } from "react";
import { HeroChart } from "@/components/hero/HeroChart";
import { StatsStrip } from "@/components/hero/StatsStrip";
import {
  HERO_ASSETS,
  useRates,
  type HeroAssetKey,
  type HeroTimeframe,
} from "@/hooks/useRates";
import { formatPKTDateTime } from "@/lib/format";
import type { HistoryPoint, LatestRate, RatesAllPayload } from "@/lib/types";

interface HeroProps {
  initialRates?: RatesAllPayload | null;
  initialHistory?: HistoryPoint[];
}

const TABS: HeroTimeframe[] = ["24H", "7D", "30D", "1Y"];

function fmtPK(val: number, decimals = 0): string {
  return new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function Hero({ initialRates = null, initialHistory = [] }: HeroProps) {
  const {
    rates,
    history,
    timeframe,
    setTimeframe,
    asset,
    setAsset,
    loading,
    chartLoading,
    isStale,
  } = useRates(initialRates, initialHistory);

  const touchStartX = useRef<number | null>(null);

  const gold24kTola =
    rates?.gold.find(
      (r: LatestRate) =>
        r.market_scope === "sarafa" && r.symbol === "GOLD_24K_TOLA"
    ) ?? null;
  const intlGold =
    rates?.gold.find(
      (r: LatestRate) =>
        r.market_scope === "international" && r.symbol === "XAUUSD"
    ) ?? null;
  const usdPkr =
    rates?.currency.find(
      (r: LatestRate) =>
        r.symbol === "USD" && r.market_scope === "pakistan_interbank"
    ) ?? null;
  const btc = rates?.crypto.find((r: LatestRate) => r.symbol === "BTC") ?? null;
  const kse = rates?.stocks.find((r: LatestRate) => r.symbol === "KSE100") ?? null;
  const silver =
    rates?.silver.find(
      (r: LatestRate) =>
        r.market_scope === "sarafa" && r.symbol === "SILVER_999_TOLA"
    ) ?? null;
  const petrol =
    rates?.fuel.find((r: LatestRate) => r.symbol === "PETROL_SUPER") ?? null;

  const goldTolaVal =
    gold24kTola?.price_pkr != null
      ? gold24kTola.price_pkr
      : intlGold?.price_usd != null && usdPkr?.price_pkr != null
        ? (intlGold.price_usd * usdPkr.price_pkr) / 31.1035 * 11.664
        : null;

  const slideConfig: Record<
    HeroAssetKey,
    {
      label: string;
      unit: string;
      value: number | null;
      decimals: number;
      changeVal: number;
      changePct: number;
      detail: string;
      isUsd: boolean;
      unitPrefix: string;
      unitSuffix: string;
    }
  > = {
    GOLD: {
      label: "GOLD 24K · PER TOLA · LIVE",
      unit: "PKR",
      value: goldTolaVal,
      decimals: 0,
      changeVal: gold24kTola?.change_value ?? 0,
      changePct: gold24kTola?.change_percent ?? 0,
      detail:
        intlGold?.price_usd != null && usdPkr?.price_pkr != null
          ? `· Intl $${fmtPK(intlGold.price_usd, 2)}/oz × ${fmtPK(
              usdPkr.price_pkr,
              2
            )} ÷ 31.1035 × 11.664 g`
          : "",
      isUsd: false,
      unitPrefix: "PKR ",
      unitSuffix: "",
    },
    USDPKR: {
      label: "USD / PKR · INTERBANK · LIVE",
      unit: "PKR",
      value: usdPkr?.price_pkr ?? null,
      decimals: 2,
      changeVal: usdPkr?.change_value ?? 0,
      changePct: usdPkr?.change_percent ?? 0,
      detail: `· ${usdPkr?.source_name ?? "open.er-api.com"} · 1 US Dollar`,
      isUsd: false,
      unitPrefix: "PKR ",
      unitSuffix: "",
    },
    BTC: {
      label: "BITCOIN · BTC / USD · LIVE",
      unit: "USD",
      value: btc?.price_usd ?? null,
      decimals: 0,
      changeVal: btc?.change_value ?? 0,
      changePct: btc?.change_percent ?? 0,
      detail:
        btc?.price_pkr != null
          ? `· PKR ${fmtPK(btc.price_pkr, 0)} · ${btc.source_name}`
          : "",
      isUsd: true,
      unitPrefix: "$",
      unitSuffix: "",
    },
    KSE100: {
      label: "PSX · KSE-100 INDEX · LIVE",
      unit: "PTS",
      value: kse?.price_pkr ?? null,
      decimals: 0,
      changeVal: kse?.change_value ?? 0,
      changePct: kse?.change_percent ?? 0,
      detail: `· ${kse?.source_name ?? "dps.psx.com.pk"} · Pakistan Stock Exchange`,
      isUsd: false,
      unitPrefix: "",
      unitSuffix: " pts",
    },
    SILVER: {
      label: "SILVER PURE 999 · PER TOLA · LIVE",
      unit: "PKR",
      value: silver?.price_pkr ?? null,
      decimals: 0,
      changeVal: silver?.change_value ?? 0,
      changePct: silver?.change_percent ?? 0,
      detail: `· ${silver?.source_name ?? "Sarafa"} · 11.664 g`,
      isUsd: false,
      unitPrefix: "PKR ",
      unitSuffix: "",
    },
    PETROL: {
      label: "PETROL (SUPER) · PER LITRE · LIVE",
      unit: "PKR",
      value: petrol?.price_pkr ?? null,
      decimals: 2,
      changeVal: petrol?.change_value ?? 0,
      changePct: petrol?.change_percent ?? 0,
      detail: `· ${petrol?.source_name ?? "PSO / OGRA"} · Pakistan`,
      isUsd: false,
      unitPrefix: "PKR ",
      unitSuffix: "",
    },
  };

  const active = slideConfig[asset];
  const isPositive = active.changePct >= 0;
  const changeArrow = isPositive ? "▲" : "▼";
  const changeSign = isPositive ? "+" : "-";
  const changeColor = isPositive ? "var(--up)" : "var(--dn)";

  function stepAsset(delta: -1 | 1) {
    const idx = HERO_ASSETS.indexOf(asset);
    const nextIdx = (idx + delta + HERO_ASSETS.length) % HERO_ASSETS.length;
    setAsset(HERO_ASSETS[nextIdx]);
  }

  function onHeaderTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onHeaderTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX === undefined) return;
    const diff = endX - touchStartX.current;
    if (Math.abs(diff) > 45) {
      stepAsset(diff < 0 ? 1 : -1);
    }
    touchStartX.current = null;
  }

  const formattedDate = rates?.updatedAt
    ? formatPKTDateTime(rates.updatedAt)
    : "SYNCING...";

  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-3 pb-4 md:px-8 md:pt-4 md:pb-6">
      {/* 1. Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 md:gap-4">
        <h1 className="font-display text-[24px] sm:text-[30px] lg:text-[34px] xl:text-[38px] font-extrabold leading-[1.1] tracking-[-0.03em]">
          Live Market <span style={{ color: "var(--gd)" }}>Terminal</span>
        </h1>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href="#overview"
            style={{ background: "var(--gf)", color: "var(--ongd)" }}
            className="inline-flex h-[40px] xl:h-[44px] items-center justify-center rounded-full px-5 text-[13px] font-semibold transition-opacity hover:opacity-90"
          >
            Explore Markets
          </a>
          <a
            href="#embed"
            style={{
              borderColor: "rgb(var(--w) / 0.22)",
              color: "var(--tx)",
            }}
            className="inline-flex h-[40px] xl:h-[44px] items-center justify-center rounded-full border bg-transparent px-5 text-[13px] font-semibold transition-colors hover:bg-[rgb(var(--w)/0.04)]"
          >
            Embed the ticker
          </a>
        </div>

        <a
          href="#overview"
          style={{ background: "var(--gf)", color: "var(--ongd)" }}
          className="md:hidden inline-flex h-[44px] items-center justify-center rounded-full px-4 text-[13px] font-semibold transition-opacity hover:opacity-90 shrink-0"
        >
          Explore
        </a>
      </div>

      {/* 2. Main Terminal Card */}
      <div
        style={{
          background: "var(--cardbg)",
          borderColor: "rgb(var(--w) / 0.12)",
          boxShadow: "var(--hero-shadow)",
        }}
        className="mt-3 md:mt-4 rounded-[24px] md:rounded-[28px] border overflow-hidden"
      >
        {/* a) Header (supports touch swipe left/right) */}
        <div
          onTouchStart={onHeaderTouchStart}
          onTouchEnd={onHeaderTouchEnd}
          className="px-[18px] pt-3.5 md:px-7 md:pt-4 flex flex-wrap items-start justify-between gap-3"
        >
          <div className="min-w-0">
            {/* Label row + slide arrows */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="h-2 w-2 rounded-full animate-aurum-pulse shrink-0"
                style={{ backgroundColor: "var(--up)" }}
                aria-hidden="true"
              />
              <span
                style={{ color: "var(--mu)" }}
                className="text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.16em]"
              >
                {active.label}
              </span>

              {isStale && (
                <span
                  style={{
                    color: "var(--mu)",
                    borderColor: "rgb(var(--w) / 0.14)",
                  }}
                  className="rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em]"
                >
                  Stale
                </span>
              )}
            </div>

            {/* Price row */}
            <div className="mt-2 flex items-baseline gap-[10px] md:gap-[14px]">
              <span
                style={{ color: "var(--mu)" }}
                className="text-[15px] md:text-[20px] font-semibold"
              >
                {active.unit}
              </span>
              {loading ? (
                <div
                  style={{ background: "rgb(var(--w) / 0.08)" }}
                  className="h-[48px] md:h-[76px] xl:h-[96px] w-56 md:w-80 rounded-2xl animate-pulse"
                />
              ) : (
                <span
                  key={`${asset}-${active.value ?? "empty"}`}
                  style={{ color: "var(--gd)" }}
                  className="animate-aurum-tick font-display text-[44px] md:text-[62px] lg:text-[70px] xl:text-[86px] font-extrabold leading-none tracking-[-0.045em] tabular-nums"
                >
                  {active.value != null
                    ? fmtPK(active.value, active.decimals)
                    : "—"}
                </span>
              )}
            </div>

            {/* Change line */}
            <div className="mt-2 text-[14px] md:text-[15px] leading-snug">
              <span
                style={{ color: changeColor }}
                className="font-semibold tabular-nums"
              >
                {changeArrow} {changeSign}
                {fmtPK(Math.abs(active.changeVal), active.decimals)} (
                {Math.abs(active.changePct).toFixed(2)}%)
              </span>{" "}
              <span style={{ color: "var(--mu)" }} className="font-normal">
                today
              </span>
              {active.detail && (
                <span
                  style={{ color: "var(--mu)" }}
                  className="hidden md:inline font-normal tabular-nums"
                >
                  {" "}
                  {active.detail}
                </span>
              )}
            </div>
          </div>

          {/* Right: Prev/Next slide buttons + Timeframe tabs */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepAsset(-1)}
                aria-label="Previous market asset"
                style={{
                  borderColor: "rgb(var(--w) / 0.14)",
                  color: "var(--tx)",
                }}
                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border hover:bg-[rgb(var(--w)/0.05)]"
              >
                <ChevronLeft size={16} strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => stepAsset(1)}
                aria-label="Next market asset"
                style={{
                  borderColor: "rgb(var(--w) / 0.14)",
                  color: "var(--tx)",
                }}
                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border hover:bg-[rgb(var(--w)/0.05)]"
              >
                <ChevronRight size={16} strokeWidth={1.8} />
              </button>
            </div>

            <div
              role="group"
              aria-label="Chart timeframe"
              style={{
                background: "rgb(var(--w) / 0.04)",
                borderColor: "rgb(var(--w) / 0.12)",
              }}
              className="inline-flex items-center rounded-full border p-1 gap-0.5"
            >
              {TABS.map((tab) => {
                const isTabActive = timeframe === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTimeframe(tab)}
                    aria-pressed={isTabActive}
                    style={{
                      background: isTabActive ? "var(--gf)" : "transparent",
                      color: isTabActive ? "var(--ongd)" : "var(--mu)",
                    }}
                    className="min-h-[34px] md:min-h-[30px] rounded-full px-3 py-1 text-[12px] font-semibold transition-colors"
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* b) Full-width SVG area chart */}
        <HeroChart
          points={history}
          loading={loading || chartLoading}
          timeframeLabel={timeframe}
          assetLabel={active.label}
          fallbackBase={active.value ?? 444845}
          isUsd={active.isUsd}
          unitPrefix={active.unitPrefix}
          unitSuffix={active.unitSuffix}
          decimals={active.decimals}
        />

        {/* c) Interactive Stats strip (click any cell to switch Hero) */}
        <StatsStrip
          rates={rates}
          loading={loading}
          activeAsset={asset}
          onSelectAsset={setAsset}
        />
      </div>

      {/* 3. Footnote below card */}
      <p
        style={{ color: "var(--mu)" }}
        className="mt-2.5 text-[12px] tabular-nums"
      >
        <span>Data as of {formattedDate}</span>
        <span className="hidden md:inline">
          {" "}
          · Sources: gold-api · open.er-api · CoinGecko · PSX · PSO/OGRA
        </span>
      </p>
    </section>
  );
}
