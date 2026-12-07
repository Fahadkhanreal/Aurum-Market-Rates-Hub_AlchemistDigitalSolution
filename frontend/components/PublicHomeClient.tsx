"use client";

import { useCallback, useEffect, useState } from "react";
import { CryptoAndStocks } from "@/components/CryptoAndStocks";
import { EmbedAndStatus } from "@/components/EmbedAndStatus";
import { Footer } from "@/components/Footer";
import { FxAndFuel } from "@/components/FxAndFuel";
import { GoldBoard } from "@/components/GoldBoard";
import { Header } from "@/components/Header";
import { HealthDrawer } from "@/components/HealthDrawer";
import { Hero } from "@/components/hero/Hero";
import { MarketOverview } from "@/components/MarketOverview";
import { MobileTabBar } from "@/components/MobileTabBar";
import { QuickCalculators } from "@/components/QuickCalculators";
import { TickerStrip } from "@/components/TickerStrip";
import { TrendChart } from "@/components/TrendChart";
import type {
  HealthScrapersPayload,
  HistoryPoint,
  RatesAllPayload,
  TickerPayload,
} from "@/lib/types";

interface PublicHomeClientProps {
  initialRates?: RatesAllPayload | null;
  initialTicker?: TickerPayload | null;
  initialHealth?: HealthScrapersPayload | null;
  initialGoldSparkline?: HistoryPoint[];
  initialKseSparkline?: HistoryPoint[];
  siteUrl: string;
}

export function PublicHomeClient({
  initialRates = null,
  initialTicker = null,
  initialHealth = null,
  initialGoldSparkline = [],
  initialKseSparkline = [],
  siteUrl,
}: PublicHomeClientProps) {
  const [rates, setRates] = useState<RatesAllPayload | null>(initialRates);
  const [health, setHealth] = useState<HealthScrapersPayload | null>(
    initialHealth
  );
  const [goldSparkline, setGoldSparkline] =
    useState<HistoryPoint[]>(initialGoldSparkline);
  const [kseSparkline, setKseSparkline] =
    useState<HistoryPoint[]>(initialKseSparkline);
  const [loading, setLoading] = useState(!initialRates);
  const [healthOpen, setHealthOpen] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [ratesRes, healthRes, goldHistRes, kseHistRes] = await Promise.all([
        fetch("/api/rates/all", { cache: "no-store" }),
        fetch("/api/health/scrapers", { cache: "no-store" }),
        fetch("/api/rates/history/GOLD_24K_TOLA?days=7", { cache: "no-store" }),
        fetch("/api/rates/history/KSE100?days=7", { cache: "no-store" }),
      ]);

      if (ratesRes.ok) {
        setRates(await ratesRes.json());
      }
      if (healthRes.ok) {
        setHealth(await healthRes.json());
      }
      if (goldHistRes.ok) {
        const g = await goldHistRes.json();
        if (Array.isArray(g)) setGoldSparkline(g.slice(-7));
      }
      if (kseHistRes.ok) {
        const k = await kseHistRes.json();
        if (Array.isArray(k)) setKseSparkline(k.slice(-12));
      }
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialRates) return;
    let active = true;
    fetch("/api/rates/all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setRates(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialRates]);

  const gold24kTola =
    rates?.gold.find(
      (r) => r.market_scope === "sarafa" && r.symbol === "GOLD_24K_TOLA"
    ) ?? null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenHealth={() => setHealthOpen(true)}
        healthStatus={health?.overall ?? "healthy"}
      />

      <main className="flex-1">
        <Hero initialRates={rates} initialHistory={goldSparkline} />

        <TickerStrip initialData={initialTicker} />

        <MarketOverview rates={rates} loading={loading} />

        <GoldBoard
          goldRates={rates?.gold ?? []}
          silverRates={rates?.silver ?? []}
          loading={loading}
        />

        <section
          id="history"
          className="scroll-mt-24 mx-auto max-w-[1200px] px-5 py-6 md:px-8 md:py-8"
        >
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col">
              <TrendChart rates={rates} initialPoints={goldSparkline} />
            </div>
            <div className="lg:col-span-5 flex flex-col">
              <QuickCalculators
                gold24kTola={gold24kTola}
                currencyRates={rates?.currency ?? []}
              />
            </div>
          </div>
        </section>

        <FxAndFuel
          currencyRates={rates?.currency ?? []}
          fuelRates={rates?.fuel ?? []}
          loading={loading}
        />

        <CryptoAndStocks
          cryptoRates={rates?.crypto ?? []}
          stockRates={rates?.stocks ?? []}
          kseSparkline={kseSparkline}
          loading={loading}
        />

        <EmbedAndStatus
          health={health}
          onOpenHealth={() => setHealthOpen(true)}
          siteUrl={siteUrl}
        />
      </main>

      <Footer onOpenHealth={() => setHealthOpen(true)} />
      <MobileTabBar />

      <HealthDrawer
        open={healthOpen}
        onClose={() => setHealthOpen(false)}
        health={health}
        onRefreshed={loadAll}
      />
    </div>
  );
}
