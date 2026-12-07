import type { SupabaseClient } from "@supabase/supabase-js";
import type { RateInput } from "@/lib/fetchers/types";

export async function compute24hChange(
  supabase: SupabaseClient,
  rateId: string | null,
  input: RateInput,
  previousSnapshot: {
    price_usd: number | null;
    price_pkr: number | null;
  } | null
): Promise<{ changeValue: number; changePercent: number }> {
  if (
    typeof input.upstream_change_percent === "number" &&
    Number.isFinite(input.upstream_change_percent)
  ) {
    const current = input.price_usd ?? input.price_pkr ?? 0;
    const changeVal =
      typeof input.upstream_change_value === "number" &&
      Number.isFinite(input.upstream_change_value)
        ? input.upstream_change_value
        : current > 0
          ? (current * input.upstream_change_percent) / 100
          : 0;
    return {
      changeValue: Number(changeVal.toFixed(4)),
      changePercent: Number(input.upstream_change_percent.toFixed(2)),
    };
  }

  const usePkr = input.price_pkr != null;
  const current = usePkr ? (input.price_pkr ?? 0) : (input.price_usd ?? 0);
  if (current <= 0) return { changeValue: 0, changePercent: 0 };

  let baseline: number | null = null;

  if (rateId) {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: histRow } = await supabase
      .from("rate_history")
      .select("price_usd, price_pkr")
      .eq("rate_id", rateId)
      .lte("recorded_at", cutoff)
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (histRow) {
      baseline = usePkr ? Number(histRow.price_pkr) : Number(histRow.price_usd);
    }
  }

  if ((!baseline || baseline <= 0) && previousSnapshot) {
    baseline = usePkr
      ? Number(previousSnapshot.price_pkr)
      : Number(previousSnapshot.price_usd);
  }

  if (!baseline || baseline <= 0) {
    return { changeValue: 0, changePercent: 0 };
  }

  const changeValue = Number((current - baseline).toFixed(4));
  const changePercent = Number((((current - baseline) / baseline) * 100).toFixed(2));
  return { changeValue, changePercent };
}
