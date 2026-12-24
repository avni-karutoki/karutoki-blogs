/**
 * Shared palette hints for the theme-aware ambient layers (three.js dust and
 * the React Bits Glow Cursor). `--accent` is always read live from CSS; these
 * are the companion tones each accent glows against.
 */
export const THEME_COMPANION: Record<string, string> = {
  cream: "#c9a074",
  moonlit: "#9a8cf0",
  bordeaux: "#d9829e",
  mulberry: "#f6d9e4",
  matcha: "#9bc27a",
  coffee: "#d8a56b",
  jelly: "#7fd8f0",
};

/** Themes that render on dark paper (order in the palette). */
export const DARK_THEMES: ReadonlySet<string> = new Set([
  "moonlit",
  "mulberry",
  "jelly",
]);
