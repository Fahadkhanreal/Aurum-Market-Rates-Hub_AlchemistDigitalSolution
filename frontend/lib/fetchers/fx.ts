import * as cheerio from "cheerio";
import { FETCHER_CONFIG, fetchWithTimeout } from "@/lib/fetchers/config";
import type { FetcherResult, RateInput } from "@/lib/fetchers/types";

const TARGET_CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "SAR", name: "Saudi Riyal" },
  { code: "AED", name: "UAE Dirham" },
];

export async function fetchFxRates(): Promise<FetcherResult> {
  let usedFallback = false;
  const messages: string[] = [];

  // 1. Interbank rates (USD base -> PKR)
  const interbankMap: Record<string, number> = {};
  let interbankSource = "open.er-api.com";

  try {
    const res = await fetchWithTimeout(FETCHER_CONFIG.fx.primaryInterbankUrl);
    const json = await res.json();
    const r = json?.rates as Record<string, number> | undefined;
    if (!r || !Number.isFinite(r.PKR) || r.PKR <= 0) {
      throw new Error("Missing PKR rate from open.er-api.com");
    }
    const pkrPerUsd = r.PKR;
    for (const c of TARGET_CURRENCIES) {
      if (c.code === "USD") {
        interbankMap.USD = Number(pkrPerUsd.toFixed(2));
      } else if (Number.isFinite(r[c.code]) && r[c.code] > 0) {
        interbankMap[c.code] = Number((pkrPerUsd / r[c.code]).toFixed(2));
      }
    }
  } catch (primaryErr) {
    usedFallback = true;
    messages.push(
      `Interbank primary failed (${
        primaryErr instanceof Error ? primaryErr.message : "error"
      })`
    );
    interbankSource = "frankfurter.app";
    const res = await fetchWithTimeout(FETCHER_CONFIG.fx.secondaryInterbankUrl);
    const json = await res.json();
    const r = json?.rates as Record<string, number> | undefined;
    if (!r || !Number.isFinite(r.PKR) || r.PKR <= 0) {
      throw new Error("Both interbank FX sources failed");
    }
    const pkrPerUsd = r.PKR;
    for (const c of TARGET_CURRENCIES) {
      if (c.code === "USD") {
        interbankMap.USD = Number(pkrPerUsd.toFixed(2));
      } else if (Number.isFinite(r[c.code]) && r[c.code] > 0) {
        interbankMap[c.code] = Number((pkrPerUsd / r[c.code]).toFixed(2));
      }
    }
  }

  // 2. Open Market Buy/Sell (cheerio scrape, fallback to interbank spread)
  const openMarketMap: Record<string, { buy: number; sell: number }> = {};
  let openSource = "forex.pk";

  try {
    const res = await fetchWithTimeout(FETCHER_CONFIG.fx.openMarketUrl);
    const html = await res.text();
    const $ = cheerio.load(html);
    $("table tr").each((_, tr) => {
      const cells = $(tr).find("td");
      if (cells.length >= 4) {
        const text = cells.eq(0).text().toUpperCase();
        for (const c of TARGET_CURRENCIES) {
          if (text.includes(c.code)) {
            const buy = Number.parseFloat(cells.eq(1).text().replace(/[^0-9.]/g, ""));
            const sell = Number.parseFloat(cells.eq(2).text().replace(/[^0-9.]/g, ""));
            if (Number.isFinite(buy) && buy > 0 && Number.isFinite(sell) && sell > 0) {
              openMarketMap[c.code] = { buy, sell };
            }
          }
        }
      }
    });
    if (Object.keys(openMarketMap).length < 3) {
      throw new Error("Incomplete open market table");
    }
  } catch {
    openSource = "Interbank spread";
    for (const c of TARGET_CURRENCIES) {
      const mid = interbankMap[c.code];
      if (mid) {
        openMarketMap[c.code] = {
          buy: Number((mid * FETCHER_CONFIG.fx.openMarketSpread.buyFactor).toFixed(2)),
          sell: Number((mid * FETCHER_CONFIG.fx.openMarketSpread.sellFactor).toFixed(2)),
        };
      }
    }
  }

  const rates: RateInput[] = [];
  for (const c of TARGET_CURRENCIES) {
    const mid = interbankMap[c.code];
    if (mid) {
      rates.push({
        category: "currency",
        market_scope: "pakistan_interbank",
        symbol: c.code,
        name: c.name,
        unit: "PKR",
        price_pkr: mid,
        source_name: interbankSource,
      });
    }
    const open = openMarketMap[c.code];
    if (open) {
      rates.push({
        category: "currency",
        market_scope: "pakistan_open",
        symbol: c.code,
        name: c.name,
        unit: "PKR",
        buy_price: open.buy,
        sell_price: open.sell,
        price_pkr: Number(((open.buy + open.sell) / 2).toFixed(2)),
        source_name: openSource,
      });
    }
  }

  return {
    rates,
    usedFallback,
    message: messages.length > 0 ? messages.join("; ") : null,
  };
}
