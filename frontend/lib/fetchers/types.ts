import type { Category, MarketScope } from "@/lib/types";

export interface RateInput {
  category: Category;
  market_scope: MarketScope;
  symbol: string;
  name: string;
  purity_karat?: number | null;
  unit?: string | null;
  buy_price?: number | null;
  sell_price?: number | null;
  price_usd?: number | null;
  price_pkr?: number | null;
  source_name: string;
  // Optional pre-computed 24h change when provided by upstream API
  upstream_change_value?: number | null;
  upstream_change_percent?: number | null;
}

export interface FetcherResult {
  rates: RateInput[];
  usedFallback: boolean;
  message: string | null;
}
