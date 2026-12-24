import Link from "next/link";
import Image from "next/image";
import Hero from "@/components/Hero";
import Reveal, { SpringReveal } from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import NewsletterForm from "@/components/NewsletterForm";
import QuoteMarquee from "@/components/home/QuoteMarquee";
import CategoryTrio from "@/components/home/CategoryTrio";
import InkTrail from "@/components/InkTrail";
import NightSky from "@/components/home/NightSky";
import AmbientBackdrop from "@/components/home/AmbientBackdrop";
import FilmRoll from "@/components/home/FilmRoll";
import { createPublicClient as createClient } from "@/lib/supabase/server";
import { DEFAULT_ABOUT, DEFAULT_HERO, getSiteSetting } from "@/lib/site";
import type { AboutSettings, HeroSettings, Post } from "@/lib/types";
import { categoryLabel } from "@/lib/types";
import { firstTextBlock, InlineText } from "@/components/RichText";
import { FloatingElement, Parallax } from "@/components/ScrollAnimations";
import { StaggerContainer } from "@/components/ScrollAnimations";

export const revalidate = 60;

async function getHomeData() {
  try {
    const supabase = await createClient();
    // Narrow columns: never ship the full `content` body to the homepage.
    const LIST_COLUMNS =
      "id, slug, title, excerpt, cover_image, category, reading_time, created_at";
    const [postsRes, hero, about, poemsCount, blogsCount, talksCount] = await Promise.all([
      supabase
        .from("posts")
        .select(LIST_COLUMNS)
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(8),
      getSiteSetting<HeroSettings>(supabase, "hero", DEFAULT_HERO),
      getSiteSetting<AboutSettings>(supabase, "about", DEFAULT_ABOUT),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("published", true).eq("category", "poem"),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("published", true).eq("category", "blog"),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("published", true).eq("category", "midnight-talk"),
    ]);
    const posts = (postsRes.data as Post[]) || [];
    // Featured shelf is best-effort: an older DB without the `featured`
    // column must never blank the whole homepage.
    let featuredPosts: Post[] = [];
    try {
      const { data, error } = await supabase
        .from("posts")
        .select(LIST_COLUMNS)
        .eq("published", true)
        .eq("featured", true)
        .order("created_at", { ascending: false })
        .limit(4);
      if (!error) featuredPosts = (data as Post[]) || [];
    } catch {
      /* fall back to latest below */
    }
    const counts = {
      poems: poemsCount.count ?? 0,
      blogs: blogsCount.count ?? 0,
      talks: talksCount.count ?? 0,
    };
    return { posts, featuredPosts, hero, about, counts };
  } catch {
    return { posts: [], featuredPosts: [], hero: DEFAULT_HERO, about: DEFAULT_ABOUT, counts: { poems: 0, blogs: 0, talks: 0 } };
  }
}

export default async function HomePage() {
  const { posts, featuredPosts, hero, about, counts } = await getHomeData();
  // Editor's picks first; fall back to the latest when nothing is featured.
  const shelf = featuredPosts.length > 0 ? featuredPosts : posts.slice(0, 4);
  const shelfEyebrow = featuredPosts.length > 0 ? "Handpicked" : "Fresh from the desk";
  const shelfSub =
    featuredPosts.length > 0
      ? "The pieces I'd press into your hands."
      : "A few words, no longer than they need to be.";
  // Lines for the marquee — the newest writings of every kind. The list
  // refreshes with ISR (revalidate = 60), so published pieces appear on it by themselves.
  const marqueeLines = posts;
  // Stops for the homepage ink trail — the newest writings.
  const trail = posts.slice(0, 5).map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    iso: p.created_at,
  }));

  return (
    <div>
      {/* three.js dust motes drifting behind the whole homepage */}
      <AmbientBackdrop />
      <Hero hero={hero} featured={posts} counts={counts} />

      <QuoteMarquee writings={marqueeLines} />

      <div className="mx-auto max-w-6xl px-6">
        {/* Featured writings */}
        <section className="py-16">
          <Reveal className="mb-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                eyebrow={shelfEyebrow}
                title="Featured writings"
                sub={shelfSub}
              />
              <Link
                href="/writings"
                className="ink-link font-sans text-[12px] font-semibold uppercase tracking-[0.2em]"
              >
                See all writings →
              </Link>
            </div>
          </Reveal>

          <StaggerContainer
            stagger={0.1}
            delay={0.15}
            itemClassName="h-full"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {shelf.length === 0 && (
              <p className="body-text col-span-full">
                No writings yet - the admin can publish the first piece from{" "}
                <Link href="/admin" className="ink-link text-[var(--accent)]">/admin</Link>.
              </p>
            )}
            {shelf.map((post, i) => (
              <SpringReveal
                key={post.slug}
                delay={i * 0.08}
                whileHover={{ y: -8, boxShadow: "var(--shadow-card)" }}
                className="vintage-card group flex h-full flex-col p-5"
              >
                <Link
                  href={`/writings/${post.slug}`}
                  className="flex h-full flex-col"
                >
                  {post.cover_image ? (
                    <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-color)]">
                      <Image
                        src={post.cover_image}
                        alt={post.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  ) : null}
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                    {categoryLabel(post.category)}
                  </p>
                  <h3 className="mt-2 text-[1.7rem]! leading-tight transition-colors group-hover:text-[var(--accent)]">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 font-serif text-[0.98rem] leading-relaxed text-[var(--text-muted)]">
                    {post.excerpt}
                  </p>
                  <p className="mt-4 font-sans text-[11px] text-[var(--text-faint)]">
                    {post.reading_time ? `${post.reading_time} read` : ""}
                  </p>
                </Link>
              </SpringReveal>
            ))}
          </StaggerContainer>
          </section>

        {/* Fresh frames — the latest covers on a film strip */}
        <FilmRoll posts={posts} />

        {/* About teaser */}
        <section className="grid items-center gap-10 overflow-x-clip border-t border-[var(--border-color)] py-16 md:grid-cols-2">
          <div className="relative order-2 hidden md:order-1 md:block">
            <Parallax speed={0.1} className="mx-auto w-fit">
              <Reveal>
                <div className="relative mx-auto w-64 lg:w-72">
                  {/* offset accent ring behind */}
                  <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-full border-2 border-[var(--accent)] opacity-40" />
                  {/* slow dashed orbit + star riding its rim */}
                  <div aria-hidden className="portrait-orbit absolute -inset-4">
                    <div className="h-full w-full rounded-full border border-dashed border-[var(--accent)] opacity-45" />
                    <span className="absolute left-1/2 -top-2 -translate-x-1/2 text-[var(--accent)]">✦</span>
                  </div>
                  {/* the circle itself (photo drops in via Admin → About) */}
                  <div className="relative aspect-square overflow-hidden rounded-full border-4 border-[var(--bg-card)] shadow-[var(--shadow-card)] ring-1 ring-[var(--accent)]/50 bg-[linear-gradient(160deg,var(--accent-soft),transparent_70%)]">
                    {about.imageUrl ? (
                      <Image src={about.imageUrl} alt="Karutoki" fill sizes="(max-width: 768px) 70vw, 288px" className="object-cover" />
                    ) : null}
                  </div>
                </div>
              </Reveal>
            </Parallax>
            <FloatingElement amplitude={20} duration={8} delay={0} className="pointer-events-none absolute -right-6 -top-10 h-24 w-24 rounded-full bg-[var(--accent-soft)] blur-xl"><div /></FloatingElement>
            <FloatingElement amplitude={15} duration={10} delay={1} className="pointer-events-none absolute -bottom-10 -left-8 h-20 w-20 rounded-full bg-[var(--accent-soft)] blur-xl"><div /></FloatingElement>
          </div>
          <Reveal delay={0.12} className="order-1 md:order-2">
            <p className="eyebrow">{about.subtitle}</p>
            <h2 className="mt-2">{about.title}</h2>
            {/* Just the opening lines — the full story lives on /about */}
            <p className="lead mt-4 max-w-md whitespace-pre-line">
              <InlineText text={firstTextBlock(about.bio)} />
            </p>
            <Link
              href="/about"
              className="ink-link mt-6 inline-block font-sans text-[12.5px] font-semibold uppercase tracking-[0.2em]"
            >
              Read more →
            </Link>
          </Reveal>
          </section>
      </div>

      {/* The midnight band — fixed dark sky, stars breathing */}
      <NightSky />

      <div className="mx-auto max-w-6xl px-6">
        {/* Pick a mood — category browsing cards */}
        <CategoryTrio counts={counts} />

        {/* Fresh ink, strung on a thread — a horizontal ghost of /archive */}
        <InkTrail items={trail} />

        {/* Newsletter */}
        <section id="newsletter" className="relative border-t border-[var(--border-color)] py-16 text-center">
          <FloatingElement amplitude={30} duration={12} delay={0} className="absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-40 rounded-full bg-[var(--accent-soft)] blur-2xl opacity-50"><div /></FloatingElement>
          <FloatingElement amplitude={25} duration={15} delay={2} className="absolute -bottom-20 right-10 h-32 w-32 rounded-full bg-[var(--accent-soft)] blur-2xl opacity-50"><div /></FloatingElement>

          {/* quiet ambience — paper letters drifting past, ink sparkles twinkling */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="letter-note letter-note--a">✉</span>
            <span className="letter-note letter-note--b">✉</span>
            <span className="letter-note letter-note--c">✉</span>
            <span className="letter-note letter-note--d">✦</span>
            <span className="twinkle twinkle--a">✦</span>
            <span className="twinkle twinkle--b">✦</span>
            <span className="twinkle twinkle--c">✦</span>
          </div>

          <StaggerContainer stagger={0.12} className="relative z-10">
            <Reveal>
              <div className="mx-auto max-w-md">
                <SectionHeading
                  align="center"
                  eyebrow="Letters, occasionally"
                  title="Stay a little longer..."
                  sub="When I write something worth sharing, you'll be the first to know. Until then, no noise, just the quiet in between."
                />
                <NewsletterForm />
                {/* a whisper that keeps changing its mind */}
                <span className="sr-only">Free forever. No spam - just words. Unsubscribe anytime.</span>
                <p aria-hidden className="whisper-cycle mt-4 font-serif text-sm italic text-[var(--text-faint)]">
                  <span>free, forever</span>
                  <span>no noise, just words</span>
                  <span>leave anytime, gently</span>
                </p>
              </div>
            </Reveal>
          </StaggerContainer>
          </section>
      </div>
    </div>
  );
}
