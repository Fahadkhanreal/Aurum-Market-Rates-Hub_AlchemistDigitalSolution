import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-16 text-center">
      <Logo />

      <div className="aurum-card mt-10 max-w-[460px] w-full rounded-[24px] p-8">
        <p
          style={{ color: "var(--gd)" }}
          className="text-[11px] font-semibold uppercase tracking-[0.16em]"
        >
          404 · PAGE NOT FOUND
        </p>
        <h1 className="mt-2 font-display text-[32px] font-bold leading-tight">
          Market page not found
        </h1>
        <p style={{ color: "var(--mu)" }} className="mt-3 text-[14px]">
          The page you requested does not exist or may have moved.
        </p>

        <Link
          href="/"
          style={{ background: "var(--gf)", color: "var(--ongd)" }}
          className="mt-6 inline-flex h-[48px] items-center justify-center rounded-full px-6 text-[14px] font-semibold transition-opacity hover:opacity-90"
        >
          ← Back to live markets
        </Link>
      </div>
    </main>
  );
}
