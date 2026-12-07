"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPKTTime, formatRelativeAge } from "@/lib/format";
import type { HealthScrapersPayload } from "@/lib/types";

interface HealthDrawerProps {
  open: boolean;
  onClose: () => void;
  health: HealthScrapersPayload | null;
  isAdmin?: boolean;
  onRefreshed?: () => void;
}

export function HealthDrawer({
  open,
  onClose,
  health,
  isAdmin = false,
  onRefreshed,
}: HealthDrawerProps) {
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const overall = health?.overall ?? "healthy";
  const bannerStyle =
    overall === "healthy"
      ? {
          background: "var(--up-tint)",
          borderColor: "var(--up)",
          dot: "var(--up)",
        }
      : overall === "fallback"
        ? {
            background: "var(--am-tint)",
            borderColor: "var(--am)",
            dot: "var(--am)",
          }
        : {
            background: "var(--dn-tint)",
            borderColor: "var(--dn)",
            dot: "var(--dn)",
          };

  async function handleRefresh() {
    if (!isAdmin || syncing) return;
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await fetch("/api/cron/sync?scope=all", { method: "POST" });
      if (!res.ok) {
        setSyncMsg("Sync failed — check admin session.");
      } else {
        setSyncMsg("All feeds refreshed.");
        onRefreshed?.();
      }
    } catch {
      setSyncMsg("Network error while syncing.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-end md:items-stretch md:justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="System Health Status"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg2)",
          borderColor: "var(--border)",
        }}
        className="w-full md:w-[420px] max-h-[88vh] md:max-h-none md:h-full overflow-y-auto rounded-t-[24px] md:rounded-none border-t md:border-t-0 md:border-l px-6 py-7 flex flex-col justify-between"
      >
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                style={{ color: "var(--gd)" }}
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                SYSTEM HEALTH
              </p>
              <h2 className="mt-1 font-display text-[30px] font-bold leading-tight">
                Data feeds
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              style={{
                background: "var(--card)",
                borderColor: "var(--border-strong)",
                color: "var(--tx)",
              }}
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border"
            >
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          {/* Summary banner */}
          <div
            style={{
              background: bannerStyle.background,
              borderColor: bannerStyle.borderColor,
            }}
            className="mt-6 rounded-[18px] border p-4"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 rounded-full animate-aurum-pulse shrink-0"
                style={{ backgroundColor: bannerStyle.dot }}
                aria-hidden="true"
              />
              <span className="text-[15px] font-semibold">
                {health
                  ? `${health.primary_count} of ${health.total_feeds} feeds on primary`
                  : "Checking pipeline status..."}
              </span>
            </div>
            <p style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
              {health
                ? `${health.fallback_count} feed${
                    health.fallback_count === 1 ? "" : "s"
                  } running on fallback · last full sync ${formatPKTTime(
                    health.last_full_sync
                  )}`
                : "Fetching latest scraper logs"}
            </p>
          </div>

          {/* Feed list */}
          <div
            style={{ borderColor: "var(--border)" }}
            className="mt-6 divide-y"
          >
            {(health?.feeds ?? []).map((feed) => (
              <div
                key={feed.job_name}
                style={{ borderColor: "var(--border)" }}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-medium truncate">
                    {feed.category_label}
                  </div>
                  <div
                    style={{ color: "var(--mu)" }}
                    className="text-[12px] truncate"
                  >
                    via {feed.active_source} · synced{" "}
                    {formatRelativeAge(feed.ran_at)} ago
                  </div>
                </div>
                <StatusBadge status={feed.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4">
          <button
            type="button"
            disabled={!isAdmin || syncing}
            onClick={handleRefresh}
            style={{
              background: isAdmin ? "var(--gf)" : "var(--tint-subtle)",
              color: isAdmin ? "var(--ongd)" : "var(--mu)",
              borderColor: "var(--border-strong)",
            }}
            className={`h-[52px] w-full rounded-full text-[14px] font-semibold border transition-opacity ${
              isAdmin
                ? "hover:opacity-90 cursor-pointer"
                : "opacity-75 cursor-not-allowed"
            }`}
          >
            {syncing
              ? "Refreshing all feeds..."
              : isAdmin
                ? "Refresh all feeds now"
                : "Refresh all feeds now · Admin only"}
          </button>

          {syncMsg && (
            <p
              style={{ color: "var(--gd)" }}
              className="mt-2 text-center text-[12px] font-medium"
            >
              {syncMsg}
            </p>
          )}

          <p
            style={{ color: "var(--mu)" }}
            className="mt-2.5 text-center text-[11px]"
          >
            Protected action · POST /api/cron/sync
          </p>
        </div>
      </aside>
    </div>
  );
}
