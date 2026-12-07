import * as cheerio from "cheerio";
import { FETCHER_CONFIG, fetchWithTimeout } from "@/lib/fetchers/config";
import type { FetcherResult, RateInput } from "@/lib/fetchers/types";
import type { SupabaseClient } from "@supabase/supabase-js";

const FUEL_META: Record<string, { symbol: string; name: string }> = {
  petrol_super: { symbol: "PETROL_SUPER", name: "Petrol (Super)" },
  hsd: { symbol: "HSD", name: "High-Speed Diesel" },
  kerosene: { symbol: "KEROSENE", name: "Kerosene" },
  ldo: { symbol: "LDO", name: "Light Diesel Oil" },
};

export async function fetchFuelRates(
  supabase: SupabaseClient
): Promise<FetcherResult> {
  let primaryErrMsg: string | null = null;
  try {
    const res = await fetchWithTimeout(FETCHER_CONFIG.fuel.primaryUrl);
    const html = await res.text();
    const $ = cheerio.load(html);

    const parsed: Record<string, number> = {};
    $(FETCHER_CONFIG.fuel.selectors.tableRows).each((_, tr) => {
      const cells = $(tr).find("td");
      if (cells.length < 2) return;

      const label = cells.eq(0).text().trim().toLowerCase();
      const rawCell = cells.eq(cells.length - 1).text();
      const numMatch = rawCell.match(/([0-9]+(?:\.[0-9]+)?)/);
      const price = numMatch ? Number.parseFloat(numMatch[1]) : Number.NaN;

      if (!Number.isFinite(price) || price <= 50 || price >= 1000) return;

      if (
        label.includes("premier euro") ||
        label.includes("motor spirit") ||
        label.includes("petrol")
      ) {
        parsed.petrol_super = price;
      } else if (
        label.includes("hi-cetane diesel") ||
        label.includes("high speed diesel") ||
        label.includes("hsd")
      ) {
        parsed.hsd = price;
      } else if (label.includes("sko") || label.includes("kerosene")) {
        parsed.kerosene = price;
      } else if (label.includes("ldo") || label.includes("light diesel")) {
        parsed.ldo = price;
      }
    });

    if (parsed.petrol_super && parsed.hsd) {
      const rates: RateInput[] = Object.entries(FUEL_META)
        .filter(([k]) => Number.isFinite(parsed[k]))
        .map(([k, meta]) => ({
          category: "fuel",
          market_scope: "pakistan_open",
          symbol: meta.symbol,
          name: meta.name,
          unit: "litre",
          price_pkr: parsed[k],
          source_name: "PSO / OGRA",
        }));
      return { rates, usedFallback: false, message: null };
    }
    primaryErrMsg = "PSO/OGRA selector returned incomplete fuel table";
  } catch (err) {
    primaryErrMsg = err instanceof Error ? err.message : "PSO/OGRA unreachable";
  }

  // Secondary: static values from fallback_rates table
  const { data: fallbackRows, error } = await supabase
    .from("fallback_rates")
    .select("key, value_pkr");

  if (error || !fallbackRows || fallbackRows.length === 0) {
    throw new Error(primaryErrMsg ?? "Fuel scrape and fallback_rates failed");
  }

  const rates: RateInput[] = fallbackRows
    .filter((r) => FUEL_META[r.key])
    .map((r) => ({
      category: "fuel",
      market_scope: "pakistan_open",
      symbol: FUEL_META[r.key].symbol,
      name: FUEL_META[r.key].name,
      unit: "litre",
      price_pkr: Number(r.value_pkr),
      source_name: "Static fallback config",
    }));

  return {
    rates,
    usedFallback: true,
    message: `${primaryErrMsg}; used fallback_rates table`,
  };
}
