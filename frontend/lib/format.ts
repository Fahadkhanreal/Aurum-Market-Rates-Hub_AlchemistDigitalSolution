export function formatNumber(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPKR(
  value: number | null | undefined,
  decimals = 0
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatUSD(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return (
    "$" +
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value)
  );
}

export function getDirection(change: number | null | undefined): "up" | "down" | "flat" {
  if (change === null || change === undefined || !Number.isFinite(change) || change === 0) {
    return "flat";
  }
  return change > 0 ? "up" : "down";
}

export function formatChangePercent(change: number | null | undefined): {
  text: string;
  arrow: string;
  direction: "up" | "down" | "flat";
} {
  if (change === null || change === undefined || !Number.isFinite(change)) {
    return { text: "0.00%", arrow: "—", direction: "flat" };
  }
  if (change === 0) {
    return { text: "unchanged", arrow: "—", direction: "flat" };
  }
  const direction = change > 0 ? "up" : "down";
  const arrow = direction === "up" ? "▲" : "▼";
  const abs = Math.abs(change).toFixed(2);
  return { text: `${abs}%`, arrow, direction };
}

export function formatPKTTime(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " PKT"
  );
}

export function formatPKTDateTime(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  const datePart = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
  const timePart = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${datePart} · ${timePart} PKT`;
}

export function formatRelativeAge(isoString: string | null | undefined): string {
  if (!isoString) return "never";
  const ms = Date.now() - new Date(isoString).getTime();
  if (Number.isNaN(ms) || ms < 0) return "just now";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""}`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}
