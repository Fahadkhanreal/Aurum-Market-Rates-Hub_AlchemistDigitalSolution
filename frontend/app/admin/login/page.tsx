"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [forgotMsg, setForgotMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div
        style={{
          background:
            "radial-gradient(80% 60% at 0% 0%, rgba(226,184,87,0.14), rgba(226,184,87,0) 60%), var(--bg2)",
          borderColor: "var(--border)",
        }}
        className="lg:col-span-6 border-b lg:border-b-0 lg:border-r px-6 py-8 lg:px-16 lg:py-14 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <Logo subtitle="ADMIN CONSOLE" />
            <div className="lg:hidden">
              <ThemeToggle size={44} />
            </div>
          </div>

          <p
            style={{ color: "var(--gd)" }}
            className="hidden lg:block mt-14 text-[11px] font-medium uppercase tracking-[0.16em]"
          >
            DATA PIPELINE CONTROL
          </p>

          <h1 className="mt-6 lg:mt-3 font-display text-[32px] lg:text-[56px] font-bold leading-[1.05] tracking-[-0.02em] max-w-[520px]">
            Keep every rate fresh, accurate and online.
          </h1>

          <p
            style={{ color: "var(--mu)" }}
            className="hidden lg:block mt-5 max-w-[460px] text-[16px] leading-[1.6]"
          >
            Monitor feeds, review sync logs, switch fallback sources and update
            static fuel rates from one place.
          </p>
        </div>

        {/* Bottom 3 stat tiles (hidden on mobile collapse) */}
        <div className="hidden lg:grid grid-cols-3 gap-3 mt-12">
          {[
            { value: "6", label: "Feeds monitored" },
            { value: "15 min", label: "Fast sync interval" },
            { value: "2 layers", label: "Fallback sources" },
          ].map((tile) => (
            <div
              key={tile.label}
              style={{
                background: "var(--tint-subtle)",
                borderColor: "var(--border)",
              }}
              className="rounded-[16px] border p-4"
            >
              <div
                style={{ color: "var(--gd)" }}
                className="font-display text-[22px] font-bold"
              >
                {tile.value}
              </div>
              <div style={{ color: "var(--mu)" }} className="mt-1 text-[12px]">
                {tile.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center px-6 py-12 relative">
        <div className="hidden lg:block absolute top-8 right-8">
          <ThemeToggle size={44} />
        </div>

        <div className="w-full max-w-[420px]">
          <h2 className="font-display text-[32px] md:text-[36px] font-bold">
            Admin sign in
          </h2>
          <p style={{ color: "var(--mu)" }} className="mt-1.5 text-[15px]">
            Authorized administrators only.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[13px] font-medium mb-2"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@yourdomain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  background: "var(--input-bg)",
                  borderColor: "var(--border-strong)",
                  color: "var(--tx)",
                }}
                className="h-[52px] w-full rounded-[14px] border px-4 text-[15px]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[13px] font-medium mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    background: "var(--input-bg)",
                    borderColor: "var(--border-strong)",
                    color: "var(--tx)",
                  }}
                  className="h-[52px] w-full rounded-[14px] border pl-4 pr-20 text-[15px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  style={{ color: "var(--gd)" }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[44px] px-3 text-[13px] font-semibold"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2.5 text-[13px] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  style={{ accentColor: "var(--gf)" }}
                  className="h-4 w-4 rounded"
                />
                <span>Keep me signed in</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotMsg((p) => !p)}
                style={{ color: "var(--gd)" }}
                className="min-h-[44px] text-[13px] font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {forgotMsg && (
              <p style={{ color: "var(--mu)" }} className="text-[12px]">
                Password resets are managed via Supabase Auth Users dashboard.
              </p>
            )}

            {error && (
              <p
                role="alert"
                style={{ color: "var(--dn)" }}
                className="text-[13px] font-medium"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                background: "var(--gf)",
                color: "var(--ongd)",
              }}
              className="h-[54px] w-full rounded-full text-[15px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div
            style={{ borderColor: "var(--border)", color: "var(--mu)" }}
            className="mt-8 border-t pt-5 flex items-center justify-between text-[13px]"
          >
            <Link
              href="/"
              style={{ color: "var(--tx)" }}
              className="inline-flex min-h-[44px] items-center font-medium hover:underline"
            >
              ← Back to public site
            </Link>
            <span>Sign-ins are logged</span>
          </div>
        </div>
      </div>
    </div>
  );
}
