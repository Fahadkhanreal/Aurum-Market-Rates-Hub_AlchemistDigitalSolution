"use client";

import { useEffect, useState } from "react";
import { formatPKTTime } from "@/lib/format";
import type { TickerItem, TickerPayload } from "@/lib/types";

interface TickerStripProps {
  initialData?: TickerPayload | null;
}

export function TickerStrip({ initialData }: TickerStripProps) {
  const [data, setData] = useState<TickerPayload | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);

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
        // Keep last known values if fetch fails
      } finally {
        if (active) setLoading(false);
      }
    }
    if (!initialData) {
      load();
    }
    const id = setInterval(load, 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [initialData]);

  const items: TickerItem[] = data?.items ?? [];

  return (
    <div
      style={{
        backgroundColor: "#0E1117",
        color: "#F4F1EA",
      }}
      className="w-full h-[42px] md:h-[46px] flex items-center overflow-hidden select-none"
      role="region"
      aria-label="Live market rates ticker"
    >
      {/* Left LIVE badge */}
      <div
        className="shrink-0 h-full flex items-center gap-2 px-3 md:px-4 border-r"
        style={{ borderColor: "rgba(255,255,255,0.1)" }}
      >
        <span
          className="h-2 w-2 rounded-full animate-aurum-pulse"
          style={{ backgroundColor: "#E2B857" }}
          aria-hidden="true"
        />
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: "#E2B857" }}
        >
          LIVE
        </span>
      </div>

      {/* Center scrolling marquee */}
      <div className="marquee-wrapper flex-1 overflow-hidden h-full flex items-center">
        {loading && items.length === 0 ? (
          <div className="flex items-center gap-6 px-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-3.5 w-32 rounded animate-pulse"
                style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <span className="px-6 text-[12px]" style={{ color: "#A3A9B8" }}>
            Waiting for initial market sync...
          </span>
        ) : (
          <div className="animate-aurum-marquee flex items-center">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
                {items.map((item) => {
                  const arrow =
                    item.direction === "up" ? "▲" : item.direction === "down" ? "▼" : "—";
                  const changeColor =
                    item.direction === "up"
                      ? "#34D399"
                      : item.direction === "down"
                        ? "#F87171"
                        : "#A3A9B8";
                  return (
                    <div
                      key={`${dup}-${item.symbol}`}
                      className="flex items-center gap-2.5 px-5 md:px-7 border-r shrink-0"
                      style={{ borderColor: "rgba(255,255,255,0.1)" }}
                    >
                      <span
                        className="text-[10px] md:text-[11px] font-medium uppercase tracking-[0.08em]"
                        style={{ color: "#A3A9B8" }}
                      >
                        {item.label}
                      </span>
                      <span className="text-[13px] md:text-[14px] font-semibold tabular-nums">
                        {item.display}
                      </span>
                      <span
                        className="text-[11px] md:text-[12px] font-semibold tabular-nums"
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

      {/* Right Updated timestamp (hidden on mobile) */}
      <div
        className="hidden md:flex shrink-0 h-full items-center px-4 border-l text-[12px] tabular-nums"
        style={{
          borderColor: "rgba(255,255,255,0.1)",
          color: "#A3A9B8",
        }}
      >
        Updated {data?.updatedAt ? formatPKTTime(data.updatedAt) : "—"}
      </div>
    </div>
  );
}
