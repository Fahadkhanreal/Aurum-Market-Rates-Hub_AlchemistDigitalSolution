"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

interface ThemeToggleProps {
  size?: number;
}

const emptySubscribe = () => () => {};

export function ThemeToggle({ size = 44 }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = !mounted || theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: "var(--card)",
        borderColor: "var(--border-strong)",
        color: "var(--tx)",
      }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border transition-colors hover:opacity-90"
    >
      {isDark ? (
        <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <Sun size={18} strokeWidth={1.8} aria-hidden="true" />
      )}
    </button>
  );
}
