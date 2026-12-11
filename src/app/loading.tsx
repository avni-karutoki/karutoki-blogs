/** Instant loading state for route transitions — a quiet paper skeleton that
 *  holds the layout steady while the page's content streams in. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14" aria-busy="true" aria-label="Loading">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto h-3 w-28 animate-pulse rounded-full bg-[var(--bg-secondary)]" />
        <div className="mx-auto mt-5 h-10 w-3/4 animate-pulse rounded-lg bg-[var(--bg-secondary)]" />
        <div className="mx-auto mt-4 h-3 w-1/2 animate-pulse rounded-full bg-[var(--bg-secondary)]" />
      </div>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="vintage-card h-64 animate-pulse p-5">
            <div className="aspect-[16/10] w-full rounded-xl bg-[var(--bg-secondary)]" />
            <div className="mt-4 h-2 w-16 rounded-full bg-[var(--bg-secondary)]" />
            <div className="mt-3 h-5 w-4/5 rounded bg-[var(--bg-secondary)]" />
            <div className="mt-3 h-3 w-full rounded bg-[var(--bg-secondary)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
