import { corsOptionsResponse, jsonError, jsonPublic } from "@/lib/api-headers";
import { DEMO_RATES } from "@/lib/demo-data";
import { createPublicServerSupabase } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

const VALID_CATEGORIES: Category[] = [
  "gold",
  "silver",
  "currency",
  "fuel",
  "crypto",
  "stocks",
];

export async function OPTIONS() {
  return corsOptionsResponse();
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category } = await context.params;
  if (!VALID_CATEGORIES.includes(category as Category)) {
    return jsonError(`Invalid category: ${category}`, 400);
  }

  const demoList = DEMO_RATES.filter((r) => r.category === category);
  const supabase = createPublicServerSupabase();
  if (!supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonPublic({ category, count: demoList.length, rates: demoList });
  }

  const { data, error } = await supabase
    .from("latest_rates")
    .select("*")
    .eq("category", category)
    .order("symbol", { ascending: true });

  if (error || !data || data.length === 0) {
    return jsonPublic({ category, count: demoList.length, rates: demoList });
  }

  return jsonPublic({
    category,
    count: data?.length ?? 0,
    rates: data ?? [],
  });
}
