"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type Theme =
  | "cream"
  | "moonlit"
  | "bordeaux"
  | "mulberry"
  | "matcha"
  | "coffee"
  | "jelly";

interface ThemeMeta {
  id: Theme;
  name: string;
  /** Compact label used where space is tight, e.g. the mobile theme palette. */
  shortName: string;
  icon: string;
  previewColor: string;
  kind: "light" | "dark";
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleDark: () => void;
  isDark: boolean;
  themes: ThemeMeta[];
}

const THEMES: ThemeMeta[] = [
  { id: "cream", name: "Karutoki Cream", shortName: "Cream", icon: "☼", previewColor: "#F4EFE3", kind: "light" },
  { id: "moonlit", name: "Moonlit Ink", shortName: "Moonlit", icon: "☾", previewColor: "#141118", kind: "dark" },
  { id: "bordeaux", name: "Bordeaux Bloom", shortName: "Bordeaux", icon: "❀", previewColor: "#f9e9ed", kind: "light" },
  { id: "mulberry", name: "Mulberry Reverie", shortName: "Mulberry", icon: "❧", previewColor: "#3a1723", kind: "dark" },
  { id: "matcha", name: "Matcha Calm", shortName: "Matcha", icon: "🍃", previewColor: "#EDF2E1", kind: "light" },
  { id: "coffee", name: "Coffeehouse Ink", shortName: "Coffee", icon: "☕", previewColor: "#e9dcc7", kind: "light" },
  { id: "jelly", name: "Jelly Drift", shortName: "Jelly", icon: "🎐", previewColor: "#c9a3e8", kind: "dark" },
];

const VALID = THEMES.map((t) => t.id);

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "coffee";
  const fromDom = document.documentElement.getAttribute("data-theme") as Theme | null;
  if (fromDom && VALID.includes(fromDom)) return fromDom;
  try {
    const saved = localStorage.getItem("karutoki-theme") as Theme | null;
    if (saved && VALID.includes(saved)) return saved;
  } catch {
    /* ignore */
  }
  /* First visit opens on Coffeehouse Ink (matches theme-init.js). */
  return "coffee";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // IMPORTANT: the initial state must be identical on the server and on the
  // first client render, otherwise React reports a hydration mismatch.
  // The saved theme is therefore resolved AFTER mount — the visual theme is
  // already correct because the inline script in layout.tsx sets
  // `data-theme` on <html> before React hydrates.
  const [theme, setThemeState] = useState<Theme>("cream");
  const [mounted, setMounted] = useState(false);

  // Theme changes can be triggered from several controls (the day/night
  // button, the desktop dropdown, the mobile palette). Remember where the last
  // pointer went down so every one of them can reveal from the right spot.
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const firstApplyRef = useRef(true);
  const transitioningRef = useRef(false);

  useEffect(() => {
    const remember = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };
    document.addEventListener("pointerdown", remember, { passive: true, capture: true });
    return () => document.removeEventListener("pointerdown", remember, true);
  }, []);

  useEffect(() => {
    // The DOM/localStorage theme is browser-only; hydrate it after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(getInitialTheme());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const kind = THEMES.find((t) => t.id === theme)?.kind ?? "light";

    const apply = () => {
      root.setAttribute("data-theme", theme);
      root.style.colorScheme = kind === "dark" ? "dark" : "light";
      try {
        localStorage.setItem("karutoki-theme", theme);
      } catch {
        /* ignore */
      }
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canReveal =
      !firstApplyRef.current &&
      !reduced &&
      !transitioningRef.current &&
      typeof document.startViewTransition === "function";

    if (!canReveal) {
      // First paint and browsers without the API keep the old soft colour fade.
      root.classList.add("theming");
      apply();
      firstApplyRef.current = false;
      const t = window.setTimeout(() => root.classList.remove("theming"), 500);
      return () => window.clearTimeout(t);
    }

    // Same circular reveal as the Karutoki portfolio: the new theme opens from
    // the control that was pressed while the old one blurs away behind it.
    const { x, y } = pointerRef.current ?? {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    };
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${radius}px`);
    root.classList.add("theme-transition");
    transitioningRef.current = true;
    const vt = document.startViewTransition(apply);
    vt.finished.finally(() => {
      root.classList.remove("theme-transition");
      transitioningRef.current = false;
    });
  }, [theme, mounted]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleDark = useCallback(
    () =>
      setThemeState((prev) => {
        const kind = THEMES.find((t) => t.id === prev)?.kind ?? "light";
        // The day/night button is a quick switch between the site's two
        // signature looks: warm Coffeehouse Ink by day, Mulberry Reverie
        // (burgundy) by night. Any other theme toggles into its matching pair.
        return kind === "dark" ? "coffee" : "mulberry";
      }),
    []
  );

  const isDark = THEMES.find((t) => t.id === theme)?.kind === "dark";

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleDark, isDark, themes: THEMES }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
