"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HealthDrawer } from "@/components/HealthDrawer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { TickerStrip } from "@/components/TickerStrip";
import type { HealthScrapersPayload } from "@/lib/types";

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/rates/all",
    desc: "All 6 categories grouped (International + Pakistan) with updatedAt timestamps.",
  },
  {
    method: "GET",
    path: "/api/rates/gold",
    desc: "Category-specific rates (gold, silver, currency, fuel, crypto, stocks).",
  },
  {
    method: "GET",
    path: "/api/rates/history/GOLD_24K_TOLA?days=7",
    desc: "Time-series points ({ t, priceUsd, pricePkr }) for 7 or 30 days.",
  },
  {
    method: "GET",
    path: "/api/ticker",
    desc: "Lightweight, fast JSON payload for scrolling market tickers.",
  },
  {
    method: "GET",
    path: "/api/health/scrapers",
    desc: "Pipeline health status, active source (primary/fallback/failed), and last run times.",
  },
];

export default function DocsPage() {
  const [health, setHealth] = useState<HealthScrapersPayload | null>(null);
  const [healthOpen, setHealthOpen] = useState(false);
  const [tickerSample, setTickerSample] = useState<string>("Loading live response...");
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://aurum-rates.vercel.app"
  );

  useEffect(() => {
    async function load() {
      const [hRes, tRes] = await Promise.all([
        fetch("/api/health/scrapers", { cache: "no-store" }),
        fetch("/api/ticker", { cache: "no-store" }),
      ]);
      if (hRes.ok) setHealth(await hRes.json());
      if (tRes.ok) {
        const json = await tRes.json();
        setTickerSample(JSON.stringify(json, null, 2));
      }
    }
    load();
  }, []);

  async function copyCurl(path: string, method: string) {
    const cmd =
      method === "POST"
        ? `curl -X POST "${origin}${path}" -H "Authorization: Bearer YOUR_CRON_SECRET"`
        : `curl "${origin}${path}"`;
    await navigator.clipboard.writeText(cmd);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 1800);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenHealth={() => setHealthOpen(true)}
        healthStatus={health?.overall ?? "healthy"}
      />
      <TickerStrip />

      <main className="flex-1 mx-auto w-full max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
        <p
          style={{ color: "var(--gd)" }}
          className="text-[11px] font-medium uppercase tracking-[0.16em]"
        >
          DEVELOPER REFERENCE
        </p>
        <h1 className="mt-2 font-display text-[34px] md:text-[48px] font-bold">
          REST API & Widget Embed Docs
        </h1>
        <p style={{ color: "var(--mu)" }} className="mt-2 max-w-[640px] text-[15px]">
          All public GET endpoints are CORS-enabled (Access-Control-Allow-Origin: *)
          with edge caching headers.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5">
          {ENDPOINTS.map((ep) => {
            const cmd =
              ep.method === "POST"
                ? `curl -X POST "${origin}${ep.path}" -H "Authorization: Bearer YOUR_CRON_SECRET"`
                : `curl "${origin}${ep.path}"`;
            return (
              <div key={ep.path} className="aurum-card rounded-[20px] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      style={{
                        background: "var(--gold-tint)",
                        color: "var(--gd)",
                      }}
                      className="rounded-full px-3 py-1 text-[11px] font-bold"
                    >
                      {ep.method}
                    </span>
                    <code className="font-mono-code text-[14px] font-semibold">
                      {ep.path}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCurl(ep.path, ep.method)}
                    style={{
                      borderColor: "var(--border-strong)",
                      color: "var(--tx)",
                    }}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold"
                  >
                    {copiedPath === ep.path ? (
                      <>
                        <Check size={14} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copy curl
                      </>
                    )}
                  </button>
                </div>
                <p style={{ color: "var(--mu)" }} className="mt-2.5 text-[14px]">
                  {ep.desc}
                </p>
                <pre
                  style={{
                    backgroundColor: "#0A0C10",
                    color: "#E2B857",
                    borderColor: "var(--border)",
                  }}
                  className="mt-3 rounded-[14px] border p-3.5 font-mono-code text-[12px] overflow-x-auto"
                >
                  <code>{cmd}</code>
                </pre>
              </div>
            );
          })}
        </div>

        {/* Live Widget Previews */}
        <section className="mt-12 aurum-card rounded-[24px] p-6 md:p-8">
          <h2 className="font-display text-[24px] md:text-[28px] font-bold">
            Embeddable Ticker Previews (Dark & Light)
          </h2>
          <p style={{ color: "var(--mu)" }} className="mt-1.5 text-[14px]">
            Live iframes pointing to <code className="font-mono-code">/widget/ticker</code>:
          </p>

          <div className="mt-5 flex flex-col gap-4">
            <div>
              <span style={{ color: "var(--mu)" }} className="text-[12px] block mb-1.5">
                ?theme=dark
              </span>
              <iframe
                src="/widget/ticker?theme=dark"
                width="100%"
                height="48"
                style={{ border: 0 }}
                title="Dark ticker preview"
              />
            </div>
            <div>
              <span style={{ color: "var(--mu)" }} className="text-[12px] block mb-1.5">
                ?theme=light
              </span>
              <iframe
                src="/widget/ticker?theme=light"
                width="100%"
                height="48"
                style={{ border: 0 }}
                title="Light ticker preview"
              />
            </div>
          </div>

          <h3 className="mt-8 font-display text-[18px] font-bold">
            Live /api/ticker JSON Response
          </h3>
          <pre
            style={{
              backgroundColor: "#0A0C10",
              color: "#34D399",
              borderColor: "var(--border)",
            }}
            className="mt-3 rounded-[14px] border p-4 font-mono-code text-[12px] overflow-x-auto max-h-[320px]"
          >
            <code>{tickerSample}</code>
          </pre>
        </section>
      </main>

      <Footer onOpenHealth={() => setHealthOpen(true)} />
      <MobileTabBar />
      <HealthDrawer
        open={healthOpen}
        onClose={() => setHealthOpen(false)}
        health={health}
      />
    </div>
  );
}
