"use client";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
  ariaLabel?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      style={{
        background: "var(--tint-subtle)",
        borderColor: "var(--border-strong)",
      }}
      className={`inline-flex items-center rounded-full border p-1 ${
        fullWidth ? "w-full" : ""
      }`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            style={{
              background: active ? "var(--gf)" : "transparent",
              color: active ? "var(--ongd)" : "var(--mu)",
            }}
            className={`min-h-[36px] rounded-full px-4 text-[13px] font-semibold transition-colors ${
              fullWidth ? "flex-1" : ""
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
