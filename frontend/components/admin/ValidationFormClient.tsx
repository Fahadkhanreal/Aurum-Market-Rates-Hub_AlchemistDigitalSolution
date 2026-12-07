"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ValidationSettings } from "@/lib/engine/settings";

export function ValidationFormClient({
  initial,
}: {
  initial: ValidationSettings;
}) {
  const router = useRouter();
  const [rejectInvalid, setRejectInvalid] = useState(initial.reject_invalid);
  const [blockSpikes, setBlockSpikes] = useState(initial.block_spikes);
  const [computeChange, setComputeChange] = useState(initial.compute_change);
  const [maxSpike, setMaxSpike] = useState(String(initial.max_spike_percent));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/validation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reject_invalid: rejectInvalid,
          block_spikes: blockSpikes,
          compute_change: computeChange,
          max_spike_percent: Number(maxSpike),
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        setMsg(j?.error ?? "Failed to save validation rules.");
      } else {
        setMsg("Validation rules saved.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const switches = [
    {
      id: "sw-reject",
      label: "Reject 0, null or negative",
      note: "Value is discarded, previous snapshot kept",
      checked: rejectInvalid,
      onToggle: () => setRejectInvalid((v) => !v),
    },
    {
      id: "sw-spikes",
      label: "Block large spikes",
      note: "Reject jumps above the limit in one run",
      checked: blockSpikes,
      onToggle: () => setBlockSpikes((v) => !v),
    },
    {
      id: "sw-change",
      label: "Compute 24h change",
      note: "Compared with the previous DB snapshot",
      checked: computeChange,
      onToggle: () => setComputeChange((v) => !v),
    },
  ];

  return (
    <form
      onSubmit={handleSave}
      className="aurum-card rounded-[24px] p-6 md:p-8 max-w-[720px]"
    >
      <h2 className="font-display text-[22px] md:text-[26px] font-bold">
        Sanity & spike protection
      </h2>

      <div
        style={{ borderColor: "var(--border)" }}
        className="mt-6 divide-y"
      >
        {switches.map((sw) => (
          <div
            key={sw.id}
            style={{ borderColor: "var(--border)" }}
            className="flex items-center justify-between gap-4 py-4"
          >
            <div>
              <div className="text-[14px] font-medium">{sw.label}</div>
              <div style={{ color: "var(--mu)" }} className="text-[12px]">
                {sw.note}
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={sw.checked}
              aria-label={sw.label}
              onClick={sw.onToggle}
              style={{
                background: sw.checked ? "var(--gf)" : "var(--tint-subtle)",
                borderColor: sw.checked ? "var(--gf)" : "var(--border-strong)",
              }}
              className="relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full border transition-colors"
            >
              <span
                style={{
                  background: sw.checked ? "var(--ongd)" : "var(--mu)",
                }}
                className={`inline-block h-[22px] w-[22px] rounded-full transition-transform ${
                  sw.checked ? "translate-x-[25px]" : "translate-x-[3px]"
                }`}
              />
            </button>
          </div>
        ))}

        <div
          style={{ borderColor: "var(--border)" }}
          className="flex items-center justify-between gap-4 py-4"
        >
          <label htmlFor="max-spike-input" className="text-[14px] font-medium">
            Max single-run spike (%)
          </label>
          <input
            id="max-spike-input"
            type="number"
            min="1"
            max="100"
            value={maxSpike}
            onChange={(e) => setMaxSpike(e.target.value)}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] w-[120px] rounded-[14px] border px-3 text-right text-[15px] font-semibold tabular-nums"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          style={{ background: "var(--gf)", color: "var(--ongd)" }}
          className="h-[48px] rounded-full px-6 text-[14px] font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save validation rules"}
        </button>
        {msg && (
          <span style={{ color: "var(--gd)" }} className="text-[13px] font-medium">
            {msg}
          </span>
        )}
      </div>
    </form>
  );
}
