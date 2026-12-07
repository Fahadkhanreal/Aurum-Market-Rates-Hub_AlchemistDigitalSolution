import { FETCHER_CONFIG, fetchWithTimeout } from "@/lib/fetchers/config";
import type { FetcherResult, RateInput } from "@/lib/fetchers/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function fetchCryptoRates(
  supabase: SupabaseClient
): Promise<FetcherResult> {
  const { data: fxRow } = await supabase
    .from("latest_rates")
    .select("price_pkr")
    .eq("symbol", "USD")
    .eq("market_scope", "pakistan_interbank")
    .maybeSingle();

  const usdPkr = Number(fxRow?.price_pkr ?? 0);

  // Primary: CoinGecko public API
  try {
    const res = await fetchWithTimeout(FETCHER_CONFIG.crypto.primaryUrl);
    const json = await res.json();

    const btcUsd = Number(json?.bitcoin?.usd);
    const ethUsd = Number(json?.ethereum?.usd);
    const usdtUsd = Number(json?.tether?.usd ?? 1);

    if (
      Number.isFinite(btcUsd) &&
      btcUsd > 0 &&
      Number.isFinite(ethUsd) &&
      ethUsd > 0
    ) {
      const rates: RateInput[] = [
        {
          category: "crypto",
          market_scope: "international",
          symbol: "BTC",
          name: "Bitcoin",
          unit: "USD",
          price_usd: btcUsd,
          price_pkr: usdPkr > 0 ? Math.round(btcUsd * usdPkr) : null,
          source_name: "CoinGecko",
          upstream_change_percent: Number(json?.bitcoin?.usd_24h_change ?? 0),
        },
        {
          category: "crypto",
          market_scope: "international",
          symbol: "ETH",
          name: "Ethereum",
          unit: "USD",
          price_usd: ethUsd,
          price_pkr: usdPkr > 0 ? Math.round(ethUsd * usdPkr) : null,
          source_name: "CoinGecko",
          upstream_change_percent: Number(json?.ethereum?.usd_24h_change ?? 0),
        },
        {
          category: "crypto",
          market_scope: "international",
          symbol: "USDT",
          name: "Tether",
          unit: "USD",
          price_usd: usdtUsd,
          price_pkr: usdPkr > 0 ? Number((usdtUsd * usdPkr).toFixed(2)) : null,
          source_name: "CoinGecko",
          upstream_change_percent: Number(json?.tether?.usd_24h_change ?? 0),
        },
      ];
      return { rates, usedFallback: false, message: null };
    }
    throw new Error("Invalid CoinGecko response");
  } catch (primaryErr) {
    // Secondary: Binance public ticker
    const [btcRes, ethRes] = await Promise.all([
      fetchWithTimeout(FETCHER_CONFIG.crypto.secondaryBinanceBtcUrl),
      fetchWithTimeout(FETCHER_CONFIG.crypto.secondaryBinanceEthUrl),
    ]);
    const btcJson = await btcRes.json();
    const ethJson = await ethRes.json();

    const btcUsd = Number.parseFloat(btcJson?.lastPrice);
    const ethUsd = Number.parseFloat(ethJson?.lastPrice);
    if (!Number.isFinite(btcUsd) || btcUsd <= 0 || !Number.isFinite(ethUsd) || ethUsd <= 0) {
      throw primaryErr;
    }

    return {
      usedFallback: true,
      message: `CoinGecko failed (${
        primaryErr instanceof Error ? primaryErr.message : "error"
      }); used Binance`,
      rates: [
        {
          category: "crypto",
          market_scope: "international",
          symbol: "BTC",
          name: "Bitcoin",
          unit: "USD",
          price_usd: btcUsd,
          price_pkr: usdPkr > 0 ? Math.round(btcUsd * usdPkr) : null,
          source_name: "Binance",
          upstream_change_percent: Number.parseFloat(btcJson?.priceChangePercent ?? "0"),
        },
        {
          category: "crypto",
          market_scope: "international",
          symbol: "ETH",
          name: "Ethereum",
          unit: "USD",
          price_usd: ethUsd,
          price_pkr: usdPkr > 0 ? Math.round(ethUsd * usdPkr) : null,
          source_name: "Binance",
          upstream_change_percent: Number.parseFloat(ethJson?.priceChangePercent ?? "0"),
        },
        {
          category: "crypto",
          market_scope: "international",
          symbol: "USDT",
          name: "Tether",
          unit: "USD",
          price_usd: 1.0,
          price_pkr: usdPkr > 0 ? Number(usdPkr.toFixed(2)) : null,
          source_name: "Binance",
          upstream_change_percent: 0,
        },
      ],
    };
  }
}
