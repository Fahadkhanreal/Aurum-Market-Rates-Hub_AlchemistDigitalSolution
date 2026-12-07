"use client";

import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPKTDateTime } from "@/lib/format";
import type { JobStatus } from "@/lib/types";

interface LogRow {
  id: number;
  job_name: string;
  status: JobStatus;
  records_updated: number;
  error_message: string | null;
  execution_ms: number | null;
  ran_at: string;
}

export function LogsTableClient({ logs }: { logs: LogRow[] }) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [jobFilter, setJobFilter] = useState<string>("all");
  const [rangeFilter, setRangeFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [nowMs] = useState(() => Date.now());

  const pageSize = 25;

  const jobs = useMemo(
    () => Array.from(new Set(logs.map((l) => l.job_name))).sort(),
    [logs]
  );

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (jobFilter !== "all" && l.job_name !== jobFilter) return false;
      if (rangeFilter === "24h") {
        if (nowMs - new Date(l.ran_at).getTime() > 24 * 3600_000) return false;
      } else if (rangeFilter === "7d") {
        if (nowMs - new Date(l.ran_at).getTime() > 7 * 24 * 3600_000) return false;
      }
      return true;
    });
  }, [logs, statusFilter, jobFilter, rangeFilter, nowMs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="aurum-card rounded-[24px] p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[22px] md:text-[26px] font-bold">
          Scraper logs
        </h2>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] rounded-[14px] border px-3 text-[13px]"
          >
            <option value="all">All statuses</option>
            <option value="success">success</option>
            <option value="fallback_used">fallback_used</option>
            <option value="failed">failed</option>
          </select>

          <select
            aria-label="Filter by job"
            value={jobFilter}
            onChange={(e) => {
              setJobFilter(e.target.value);
              setPage(1);
            }}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] rounded-[14px] border px-3 text-[13px]"
          >
            <option value="all">All jobs</option>
            {jobs.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by date range"
            value={rangeFilter}
            onChange={(e) => {
              setRangeFilter(e.target.value);
              setPage(1);
            }}
            style={{
              background: "var(--input-bg)",
              borderColor: "var(--border-strong)",
              color: "var(--tx)",
            }}
            className="h-[44px] rounded-[14px] border px-3 text-[13px]"
          >
            <option value="all">All time</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr
              style={{ color: "var(--mu)", borderColor: "var(--border)" }}
              className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
            >
              <th className="pb-3 pr-3">JOB</th>
              <th className="pb-3 px-3">STATUS</th>
              <th className="pb-3 px-3 text-right">ROWS</th>
              <th className="pb-3 px-3 text-right">TIME (MS)</th>
              <th className="pb-3 px-3">RAN AT</th>
              <th className="pb-3 pl-3">MESSAGE</th>
            </tr>
          </thead>
          <tbody style={{ borderColor: "var(--border)" }} className="divide-y">
            {paged.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ color: "var(--mu)" }}
                  className="py-8 text-center text-[14px]"
                >
                  No scraper logs match the selected filters.
                </td>
              </tr>
            ) : (
              paged.map((row) => (
                <tr key={row.id} style={{ borderColor: "var(--border)" }}>
                  <td className="py-3.5 pr-3 font-mono-code text-[13px] font-medium">
                    {row.job_name}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={row.status} label={row.status} />
                  </td>
                  <td className="py-3.5 px-3 text-right text-[13px] tabular-nums">
                    {row.records_updated} rows
                  </td>
                  <td className="py-3.5 px-3 text-right text-[13px] tabular-nums">
                    {row.execution_ms ?? 0} ms
                  </td>
                  <td
                    style={{ color: "var(--mu)" }}
                    className="py-3.5 px-3 text-[12px] tabular-nums whitespace-nowrap"
                  >
                    {formatPKTDateTime(row.ran_at)}
                  </td>
                  <td
                    style={{ color: "var(--mu)" }}
                    className="py-3.5 pl-3 text-[12px] max-w-[300px] truncate"
                    title={row.error_message ?? ""}
                  >
                    {row.error_message ?? "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between text-[13px]">
          <span style={{ color: "var(--mu)" }}>
            Page {page} of {totalPages} ({filtered.length} logs)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              style={{ borderColor: "var(--border-strong)" }}
              className="h-[44px] rounded-full border px-4 font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              style={{ borderColor: "var(--border-strong)" }}
              className="h-[44px] rounded-full border px-4 font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
