"use client";

/**
 * GlowCursorLayer — decides whether the React Bits Glow Cursor should run
 * and feeds it the live paper palette.
 *
 *  - Desktop fine-pointer only (>= 768px), like the paw trail.
 *  - Off under prefers-reduced-motion and Karutoki's quiet mode (unmounts,
 *    so the WebGL targets and listeners are released).
 *  - On dark themes the cursor is luminous (screen blend, `theme="dark"`);
 *    on light themes it is shaded as ink pigment (`theme="light"`, normal).
 *  - Colours are read from the applied theme's CSS variables one frame after
 *    `data-theme` changes, so the trail always matches the paper.
 */

import { useEffect, useState } from "react";
import GlowCursor, { type GlowQuality } from "./GlowCursor";
import { DARK_THEMES, THEME_COMPANION } from "@/lib/theme-palette";

interface GlowPalette {
  color: string;
  secondaryColor: string;
  isDark: boolean;
}

function readPalette(): GlowPalette {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const theme = root.getAttribute("data-theme") || "coffee";
  const color = cs.getPropertyValue("--accent").trim() || "#8a5a36";
  const secondaryColor =
    THEME_COMPANION[theme] || cs.getPropertyValue("--accent-pink").trim() || color;
  const isDark = DARK_THEMES.has(theme) || cs.colorScheme === "dark";
  return { color, secondaryColor, isDark };
}

export default function GlowCursorLayer() {
  const [enabled, setEnabled] = useState(false);
  const [quality, setQuality] = useState<GlowQuality>("medium");
  const [palette, setPalette] = useState<GlowPalette | null>(null);

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: none)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => {
      const quiet = document.documentElement.dataset.quiet === "true";
      const fine =
        !hoverQuery.matches && !coarseQuery.matches && window.innerWidth >= 768;
      setEnabled(!quiet && fine && !motionQuery.matches);
      setQuality(window.innerWidth >= 1440 ? "high" : "medium");
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("karutoki:quiet", check);
    hoverQuery.addEventListener?.("change", check);
    coarseQuery.addEventListener?.("change", check);
    motionQuery.addEventListener?.("change", check);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("karutoki:quiet", check);
      hoverQuery.removeEventListener?.("change", check);
      coarseQuery.removeEventListener?.("change", check);
      motionQuery.removeEventListener?.("change", check);
    };
  }, []);

  // Follow the paper theme as it changes (applied on <html data-theme>).
  useEffect(() => {
    if (!enabled) return undefined;
    const sync = () => setPalette(readPalette());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled || !palette) return null;

  const { isDark } = palette;
  return (
    <GlowCursor
      color={palette.color}
      secondaryColor={palette.secondaryColor}
      theme={isDark ? "dark" : "light"}
      quality={quality}
      intensity={isDark ? 1.25 : 1.05}
      trailWidth={isDark ? 4 : 3.4}
      linger={1.6}
      glow={isDark ? 1.25 : 0.9}
      hotspot={isDark ? 0.85 : 0.3}
      followSpeed={0.58}
      grain={0.02}
      clickBurst
      maxDevicePixelRatio={2}
    />
  );
}
