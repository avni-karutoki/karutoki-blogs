"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import KarutokiLogo from "./KarutokiLogo";
import { CountUp, ScrollReveal, StaggerGroup, MotionLink } from "./MotionPrimitives";
import type { HeroSettings, Post } from "@/lib/types";
import { categoryLabel } from "@/lib/types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Kinetic headline: each word springs up out of its own mask, one after another. */
function KineticTitle({ text }: { text: string }) {
  const words = text.split(/(\s+)/);
  return (
    <span aria-label={text} role="text">
      {words.map((word, i) =>
        /^\s+$/.test(word) ? (
          <span key={i}> </span>
        ) : (
          <span key={i} aria-hidden className="inline-block overflow-hidden px-[0.14em] py-[0.14em] -mx-[0.06em] -my-[0.04em] align-bottom">
            <motion.span
              className="inline-block"
              initial={{ y: "115%" }}
              animate={{ y: "0%" }}
              transition={{ type: "spring", stiffness: 110, damping: 16, mass: 0.9, delay: 0.15 + i * 0.07 }}
            >
              {word}
            </motion.span>
          </span>
        ),
      )}
    </span>
  );
}

// Collect up to 5 slides for the slideshow together with click targets.
// Priority: the admin-curated playlist → the single hero image → featured
// writings' covers. Slides open their linked writing when clicked.
function getSlideshowSlides(
  hero: HeroSettings,
  featured: Post[],
): { src: string; href?: string }[] {
  const slides: { src: string; href?: string }[] = [];
  const push = (src: string, href?: string) => {
    if (src && !slides.some((s) => s.src === src) && slides.length < 5) slides.push({ src, href });
  };

  const adminImages = (hero.slideshowImages ?? []).filter(Boolean);
  adminImages.forEach((src, i) => push(src, (hero.slideshowLinks ?? [])[i]));

  if (hero.imageUrl) push(hero.imageUrl);

  // Featured writings' covers only fill the show when the admin curated
  // nothing themselves. With a hand-picked list the autofill kept re-adding
  // pictures that were already shown (e.g. a cover picked from the same
  // picture — different upload URL, so dedup can't catch it).
  if (adminImages.length === 0) {
    for (const post of featured) {
      if (post.cover_image) push(post.cover_image, post.slug);
      if (slides.length >= 5) break;
    }
  }
  // Featured covers keep their own writing as click target; slides without a
  // link (admin images with no link set, the plain hero image) stay unclickable.
  return slides;
}

export default function Hero({
  hero,
  featured,
  counts,
}: {
  hero: HeroSettings;
  featured: Post[];
  counts: { poems: number; blogs: number; talks: number };
}) {
  const slides = getSlideshowSlides(hero, featured);
  // The saved hero copy can still contain the old opening phrase; strip it so
  // both the intro line and the slide caption stay clean without a DB edit.
  const heroSubtitle = (hero.subtitle ?? "").replace(/^\s*an engineer in the making\s*,\s*/i, "").trim();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const images = slides.map((s) => s.src);

  // Scroll-linked parallax: as the page scrolls, the hero image drifts and
  // zooms gently inside its frame while the copy column lifts away.
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "14%"]);
  // Admin zoom (100%–180%) scales the images inside the frame; scroll adds the parallax on top.
  const zoomPct = (hero.imageZoom ?? 100) / 100;
  const imgScale = useTransform(scrollYProgress, [0, 1], [zoomPct * 1.02, zoomPct * 1.2]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0.45]);
  const glowDrift = useTransform(scrollYProgress, [0, 1], ["0%", "26%"]);

  // Auto-advance every 5 seconds when not hovered
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      if (!isHovered) {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length, isHovered]);

  const goToSlide = (index: number) => setCurrentIndex(index);

  const latest = featured[0];
  // Picture crop/adjust as set in the admin.
  const fit = hero.imageFit ?? "cover";
  const focus = `${hero.imagePosX ?? 50}% ${hero.imagePosY ?? 50}%`;
  // Linked slides borrow their writing's title; curated images get the site's
  // own line, so the frame always reads like a curated cover.
  const slideCaption = (i: number): string => {
    const href = slides[i]?.href;
    if (href?.startsWith("/writings/")) {
      const slug = href.slice("/writings/".length);
      const linked = featured.find((p) => p.slug === slug);
      if (linked) return linked.title;
    }
    return (heroSubtitle.split(",")[0] || "Words for the things left unsaid").trim();
  };

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      {/* ambient glows — desktop only; mobile keeps things minimal */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
        <motion.div style={{ y: reduceMotion ? 0 : glowDrift }} className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[var(--accent-soft)] blur-2xl">
          <div style={{ animation: reduceMotion ? undefined : "float 8s ease-in-out infinite" }} />
        </motion.div>
        <motion.div style={{ y: reduceMotion ? 0 : glowDrift }} className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-[var(--accent-soft)] blur-2xl">
          <div style={{ animation: reduceMotion ? undefined : "float 10s ease-in-out infinite 1s" }} />
        </motion.div>
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center justify-items-center gap-12 px-6 pb-14 pt-4 text-center md:justify-items-start md:grid-cols-[0.9fr_1.1fr] md:pb-20 md:pt-6 md:text-left">
        {/* Copy - Left side */}
        <motion.div style={{ y: reduceMotion ? 0 : copyY, opacity: reduceMotion ? 1 : copyOpacity }}>
          <StaggerGroup stagger={0.08} delay={0}>
            <ScrollReveal as="p" variant="fadeUp" className="eyebrow">
              ✦ Poems · Blogs · Midnight talks
            </ScrollReveal>
            <ScrollReveal as="h1" variant="fadeUp" className="mt-4">
              {reduceMotion ? (
                hero.title
              ) : (
                <KineticTitle text={hero.title} />
              )}
            </ScrollReveal>
            <ScrollReveal as="p" variant="fadeUp" className="lead mt-5 max-w-md md:mx-0 mx-auto">
              {heroSubtitle}
            </ScrollReveal>
            <ScrollReveal as="div" variant="fadeUp" className="mt-8 flex flex-wrap items-center justify-center gap-4 md:justify-start">
              <MotionLink href="/writings" className="btn-ink" whileHover={{ scale: 1.03 }}>
                {hero.buttonText || "Explore writings"} →
              </MotionLink>
              {latest && (
                <MotionLink href={`/writings/${latest.slug}`} className="ink-link font-sans text-[12.5px] font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                  Read latest
                </MotionLink>
              )}
            </ScrollReveal>

            {/* stats — each count opens its own shelf */}
            <ScrollReveal as="dl" variant="fadeUp" className="mt-10 flex items-center justify-center gap-8 border-t border-[var(--border-color)] pt-6 md:justify-start md:w-auto w-full max-w-sm">
              {[
                { n: counts.poems, label: "Poems", href: "/poems" },
                { n: counts.blogs, label: "Blogs", href: "/blogs" },
                { n: counts.talks, label: "Midnight talks", href: "/midnight-talks" },
              ].map((s) => (
                <MotionLink
                  key={s.label}
                  href={s.href}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={`${s.n} ${s.label} — open ${s.label}`}
                  className="group inline-block text-center transition-colors duration-300"
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-script text-4xl leading-none text-[var(--text-heading)] transition-colors duration-300 group-hover:text-[var(--accent)]">
                    {reduceMotion ? s.n : <CountUp value={s.n} duration={1.1} delay={0.5} />}
                  </dd>
                  <dd className="mt-1 font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--text-faint)] transition-colors duration-300 group-hover:text-[var(--accent)]">
                    {s.label}
                  </dd>
                </MotionLink>
              ))}
            </ScrollReveal>
          </StaggerGroup>
        </motion.div>

        {/* Visual - Right side: Slideshow Rectangle */}
        <ScrollReveal variant="scale" delay={0.2} duration={0.85} className="relative mx-auto w-full max-w-xl md:mx-0 md:-ml-3 md:-mt-3 md:max-w-[44rem]">
          <div
            className="relative w-full aspect-[5/3] rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-color)] shadow-[var(--shadow-card)]"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Slideshow images (or an empty frame when no images exist) */}
            <div className="absolute inset-0">
              {slides.length > 0 ? (
                slides.map((slide, i) => {
                  const img = (
                    <motion.div
                      className={`absolute inset-0 ${slide.href ? "cursor-pointer" : ""}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: currentIndex === i ? 1 : 0 }}
                      transition={{ duration: 0.8, ease: EASE }}
                      style={{ y: reduceMotion ? 0 : imgY, scale: reduceMotion ? zoomPct : imgScale, willChange: "transform" }}
                    >
                      <Image
                        src={slide.src}
                        alt={slideCaption(i) ?? `Hero slide ${i + 1}`}
                        fill
                        priority={i === 0}
                        sizes="(max-width: 768px) 100vw, 44rem"
                        className="object-cover"
                        style={{ objectFit: fit, objectPosition: focus }}
                      />
                    </motion.div>
                  );
                  // Linked slides get a full-frame anchor (positioned so the
                  // absolutely-placed image works inside it); unlinked slides
                  // stay unclickable. Slides sit stacked — only the *visible*
                  // one may capture clicks, so mute the rest with pointer-events.
                  const active = currentIndex === i;
                  const pe = { pointerEvents: (active ? "auto" : "none") as "auto" | "none" };
                  return slide.href ? (
                    <Link
                      key={slide.src}
                      href={slide.href}
                      title="Read this piece →"
                      className="absolute inset-0 block"
                      style={pe}
                    >
                      {img}
                    </Link>
                  ) : (
                    <span key={slide.src} className="absolute inset-0 block" style={pe}>
                      {img}
                    </span>
                  );
                })
              ) : (
                <div className="absolute inset-0 grid place-items-center">
                  <KarutokiLogo className="w-24 h-24 text-[var(--text-faint)]" />
                </div>
              )}
            </div>

            {/* Gradient overlay */}
            <div className="pointer-events-none absolute inset-0" style={{ background: "var(--hero-veil)" }} />

            {/* Editorial caption over the active slide — a small magazine-style
                credit that makes the slideshow read like a curated cover. */}
            {slides.length > 0 && (
              <div className="pointer-events-none absolute bottom-12 left-5 z-10 max-w-[65%] text-[#fffaf4] [text-shadow:0_2px_14px_rgba(0,0,0,0.65)] sm:bottom-14 sm:left-7">
                <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.28em] opacity-85">
                  {slides[currentIndex]?.href ? "From the desk" : "The Karutoki journal"} · {currentIndex + 1} / {images.length}
                </p>
                <p className="mt-1 line-clamp-2 font-script text-xl leading-tight sm:text-2xl">
                  {slideCaption(currentIndex)}
                </p>
              </div>
            )}

            {/* Slide indicators */}
            {images.length > 1 && (
              <div className="pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToSlide(i)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      i === currentIndex
                        ? "bg-[var(--accent)] w-6"
                        : "bg-[var(--text-faint)] hover:bg-[var(--text-muted)]"
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === currentIndex ? "true" : "false"}
                  />
                ))}
              </div>
            )}

            {/* Previous/Next arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)}
                  className="pointer-events-auto absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-[var(--bg-card)]/80 backdrop-blur-sm border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-card)] hover:border-[var(--accent)] transition-colors"
                  aria-label="Previous slide"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
                  className="pointer-events-auto absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-[var(--bg-card)]/80 backdrop-blur-sm border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-card)] hover:border-[var(--accent)] transition-colors"
                  aria-label="Next slide"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </ScrollReveal>
      </div>

      {/* category marquee — boxed pills with ink marks and piece counts */}
      <div className="relative overflow-hidden border-y border-[var(--border-color)] bg-[var(--bg-card)]/60 py-3">
        {/* a slow shine gliding across the strip */}
        <div aria-hidden className="marquee-shine" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 px-6 sm:gap-3">
          {[
            { href: "/poems", label: "Poems", icon: "❀", n: counts.poems, desktopOnly: false },
            { href: "/blogs", label: "Blogs", icon: "✎", n: counts.blogs, desktopOnly: false },
            { href: "/midnight-talks", label: "Midnight talks", icon: "☾", n: counts.talks, desktopOnly: false },
            {
              href: "/writings",
              label: "All writings",
              icon: "✦",
              n: counts.poems + counts.blogs + counts.talks,
              desktopOnly: true,
            },
          ].map((item, i) => (
            <motion.div
              key={item.href}
              className={item.desktopOnly ? "hidden sm:block" : ""}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.09, duration: 0.5, ease: EASE }}
            >
              <Link
                href={item.href}
                className="marquee-pill group inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[var(--shadow-card)]"
              >
                <span aria-hidden className="marquee-pill__icon text-[var(--accent)]">{item.icon}</span>
                {item.label}
                <span
                  aria-hidden
                  className="rounded-full bg-[var(--accent-soft)] px-2 py-px text-[9px] font-bold tracking-[0.08em] text-[var(--accent)]"
                >
                  {item.n}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* gentle scroll cue into the featured writings */}
      <div className="relative mx-auto max-w-6xl px-6 pb-2 pt-6 text-center">
        <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[var(--text-faint)]">
          Scroll for tonight&apos;s words
        </p>
        <motion.p 
          aria-hidden 
          className="mt-1 text-[var(--accent)]"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          ↓
        </motion.p>
      </div>
    </section>
  );
}
