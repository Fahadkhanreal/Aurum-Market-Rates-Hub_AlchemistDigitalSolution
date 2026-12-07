export type Category =
  | "gold"
  | "silver"
  | "currency"
  | "fuel"
  | "crypto"
  | "stocks";

export type MarketScope =
  | "international"
  | "pakistan_interbank"
  | "pakistan_open"
  | "sarafa";

export type JobStatus = "success" | "fallback_used" | "failed";

export interface LatestRate {
  id: string;
  category: Category;
  market_scope: MarketScope;
  symbol: string;
  name: string;
  purity_karat: number | null;
  unit: string | null;
  buy_price: number | null;
  sell_price: number | null;
  price_usd: number | null;
  price_pkr: number | null;
  change_value: number | null;
  change_percent: number | null;
  source_name: string;
  updated_at: string;
}

export interface TickerItem {
  symbol: string;
  label: string;
  value: number;
  display: string;
  change: number;
  direction: "up" | "down" | "flat";
}

export interface TickerPayload {
  updatedAt: string;
  items: TickerItem[];
}

export interface HistoryPoint {
  t: string;
  priceUsd: number | null;
  pricePkr: number | null;
}

export interface ScraperFeedHealth {
  job_name: string;
  category_label: string;
  primary_source: string;
  secondary_source: string;
  active_source: string;
  status: JobStatus;
  records_updated: number;
  execution_ms: number | null;
  error_message: string | null;
  ran_at: string;
}

export interface HealthScrapersPayload {
  overall: "healthy" | "fallback" | "degraded";
  primary_count: number;
  fallback_count: number;
  failed_count: number;
  total_feeds: number;
  last_full_sync: string | null;
  feeds: ScraperFeedHealth[];
}

export interface RatesAllPayload {
  updatedAt: string;
  gold: LatestRate[];
  silver: LatestRate[];
  currency: LatestRate[];
  fuel: LatestRate[];
  crypto: LatestRate[];
  stocks: LatestRate[];
}
