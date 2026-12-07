import { corsOptionsResponse, jsonPublic } from "@/lib/api-headers";
import { DEMO_TICKER } from "@/lib/demo-data";
import { formatNumber, formatPKR, formatUSD, getDirection } from "@/lib/format";
import { createPublicServerSupabase } from "@/lib/supabase/server";
import type { LatestRate, TickerItem, TickerPayload } from "@/lib/types";

export async function OPTIONS() {
  return corsOptionsResponse();
}

export async function GET() {
  const supabase = createPublicServerSupabase();
  if (!supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonPublic(DEMO_TICKER);
  }

  const { data, error } = await supabase.from("latest_rates").select("*");
  if (error || !data || data.length === 0) {
    return jsonPublic(DEMO_TICKER);
  }

  const rows = (data ?? []) as LatestRate[];
  const find = (sym: string, scope?: string) =>
    rows.find((r) => r.symbol === sym && (!scope || r.market_scope === scope));

  const specs: Array<{
    symbol: string;
    label: string;
    rate: LatestRate | undefined;
    format: (r: LatestRate) => { value: number; display: string };
  }> = [
    {
      symbol: "XAUUSD",
      label: "XAU/USD",
      rate: find("XAUUSD", "international"),
      format: (r) => ({
        value: Number(r.price_usd ?? 0),
        display: formatNumber(Number(r.price_usd ?? 0), 2),
      }),
    },
    {
      symbol: "GOLD_24K_TOLA",
      label: "GOLD 24K/TOLA",
      rate: find("GOLD_24K_TOLA", "sarafa"),
      format: (r) => ({
        value: Number(r.price_pkr ?? 0),
        display: formatPKR(Number(r.price_pkr ?? 0), 0),
      }),
    },
    {
      symbol: "USDPKR",
      label: "USD/PKR",
      rate: find("USD", "pakistan_interbank"),
      format: (r) => ({
        value: Number(r.price_pkr ?? 0),
        display: formatNumber(Number(r.price_pkr ?? 0), 2),
      }),
    },
    {
      symbol: "PETROL_SUPER",
      label: "PETROL",
      rate: find("PETROL_SUPER"),
      format: (r) => ({
        value: Number(r.price_pkr ?? 0),
        display: formatNumber(Number(r.price_pkr ?? 0), 2),
      }),
    },
    {
      symbol: "BTC",
      label: "BTC",
      rate: find("BTC"),
      format: (r) => ({
        value: Number(r.price_usd ?? 0),
        display: formatUSD(Number(r.price_usd ?? 0), 0),
      }),
    },
    {
      symbol: "ETH",
      label: "ETH",
      rate: find("ETH"),
      format: (r) => ({
        value: Number(r.price_usd ?? 0),
        display: formatUSD(Number(r.price_usd ?? 0), 0),
      }),
    },
    {
      symbol: "XAGUSD",
      label: "SILVER",
      rate: find("XAGUSD", "international"),
      format: (r) => ({
        value: Number(r.price_usd ?? 0),
        display: formatUSD(Number(r.price_usd ?? 0), 2),
      }),
    },
    {
      symbol: "KSE100",
      label: "KSE-100",
      rate: find("KSE100"),
      format: (r) => ({
        value: Number(r.price_pkr ?? 0),
        display: formatPKR(Number(r.price_pkr ?? 0), 0),
      }),
    },
  ];

  const items: TickerItem[] = specs
    .filter((s): s is typeof s & { rate: LatestRate } => Boolean(s.rate))
    .map((s) => {
      const { value, display } = s.format(s.rate);
      const change = Number(s.rate.change_percent ?? 0);
      return {
        symbol: s.symbol,
        label: s.label,
        value,
        display,
        change,
        direction: getDirection(change),
      };
    });

  const updatedAt =
    rows.reduce<string>((acc, r) => (r.updated_at > acc ? r.updated_at : acc), "") ||
    new Date().toISOString();

  const payload: TickerPayload = { updatedAt, items };
  return jsonPublic(payload);
}
