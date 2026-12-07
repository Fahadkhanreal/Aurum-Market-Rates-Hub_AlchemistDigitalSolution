"use client";

import {
  Activity,
  CalendarClock,
  ClipboardList,
  Database,
  KeyRound,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { formatPKTDateTime } from "@/lib/format";

interface AdminShellProps {
  adminEmail: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Data feeds", href: "/admin/feeds", icon: Database },
  { label: "Scraper logs", href: "/admin/logs", icon: Activity },
  { label: "Fallback rates", href: "/admin/fallback", icon: SlidersHorizontal },
  { label: "Validation rules", href: "/admin/validation", icon: ShieldCheck },
  { label: "Schedules", href: "/admin/schedules", icon: CalendarClock },
  { label: "API & keys", href: "/admin/keys", icon: KeyRound },
  { label: "Audit log", href: "/admin/audit", icon: ClipboardList },
];

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncingScope, setSyncingScope] = useState<"fast" | "all" | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  async function handleSync(scope: "fast" | "all") {
    if (syncingScope) return;
    setSyncingScope(scope);
    setToast(null);
    try {
      const res = await fetch(`/api/cron/sync?scope=${scope}`, {
        method: "POST",
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        setToast({
          type: "error",
          text: j?.error ?? "Sync failed.",
        });
      } else {
        setToast({
          type: "success",
          text:
            scope === "fast"
              ? "Fast assets synced successfully."
              : "Full pipeline sync completed.",
        });
        router.refresh();
      }
    } catch {
      setToast({ type: "error", text: "Network error during sync." });
    } finally {
      setSyncingScope(null);
      setTimeout(() => setToast(null), 4000);
    }
  }

  async function handleSignOut() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between min-h-0">
      <div className="shrink-0 px-2 pb-5">
        <Logo subtitle="ADMIN CONSOLE" href="/admin" />
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto min-h-0 flex flex-col gap-1 pr-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              style={{
                background: active ? "var(--gold-tint)" : "transparent",
                color: active ? "var(--gd)" : "var(--mu)",
              }}
              className="flex h-[42px] shrink-0 items-center gap-3 rounded-[12px] px-3 text-[14px] font-medium transition-colors hover:opacity-90"
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom user card (always pinned at bottom) */}
      <div
        style={{
          background: "var(--card)",
          borderColor: "var(--border)",
        }}
        className="mt-4 shrink-0 rounded-[16px] border p-3.5"
      >
        <div className="flex items-center gap-3">
          <div
            style={{
              background: "var(--gold-tint)",
              color: "var(--gd)",
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
          >
            AD
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold">Administrator</div>
            <div
              style={{ color: "var(--mu)" }}
              className="text-[11px] truncate"
            >
              {adminEmail}
            </div>
          </div>
        </div>

        <div
          style={{ borderColor: "var(--border)" }}
          className="mt-3 border-t pt-2.5 flex items-center justify-between text-[12px]"
        >
          <Link href="/" style={{ color: "var(--mu)" }} className="hover:underline py-1">
            View public site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            style={{ color: "var(--dn)" }}
            className="font-semibold hover:underline py-1"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Fixed Sidebar */}
      <aside
        style={{
          backgroundColor: "var(--bg2)",
          borderColor: "var(--border)",
        }}
        className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 w-[248px] shrink-0 border-r px-4 py-6 z-30"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-In Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "var(--bg2)",
              borderColor: "var(--border)",
            }}
            className="w-[264px] h-full border-r px-4 py-6 overflow-y-auto relative"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close sidebar"
              style={{
                background: "var(--card)",
                borderColor: "var(--border-strong)",
              }}
              className="absolute top-4 right-4 inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border"
            >
              <X size={18} strokeWidth={1.8} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col lg:pl-[248px]">
        <header
          style={{ borderColor: "var(--border)" }}
          className="border-b px-5 py-5 md:px-10 md:py-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation drawer"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--border-strong)",
                }}
                className="lg:hidden inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border"
              >
                <Menu size={18} strokeWidth={1.8} />
              </button>
              <div>
                <p
                  suppressHydrationWarning
                  style={{ color: "var(--gd)" }}
                  className="text-[11px] font-medium uppercase tracking-[0.16em]"
                >
                  PIPELINE · {formatPKTDateTime(new Date().toISOString())}
                </p>
                <h1 className="mt-1 font-display text-[28px] md:text-[40px] font-bold leading-tight">
                  {activeItem.label}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <ThemeToggle size={48} />

              <Link
                href="/"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--tx)",
                }}
                className="inline-flex h-[48px] items-center justify-center rounded-full border px-5 text-[13px] font-semibold transition-opacity hover:opacity-85"
              >
                View site →
              </Link>

              <button
                type="button"
                disabled={syncingScope !== null}
                onClick={() => handleSync("fast")}
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--tx)",
                }}
                className="h-[48px] rounded-full border px-5 text-[13px] font-semibold transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {syncingScope === "fast" ? "Syncing fast..." : "Sync fast assets"}
              </button>

              <button
                type="button"
                disabled={syncingScope !== null}
                onClick={() => handleSync("all")}
                style={{
                  background: "var(--gf)",
                  color: "var(--ongd)",
                }}
                className="h-[48px] rounded-full px-5 text-[13px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {syncingScope === "all" ? "Running full sync..." : "Run full sync"}
              </button>
            </div>
          </div>

          {toast && (
            <div
              role="status"
              style={{
                background:
                  toast.type === "success" ? "var(--up-tint)" : "var(--dn-tint)",
                color: toast.type === "success" ? "var(--up)" : "var(--dn)",
                borderColor:
                  toast.type === "success" ? "var(--up)" : "var(--dn)",
              }}
              className="mt-4 rounded-[14px] border px-4 py-2.5 text-[13px] font-medium"
            >
              {toast.text}
            </div>
          )}
        </header>

        <main className="flex-1 px-5 py-6 md:px-10 md:py-8">{children}</main>
      </div>
    </div>
  );
}
