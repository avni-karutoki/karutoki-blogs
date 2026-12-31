import Link from "next/link";
import Swirl from "./Swirl";
import Reveal from "./Reveal";

function InstagramIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  );
}

function SubstackIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24l11.04-9.193L22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
    </svg>
  );
}

function MediumIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75S24 8.83 24 12z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/karutoki.tales?lqvp=ZDNlZDc0MzIxNw==", Icon: InstagramIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/avni-karutoki", Icon: LinkedInIcon },
  { label: "Medium", href: "https://medium.com/@goelavni01", Icon: MediumIcon },
  { label: "Substack", href: "https://substack.com/@karutoki", Icon: SubstackIcon },
  { label: "X", href: "https://x.com/avnikarutoki", Icon: XIcon },
];

const exploreLinks = [
  { label: "All writings", href: "/writings" },
  { label: "Tags", href: "/tags" },
  { label: "Archive", href: "/archive" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Search", href: "/search" },
];

const categoryLinks = [
  { label: "Poems", href: "/poems" },
  { label: "Blogs", href: "/blogs" },
  { label: "Midnight Talks", href: "/midnight-talks" },
  { label: "Writings", href: "/writings" },
];

function FooterHeading({ children, plain = false }: { children: React.ReactNode; plain?: boolean }) {
  return (
    <p className={`site-footer__heading${plain ? " site-footer__heading--plain" : ""}`}>
      {children}
    </p>
  );
}

function FooterNav({
  label,
  links,
  variant,
}: {
  label: string;
  links: { label: string; href: string }[];
  variant: "explore" | "categories";
}) {
  return (
    <nav aria-label={label} className={`site-footer__nav site-footer__nav--${variant}`}>
      <FooterHeading>{label}</FooterHeading>
      <ul className="site-footer__links">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="site-footer__link">
              <span className="site-footer__link-label">{l.label}</span>
              <span aria-hidden className="site-footer__link-arrow">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const year = new Date().toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", year: "numeric" });

  return (
    <footer className="site-footer">
      {/* quiet ink blooms behind the closing page */}
      <div aria-hidden className="site-footer__glow site-footer__glow--left" />
      <div aria-hidden className="site-footer__glow site-footer__glow--right" />

      <div className="site-footer__inner">
        <div className="site-footer__grid">
          {/* Brand */}
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__brand-lockup">
              <span className="site-footer__brand-head">
                <span aria-hidden className="site-footer__seal">
                  <span className="site-footer__seal-glyph">K</span>
                </span>
                <span className="site-footer__wordmark">Karutoki Blogs</span>
              </span>
              <span className="site-footer__tagline">Words for the things left unsaid.</span>
            </Link>
            <p className="site-footer__blurb">
              Poems, stories, and pieces of me, tucked between the lines.
            </p>

            <p className="site-footer__micro">Elsewhere</p>
            <div className="site-footer__socials">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="site-footer__social"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <FooterNav label="Explore" links={exploreLinks} variant="explore" />

          {/* Categories */}
          <FooterNav label="Categories" links={categoryLinks} variant="categories" />

          {/* Letters + contact — a little note card on the closing page */}
          <div className="site-footer__letters">
            <div className="footer-letter">
              <span aria-hidden className="footer-letter__stamp">
                <span className="footer-letter__stamp-inner">
                  <span className="footer-letter__stamp-glyph">K</span>
                  <span className="footer-letter__stamp-rule" />
                  <span className="footer-letter__stamp-caption">Karutoki</span>
                </span>
              </span>
              <svg
                aria-hidden
                className="footer-letter__postmark"
                viewBox="0 0 96 40"
                fill="none"
                preserveAspectRatio="none"
              >
                <path d="M2 11 C14 3 24 19 36 11 S58 3 70 11 S90 19 100 11" />
                <path d="M2 20 C14 12 24 28 36 20 S58 12 70 20 S90 28 100 20" />
                <path d="M2 29 C14 21 24 37 36 29 S58 21 70 29 S90 37 100 29" />
              </svg>

              <FooterHeading plain>Letters, occasionally</FooterHeading>
              <p className="footer-letter__blurb">
                When I write something worth sharing, you&apos;ll be the first to know. Until then,
                no noise, just the quiet in between.
              </p>

              <div className="footer-letter__actions">
                <Link href="/#newsletter" className="btn-ink footer-letter__cta">
                  Get letters
                  <span aria-hidden className="footer-letter__cta-arrow">
                    →
                  </span>
                </Link>
                <Link href="/contact" className="footer-letter__hello">
                  Say hello
                  <span aria-hidden>↗</span>
                </Link>
              </div>

              <div className="footer-letter__fine">
                <span>Prefer email?</span>
                <a href="mailto:workavni20@gmail.com" className="ink-link">
                  workavni20@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* closing signature */}
        <Reveal className="site-footer__closing" viewportMargin="0px 0px -20px 0px">
          <div aria-hidden className="site-footer__closing-rule" />
          <span className="footer-signature" title="always her — just on new pages">
            <span className="footer-signature__text font-script">
              same girl, <span className="footer-signature__em">new chapters</span>
            </span>
            <svg
              aria-hidden
              className="footer-signature__squiggle"
              viewBox="0 0 150 10"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M3 7 C 20 2, 34 9, 52 5.5 S 84 3, 104 7 S 136 4, 147 6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                pathLength={100}
              />
            </svg>
          </span>
          <div aria-hidden className="site-footer__closing-rule site-footer__closing-rule--right" />
        </Reveal>
      </div>

      {/* colophon bar */}
      <div className="site-footer__bar">
        <div className="site-footer__bar-inner">
          <p className="site-footer__copy">
            Made with love by Avni Goel aka Karutoki © {year}. All rights reserved.
          </p>
          <div aria-hidden className="site-footer__ornament">
            <Swirl />
          </div>
          <div className="site-footer__meta">
            <a href="#main-content" className="site-footer__meta-link">
              Back to top
              <span aria-hidden>↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
