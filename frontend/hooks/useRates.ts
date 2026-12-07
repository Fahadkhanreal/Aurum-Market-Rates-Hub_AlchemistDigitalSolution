"use client";

import { useCallback, useEffect, useState } from "react";
import type { HistoryPoint, RatesAllPayload } from "@/lib/types";

export type HeroTimeframe = "24H" | "7D" | "30D" | "1Y";
export type HeroAssetKey =
  | "GOLD"
  | "USDPKR"
  | "BTC"
  | "KSE100"
  | "SILVER"
  | "PETROL";

export const HERO_ASSETS: HeroAssetKey[] = [
  "GOLD",
  "USDPKR",
  "BTC",
  "KSE100",
  "SILVER",
  "PETROL",
];

const ASSET_HISTORY_SYMBOL: Record<HeroAssetKey, string> = {
  GOLD: "GOLD_24K_TOLA",
  USDPKR: "USDPKR",
  BTC: "BTC",
  KSE100: "KSE100",
  SILVER: "SILVER_999_TOLA",
  PETROL: "PETROL_SUPER",
};

const TIMEFRAME_DAYS: Record<HeroTimeframe, number> = {
  "24H": 1,
  "7D": 7,
  "30D": 30,
  "1Y": 365,
};

function computeStale(updatedAt: string | undefined): boolean {
  if (!updatedAt) return false;
  const ageMs = Date.now() - new Date(updatedAt).getTime();
  return Number.isFinite(ageMs) && ageMs > 30 * 60 * 1000;
}

export function useRates(
  initialRates: RatesAllPayload | null = null,
  initialHistory: HistoryPoint[] = []
) {
  const [rates, setRates] = useState<RatesAllPayload | null>(initialRates);
  const [history, setHistory] = useState<HistoryPoint[]>(initialHistory);
  const [timeframe, setTimeframe] = useState<HeroTimeframe>("7D");
  const [asset, setAsset] = useState<HeroAssetKey>("GOLD");
  const [loading, setLoading] = useState(!initialRates);
  const [chartLoading, setChartLoading] = useState(false);
  const [isStale, setIsStale] = useState(() =>
    computeStale(initialRates?.updatedAt)
  );

  const fetchRates = useCallback(async () => {
    try {
      const res = await fetch("/api/rates/all", { cache: "no-store" });
      if (res.ok) {
        const json: RatesAllPayload = await res.json();
        setRates(json);
        setIsStale(computeStale(json.updatedAt));
      }
    } catch {
      // keep last known rates
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(
    async (targetAsset: HeroAssetKey, tf: HeroTimeframe) => {
      setChartLoading(true);
      try {
        const sym = ASSET_HISTORY_SYMBOL[targetAsset];
        const days = TIMEFRAME_DAYS[tf];
        const res = await fetch(`/api/rates/history/${sym}?days=${days}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const json: HistoryPoint[] = await res.json();
          if (Array.isArray(json)) {
            setHistory(json);
          }
        }
      } catch {
        // keep last known history
      } finally {
        setChartLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    if (!initialRates) {
      fetch("/api/rates/all", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((json: RatesAllPayload | null) => {
          if (active && json) {
            setRates(json);
            setIsStale(computeStale(json.updatedAt));
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    const id = setInterval(fetchRates, 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [initialRates, fetchRates]);

  const handleSetTimeframe = useCallback(
    (tf: HeroTimeframe) => {
      setTimeframe(tf);
      fetchHistory(asset, tf);
    },
    [asset, fetchHistory]
  );

  const handleSetAsset = useCallback(
    (nextAsset: HeroAssetKey) => {
      setAsset(nextAsset);
      fetchHistory(nextAsset, timeframe);
    },
    [timeframe, fetchHistory]
  );

  return {
    rates,
    history,
    timeframe,
    setTimeframe: handleSetTimeframe,
    asset,
    setAsset: handleSetAsset,
    loading,
    chartLoading,
    isStale,
  };
}
