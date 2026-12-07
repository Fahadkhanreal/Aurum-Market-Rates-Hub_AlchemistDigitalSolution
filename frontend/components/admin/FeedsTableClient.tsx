"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatRelativeAge } from "@/lib/format";
import type { ScraperFeedHealth } from "@/lib/types";

interface FeedsTableClientProps {
  feeds: ScraperFeedHealth[];
  showSyncAction?: boolean;
  subtitle?: string;
}

export function FeedsTableClient({
  feeds,
  showSyncAction = true,
  subtitle,
}: FeedsTableClientProps) {
  const router = useRouter();
  const [syncingJob, setSyncingJob] = useState<string | null>(null);
  const [syncingAll, setSyncingAll] = useState(false);

  async function handleSyncFeed(jobName: string) {
    setSyncingJob(jobName);
    try {
      await fetch(`/api/cron/sync?feed=${encodeURIComponent(jobName)}`, {
        method: "POST",
      });
      router.refresh();
    } finally {
      setSyncingJob(null);
    }
  }

  async function handleSyncAll() {
    if (syncingAll) return;
    setSyncingAll(true);
    try {
      await fetch("/api/cron/sync?scope=all", { method: "POST" });
      router.refresh();
    } finally {
      setSyncingAll(false);
    }
  }

  return (
    <div className="aurum-card rounded-[24px] p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-[22px] md:text-[26px] font-bold">
            Data feeds
          </h2>
          {subtitle && (
            <span
              style={{ color: "var(--mu)" }}
              className="font-mono-code text-[12px]"
            >
              {subtitle}
            </span>
          )}
        </div>

        {showSyncAction && (
          <button
            type="button"
            disabled={syncingAll || syncingJob !== null}
            onClick={handleSyncAll}
            style={{ background: "var(--gf)", color: "var(--ongd)" }}
            className="h-[40px] rounded-full px-4 text-[12px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {syncingAll ? "Syncing all..." : "Sync all feeds"}
          </button>
        )}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr
              style={{ color: "var(--mu)", borderColor: "var(--border)" }}
              className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
            >
              <th className="pb-3 pr-3">CATEGORY</th>
              <th className="pb-3 px-3">PRIMARY</th>
              <th className="pb-3 px-3">SECONDARY</th>
              <th className="pb-3 px-3">ACTIVE</th>
              <th className="pb-3 px-3">LAST OK</th>
              {showSyncAction && <th className="pb-3 pl-3 text-right">ACTION</th>}
            </tr>
          </thead>
          <tbody style={{ borderColor: "var(--border)" }} className="divide-y">
            {feeds.map((feed) => (
              <tr key={feed.job_name} style={{ borderColor: "var(--border)" }}>
                <td className="py-3.5 pr-3 text-[14px] font-medium">
                  {feed.category_label}
                </td>
                <td
                  style={{ color: "var(--mu)" }}
                  className="py-3.5 px-3 text-[13px]"
                >
                  {feed.primary_source}
                </td>
                <td
                  style={{ color: "var(--mu)" }}
                  className="py-3.5 px-3 text-[13px]"
                >
                  {feed.secondary_source}
                </td>
                <td className="py-3.5 px-3">
                  <StatusBadge status={feed.status} />
                </td>
                <td
                  style={{ color: "var(--mu)" }}
                  className="py-3.5 px-3 text-[13px] tabular-nums"
                >
                  {formatRelativeAge(feed.ran_at)}
                </td>
                {showSyncAction && (
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      disabled={syncingAll || syncingJob === feed.job_name}
                      onClick={() => handleSyncFeed(feed.job_name)}
                      style={{
                        borderColor: "var(--border-strong)",
                        color: "var(--tx)",
                      }}
                      className="h-[36px] rounded-full border px-3.5 text-[12px] font-semibold hover:opacity-85 disabled:opacity-50"
                    >
                      {syncingJob === feed.job_name ? "Syncing..." : "Sync"}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
