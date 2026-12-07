import { compute24hChange } from "@/lib/engine/change";
import { getValidationSettings } from "@/lib/engine/settings";
import { validateRateInput } from "@/lib/engine/validate";
import { fetchCryptoRates } from "@/lib/fetchers/crypto";
import { fetchFuelRates } from "@/lib/fetchers/fuel";
import { fetchFxRates } from "@/lib/fetchers/fx";
import { fetchIntlMetals } from "@/lib/fetchers/intl-metals";
import { fetchPsxIndex } from "@/lib/fetchers/psx";
import { fetchSarafaGold } from "@/lib/fetchers/sarafa-gold";
import type { FetcherResult } from "@/lib/fetchers/types";
import type { JobStatus } from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export type JobName =
  | "intl-metals"
  | "fx"
  | "sarafa-gold"
  | "fuel"
  | "crypto"
  | "psx";

export type SyncScope = "fast" | "daily" | "all";

export interface JobRunSummary {
  job_name: JobName;
  status: JobStatus;
  records_updated: number;
  execution_ms: number;
  error_message: string | null;
}

async function executeFetcher(
  jobName: JobName,
  supabase: SupabaseClient
): Promise<FetcherResult> {
  switch (jobName) {
    case "intl-metals":
      return fetchIntlMetals();
    case "fx":
      return fetchFxRates();
    case "sarafa-gold":
      return fetchSarafaGold(supabase);
    case "fuel":
      return fetchFuelRates(supabase);
    case "crypto":
      return fetchCryptoRates(supabase);
    case "psx":
      return fetchPsxIndex();
  }
}

export async function runJob(
  supabase: SupabaseClient,
  jobName: JobName
): Promise<JobRunSummary> {
  const started = Date.now();
  let status: JobStatus = "success";
  let recordsUpdated = 0;
  let errorMessage: string | null = null;

  try {
    const settings = await getValidationSettings(supabase);
    const result = await executeFetcher(jobName, supabase);
    if (result.usedFallback) {
      status = "fallback_used";
      errorMessage = result.message;
    }

    const rejectedReasons: string[] = [];

    for (const item of result.rates) {
      const { data: existing } = await supabase
        .from("latest_rates")
        .select("id, price_usd, price_pkr")
        .eq("symbol", item.symbol)
        .eq("market_scope", item.market_scope)
        .maybeSingle();

      const prevSnap = existing
        ? {
            price_usd:
              existing.price_usd != null ? Number(existing.price_usd) : null,
            price_pkr:
              existing.price_pkr != null ? Number(existing.price_pkr) : null,
          }
        : null;

      const check = validateRateInput(item, prevSnap, settings);
      if (!check.ok) {
        if (check.reason) rejectedReasons.push(check.reason);
        continue;
      }

      const { changeValue, changePercent } = settings.compute_change
        ? await compute24hChange(supabase, existing?.id ?? null, item, prevSnap)
        : { changeValue: 0, changePercent: 0 };

      const nowIso = new Date().toISOString();
      const { data: upserted, error: upsertErr } = await supabase
        .from("latest_rates")
        .upsert(
          {
            category: item.category,
            market_scope: item.market_scope,
            symbol: item.symbol,
            name: item.name,
            purity_karat: item.purity_karat ?? null,
            unit: item.unit ?? null,
            buy_price: item.buy_price ?? null,
            sell_price: item.sell_price ?? null,
            price_usd: item.price_usd ?? null,
            price_pkr: item.price_pkr ?? null,
            change_value: changeValue,
            change_percent: changePercent,
            source_name: item.source_name,
            updated_at: nowIso,
          },
          { onConflict: "symbol,market_scope" }
        )
        .select("id, price_usd, price_pkr")
        .single();

      if (upsertErr || !upserted) {
        rejectedReasons.push(upsertErr?.message ?? `Upsert failed for ${item.symbol}`);
        continue;
      }

      recordsUpdated += 1;

      // Insert rate_history point (skip if unchanged and last point < 15 min old)
      const { data: lastHist } = await supabase
        .from("rate_history")
        .select("price_usd, price_pkr, recorded_at")
        .eq("rate_id", upserted.id)
        .order("recorded_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const fifteenMinsAgo = Date.now() - 15 * 60 * 1000;
      const isRecent =
        lastHist && new Date(lastHist.recorded_at).getTime() > fifteenMinsAgo;
      const samePrice =
        lastHist &&
        Number(lastHist.price_usd ?? 0) === Number(upserted.price_usd ?? 0) &&
        Number(lastHist.price_pkr ?? 0) === Number(upserted.price_pkr ?? 0);

      if (!isRecent || !samePrice) {
        await supabase.from("rate_history").insert({
          rate_id: upserted.id,
          price_usd: upserted.price_usd,
          price_pkr: upserted.price_pkr,
          recorded_at: nowIso,
        });
      }
    }

    if (recordsUpdated === 0 && result.rates.length > 0) {
      status = "failed";
      errorMessage = rejectedReasons.join("; ") || "All records rejected";
    } else if (rejectedReasons.length > 0) {
      errorMessage = [errorMessage, ...rejectedReasons].filter(Boolean).join("; ");
    }
  } catch (err) {
    status = "failed";
    errorMessage = err instanceof Error ? err.message : String(err);
  }

  const executionMs = Date.now() - started;

  await supabase.from("scraper_logs").insert({
    job_name: jobName,
    status,
    records_updated: recordsUpdated,
    error_message: errorMessage,
    execution_ms: executionMs,
    ran_at: new Date().toISOString(),
  });

  return {
    job_name: jobName,
    status,
    records_updated: recordsUpdated,
    execution_ms: executionMs,
    error_message: errorMessage,
  };
}

export async function runSyncScope(
  supabase: SupabaseClient,
  scope: SyncScope = "all",
  feed?: JobName | null
): Promise<JobRunSummary[]> {
  if (feed) {
    return [await runJob(supabase, feed)];
  }

  if (scope === "fast") {
    // Run intl-metals & fx first so crypto & psx can use fresh USDPKR
    const first = await Promise.allSettled([
      runJob(supabase, "intl-metals"),
      runJob(supabase, "fx"),
      runJob(supabase, "psx"),
    ]);
    const crypto = await runJob(supabase, "crypto");
    return [
      ...first.map((r, idx) =>
        r.status === "fulfilled"
          ? r.value
          : {
              job_name: (["intl-metals", "fx", "psx"] as JobName[])[idx],
              status: "failed" as JobStatus,
              records_updated: 0,
              execution_ms: 0,
              error_message: String(r.reason),
            }
      ),
      crypto,
    ];
  }

  if (scope === "daily") {
    const res = await Promise.allSettled([
      runJob(supabase, "sarafa-gold"),
      runJob(supabase, "fuel"),
    ]);
    return res.map((r, idx) =>
      r.status === "fulfilled"
        ? r.value
        : {
            job_name: (["sarafa-gold", "fuel"] as JobName[])[idx],
            status: "failed" as JobStatus,
            records_updated: 0,
            execution_ms: 0,
            error_message: String(r.reason),
          }
    );
  }

  // scope === "all": run base feeds (intl-metals, fx, psx) first, then dependent feeds (sarafa-gold, crypto, fuel)
  const stage1 = await Promise.allSettled([
    runJob(supabase, "intl-metals"),
    runJob(supabase, "fx"),
    runJob(supabase, "psx"),
  ]);
  const stage2 = await Promise.allSettled([
    runJob(supabase, "sarafa-gold"),
    runJob(supabase, "crypto"),
    runJob(supabase, "fuel"),
  ]);

  const stage1Names: JobName[] = ["intl-metals", "fx", "psx"];
  const stage2Names: JobName[] = ["sarafa-gold", "crypto", "fuel"];

  return [
    ...stage1.map((r, i) =>
      r.status === "fulfilled"
        ? r.value
        : {
            job_name: stage1Names[i],
            status: "failed" as JobStatus,
            records_updated: 0,
            execution_ms: 0,
            error_message: String(r.reason),
          }
    ),
    ...stage2.map((r, i) =>
      r.status === "fulfilled"
        ? r.value
        : {
            job_name: stage2Names[i],
            status: "failed" as JobStatus,
            records_updated: 0,
            execution_ms: 0,
            error_message: String(r.reason),
          }
    ),
  ];
}
