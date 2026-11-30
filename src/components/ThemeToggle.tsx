"use client";

import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, themes, toggleDark } = useTheme();
  const current = themes.find((t) => t.id === theme);
  const nextId = current?.kind === "dark" ? "coffee" : "mulberry";
  const next = themes.find((t) => t.id === nextId);

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={`Switch to ${next?.name ?? "another theme"}`}
      title={`Switch to ${next?.name ?? "another theme"}`}
      className="group relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] text-lg shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]"
    >
      <span
        key={theme}
        className="animate-fadeIn transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
      >
        {current?.icon ?? "✦"}
      </span>
    </button>
  );
}
