"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import KarutokiLogo from "./KarutokiLogo";
import { useTheme } from "./ThemeProvider";
import { useSearch } from "./SearchContext";
import { MotionLink, MotionButton, MotionIcon, ScrollReveal, StaggerGroup } from "./MotionPrimitives";

function NavPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <MotionLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-4 py-2 font-sans text-[11.5px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 ${
        active
          ? "bg-[var(--text-heading)] text-[var(--bg-primary)] shadow"
          : "text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-heading)]"
      }`}
      whileHover={active ? undefined : { y: -2 }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </MotionLink>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme, themes, toggleDark, isDark } = useTheme();
  const { openSearch } = useSearch();

  // The day/night shortcut shows the current theme's own mark and names the
  // theme it will switch to (Coffeehouse Ink <-> Mulberry Reverie).
  const currentTheme = themes.find((t) => t.id === theme);
  const nextTheme = themes.find((t) => t.id === (currentTheme?.kind === "dark" ? "coffee" : "mulberry"));

  const [menuOpen, setMenuOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);
  const [quiet, setQuiet] = useState(false);

  // Quiet mode is applied before paint by theme-init.js; sync the control after
  // mount and keep it in step when toggled from anywhere else.
  useEffect(() => {
    const sync = () => setQuiet(document.documentElement.dataset.quiet === "true");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    sync();
    window.addEventListener("karutoki:quiet", sync);
    return () => window.removeEventListener("karutoki:quiet", sync);
  }, []);

  function toggleQuiet() {
    const next = !quiet;
    document.documentElement.dataset.quiet = String(next);
    try {
      localStorage.setItem("karutoki-quiet", String(next));
    } catch {
      /* storage blocked — the mode still applies for this visit */
    }
    setQuiet(next);
    window.dispatchEvent(new CustomEvent("karutoki:quiet"));
  }

  // Close the mobile menu with Escape and lock page scroll while it is open.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(path + "/");

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-[var(--border-color)] bg-[var(--bg-primary)]/85 backdrop-blur-md transition-colors duration-300">
      <nav className="relative mx-auto flex h-16 md:h-[72px] max-w-6xl items-center justify-between px-4 md:px-6">
        <MotionLink href="/" className="relative z-10 flex items-center" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
          <KarutokiLogo />
        </MotionLink>

        {/* Desktop — centered pill links */}
        <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block">
          <div className="flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)]/70 p-1.5 shadow-[var(--shadow-card)] backdrop-blur-md">
            <NavPill href="/" active={isActive("/")}>Home</NavPill>
            <NavPill href="/writings" active={isActive("/writings")}>Writings</NavPill>

            <div className="relative">
              <MotionButton
                type="button"
                onClick={() => setThemesOpen((p) => !p)}
                onBlur={() => window.setTimeout(() => setThemesOpen(false), 180)}
                aria-expanded={themesOpen}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-[11.5px] font-semibold uppercase tracking-[0.18em] outline-none transition-all duration-300 hover:-translate-y-px ${
                  themesOpen
                    ? "bg-[var(--text-heading)] text-[var(--bg-primary)] shadow"
                    : "text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-heading)]"
                }`}
              >
                <span>Themes</span>
                <MotionIcon animateOnHover="rotate" className={`text-[9px] transition-transform duration-300 ${themesOpen ? "rotate-180" : ""}`}>
                  ▼
                </MotionIcon>
              </MotionButton>

              {themesOpen && (
                <StaggerGroup stagger={0.04} className="absolute left-1/2 top-full z-50 mt-3 w-56 -translate-x-1/2 animate-fadeIn rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-[var(--shadow-card)]">
                  <p className="px-3 pb-1 pt-2 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Select aesthetic</p>
                  {themes.map((t) => (
                    <MotionButton
                      key={t.id}
                      type="button"
                      onClick={() => { setTheme(t.id); setThemesOpen(false); }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 font-sans text-[13px] transition-colors duration-200 ${
                        theme === t.id
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="inline-block h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: t.previewColor }} />
                        {t.icon} {t.name}
                      </span>
                      {theme === t.id && <MotionIcon animateOnHover="pulse">✓</MotionIcon>}
                    </MotionButton>
                  ))}
                  <p className="px-3 pb-1 pt-2 font-sans text-[10px] text-[var(--text-faint)]">{isDark ? "Dark" : "Light"} mode active</p>
                </StaggerGroup>
              )}
            </div>

            <NavPill href="/about" active={isActive("/about")}>About</NavPill>
            <NavPill href="/contact" active={isActive("/contact")}>Contact</NavPill>
          </div>
        </div>

        {/* Desktop — right controls */}
        <div className="relative z-10 hidden items-center gap-2 md:flex">
          <MotionButton
            type="button"
            onClick={openSearch}
            title="Search (Ctrl/Cmd + K)"
            aria-label="Open search"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)]/70 px-3 py-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-px hover:border-[var(--accent)] hover:text-[var(--accent)]"
            whileHover={{ scale: 1.03 }}
          >
            Search
            <kbd className="border-l border-[var(--border-color)] pl-1.5 font-sans">⌘K</kbd>
          </MotionButton>

          <MotionButton
            type="button"
            onClick={toggleDark}
            aria-label={`Switch to ${nextTheme?.name ?? "another theme"}`}
            title={`Switch to ${nextTheme?.name ?? "another theme"}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-card)]/70 text-[15px] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-px hover:rotate-12 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            whileHover={{ scale: 1.1, rotate: 15 }}
          >
            <span key={theme} className="animate-fadeIn">{currentTheme?.icon ?? "✦"}</span>
          </MotionButton>

          <MotionButton
            type="button"
            onClick={toggleQuiet}
            aria-pressed={quiet}
            aria-label={quiet ? "Turn off quiet mode" : "Turn on quiet mode"}
            title={quiet ? "Quiet mode on — click for ambient motion" : "Quiet mode — hide ambient motion"}
            className={`flex h-10 w-10 items-center justify-center rounded-full border bg-[var(--bg-card)]/70 text-[15px] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-px hover:border-[var(--accent)] hover:text-[var(--accent)] ${quiet ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border-color)] text-[var(--text-muted)]"}`}
            whileHover={{ scale: 1.1 }}
          >
            <span aria-hidden>{quiet ? "◌" : "✧"}</span>
          </MotionButton>
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Open search"
            className="rounded-full px-3 py-2 font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] touch-manipulation"
          >
            Search
          </button>
          <button
            type="button"
            onClick={toggleDark}
            aria-label={`Switch to ${nextTheme?.name ?? "another theme"}`}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[15px] touch-manipulation"
          >
            <span key={theme} className="animate-fadeIn">{currentTheme?.icon ?? "✦"}</span>
          </button>
          <button
            type="button"
            onClick={toggleQuiet}
            aria-pressed={quiet}
            aria-label={quiet ? "Turn off quiet mode" : "Turn on quiet mode"}
            className={`flex h-9 w-9 items-center justify-center rounded-full text-[15px] touch-manipulation ${quiet ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}`}
          >
            <span aria-hidden>{quiet ? "◌" : "✧"}</span>
          </button>
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full transition hover:bg-[var(--accent-soft)] touch-manipulation"
          >
            <span className="block h-0.5 w-5 bg-[var(--text-primary)]" />
            <span className="block h-0.5 w-5 bg-[var(--text-primary)]" />
            <span className="block h-0.5 w-3.5 self-end mr-2.5 bg-[var(--accent)]" />
          </button>
        </div>
      </nav>
    </header>

    {/* Mobile drawer backdrop — OUTSIDE the header on purpose: the header's
        backdrop-filter turns it into the containing block for position:fixed
        children, which collapsed the fixed drawer to the header's height and
        made all menu items clip out of view (the "menu won't open" bug). */}
    <div
      onClick={() => setMenuOpen(false)}
      onTouchStart={(e) => e.stopPropagation()}
      aria-hidden
      className={`fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden touch-none ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
    />
    <aside className={`fixed right-0 top-0 z-[70] flex h-full w-[300px] max-w-[85vw] flex-col overflow-y-auto border-l border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl transition-[transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${menuOpen ? "visible translate-x-0" : "invisible translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
          <KarutokiLogo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition hover:bg-[var(--accent-soft)] touch-manipulation"
          >
            ✕
          </button>
        </div>

        <StaggerGroup stagger={0.05} className="mt-6 flex flex-col gap-1">
          {[
            { href: "/", label: "Home" },
            { href: "/writings", label: "Writings" },
            { href: "/poems", label: "Poems" },
            { href: "/blogs", label: "Blogs" },
            { href: "/midnight-talks", label: "Midnight talks" },
            { href: "/archive", label: "Archive" },
            { href: "/tags", label: "Tags" },
            { href: "/about", label: "About" },
            { href: "/contact", label: "Contact" },
          ].map((l) => (
            <MotionLink
              key={l.label}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className={`rounded-xl px-3 py-3 font-sans text-[13px] font-medium uppercase tracking-[0.2em] transition hover:bg-[var(--accent-soft)] ${isActive(l.href) ? "text-[var(--accent)]" : "text-[var(--text-primary)]"}`}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              {l.label}
            </MotionLink>
          ))}
        </StaggerGroup>

        <div className="mt-6 border-t border-[var(--border-color)] pt-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Theme palette</p>
            <span className="flex shrink-0 items-center gap-1 font-sans text-[9.5px] uppercase tracking-wider text-[var(--text-faint)]">
              <span aria-hidden>{isDark ? "☾" : "☼"}</span>
              {isDark ? "Dark" : "Light"} mode
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {themes.map((t, i) => {
              const active = theme === t.id;
              // Seven themes in three columns leave one card on the final row;
              // centre it in the middle column so no oversized card or lopsided
              // gap appears between the other themes and Jelly.
              const isLast = i === themes.length - 1;
              return (
                <MotionButton
                  key={t.id}
                  type="button"
                  onClick={() => { setTheme(t.id); setMenuOpen(false); }}
                  aria-pressed={active}
                  aria-label={`Use ${t.name} theme`}
                  title={t.name}
                  className={`relative flex min-h-[68px] w-full flex-col items-center justify-center gap-1.5 rounded-xl border p-2 font-sans transition-colors duration-200 touch-manipulation ${isLast ? "col-start-2" : ""} ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-color)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                  }`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {active && (
                    <span className="absolute right-1.5 top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--accent)] text-[8px] font-bold leading-none text-[var(--bg-primary)]" aria-hidden>
                      ✓
                    </span>
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10 text-[14px] leading-none shadow-[0_2px_8px_rgba(0,0,0,0.18)] ${t.kind === "dark" ? "text-white/90" : "text-black/55"}`}
                    style={{
                      backgroundColor: t.previewColor,
                      ...(active
                        ? { boxShadow: "0 0 0 2px var(--bg-card), 0 0 0 4px var(--accent)" }
                        : {}),
                    }}
                    aria-hidden
                  >
                    {t.icon}
                  </span>
                  <span className={`w-full truncate text-center text-[9.5px] font-semibold leading-tight ${active ? "text-[var(--accent)]" : "text-[var(--text-primary)]"}`}>
                    {t.shortName}
                  </span>
                </MotionButton>
              );
            })}
          </div>
        </div>

        <div className="mt-auto border-t border-[var(--border-color)] pt-5">
          <p className="mb-3 font-sans text-[11px] uppercase tracking-[0.22em] text-[var(--text-faint)]">Follow</p>
          <div className="flex gap-4 font-sans text-[11px] font-semibold tracking-[0.14em] text-[var(--accent)]">
            <MotionLink href="https://www.instagram.com/karutoki.tales?lqvp=ZDNlZDc0MzIxNw==" target="_blank" rel="noreferrer" whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }}>IG</MotionLink>
            <MotionLink href="https://substack.com/@karutoki" target="_blank" rel="noreferrer" whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }}>SUB</MotionLink>
            <MotionLink href="https://www.linkedin.com/in/avni-karutoki" target="_blank" rel="noreferrer" whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }}>IN</MotionLink>
            <MotionLink href="https://medium.com/@goelavni01" target="_blank" rel="noreferrer" whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }}>MED</MotionLink>
            <MotionLink href="https://x.com/avnikarutoki" target="_blank" rel="noreferrer" whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }}>X</MotionLink>
          </div>
        </div>
      </aside>
    </>
  );
}
