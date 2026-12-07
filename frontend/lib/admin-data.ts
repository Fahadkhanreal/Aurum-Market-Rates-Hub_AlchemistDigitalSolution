import { DEMO_FEEDS } from "@/lib/demo-data";
import { createServiceSupabase } from "@/lib/supabase/server";
import type { JobStatus, ScraperFeedHealth } from "@/lib/types";

const FEED_META = [
  {
    job_name: "intl-metals",
    category_label: "Gold & Silver (Intl)",
    primary_source: "gold-api.com",
    secondary_source: "metals.dev",
  },
  {
    job_name: "sarafa-gold",
    category_label: "Sarafa Gold (PKR)",
    primary_source: "forex.pk",
    secondary_source: "Intl × USD/PKR",
  },
  {
    job_name: "fx",
    category_label: "Currency Exchange",
    primary_source: "open.er-api.com",
    secondary_source: "frankfurter.app",
  },
  {
    job_name: "fuel",
    category_label: "Fuel Prices",
    primary_source: "PSO / OGRA",
    secondary_source: "Static config",
  },
  {
    job_name: "crypto",
    category_label: "Cryptocurrency",
    primary_source: "CoinGecko",
    secondary_source: "Binance",
  },
  {
    job_name: "psx",
    category_label: "PSX · KSE-100",
    primary_source: "dps.psx.com.pk",
    secondary_source: "Last DB value",
  },
];

export async function getAdminFeedHealth(): Promise<ScraperFeedHealth[]> {
  const supabase = createServiceSupabase();
  if (!supabase) return DEMO_FEEDS;

  const { data: logs } = await supabase
    .from("scraper_logs")
    .select("*")
    .order("ran_at", { ascending: false })
    .limit(100);

  if (!logs || logs.length === 0) return DEMO_FEEDS;

  const latestByJob = new Map<string, NonNullable<typeof logs>[number]>();
  for (const log of logs ?? []) {
    if (!latestByJob.has(log.job_name)) {
      latestByJob.set(log.job_name, log);
    }
  }

  return FEED_META.map((meta) => {
    const row = latestByJob.get(meta.job_name);
    const status: JobStatus = (row?.status as JobStatus) ?? "failed";
    const activeSource =
      status === "success"
        ? meta.primary_source
        : status === "fallback_used"
          ? meta.secondary_source
          : "Unavailable";

    return {
      job_name: meta.job_name,
      category_label: meta.category_label,
      primary_source: meta.primary_source,
      secondary_source: meta.secondary_source,
      active_source: activeSource,
      status,
      records_updated: row?.records_updated ?? 0,
      execution_ms: row?.execution_ms ?? null,
      error_message: row?.error_message ?? null,
      ran_at: row?.ran_at ?? "",
    };
  });
}
