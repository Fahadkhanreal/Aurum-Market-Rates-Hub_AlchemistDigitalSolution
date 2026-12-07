import { FETCHER_CONFIG, fetchWithTimeout } from "@/lib/fetchers/config";
import type { FetcherResult, RateInput } from "@/lib/fetchers/types";

export async function fetchIntlMetals(): Promise<FetcherResult> {
  // Primary: gold-api.com (no key required)
  try {
    const [goldRes, silverRes] = await Promise.all([
      fetchWithTimeout(FETCHER_CONFIG.intlMetals.primaryGoldUrl),
      fetchWithTimeout(FETCHER_CONFIG.intlMetals.primarySilverUrl),
    ]);
    const goldJson = await goldRes.json();
    const silverJson = await silverRes.json();

    const xau = Number(goldJson?.price);
    const xag = Number(silverJson?.price);

    if (Number.isFinite(xau) && xau > 0 && Number.isFinite(xag) && xag > 0) {
      const rates: RateInput[] = [
        {
          category: "gold",
          market_scope: "international",
          symbol: "XAUUSD",
          name: "International Spot Gold",
          unit: "oz",
          price_usd: xau,
          source_name: "gold-api.com",
        },
        {
          category: "silver",
          market_scope: "international",
          symbol: "XAGUSD",
          name: "International Spot Silver",
          unit: "oz",
          price_usd: xag,
          source_name: "gold-api.com",
        },
      ];
      return { rates, usedFallback: false, message: null };
    }
    throw new Error("Invalid prices from gold-api.com");
  } catch (primaryErr) {
    // Secondary: metals.dev (requires METALS_DEV_API_KEY)
    const metalsDevKey = process.env.METALS_DEV_API_KEY;
    if (metalsDevKey) {
      try {
        const res = await fetchWithTimeout(
          `${FETCHER_CONFIG.intlMetals.secondaryMetalsDevUrl}&api_key=${encodeURIComponent(
            metalsDevKey
          )}`
        );
        const json = await res.json();
        const xau = Number(json?.metals?.gold);
        const xag = Number(json?.metals?.silver);
        if (Number.isFinite(xau) && xau > 0 && Number.isFinite(xag) && xag > 0) {
          return {
            usedFallback: true,
            message: `Primary failed (${
              primaryErr instanceof Error ? primaryErr.message : "error"
            }); used metals.dev`,
            rates: [
              {
                category: "gold",
                market_scope: "international",
                symbol: "XAUUSD",
                name: "International Spot Gold",
                unit: "oz",
                price_usd: xau,
                source_name: "metals.dev",
              },
              {
                category: "silver",
                market_scope: "international",
                symbol: "XAGUSD",
                name: "International Spot Silver",
                unit: "oz",
                price_usd: xag,
                source_name: "metals.dev",
              },
            ],
          };
        }
      } catch {
        // continue to goldapi.io
      }
    }

    // Secondary alt: goldapi.io (requires GOLD_API_KEY)
    const goldApiKey = process.env.GOLD_API_KEY;
    if (goldApiKey) {
      const [gRes, sRes] = await Promise.all([
        fetchWithTimeout("https://www.goldapi.io/api/XAU/USD", {
          headers: { "x-access-token": goldApiKey },
        }),
        fetchWithTimeout("https://www.goldapi.io/api/XAG/USD", {
          headers: { "x-access-token": goldApiKey },
        }),
      ]);
      const gJson = await gRes.json();
      const sJson = await sRes.json();
      const xau = Number(gJson?.price);
      const xag = Number(sJson?.price);
      if (Number.isFinite(xau) && xau > 0 && Number.isFinite(xag) && xag > 0) {
        return {
          usedFallback: true,
          message: `Primary failed; used goldapi.io`,
          rates: [
            {
              category: "gold",
              market_scope: "international",
              symbol: "XAUUSD",
              name: "International Spot Gold",
              unit: "oz",
              price_usd: xau,
              source_name: "goldapi.io",
            },
            {
              category: "silver",
              market_scope: "international",
              symbol: "XAGUSD",
              name: "International Spot Silver",
              unit: "oz",
              price_usd: xag,
              source_name: "goldapi.io",
            },
          ],
        };
      }
    }

    throw primaryErr;
  }
}
