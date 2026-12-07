import { corsOptionsResponse, jsonPublic } from "@/lib/api-headers";
import { DEMO_RATES_ALL } from "@/lib/demo-data";
import { createPublicServerSupabase } from "@/lib/supabase/server";
import type { LatestRate, RatesAllPayload } from "@/lib/types";

export async function OPTIONS() {
  return corsOptionsResponse();
}

export async function GET() {
  const supabase = createPublicServerSupabase();
  if (!supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonPublic(DEMO_RATES_ALL);
  }

  const { data, error } = await supabase
    .from("latest_rates")
    .select("*")
    .order("symbol", { ascending: true });

  if (error || !data || data.length === 0) {
    return jsonPublic(DEMO_RATES_ALL);
  }

  const rows = (data ?? []) as LatestRate[];
  const latestTime =
    rows.reduce<string>((acc, r) => (r.updated_at > acc ? r.updated_at : acc), "") ||
    new Date().toISOString();

  const payload: RatesAllPayload = {
    updatedAt: latestTime,
    gold: rows.filter((r) => r.category === "gold"),
    silver: rows.filter((r) => r.category === "silver"),
    currency: rows.filter((r) => r.category === "currency"),
    fuel: rows.filter((r) => r.category === "fuel"),
    crypto: rows.filter((r) => r.category === "crypto"),
    stocks: rows.filter((r) => r.category === "stocks"),
  };

  return jsonPublic(payload);
}
