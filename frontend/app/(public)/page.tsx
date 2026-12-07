import { PublicHomeClient } from "@/components/PublicHomeClient";
import { getAdminFeedHealth } from "@/lib/admin-data";
import {
  DEMO_HEALTH,
  DEMO_RATES_ALL,
  DEMO_TICKER,
  getDemoHistory,
} from "@/lib/demo-data";
import { createPublicServerSupabase } from "@/lib/supabase/server";
import { getIsoDaysAgo } from "@/lib/time-helpers";
import type {
  HealthScrapersPayload,
  HistoryPoint,
  LatestRate,
  RatesAllPayload,
} from "@/lib/types";

export const revalidate = 60;

export default async function HomePage() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aurum-rates.vercel.app";

  let initialRates: RatesAllPayload = DEMO_RATES_ALL;
  let initialHealth: HealthScrapersPayload = DEMO_HEALTH;
  let initialGoldSparkline: HistoryPoint[] = getDemoHistory("GOLD_24K_TOLA", 7);
  let initialKseSparkline: HistoryPoint[] = getDemoHistory("KSE100", 7);
  let hasLiveDb = false;

  const supabase = createPublicServerSupabase();

  if (supabase && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { data } = await supabase
      .from("latest_rates")
      .select("*")
      .order("symbol", { ascending: true });

    if (data && data.length > 0) {
      hasLiveDb = true;
      const rows = data as LatestRate[];
      const latestTime =
        rows.reduce<string>(
          (acc, r) => (r.updated_at > acc ? r.updated_at : acc),
          ""
        ) || new Date().toISOString();

      initialRates = {
        updatedAt: latestTime,
        gold: rows.filter((r) => r.category === "gold"),
        silver: rows.filter((r) => r.category === "silver"),
        currency: rows.filter((r) => r.category === "currency"),
        fuel: rows.filter((r) => r.category === "fuel"),
        crypto: rows.filter((r) => r.category === "crypto"),
        stocks: rows.filter((r) => r.category === "stocks"),
      };

      // Fetch real 7-day history for Gold 24K Tola and KSE-100 if available
      const since7d = getIsoDaysAgo(7);
      const goldRow = rows.find(
        (r) => r.symbol === "GOLD_24K_TOLA" && r.market_scope === "sarafa"
      );
      const kseRow = rows.find((r) => r.symbol === "KSE100");

      const [goldHistRes, kseHistRes, feeds] = await Promise.all([
        goldRow
          ? supabase
              .from("rate_history")
              .select("recorded_at, price_usd, price_pkr")
              .eq("rate_id", goldRow.id)
              .gte("recorded_at", since7d)
              .order("recorded_at", { ascending: true })
          : Promise.resolve({ data: null }),
        kseRow
          ? supabase
              .from("rate_history")
              .select("recorded_at, price_usd, price_pkr")
              .eq("rate_id", kseRow.id)
              .gte("recorded_at", since7d)
              .order("recorded_at", { ascending: true })
          : Promise.resolve({ data: null }),
        getAdminFeedHealth(),
      ]);

      if (goldHistRes.data && goldHistRes.data.length >= 2) {
        initialGoldSparkline = goldHistRes.data.map((h) => ({
          t: h.recorded_at,
          priceUsd: h.price_usd != null ? Number(h.price_usd) : null,
          pricePkr: h.price_pkr != null ? Number(h.price_pkr) : null,
        }));
      }
      if (kseHistRes.data && kseHistRes.data.length >= 2) {
        initialKseSparkline = kseHistRes.data.map((h) => ({
          t: h.recorded_at,
          priceUsd: h.price_usd != null ? Number(h.price_usd) : null,
          pricePkr: h.price_pkr != null ? Number(h.price_pkr) : null,
        }));
      }

      if (feeds.length > 0) {
        const primaryCount = feeds.filter((f) => f.status === "success").length;
        const fallbackCount = feeds.filter(
          (f) => f.status === "fallback_used"
        ).length;
        const failedCount = feeds.filter((f) => f.status === "failed").length;
        const lastFullSync =
          feeds.reduce<string>(
            (acc, f) => (f.ran_at && f.ran_at > acc ? f.ran_at : acc),
            ""
          ) || null;

        initialHealth = {
          overall:
            failedCount > 0
              ? "degraded"
              : fallbackCount > 0
                ? "fallback"
                : "healthy",
          primary_count: primaryCount,
          fallback_count: fallbackCount,
          failed_count: failedCount,
          total_feeds: feeds.length,
          last_full_sync: lastFullSync,
          feeds,
        };
      }
    }
  }

  return (
    <PublicHomeClient
      siteUrl={siteUrl}
      initialRates={initialRates}
      initialTicker={hasLiveDb ? null : DEMO_TICKER}
      initialHealth={initialHealth}
      initialGoldSparkline={initialGoldSparkline}
      initialKseSparkline={initialKseSparkline}
    />
  );
}
