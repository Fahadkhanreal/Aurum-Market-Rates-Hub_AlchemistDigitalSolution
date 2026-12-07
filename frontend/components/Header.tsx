"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

interface HeaderProps {
  onOpenHealth: () => void;
  healthStatus?: "healthy" | "fallback" | "degraded";
}

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Gold & Silver", href: "/#gold" },
  { label: "Currency", href: "/#fx" },
  { label: "Crypto", href: "/#crypto" },
  { label: "Fuel", href: "/#fuel" },
  { label: "Stocks", href: "/#stocks" },
  { label: "History", href: "/#history" },
  { label: "API Docs", href: "/docs" },
];

export function Header({ onOpenHealth, healthStatus = "healthy" }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dotColor =
    healthStatus === "healthy"
      ? "var(--up)"
      : healthStatus === "fallback"
        ? "var(--am)"
        : "var(--dn)";

  return (
    <header
      style={{
        backgroundColor: "var(--bg)",
        borderBottom: "1px solid var(--border)",
      }}
      className="sticky top-0 z-40 w-full backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3.5 md:px-8">
        <Logo compact={false} />

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-[22px]"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.replace("/#", "/"));
            return (
              <Link
                key={item.label}
                href={item.href}
                style={{
                  color: active ? "var(--gd)" : "var(--mu)",
                  fontWeight: active ? 600 : 500,
                }}
                className="text-[14px] transition-colors hover:opacity-85 whitespace-nowrap py-2"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenHealth}
            style={{
              background: "var(--card)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="inline-flex h-[44px] items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors hover:opacity-90"
            aria-label="Open system health status drawer"
          >
            <span
              className="h-2 w-2 rounded-full animate-aurum-pulse"
              style={{ backgroundColor: dotColor }}
              aria-hidden="true"
            />
            <span>Live</span>
          </button>

          <ThemeToggle size={44} />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{
              background: "var(--card)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="inline-flex lg:hidden h-[44px] w-[44px] items-center justify-center rounded-full border"
          >
            {mobileOpen ? (
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Menu size={18} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="lg:hidden px-5 pb-4">
          <nav
            aria-label="Mobile navigation"
            style={{
              background: "var(--cardbg)",
              borderColor: "var(--border)",
              boxShadow: "var(--sh)",
            }}
            className="rounded-[20px] border px-[18px] py-[6px] divide-y"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/" ? pathname === "/" : false;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    color: active ? "var(--gd)" : "var(--tx)",
                    fontWeight: active ? 600 : 500,
                    borderColor: "var(--border)",
                  }}
                  className="flex h-[48px] w-full items-center justify-between text-[15px]"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
