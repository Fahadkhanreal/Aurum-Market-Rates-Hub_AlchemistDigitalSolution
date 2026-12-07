"use client";

import { CircleDollarSign, FileText, Gem, TrendingUp, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type TabId = "metals" | "currency" | "markets" | "more";

export function MobileTabBar() {
  const [active, setActive] = useState<TabId>("metals");
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50 flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--bg2)",
              borderColor: "var(--border)",
            }}
            className="w-full rounded-t-[24px] border-t p-6 pb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <span
                style={{ color: "var(--gd)" }}
                className="text-[11px] font-semibold uppercase tracking-[0.16em]"
              >
                MORE TOOLS & PAGES
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close more menu"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--border-strong)",
                }}
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border"
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            </div>

            <div
              style={{ borderColor: "var(--border)" }}
              className="divide-y"
            >
              {[
                { label: "Gold Calculator", href: "/calculators/gold" },
                { label: "Currency Converter", href: "/calculators/currency" },
                { label: "Historical Trends", href: "/#history" },
                { label: "API Documentation", href: "/docs" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  style={{
                    color: "var(--tx)",
                    borderColor: "var(--border)",
                  }}
                  className="flex h-[48px] items-center justify-between text-[15px] font-medium"
                >
                  {item.label}
                  <span>→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile bottom navigation"
        style={{
          backgroundColor: "var(--tabbar-bg)",
          borderColor: "var(--border)",
        }}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[68px] rounded-t-[24px] border-t backdrop-blur-md grid grid-cols-4 px-2"
      >
        <Link
          href="/#gold"
          onClick={() => setActive("metals")}
          style={{
            color: active === "metals" ? "var(--gd)" : "var(--mu)",
            fontWeight: active === "metals" ? 600 : 500,
          }}
          className="flex min-h-[44px] flex-col items-center justify-center gap-1"
        >
          <Gem size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-[10px]">Metals</span>
        </Link>

        <Link
          href="/#fx"
          onClick={() => setActive("currency")}
          style={{
            color: active === "currency" ? "var(--gd)" : "var(--mu)",
            fontWeight: active === "currency" ? 600 : 500,
          }}
          className="flex min-h-[44px] flex-col items-center justify-center gap-1"
        >
          <CircleDollarSign size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-[10px]">Currency</span>
        </Link>

        <Link
          href="/#crypto"
          onClick={() => setActive("markets")}
          style={{
            color: active === "markets" ? "var(--gd)" : "var(--mu)",
            fontWeight: active === "markets" ? 600 : 500,
          }}
          className="flex min-h-[44px] flex-col items-center justify-center gap-1"
        >
          <TrendingUp size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-[10px]">Markets</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setActive("more");
            setMoreOpen(true);
          }}
          style={{
            color: active === "more" ? "var(--gd)" : "var(--mu)",
            fontWeight: active === "more" ? 600 : 500,
          }}
          className="flex min-h-[44px] flex-col items-center justify-center gap-1"
        >
          <FileText size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-[10px]">More</span>
        </button>
      </nav>
    </>
  );
}
