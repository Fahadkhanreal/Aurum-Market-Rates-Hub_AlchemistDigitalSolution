import Link from "next/link";

interface LogoProps {
  subtitle?: string;
  href?: string;
  compact?: boolean;
  forceLightText?: boolean;
}

export function Logo({
  subtitle = "MARKET RATES HUB",
  href = "/",
  compact = false,
  forceLightText = false,
}: LogoProps) {
  const goldColor = forceLightText ? "#E2B857" : "var(--gd)";
  const textColor = forceLightText ? "#F4F1EA" : "var(--tx)";
  const mutedColor = forceLightText ? "#A3A9B8" : "var(--mu)";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
      aria-label="Aurum Market Rates Hub Home"
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M17 2.5L31.5 17L17 31.5L2.5 17L17 2.5Z"
          stroke={goldColor}
          strokeWidth="1.6"
        />
        <path
          d="M17 10L24 17L17 24L10 17L17 10Z"
          fill={goldColor}
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[0.02em] ${
            compact ? "text-[22px]" : "text-[24px]"
          }`}
          style={{ color: textColor }}
        >
          Aurum
        </span>
        <span
          className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em]"
          style={{ color: mutedColor }}
        >
          {subtitle}
        </span>
      </div>
    </Link>
  );
}
