"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatPKTDateTime } from "@/lib/format";

interface FallbackFormClientProps {
  initial: {
    petrol_super: number;
    hsd: number;
    kerosene: number;
    ldo: number;
  };
  lastEditedBy: string | null;
  lastEditedAt: string | null;
  sarafaFallbackActive: boolean;
}

export function FallbackFormClient({
  initial,
  lastEditedBy,
  lastEditedAt,
  sarafaFallbackActive,
}: FallbackFormClientProps) {
  const router = useRouter();
  const [values, setValues] = useState({
    petrol_super: String(initial.petrol_super),
    hsd: String(initial.hsd),
    kerosene: String(initial.kerosene),
    ldo: String(initial.ldo),
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/fallback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rates: {
            petrol_super: Number(values.petrol_super),
            hsd: Number(values.hsd),
            kerosene: Number(values.kerosene),
            ldo: Number(values.ldo),
          },
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        setMsg(j?.error ?? "Failed to save.");
      } else {
        setMsg("Fallback values saved.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    { key: "petrol_super" as const, label: "Petrol (Super)" },
    { key: "hsd" as const, label: "High-Speed Diesel" },
    { key: "kerosene" as const, label: "Kerosene" },
    { key: "ldo" as const, label: "Light Diesel Oil" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Fuel fallback rates */}
      <form
        onSubmit={handleSave}
        className="aurum-card rounded-[24px] p-6 md:p-8 lg:col-span-6"
      >
        <h2 className="font-display text-[22px] md:text-[26px] font-bold">
          Fuel fallback rates
        </h2>
        <p style={{ color: "var(--mu)" }} className="mt-1.5 text-[14px]">
          Static values used when PSO/OGRA scraping fails. PKR per litre.
        </p>

        <div
          style={{ borderColor: "var(--border)" }}
          className="mt-6 divide-y"
        >
          {fields.map((f) => (
            <div
              key={f.key}
              style={{ borderColor: "var(--border)" }}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <label htmlFor={`fb-${f.key}`} className="text-[14px] font-medium">
                {f.label}
              </label>
              <input
                id={`fb-${f.key}`}
                type="number"
                step="0.01"
                min="1"
                required
                value={values[f.key]}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
                style={{
                  background: "var(--input-bg)",
                  borderColor: "var(--border-strong)",
                  color: "var(--tx)",
                }}
                className="h-[44px] w-[120px] rounded-[14px] border px-3 text-right text-[15px] font-semibold tabular-nums"
              />
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={saving}
            style={{ background: "var(--gf)", color: "var(--ongd)" }}
            className="h-[48px] rounded-full px-6 text-[14px] font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save fallback values"}
          </button>
          {msg && (
            <span style={{ color: "var(--gd)" }} className="text-[13px] font-medium">
              {msg}
            </span>
          )}
        </div>

        <p style={{ color: "var(--mu)" }} className="mt-4 text-[12px]">
          Last edited by {lastEditedBy ?? "system_seed"} ·{" "}
          {lastEditedAt ? formatPKTDateTime(lastEditedAt) : "—"}
        </p>
      </form>

      {/* Sarafa formula fallback */}
      <div className="aurum-card rounded-[24px] p-6 md:p-8 lg:col-span-6">
        <h2 className="font-display text-[22px] md:text-[26px] font-bold">
          Sarafa formula fallback
        </h2>
        <p style={{ color: "var(--mu)" }} className="mt-1.5 text-[14px]">
          Used automatically when the local sarafa scraper is unreachable.
        </p>

        <div
          style={{
            backgroundColor: "#0A0C10",
            borderColor: "var(--border)",
            color: "#E2B857",
          }}
          className="mt-5 rounded-[14px] border p-4 font-mono-code text-[13px] overflow-x-auto"
        >
          Intl USD/oz × USD/PKR ÷ 31.1035 × purity × 11.664
        </div>

        <div
          style={{ borderColor: "var(--border)" }}
          className="mt-6 border-t pt-4 flex items-center justify-between text-[14px]"
        >
          <span style={{ color: "var(--mu)" }}>Status</span>
          <span
            style={{
              color: sarafaFallbackActive ? "var(--am)" : "var(--mu)",
            }}
            className="font-semibold"
          >
            {sarafaFallbackActive ? "Active now" : "Standby"}
          </span>
        </div>
      </div>
    </div>
  );
}
