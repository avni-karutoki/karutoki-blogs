"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MotionCard, MotionLink, ScrollReveal } from "./MotionPrimitives";

interface WritingCardProps {
  category: string;
  title: string;
  excerpt?: string | null;
  date?: string;
  readTime?: string;
  href: string;
  coverImage?: string | null;
}

export default function WritingCard({
  category,
  title,
  excerpt,
  date = "August 2026",
  readTime = "3 min read",
  href,
  coverImage,
}: WritingCardProps) {
  return (
    <ScrollReveal variant="fadeUp" className="h-full">
      <MotionCard className="group flex h-full flex-col justify-between p-6 sm:p-8" lift={10}>
        <div>
          {/* Cover Image if available */}
          {coverImage ? (
            <div className="relative mb-7 overflow-hidden rounded-xl border border-[var(--border-color)] aspect-[16/10] hover-lift">
              <motion.div className="absolute inset-0" whileHover={{ scale: 1.05 }} transition={{ duration: 0.5 }}>
                <Image
                  src={coverImage}
                  alt={title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </motion.div>
            </div>
          ) : (
            <div className="mb-7 flex h-40 w-full items-center justify-center rounded-xl border border-[var(--border-pink)] bg-[var(--bg-secondary)] text-center p-4 hover-lift">
              <span className="font-sans text-[11px] font-medium tracking-[0.2em] text-[var(--text-muted)] uppercase">
                {category} JOURNAL
              </span>
            </div>
          )}

          {/* Category Tag */}
          <span className="font-sans text-xs font-semibold tracking-[0.18em] text-[var(--accent-pink)] uppercase">
            {category}
          </span>

          {/* Handwritten Title */}
          <motion.h3
            whileHover={{ x: 4 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="mt-3 font-script text-3xl sm:text-4xl leading-[1.1] text-[var(--text-heading)] group-hover:text-[var(--accent-pink)] transition-colors"
          >
            {title}
          </motion.h3>

          {/* Excerpt */}
          {excerpt && (
            <p className="mt-4 font-serif text-[1.02rem] leading-relaxed text-[var(--text-muted)] line-clamp-3">
              {excerpt}
            </p>
          )}
        </div>

        {/* Meta & Action */}
        <div className="mt-7 border-t border-[var(--border-light)] pt-5">
          <div className="flex items-center justify-between text-xs font-sans text-[var(--text-muted)]">
            <div className="flex items-center gap-3">
              <span>📅 {date}</span>
              <span>•</span>
              <span>🕒 {readTime}</span>
            </div>
          </div>

          <MotionLink
            href={href}
            className="mt-4 inline-flex items-center gap-1 font-sans text-xs font-semibold tracking-wider text-[var(--accent-pink)] transition-all"
            whileHover={{ x: 4 }}
          >
            READ MORE →
          </MotionLink>
        </div>
      </MotionCard>
    </ScrollReveal>
  );
}