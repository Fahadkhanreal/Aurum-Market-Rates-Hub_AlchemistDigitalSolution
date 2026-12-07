"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { TickerItem, TickerPayload } from "@/lib/types";

const WIDGET_SYMBOLS = [
  "XAUUSD",
  "GOLD_24K_TOLA",
  "USDPKR",
  "PETROL_SUPER",
  "BTC",
  "KSE100",
];

function TickerWidgetInner() {
  const searchParams = useSearchParams();
  const themeParam = searchParams.get("theme") === "light" ? "light" : "dark";
  const isLight = themeParam === "light";

  const [data, setData] = useState<TickerPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
    document.body.style.margin = "0";
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/ticker", { cache: "no-store" });
        if (!res.ok) return;
        const json: TickerPayload = await res.json();
        if (active && json.items) {
          setData(json);
        }
      } catch {
        // Keep last known values
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    const id = setInterval(load, 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const orderedItems: TickerItem[] = (() => {
    const all = data?.items ?? [];
    const filtered = WIDGET_SYMBOLS.map((sym) =>
      all.find((i) => i.symbol === sym)
    ).filter((x): x is TickerItem => Boolean(x));
    return filtered.length > 0 ? filtered : all;
  })();

  const stripBg = isLight ? "#FFFFFF" : "#0A0C10";
  const stripBorder = isLight ? "#E4E1D8" : "rgba(255,255,255,0.1)";
  const badgeBg = isLight ? "#17130A" : "#E2B857";
  const badgeText = isLight ? "#E2B857" : "#17130A";
  const labelColor = isLight ? "#5B6070" : "#A3A9B8";
  const valueColor = isLight ? "#17130A" : "#F4F1EA";
  const dividerColor = isLight ? "#ECE9E0" : "rgba(255,255,255,0.1)";
  const upColor = isLight ? "#0B7A55" : "#34D399";
  const dnColor = isLight ? "#B42318" : "#F87171";

  return (
    <div
      style={{
        height: "48px",
        borderRadius: "10px",
        border: `1px solid ${stripBorder}`,
        backgroundColor: stripBg,
        overflow: "hidden",
      }}
      className="w-full flex items-center select-none"
      role="region"
      aria-label="Live market rates widget"
    >
      <div
        className="shrink-0 h-full flex items-center px-3 border-r"
        style={{ borderColor: dividerColor }}
      >
        <span
          style={{ backgroundColor: badgeBg, color: badgeText }}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
        >
          <span
            className="h-1.5 w-1.5 rounded-full animate-aurum-pulse"
            style={{ backgroundColor: badgeText }}
            aria-hidden="true"
          />
          LIVE
        </span>
      </div>

      <div className="marquee-wrapper flex-1 overflow-hidden h-full flex items-center">
        {loading && orderedItems.length === 0 ? (
          <div className="flex items-center gap-6 px-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-3 w-28 rounded animate-pulse"
                style={{
                  backgroundColor: isLight
                    ? "rgba(23,19,10,0.1)"
                    : "rgba(255,255,255,0.12)",
                }}
              />
            ))}
          </div>
        ) : orderedItems.length === 0 ? (
          <span className="px-4 text-[12px]" style={{ color: labelColor }}>
            Awaiting market data...
          </span>
        ) : (
          <div className="animate-aurum-marquee-fast flex items-center">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center shrink-0"
                aria-hidden={dup === 1}
              >
                {orderedItems.map((item) => {
                  const arrow =
                    item.direction === "up"
                      ? "▲"
                      : item.direction === "down"
                        ? "▼"
                        : "—";
                  const changeColor =
                    item.direction === "up"
                      ? upColor
                      : item.direction === "down"
                        ? dnColor
                        : labelColor;
                  return (
                    <div
                      key={`${dup}-${item.symbol}`}
                      className="flex items-center gap-2 px-5 border-r shrink-0"
                      style={{ borderColor: dividerColor }}
                    >
                      <span
                        className="text-[11px] font-medium uppercase tracking-[0.08em]"
                        style={{ color: labelColor }}
                      >
                        {item.label}
                      </span>
                      <span
                        className="text-[13px] font-semibold tabular-nums"
                        style={{ color: valueColor }}
                      >
                        {item.display}
                      </span>
                      <span
                        className="text-[12px] font-semibold tabular-nums"
                        style={{ color: changeColor }}
                      >
                        {arrow} {Math.abs(item.change).toFixed(2)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TickerWidgetPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            height: "48px",
            borderRadius: "10px",
            backgroundColor: "#0A0C10",
          }}
        />
      }
    >
      <TickerWidgetInner />
    </Suspense>
  );
}
