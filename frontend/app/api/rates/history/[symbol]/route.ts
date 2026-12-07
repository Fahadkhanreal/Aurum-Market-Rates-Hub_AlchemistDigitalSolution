import { corsOptionsResponse, jsonPublic } from "@/lib/api-headers";
import { getDemoHistory } from "@/lib/demo-data";
import { createPublicServerSupabase } from "@/lib/supabase/server";
import type { HistoryPoint } from "@/lib/types";

export async function OPTIONS() {
  return corsOptionsResponse();
}

export async function GET(
  req: Request,
  context: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await context.params;
  const { searchParams } = new URL(req.url);
  const daysParam = Number.parseInt(searchParams.get("days") ?? "7", 10);
  const days =
    daysParam === 1 || daysParam === 30 || daysParam === 365 ? daysParam : 7;

  const supabase = createPublicServerSupabase();
  if (!supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonPublic(getDemoHistory(symbol, days));
  }

  // Map USDPKR alias to symbol=USD & market_scope=pakistan_interbank
  let query = supabase.from("latest_rates").select("id");
  if (symbol.toUpperCase() === "USDPKR") {
    query = query.eq("symbol", "USD").eq("market_scope", "pakistan_interbank");
  } else {
    query = query.eq("symbol", symbol.toUpperCase());
  }

  const { data: rateRow, error: rateErr } = await query.limit(1).maybeSingle();
  if (rateErr || !rateRow) {
    return jsonPublic(getDemoHistory(symbol, days));
  }

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const { data: history, error: histErr } = await supabase
    .from("rate_history")
    .select("recorded_at, price_usd, price_pkr")
    .eq("rate_id", rateRow.id)
    .gte("recorded_at", since)
    .order("recorded_at", { ascending: true });

  if (histErr || !history || history.length === 0) {
    return jsonPublic(getDemoHistory(symbol, days));
  }

  const points: HistoryPoint[] = (history ?? []).map((row) => ({
    t: row.recorded_at,
    priceUsd: row.price_usd != null ? Number(row.price_usd) : null,
    pricePkr: row.price_pkr != null ? Number(row.price_pkr) : null,
  }));

  return jsonPublic(points);
}
