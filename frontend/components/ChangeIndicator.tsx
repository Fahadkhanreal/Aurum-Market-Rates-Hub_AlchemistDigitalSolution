import { formatChangePercent } from "@/lib/format";

interface ChangeIndicatorProps {
  change: number | null | undefined;
  suffix?: string;
  pill?: boolean;
  className?: string;
}

export function ChangeIndicator({
  change,
  suffix = "",
  pill = false,
  className = "",
}: ChangeIndicatorProps) {
  const { text, arrow, direction } = formatChangePercent(change);

  const color =
    direction === "up"
      ? "var(--up)"
      : direction === "down"
        ? "var(--dn)"
        : "var(--mu)";

  const bg =
    pill && direction === "up"
      ? "var(--up-tint)"
      : pill && direction === "down"
        ? "var(--dn-tint)"
        : pill
          ? "var(--tint-subtle)"
          : "transparent";

  return (
    <span
      style={{ color, background: bg }}
      className={`inline-flex items-center gap-1 tabular-nums font-semibold ${
        pill ? "rounded-full px-3 py-1 text-[13px] leading-none" : "text-[13px]"
      } ${className}`}
    >
      <span aria-hidden="true">{arrow}</span>
      <span>
        {text}
        {suffix}
      </span>
    </span>
  );
}
