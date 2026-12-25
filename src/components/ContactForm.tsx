"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "done" | "error";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: FormState = { name: "", email: "", subject: "", message: "" };

/** Quick chips that pre-fill the subject line. */
const SUBJECT_CHIPS: Array<{ label: string; subject: string }> = [
  { label: "Just hello", subject: "Hello, Karutoki!" },
  { label: "About a writing", subject: "About one of your writings" },
  { label: "Working together", subject: "A collaboration idea" },
  { label: "Something heavy", subject: "Something I needed to get off my chest" },
];

export default function ContactForm({ className = "" }: { className?: string }) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [status, setStatus] = useState<Status>("idle");

  function update(field: keyof FormState) {
    return (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((f) => ({ ...f, [field]: value }));
      if (status === "error") setStatus("idle");
    };
  }

  function applyChip(subject: string) {
    setForm((f) => ({ ...f, subject }));
    if (status === "error") setStatus("idle");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("contact_messages").insert({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        subject: form.subject.trim() || "New message from Karutoki",
        message: form.message.trim(),
      });
      if (error) throw error;
      setStatus("done");
      setForm(EMPTY_FORM);
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className={`contact-sealed flex min-h-[440px] w-full flex-1 flex-col items-center justify-center px-2 py-10 text-center sm:px-6 ${className}`}>
        {/* the wax seal, stamped down as the card arrives */}
        <div className="contact-seal" aria-hidden>
          <span className="contact-seal__glyph">✦</span>
        </div>
        <p className="mt-7 font-sans text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
          Delivered to the desk
        </p>
        <h2 className="mt-2 text-[2.7rem] leading-none">Sealed &amp; sent.</h2>
        <p className="mt-3 max-w-sm text-lg italic leading-relaxed text-[var(--text-muted)]">
          <span className="font-serif">
            Your letter is on its way to my desk. I&apos;ll write back soon — until then,
            thank you for trusting me with your words.
          </span>
        </p>
        <p className="contact-postmark mt-5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.25em] text-[var(--text-muted)]">
          Received · {new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" })}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="btn-ink mt-7"
        >
          Write another
        </button>
      </div>
    );
  }

  const activeChip = SUBJECT_CHIPS.find((c) => c.subject === form.subject);

  return (
    <form onSubmit={handleSubmit} className={`pen-form w-full space-y-6 ${className}`}>
      <div>
        <p className="eyebrow">Your letter</p>
        <h2 className="mt-1 text-[2.05rem]">Put it in writing.</h2>
        <p className="mt-1.5 text-[1.05rem] italic leading-snug text-[var(--text-muted)]">
          <span className="font-serif">A few honest lines are plenty.</span>
        </p>
      </div>

      <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="contact-label">Name</label>
          <input
            id="contact-name"
            name="name"
            required
            autoComplete="name"
            value={form.name}
            onChange={update("name")}
            placeholder="Your name"
            className="field-underline mt-1 font-sans"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="contact-label">Email</label>
          <input
            id="contact-email"
            name="email"
            required
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            placeholder="you@example.com"
            className="field-underline mt-1 font-sans"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="contact-label">What&apos;s this about?</label>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SUBJECT_CHIPS.map((chip) => {
            const active = activeChip?.subject === chip.subject;
            return (
              <button
                key={chip.label}
                type="button"
                aria-pressed={active}
                onClick={() => applyChip(chip.subject)}
                className={`contact-chip ${active ? "contact-chip--active" : ""}`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
        <input
          id="contact-subject"
          name="subject"
          value={form.subject}
          onChange={update("subject")}
          placeholder="…or write your own subject"
          className="field-underline mt-3 font-sans"
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="contact-message" className="contact-label">Message</label>
          <span className="font-serif text-[13px] italic text-[var(--text-faint)]">however it comes out</span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          value={form.message}
          onChange={update("message")}
          placeholder="Write what you couldn't say out loud…"
          className="field-box contact-message mt-2 font-serif text-[1.05rem] leading-relaxed"
        />
      </div>

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] italic text-[var(--text-muted)]">
          <span className="font-serif">No account, no noise — just a note.</span>
        </p>
        <button type="submit" disabled={status === "loading"} className="btn-ink group w-full justify-center sm:w-auto">
          {status === "loading" ? (
            "Sealing the envelope…"
          ) : (
            <>
              Seal &amp; send
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </>
          )}
        </button>
      </div>

      {status === "error" && (
        <p role="alert" aria-live="polite" className="pen-shake contact-error flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 font-sans text-[13px] leading-relaxed">
          <span aria-hidden className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-semibold">
            !
          </span>
          <span>The letter wouldn&apos;t leave — please try again in a moment.</span>
        </p>
      )}
    </form>
  );
}
