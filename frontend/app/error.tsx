"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-16 text-center">
      <Logo />

      <div className="aurum-card mt-10 max-w-[460px] w-full rounded-[24px] p-8">
        <p
          style={{ color: "var(--dn)" }}
          className="text-[11px] font-semibold uppercase tracking-[0.16em]"
        >
          UNEXPECTED ERROR
        </p>
        <h1 className="mt-2 font-display text-[30px] font-bold leading-tight">
          Something went wrong
        </h1>
        <p style={{ color: "var(--mu)" }} className="mt-3 text-[14px]">
          We hit a temporary issue loading this view. Please try again.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            style={{ background: "var(--gf)", color: "var(--ongd)" }}
            className="inline-flex h-[48px] w-full sm:w-auto items-center justify-center rounded-full px-6 text-[14px] font-semibold transition-opacity hover:opacity-90"
          >
            Try again
          </button>
          <Link
            href="/"
            style={{
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="inline-flex h-[48px] w-full sm:w-auto items-center justify-center rounded-full border px-6 text-[14px] font-semibold"
          >
            ← Back to live markets
          </Link>
        </div>
      </div>
    </main>
  );
}
