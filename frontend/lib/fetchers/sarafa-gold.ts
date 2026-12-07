import * as cheerio from "cheerio";
import { FETCHER_CONFIG, fetchWithTimeout } from "@/lib/fetchers/config";
import type { FetcherResult, RateInput } from "@/lib/fetchers/types";
import type { SupabaseClient } from "@supabase/supabase-js";

const GRAMS_PER_TOLA = 11.664;
const GRAMS_PER_TROY_OZ = 31.1035;

function buildGoldRows(base24kPerGram: number, sourceName: string): RateInput[] {
  const karats = [24, 22, 21, 18];
  const rows: RateInput[] = [];

  for (const karat of karats) {
    const perGram = base24kPerGram * (karat / 24);
    rows.push({
      category: "gold",
      market_scope: "sarafa",
      symbol: `GOLD_${karat}K_TOLA`,
      name: `Pakistan Gold ${karat}K (Per Tola)`,
      purity_karat: karat,
      unit: "tola",
      price_pkr: Math.round(perGram * GRAMS_PER_TOLA),
      source_name: sourceName,
    });
    rows.push({
      category: "gold",
      market_scope: "sarafa",
      symbol: `GOLD_${karat}K_10G`,
      name: `Pakistan Gold ${karat}K (Per 10g)`,
      purity_karat: karat,
      unit: "10g",
      price_pkr: Math.round(perGram * 10),
      source_name: sourceName,
    });
  }
  return rows;
}

function buildSilverRows(base999PerGram: number, sourceName: string): RateInput[] {
  const purities = [
    { karat: 999, label: "Pure 999", factor: 1 },
    { karat: 925, label: "Sterling 925", factor: 0.925 },
  ];
  const rows: RateInput[] = [];
  for (const p of purities) {
    const perGram = base999PerGram * p.factor;
    rows.push({
      category: "silver",
      market_scope: "sarafa",
      symbol: `SILVER_${p.karat}_TOLA`,
      name: `Pakistan Silver ${p.label} (Per Tola)`,
      purity_karat: p.karat,
      unit: "tola",
      price_pkr: Math.round(perGram * GRAMS_PER_TOLA),
      source_name: sourceName,
    });
    rows.push({
      category: "silver",
      market_scope: "sarafa",
      symbol: `SILVER_${p.karat}_10G`,
      name: `Pakistan Silver ${p.label} (Per 10g)`,
      purity_karat: p.karat,
      unit: "10g",
      price_pkr: Math.round(perGram * 10),
      source_name: sourceName,
    });
  }
  return rows;
}

export async function fetchSarafaGold(
  supabase: SupabaseClient
): Promise<FetcherResult> {
  // Fetch latest XAUUSD, XAGUSD, and USDPKR for formula fallback & silver calculation
  const { data: baseRows } = await supabase
    .from("latest_rates")
    .select("symbol, market_scope, price_usd, price_pkr")
    .in("symbol", ["XAUUSD", "XAGUSD", "USD"]);

  const xauUsd = Number(
    baseRows?.find((r) => r.symbol === "XAUUSD")?.price_usd ?? 0
  );
  const xagUsd = Number(
    baseRows?.find((r) => r.symbol === "XAGUSD")?.price_usd ?? 0
  );
  const usdPkr = Number(
    baseRows?.find(
      (r) => r.symbol === "USD" && r.market_scope === "pakistan_interbank"
    )?.price_pkr ?? 0
  );

  // Primary: local Pakistani bullion page via cheerio
  let primaryError: string | null = null;
  try {
    const res = await fetchWithTimeout(FETCHER_CONFIG.sarafa.primaryUrl);
    const html = await res.text();
    const $ = cheerio.load(html);
    let tola24k = Number.NaN;
    $("table tr").each((_, tr) => {
      const cells = $(tr).find("td");
      if (cells.length >= 4 && cells.eq(1).text().trim().toUpperCase() === "XAU") {
        tola24k = Number.parseFloat(cells.eq(3).text().replace(/[^0-9.]/g, ""));
      }
    });

    if (Number.isFinite(tola24k) && tola24k > 50_000) {
      const base24kPerGram = tola24k / GRAMS_PER_TOLA;
      const silverPerGram =
        xagUsd > 0 && usdPkr > 0 ? (xagUsd * usdPkr) / GRAMS_PER_TROY_OZ : 0;
      const rates: RateInput[] = [
        ...buildGoldRows(base24kPerGram, "forex.pk"),
        ...(silverPerGram > 0
          ? buildSilverRows(silverPerGram, "forex.pk")
          : []),
      ];
      return { rates, usedFallback: false, message: null };
    }
    primaryError = "Primary sarafa selector returned no valid 24K Tola price";
  } catch (err) {
    primaryError = err instanceof Error ? err.message : "Primary sarafa error";
  }

  // Secondary: Exact International-to-PKR Sarafa formula
  if (xauUsd > 0 && usdPkr > 0) {
    const gold24kPerGram = (xauUsd * usdPkr) / GRAMS_PER_TROY_OZ;
    const silverPerGram =
      xagUsd > 0 ? (xagUsd * usdPkr) / GRAMS_PER_TROY_OZ : 0;

    const rates: RateInput[] = [
      ...buildGoldRows(gold24kPerGram, "Sarafa formula"),
      ...(silverPerGram > 0
        ? buildSilverRows(silverPerGram, "Sarafa formula")
        : []),
    ];
    return {
      rates,
      usedFallback: true,
      message: `${primaryError ?? "Local scraper unavailable"}; formula applied`,
    };
  }

  throw new Error(
    `Sarafa fetch failed and formula inputs missing (XAUUSD=${xauUsd}, USDPKR=${usdPkr})`
  );
}
