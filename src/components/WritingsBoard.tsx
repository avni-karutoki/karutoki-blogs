"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  categoryLabel,
  type BoardPost,
  type Category,
  type WritingFilter,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

type IconProps = { className?: string };

function Svg({
  children,
  className,
  size = 16,
}: IconProps & { children: ReactNode; size?: number }) {
  return (
    <svg
      aria-hidden
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function IconSearch({ className, size = 17 }: IconProps & { size?: number }) {
  return (
    <Svg className={className} size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.4 16.4 4.4 4.4" />
    </Svg>
  );
}

function IconClose({ className }: IconProps) {
  return (
    <Svg className={className} size={13}>
      <path d="M5 5l14 14M19 5 5 19" />
    </Svg>
  );
}

function IconBookOpen({ className, size = 16 }: IconProps & { size?: number }) {
  return (
    <Svg className={className} size={size}>
      <path d="M2.5 5.5C5.5 4 8.8 4 12 5.8c3.2-1.8 6.5-1.8 9.5-.3V19c-3-1.5-6.3-1.5-9.5.3-3.2-1.8-6.5-1.8-9.5-.3V5.5Z" />
      <path d="M12 5.8V19" />
    </Svg>
  );
}

function IconFeather({ className, size = 16 }: IconProps & { size?: number }) {
  return (
    <Svg className={className} size={size}>
      <path d="M20.2 12.2a6 6 0 0 0-8.5-8.5L5 10.5V19h8.5l6.7-6.8Z" />
      <path d="M16 8 2 22" />
      <path d="M17.5 15H9" />
    </Svg>
  );
}

function IconNotebook({ className, size = 16 }: IconProps & { size?: number }) {
  return (
    <Svg className={className} size={size}>
      <rect x="4.5" y="3" width="15" height="18" rx="2.5" />
      <path d="M8.5 3v18" />
      <path d="M12 8h4M12 12h3" />
    </Svg>
  );
}

function IconMoon({ className, size = 16 }: IconProps & { size?: number }) {
  return (
    <Svg className={className} size={size}>
      <path d="M20.8 13.2A8.6 8.6 0 1 1 10.8 3.2a6.8 6.8 0 0 0 10 10Z" />
    </Svg>
  );
}

function IconHeart({ className }: IconProps) {
  return (
    <svg
      aria-hidden
      className={className}
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  );
}

function IconEye({ className }: IconProps) {
  return (
    <Svg className={className} size={12}>
      <path d="M1.8 12S5.5 4.8 12 4.8 22.2 12 22.2 12 18.5 19.2 12 19.2 1.8 12 1.8 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Board data helpers                                                 */
/* ------------------------------------------------------------------ */

const MOOD_WORDS: Record<string, string[]> = {
  happy: ["happy", "happiness", "joy", "joyful", "smile", "sunny", "delight", "cheerful", "laughter", "dreamy"],
  sad: ["sad", "sorrow", "grief", "tears", "cry", "lonely", "loss", "ache", "goodbye", "heartbreak", "melancholy", "goodbyes"],
  calm: ["calm", "peace", "quiet", "stillness", "gentle", "soft", "serene", "rest", "slow", "mindful"],
  hopeful: ["hope", "hopeful", "light", "dawn", "believe", "grow", "healing", "brave", "strength", "tomorrow", "new beginning", "motivation"],
};

const FILTERS: {
  key: WritingFilter;
  label: string;
  shortLabel: string;
  Icon: (props: IconProps & { size?: number }) => ReactNode;
}[] = [
  { key: "all", label: "Writings", shortLabel: "All", Icon: IconBookOpen },
  { key: "poem", label: "Poems", shortLabel: "Poems", Icon: IconFeather },
  { key: "blog", label: "Blogs", shortLabel: "Blogs", Icon: IconNotebook },
  { key: "midnight-talk", label: "Midnight Talks", shortLabel: "Midnight", Icon: IconMoon },
];

const CATEGORY_ICON: Record<Category, (props: IconProps) => ReactNode> = {
  poem: IconFeather,
  blog: IconNotebook,
  "midnight-talk": IconMoon,
};

const COUNT_UNITS: Record<WritingFilter, [string, string]> = {
  all: ["writing", "writings"],
  poem: ["poem", "poems"],
  blog: ["blog", "blogs"],
  "midnight-talk": ["midnight talk", "midnight talks"],
};

/** Deterministic pin-board styling, derived from a post's place in the list. */
const PHOTO_SHAPES = ["classic", "portrait", "landscape", "tall", "square"] as const;
const TAPE_TONES = ["sage", "blush", "lilac", "butter", "mint", "peach"] as const;
const TILTS = [-1.8, 1.2, -1, 1.7, 1.3, -1.5, 0.8, -2, 1.6];
const TAPE_TILTS = [-4, 3, -2, 4, -3, 2];

function compactCount(value: number): string {
  if (value >= 1000) {
    const n = value / 1000;
    return `${n >= 10 ? Math.round(n) : n.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(value);
}

function searchHaystack(post: BoardPost): string {
  return [
    post.title,
    post.excerpt ?? "",
    post.tags.join(" "),
    post.category,
    categoryLabel(post.category),
    post.category.replace(/-/g, " "),
  ]
    .join(" ")
    .toLowerCase();
}

function matchesQuery(post: BoardPost, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = searchHaystack(post);
  const moodTerms = MOOD_WORDS[normalizedQuery];
  if (moodTerms) {
    return [normalizedQuery, ...moodTerms].some((term) => haystack.includes(term));
  }
  return normalizedQuery
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

function FallbackCover({ post }: { post: BoardPost }) {
  return (
    <div className={`wb-fallback wb-fallback--${post.category}`} aria-hidden>
      <span className="wb-fallback__quote">“</span>
      <p className="wb-fallback__text">{post.excerpt || post.title}</p>
      <span className="wb-fallback__mark">Karutoki</span>
    </div>
  );
}

function PinCard({
  post,
  order,
}: {
  post: BoardPost;
  order: number;
}) {
  const { seed } = post;
  const shape = PHOTO_SHAPES[seed % PHOTO_SHAPES.length];
  const tone = TAPE_TONES[seed % TAPE_TONES.length];
  const tilt = TILTS[seed % TILTS.length];
  const tapeTilt = TAPE_TILTS[seed % TAPE_TILTS.length];
  const tapeShift = ((seed % 3) - 1) * 7;
  const CatIcon = CATEGORY_ICON[post.category] ?? IconFeather;

  const style = {
    "--wb-i": Math.min(order, 9),
    "--wb-rot": `${tilt}deg`,
    "--wb-tape-rot": `${tapeTilt}deg`,
    "--wb-tape-x": `${tapeShift}px`,
  } as CSSProperties;

  return (
    <div className="wb-item" style={style}>
      <div className="wb-item__inner">
        <Link
          href={`/writings/${post.slug}`}
          className="wb-card group"
          aria-label={`${post.title} — ${categoryLabel(post.category)}, ${post.reading_time ?? "a short read"}`}
        >
          <span className={`wb-tape wb-tape--${tone}`} aria-hidden />
          <div className={`wb-photo wb-photo--${shape}`}>
            {post.cover_image ? (
              <Image
                src={post.cover_image}
                alt=""
                fill
                sizes="(max-width: 680px) 46vw, (max-width: 860px) 30vw, 220px"
                className="wb-photo__img"
              />
            ) : (
              <FallbackCover post={post} />
            )}
            <span className="wb-badge" aria-hidden>
              <span className="wb-badge__stat">
                <IconHeart />
                {compactCount(post.likes)}
              </span>
              <span className="wb-badge__stat">
                <IconEye />
                {compactCount(post.views)}
              </span>
            </span>
          </div>
          <div className="wb-caption">
            <h3>{post.title}</h3>
          </div>
        </Link>

        <div className="wb-meta">
          <span className="wb-cat">
            <span className={`wb-cat__icon wb-cat__icon--${post.category}`} aria-hidden>
              <CatIcon />
            </span>
            <span className="wb-cat__name">{categoryLabel(post.category)}</span>
            <span className="wb-cat__arrow" aria-hidden>
              ↗
            </span>
          </span>
          <p className="wb-byline">
            <span className="wb-avatar" aria-hidden>
              A
            </span>
            <span className="wb-byline__text">
              Avni Goel
              {post.timeAgo ? (
                <>
                  {" "}
                  <span className="wb-byline__dot" aria-hidden>
                    ·
                  </span>{" "}
                  {post.timeAgo}
                </>
              ) : null}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main board                                                         */
/* ------------------------------------------------------------------ */

export default function WritingsBoard({
  posts,
  initialCategory = "all",
  initialQuery = "",
}: {
  posts: BoardPost[];
  initialCategory?: WritingFilter;
  initialQuery?: string;
}) {
  const [active, setActive] = useState<WritingFilter>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // The floating shelf lives in a portal on <body>, so it only renders after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const categoryPosts = useMemo(
    () => (active === "all" ? posts : posts.filter((post) => post.category === active)),
    [active, posts],
  );

  const visiblePosts = useMemo(
    () => categoryPosts.filter((post) => matchesQuery(post, normalizedQuery)),
    [categoryPosts, normalizedQuery],
  );

  const [singular, plural] = COUNT_UNITS[active];
  const unit = categoryPosts.length === 1 ? singular : plural;
  const countLabel = normalizedQuery
    ? `${visiblePosts.length} of ${categoryPosts.length} ${unit} on the board`
    : `${categoryPosts.length} ${unit} on the board`;

  function syncUrl(nextCategory: WritingFilter, nextQuery: string) {
    const params = new URLSearchParams();
    if (nextCategory !== "all") params.set("category", nextCategory);
    const trimmed = nextQuery.trim();
    if (trimmed) params.set("q", trimmed);
    const search = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      search ? `/writings?${search}` : "/writings",
    );
  }

  function scrollToBoard() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  function chooseCategory(next: WritingFilter) {
    if (next !== active) {
      setActive(next);
      syncUrl(next, query);
    }
    scrollToBoard();
  }

  function handleQueryChange(next: string) {
    setQuery(next);
    syncUrl(active, next);
  }

  function clearSearch() {
    setQuery("");
    syncUrl(active, "");
    inputRef.current?.focus();
  }

  function resetFilters() {
    if (query.trim()) {
      clearSearch();
      return;
    }
    setActive("all");
    syncUrl("all", "");
    scrollToBoard();
  }

  return (
    <div className="writing-desk">
      <h1 className="sr-only">Writings — poems, blogs and midnight talks by Karutoki</h1>

      <section className="wb-shell" aria-label="Writings board">
        <form
          className="wb-search"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <IconSearch className="wb-search__icon" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                clearSearch();
              }
            }}
            placeholder="Search a writing, a mood, or a word…"
            aria-label="Search writings"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          {query && (
            <button
              type="button"
              className="wb-search__clear"
              onClick={clearSearch}
              aria-label="Clear search"
              title="Clear search"
            >
              <IconClose />
            </button>
          )}
        </form>

        <p className="wb-count" aria-live="polite">
          {countLabel}
        </p>
        <div className="wb-rule" aria-hidden />

        {visiblePosts.length > 0 ? (
          <div className="wb-masonry">
            {visiblePosts.map((post, index) => (
              <PinCard
                key={`${active}-${post.id}`}
                post={post}
                order={index}
              />
            ))}
          </div>
        ) : (
          <div className="wb-empty">
            <div className="wb-empty__card" aria-hidden>
              <span className="wb-tape wb-tape--sage" />
              <div className="wb-empty__photo">
                <IconBookOpen size={26} />
              </div>
              <span className="wb-empty__script">nothing pinned yet…</span>
            </div>
            <p className="wb-empty__title">
              {normalizedQuery
                ? `No writings match “${query.trim()}”${active !== "all" ? ` in ${FILTERS.find((f) => f.key === active)?.label}` : ""}.`
                : "This corner of the board is still empty."}
            </p>
            <p className="wb-empty__hint">
              {normalizedQuery
                ? "Try a different word, a feeling, or wander the whole board."
                : "New pieces will be pinned here as soon as they are written."}
            </p>
            <button type="button" className="wb-empty__button" onClick={resetFilters}>
              {normalizedQuery ? "Clear search" : "See all writings"}
            </button>
          </div>
        )}
      </section>

      {mounted
        ? createPortal(
            <nav className="wb-nav" aria-label="Writing categories">
              {FILTERS.map(({ key, label, shortLabel, Icon }) => {
                const isActive = active === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`wb-nav__item ${isActive ? "is-active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() => chooseCategory(key)}
                  >
                    <Icon />
                    <span className="wb-nav__full">{label}</span>
                    <span className="wb-nav__short">{shortLabel}</span>
                  </button>
                );
              })}
            </nav>,
            document.body,
          )
        : null}
    </div>
  );
}
