export const FETCHER_CONFIG = {
  timeoutMs: 8000,
  retries: 1,
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 AurumMarketHub/1.0",

  intlMetals: {
    primaryGoldUrl: "https://api.gold-api.com/price/XAU",
    primarySilverUrl: "https://api.gold-api.com/price/XAG",
    secondaryMetalsDevUrl: "https://api.metals.dev/v1/latest?currency=USD&unit=toz",
    secondaryGoldApiIoUrl: "https://www.goldapi.io/api/XAU/USD",
  },

  sarafa: {
    primaryUrl: "https://www.forex.pk/bullion-rates.php",
    selectors: {
      tola24kCell: "table tr:has(td:contains('XAU')) td:nth-child(4)",
    },
  },

  fx: {
    primaryInterbankUrl: "https://open.er-api.com/v6/latest/USD",
    secondaryInterbankUrl: "https://api.frankfurter.app/latest?from=USD",
    openMarketUrl: "https://www.forex.pk/open_market_rates.asp",
    openMarketSpread: {
      buyFactor: 0.999, // -0.1%
      sellFactor: 1.002, // +0.2%
    },
  },

  fuel: {
    primaryUrl: "https://psopk.com/en/fuels/fuel-prices",
    selectors: {
      tableRows: "table tr",
    },
  },

  crypto: {
    primaryUrl:
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether&vs_currencies=usd&include_24hr_change=true",
    secondaryBinanceBtcUrl:
      "https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT",
    secondaryBinanceEthUrl:
      "https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT",
  },

  psx: {
    primaryUrl: "https://www.psx.com.pk/",
    primaryHtmlUrl: "https://dps.psx.com.pk/",
  },
} as const;

export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  retries = FETCHER_CONFIG.retries
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCHER_CONFIG.timeoutMs);
    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
        headers: {
          "User-Agent": FETCHER_CONFIG.userAgent,
          Accept: "application/json, text/html, */*",
          ...(init.headers ?? {}),
        },
        cache: "no-store",
      });
      clearTimeout(timer);
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status} from ${url}`);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}
