import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import Swirl from "@/components/Swirl";
import Reveal from "@/components/Reveal";
import { FloatingElement } from "@/components/ScrollAnimations";

export const metadata: Metadata = {
  title: "Contact — Karutoki",
  description:
    "A thought, a question, or something you've been carrying — write a letter to the desk. Every note reaches Avni aka Karutoki.",
};

/* the same doorways as the footer, given their own rail here */
function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  );
}

function SubstackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24l11.04-9.193L22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
    </svg>
  );
}

function MediumIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75S24 8.83 24 12z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M3.5 6.5 12 13l8.5-6.5" />
    </svg>
  );
}

const doorways = [
  { label: "Instagram", handle: "@karutoki.tales", href: "https://www.instagram.com/karutoki.tales?lqvp=ZDNlZDc0MzIxNw==", Icon: InstagramIcon, external: true, arrow: "↗" },
  { label: "LinkedIn", handle: "in/avni-karutoki", href: "https://www.linkedin.com/in/avni-karutoki", Icon: LinkedInIcon, external: true, arrow: "↗" },
  { label: "Medium", handle: "@goelavni01", href: "https://medium.com/@goelavni01", Icon: MediumIcon, external: true, arrow: "↗" },
  { label: "Substack", handle: "@karutoki", href: "https://substack.com/@karutoki", Icon: SubstackIcon, external: true, arrow: "↗" },
  { label: "X", handle: "@avnikarutoki", href: "https://x.com/avnikarutoki", Icon: XIcon, external: true, arrow: "↗" },
  { label: "Email", handle: "karutokiblogs@gmail.com", href: "mailto:karutokiblogs@gmail.com", Icon: MailIcon, external: false, arrow: "→" },
];

/* a wavy cancellation mark that sits under the postage stamp */
function CancellationMark() {
  return (
    <svg className="contact-cancellation" viewBox="0 0 120 48" fill="none" aria-hidden="true">
      <path d="M2 14 C16 4 28 24 42 14 S68 4 82 14 S108 24 122 14" />
      <path d="M2 24 C16 14 28 34 42 24 S68 14 82 24 S108 34 122 24" />
      <path d="M2 34 C16 24 28 44 42 34 S68 24 82 34 S108 44 122 34" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-14">
      {/* a couple of ink blooms, like the rest of the site */}
      <FloatingElement amplitude={22} duration={9} delay={0} className="absolute -top-12 -right-8 h-28 w-28 rounded-full bg-[var(--accent-soft)] blur-2xl opacity-35"><div /></FloatingElement>
      <FloatingElement amplitude={16} duration={13} delay={1.2} className="absolute -bottom-10 -left-10 h-24 w-24 rounded-full bg-[var(--accent-soft)] blur-2xl opacity-30"><div /></FloatingElement>

      {/* ————— header ————— */}
      <Reveal>
        <header className="text-center">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-2">Let&apos;s talk, shall we?</h1>
          <p className="lead mx-auto mt-3 max-w-lg">
            A thought, a question, or something you&apos;ve been carrying — write it here.
            Every letter lands on my desk, and I read each one myself.
          </p>
          <div className="mt-5 flex justify-center">
            <Swirl className="text-[var(--accent)]" />
          </div>
        </header>
      </Reveal>

      {/* ————— one sheet of stationery: note & doorways on the left, letter on the right ————— */}
      <Reveal delay={0.08} className="relative mt-12">
        {/* the postage stamp, tilted on the corner of the sheet */}
        <div className="contact-stamp" aria-hidden="true">
          <div className="contact-stamp__inner">
            <span className="contact-stamp__glyph">K</span>
            <span className="contact-stamp__rule" />
            <span className="contact-stamp__caption">Karutoki</span>
          </div>
        </div>

        <div className="contact-sheet">
          {/* letterhead */}
          <div className="contact-letterhead flex items-center justify-between gap-4 border-b border-[var(--border-color)] px-5 py-4 pr-24 sm:px-9 sm:py-5 sm:pr-36">
            <Link href="/" className="group inline-flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 rotate-45 items-center justify-center border border-[var(--text-heading)] shadow-sm transition-colors duration-300 group-hover:border-[var(--accent)]">
                <span className="-rotate-45 font-script text-base text-[var(--text-heading)]">K</span>
              </span>
              <span>
                <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-heading)]">
                  Karutoki Blogs
                </span>
                <span className="block font-script text-lg leading-tight text-[var(--text-muted)]">
                  from the desk of Avni
                </span>
              </span>
            </Link>
            <CancellationMark />
          </div>

          <div className="grid lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* left rail — the note behind the desk. Below the form on small screens. */}
            <aside className="contact-rail order-2 border-t border-[var(--border-color)] px-5 py-6 sm:px-8 sm:py-7 lg:order-1 lg:border-r lg:border-t-0 lg:px-7 lg:py-8">
              <p className="eyebrow">A note from the desk</p>
              <p className="mt-3 text-[1.15rem] italic leading-[1.65] text-[var(--text-muted)]">
                <span className="font-serif">
                  Tell me about a line that stayed with you, a question you can&apos;t put down,
                  or simply how your day is going. There&apos;s no wrong reason to write.
                </span>
              </p>
              <p className="mt-2 text-[2.1rem] leading-none text-[var(--accent)]">
                <span className="font-script">— Avni</span>
              </p>

              <div aria-hidden className="my-5 h-px w-full bg-gradient-to-r from-[var(--border-color)] to-transparent" />

              <p className="eyebrow">Elsewhere</p>
              <ul className="mt-2.5 space-y-0.5">
                {doorways.map(({ label, handle, href, Icon, external, arrow }) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="contact-door group"
                    >
                      <span className="contact-door__icon">
                        <Icon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[var(--text-faint)]">
                          {label}
                        </span>
                        <span className="block truncate font-sans text-[13px] font-medium leading-snug text-[var(--text-muted)] transition-colors duration-300 group-hover:text-[var(--text-heading)]">
                          {handle}
                        </span>
                      </span>
                      <span aria-hidden className="contact-door__arrow font-sans text-[13px] text-[var(--accent)]">
                        {arrow}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <p className="mt-4 flex items-center gap-2 font-sans text-[11px] text-[var(--text-faint)]">
                <span aria-hidden className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                Usually answered within a few days.
              </p>
            </aside>

            {/* right — the letter itself */}
            <div className="order-1 flex px-5 py-7 sm:px-8 sm:py-9 lg:order-2 lg:px-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal>
        <p className="mt-12 text-center text-lg italic text-[var(--text-muted)]">
          <span className="font-serif">Words are better, when they&apos;re shared.</span>
        </p>
      </Reveal>
    </div>
  );
}
