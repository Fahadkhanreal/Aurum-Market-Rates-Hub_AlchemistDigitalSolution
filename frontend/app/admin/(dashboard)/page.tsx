import { FeedsTableClient } from "@/components/admin/FeedsTableClient";
import { getAdminFeedHealth } from "@/lib/admin-data";
import { DEMO_LOGS } from "@/lib/demo-data";
import { formatPKTTime, formatRelativeAge } from "@/lib/format";
import { createServiceSupabase } from "@/lib/supabase/server";
import { getIsoHoursAgo, getNowMs } from "@/lib/time-helpers";
import type { JobStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = createServiceSupabase();
  const feeds = await getAdminFeedHealth();

  const since24h = getIsoHoursAgo(24);
  const { data: logs24h } = supabase
    ? await supabase
        .from("scraper_logs")
        .select("*")
        .gte("ran_at", since24h)
        .order("ran_at", { ascending: false })
    : { data: null };

  const runs = logs24h && logs24h.length > 0 ? logs24h : !supabase ? DEMO_LOGS : [];
  const totalRuns = runs.length;
  const successRuns = runs.filter((r) => r.status === "success").length;
  const fallbackRuns = runs.filter((r) => r.status === "fallback_used").length;
  const failedRuns = runs.filter((r) => r.status === "failed").length;

  const successRate =
    totalRuns > 0 ? (((successRuns + fallbackRuns) / totalRuns) * 100).toFixed(1) : "—";

  const lastSync = runs[0]?.ran_at ?? null;
  const lastFailed = runs.find((r) => r.status === "failed");

  // Most common fallback job
  const fallbackCounts = new Map<string, number>();
  for (const r of runs) {
    if (r.status === "fallback_used") {
      fallbackCounts.set(r.job_name, (fallbackCounts.get(r.job_name) ?? 0) + 1);
    }
  }
  const topFallbackJob =
    [...fallbackCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  // 24 hourly buckets (oldest -> newest)
  const nowMs = getNowMs();
  const hourBuckets = Array.from({ length: 24 }, (_, idx) => {
    const start = nowMs - (24 - idx) * 3600_000;
    const end = start + 3600_000;
    const inHour = runs.filter((r) => {
      const t = new Date(r.ran_at).getTime();
      return t >= start && t < end;
    });
    let worst: JobStatus | "empty" = "empty";
    if (inHour.some((r) => r.status === "failed")) worst = "failed";
    else if (inHour.some((r) => r.status === "fallback_used"))
      worst = "fallback_used";
    else if (inHour.some((r) => r.status === "success")) worst = "success";

    return {
      idx,
      count: inHour.length,
      worst,
    };
  });

  const maxHourCount = Math.max(1, ...hourBuckets.map((b) => b.count));

  return (
    <div className="flex flex-col gap-6">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="aurum-card rounded-[20px] p-5">
          <div
            style={{ color: "var(--mu)" }}
            className="text-[11px] font-medium uppercase tracking-[0.12em]"
          >
            LAST FULL SYNC
          </div>
          <div className="mt-2 font-display text-[30px] font-semibold tabular-nums">
            {lastSync ? formatPKTTime(lastSync) : "—"}
          </div>
          <div style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
            {lastSync
              ? (() => {
                  const age = formatRelativeAge(lastSync);
                  return age === "just now" ? "just now" : `${age} ago`;
                })()
              : "No runs yet"}
          </div>
        </div>

        <div className="aurum-card rounded-[20px] p-5">
          <div
            style={{ color: "var(--mu)" }}
            className="text-[11px] font-medium uppercase tracking-[0.12em]"
          >
            SUCCESS RATE · 24H
          </div>
          <div className="mt-2 font-display text-[30px] font-semibold tabular-nums">
            {successRate === "—" ? "—" : `${successRate}%`}
          </div>
          <div style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
            {totalRuns} runs
          </div>
        </div>

        <div className="aurum-card rounded-[20px] p-5">
          <div
            style={{ color: "var(--mu)" }}
            className="text-[11px] font-medium uppercase tracking-[0.12em]"
          >
            FALLBACKS USED · 24H
          </div>
          <div className="mt-2 font-display text-[30px] font-semibold tabular-nums">
            {fallbackRuns}
          </div>
          <div style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
            {topFallbackJob ? `${topFallbackJob} most often` : "None in last 24h"}
          </div>
        </div>

        <div className="aurum-card rounded-[20px] p-5">
          <div
            style={{ color: "var(--mu)" }}
            className="text-[11px] font-medium uppercase tracking-[0.12em]"
          >
            FAILED JOBS · 24H
          </div>
          <div className="mt-2 font-display text-[30px] font-semibold tabular-nums">
            {failedRuns}
          </div>
          <div style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
            {lastFailed
              ? `${lastFailed.job_name}, ${formatPKTTime(lastFailed.ran_at)}`
              : "All runs completed"}
          </div>
        </div>
      </div>

      {/* Data feeds + 24h sync runs chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <FeedsTableClient feeds={feeds} showSyncAction={true} />
        </div>

        <div className="xl:col-span-4 aurum-card rounded-[24px] p-6 md:p-7">
          <h2 className="font-display text-[22px] md:text-[26px] font-bold">
            Sync runs, 24h
          </h2>

          <div className="mt-6 h-[150px] flex items-end gap-1.5">
            {hourBuckets.map((b) => {
              const heightPct =
                b.count === 0 ? 10 : Math.max(18, (b.count / maxHourCount) * 100);
              const color =
                b.worst === "failed"
                  ? "var(--dn)"
                  : b.worst === "fallback_used"
                    ? "var(--am)"
                    : b.worst === "success"
                      ? "var(--up)"
                      : "var(--border-strong)";

              return (
                <div
                  key={b.idx}
                  title={`${b.count} runs`}
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: color,
                  }}
                  className="flex-1 rounded-t-[4px] transition-all"
                />
              );
            })}
          </div>

          <div
            style={{ color: "var(--mu)" }}
            className="mt-2 flex items-center justify-between text-[11px]"
          >
            <span>24h ago</span>
            <span>now</span>
          </div>

          <div
            style={{ borderColor: "var(--border)" }}
            className="mt-5 border-t pt-4 flex flex-col gap-2 text-[12px]"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--up)" }}
                />
                <span>success</span>
              </span>
              <span className="tabular-nums font-medium">{successRuns} runs</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--am)" }}
                />
                <span>fallback_used</span>
              </span>
              <span className="tabular-nums font-medium">{fallbackRuns} runs</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--dn)" }}
                />
                <span>failed</span>
              </span>
              <span className="tabular-nums font-medium">{failedRuns} runs</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
