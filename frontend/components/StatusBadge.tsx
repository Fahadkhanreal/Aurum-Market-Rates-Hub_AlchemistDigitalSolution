import type { JobStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: JobStatus | "primary" | "fallback";
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const normalized =
    status === "success" || status === "primary"
      ? "primary"
      : status === "fallback_used" || status === "fallback"
        ? "fallback"
        : "failed";

  const styles =
    normalized === "primary"
      ? { background: "var(--up-tint)", color: "var(--up)" }
      : normalized === "fallback"
        ? { background: "var(--am-tint)", color: "var(--am)" }
        : { background: "var(--dn-tint)", color: "var(--dn)" };

  const defaultLabel =
    normalized === "primary"
      ? "Primary"
      : normalized === "fallback"
        ? "Fallback"
        : "Failed";

  return (
    <span
      style={styles}
      className="inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold leading-none"
    >
      {label ?? defaultLabel}
    </span>
  );
}
