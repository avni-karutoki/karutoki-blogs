/**
 * The site clock: Indian time (IST / Asia/Kolkata), wherever the page is
 * rendered. Every user-facing date goes through here so the server
 * (UTC on Vercel) and every visitor's browser agree with India.
 */
export const SITE_TZ = "Asia/Kolkata";

export function formatDate(
  iso: string | number | Date,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: SITE_TZ, ...options }).format(
    new Date(iso),
  );
}

/**
 * Short, human "how long ago" label for cards (e.g. "5mo ago").
 * Computed on the server and passed down as a string so hydration always matches.
 */
export function timeAgo(iso: string | number | Date, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const seconds = Math.max(0, Math.floor((now - then) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.max(1, Math.floor(days / 30))}mo ago`;
  return `${Math.max(1, Math.floor(days / 365))}y ago`;
}
