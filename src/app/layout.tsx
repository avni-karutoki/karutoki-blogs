import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SearchProvider } from "@/components/SearchContext";
import SearchOverlay from "@/components/SearchOverlay";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import CursorDog from "@/components/CursorDog";
import IntroSplash from "@/components/IntroSplash";
import MusicRope from "@/components/MusicRope";
import GlowCursorLayer from "@/components/GlowCursorLayer";
import AnnouncementBar from "@/components/AnnouncementBar";
import { Analytics } from "@vercel/analytics/next";

/* Fonts are self-hosted from ./fonts (latin subsets, variable) instead of
   fetched from Google Fonts at build time. next/font/google has an open
   Turbopack regression in Next 16.3.x that intermittently fails Vercel builds
   with "Module not found: [next]/internal/font/google/*.module.css". */

/* Calligraphy - HEADINGS ONLY */
const caveat = localFont({
  src: "./fonts/caveat-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-caveat",
  display: "swap",
  preload: true,
});

/* Serif - quotes / excerpts / long-form accents */
const cormorant = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond-latin.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-latin-italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

/* Sans - body text & UI */
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 600",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://karutoki-blogs.vercel.app"),
  title: "Karutoki Blogs",
  description:
    "Poems, stories, and pieces of me, tucked between the lines. Words for the things left unsaid — by Avni Goel aka Karutoki.",
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    /* light == Coffeehouse Ink (the first-visit default), dark == Jelly Drift */
    { media: "(prefers-color-scheme: light)", color: "#e9dcc7" },
    { media: "(prefers-color-scheme: dark)", color: "#12182a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="coffee" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head />
      <body
        className={`${caveat.variable} ${cormorant.variable} ${inter.variable} font-sans antialiased`}
      >
        {/* Theme init must run before hydration to avoid a theme flash. Kept as
            an external file: React 19 warns on any <script> rendered inside a
            component (inline Script content included) — a src-based script is
            injected by next/script outside the React render path. */}
        <Script id="karutoki-theme-init" src="/theme-init.js" strategy="beforeInteractive" />
        <ThemeProvider>
          <SearchProvider>
            <div className="vignette-veil" aria-hidden />
            <IntroSplash />
            <ScrollProgressBar />
            <AnnouncementBar />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--text-heading)] focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:text-[var(--bg-primary)]"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main-content" className="min-h-[72vh]">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
            <SearchOverlay />
            <ScrollToTop />
            <MusicRope />
            <CursorDog />
            {/* React Bits Glow Cursor — a themed light/ink trail behind the page */}
            <GlowCursorLayer />
          </SearchProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
