"use client";

import { Check, Copy } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Segmented } from "@/components/Segmented";
import { formatPKTTime, formatRelativeAge } from "@/lib/format";
import type { HealthScrapersPayload } from "@/lib/types";

interface EmbedAndStatusProps {
  health: HealthScrapersPayload | null;
  onOpenHealth: () => void;
  siteUrl: string;
}

const emptySubscribe = () => () => {};

export function EmbedAndStatus({
  health,
  onOpenHealth,
  siteUrl,
}: EmbedAndStatusProps) {
  const [copied, setCopied] = useState(false);
  const [widgetTheme, setWidgetTheme] = useState<"dark" | "light">("dark");
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const snippet = `<iframe
  src="${siteUrl}/widget/ticker?theme=${widgetTheme}"
  width="100%" height="48"
  style="border:0" loading="lazy"
  title="Live market rates ticker">
</iframe>`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const overall = health?.overall ?? "healthy";
  const dotColor =
    overall === "healthy"
      ? "var(--up)"
      : overall === "fallback"
        ? "var(--am)"
        : "var(--dn)";

  const headline =
    overall === "healthy"
      ? "All systems live"
      : overall === "fallback"
        ? "All rates up to date"
        : "Some feeds delayed";

  const feeds = health?.feeds ?? [];

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-12 flex flex-col gap-6">
      {/* Embed section (#embed) */}
      <div
        id="embed"
        className="scroll-mt-24 aurum-card rounded-[24px] md:rounded-[28px] p-6 md:p-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2.5">
            <span
              className="h-[2px] w-5 rounded-full"
              style={{ backgroundColor: "var(--gd)" }}
              aria-hidden="true"
            />
            <p
              style={{ color: "var(--gd)" }}
              className="text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em]"
            >
              FOR WEBSITES & BLOGS
            </p>
          </div>
          <h2 className="mt-2 font-display text-[28px] md:text-[36px] font-bold leading-[1.12] tracking-[-0.015em]">
            Drop the live ticker on any site with one snippet.
          </h2>
          <p style={{ color: "var(--mu)" }} className="mt-3 text-[14px] md:text-[15px]">
            Copy and paste this one line into your site&apos;s HTML to show live
            Gold, USD/PKR, Petrol, BTC &amp; KSE-100 rates.
          </p>

          <div className="mt-5">
            <Segmented
              value={widgetTheme}
              onChange={setWidgetTheme}
              ariaLabel="Choose embed ticker theme"
              options={[
                { value: "dark", label: "Dark theme" },
                { value: "light", label: "Light theme" },
              ]}
            />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div
            style={{
              backgroundColor: "#0A0C10",
              borderColor: "rgba(255,255,255,0.12)",
            }}
            className="relative rounded-[18px] border p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-[11px] uppercase tracking-[0.14em] font-medium"
                style={{ color: "#A3A9B8" }}
              >
                EMBED SNIPPET ({widgetTheme.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  background: "rgba(226,184,87,0.14)",
                  color: "#E2B857",
                  borderColor: "rgba(226,184,87,0.3)",
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition-opacity hover:opacity-90"
                aria-label="Copy embed code"
              >
                {copied ? (
                  <>
                    <Check size={14} strokeWidth={2} aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={2} aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre
              className="font-mono-code text-[12px] md:text-[13px] leading-relaxed overflow-x-auto"
              style={{ color: "#E2B857" }}
            >
              <code>{snippet}</code>
            </pre>
          </div>

          {/* Live Preview */}
          <div>
            <span
              style={{ color: "var(--mu)" }}
              className="block text-[11px] uppercase tracking-[0.12em] font-medium mb-2"
            >
              Live preview ({widgetTheme})
            </span>
            <iframe
              src={`/widget/ticker?theme=${widgetTheme}`}
              width="100%"
              height="48"
              style={{ border: 0 }}
              loading="lazy"
              title="Live market rates ticker preview"
            />
          </div>
        </div>
      </div>

      {/* Data status card */}
      <div className="aurum-card rounded-[24px] md:rounded-[28px] p-6 md:p-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2.5">
            <span
              className="h-[2px] w-5 rounded-full"
              style={{ backgroundColor: "var(--gd)" }}
              aria-hidden="true"
            />
            <p
              style={{ color: "var(--gd)" }}
              className="text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em]"
            >
              DATA STATUS
            </p>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full animate-aurum-pulse shrink-0"
              style={{ backgroundColor: dotColor }}
              aria-hidden="true"
            />
            <h3 className="font-display text-[26px] md:text-[30px] font-bold">
              {headline}
            </h3>
          </div>
          <p style={{ color: "var(--mu)" }} className="mt-2.5 text-[14px]">
            {health
              ? `${health.primary_count} of ${health.total_feeds} live sources active.${
                  health.fallback_count > 0
                    ? ` ${health.fallback_count} rate${
                        health.fallback_count === 1 ? " is" : "s are"
                      } using our automatic backup.`
                    : ""
                } Last updated ${formatPKTTime(health.last_full_sync)}.`
              : "Checking data status..."}
          </p>
          <button
            type="button"
            onClick={onOpenHealth}
            style={{ color: "var(--gd)" }}
            className="mt-3 inline-flex min-h-[44px] items-center text-[14px] font-semibold hover:underline"
          >
            View system status →
          </button>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {feeds.map((feed) => {
            const chipDot =
              feed.status === "success"
                ? "var(--up)"
                : feed.status === "fallback_used"
                  ? "var(--am)"
                  : "var(--dn)";
            const statusText =
              feed.status === "success"
                ? "Live"
                : feed.status === "fallback_used"
                  ? "Backup"
                  : "Delayed";
            return (
              <div
                key={feed.job_name}
                style={{
                  background: "var(--tint-subtle)",
                  borderColor: "var(--border)",
                }}
                className="rounded-[14px] border px-3.5 py-2.5 flex items-center justify-between sm:block"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: chipDot }}
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-medium truncate">
                    {feed.category_label}
                  </span>
                </div>
                <div
                  style={{ color: "var(--mu)" }}
                  className="sm:mt-1 text-[11px] tabular-nums"
                >
                  {statusText} ·{" "}
                  {(() => {
                    if (!mounted) return formatPKTTime(feed.ran_at);
                    const age = formatRelativeAge(feed.ran_at);
                    return age === "just now" || age === "never" ? age : `${age} ago`;
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
