"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const features = [
  {
    icon: "📝",
    title: "Assignment tracking",
    desc: "Add assignments with subjects, due dates, and file attachments. Monitor status at a glance.",
  },
  {
    icon: "✅",
    title: "AI task planning",
    desc: "AI breaks every assignment into manageable steps with suggested start and due dates.",
  },
  {
    icon: "📅",
    title: "Exam tracker",
    desc: "Log upcoming tests, get overdue alerts, and mark them complete when done.",
  },
  {
    icon: "📆",
    title: "Calendar view",
    desc: "See all deadlines, tasks, and exams on one unified calendar. No surprises.",
  },
];

const steps = [
  {
    title: "Add an assignment",
    desc: "Enter the title, subject, due date, and optionally upload a brief or rubric.",
  },
  {
    title: "Get an AI plan",
    desc: "Cairn instantly generates a step-by-step task breakdown with smart suggested dates.",
  },
  {
    title: "Stay on track",
    desc: "Check off tasks, monitor progress, and never miss a deadline again.",
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink font-sans">

      {/* ── Nav ──────────────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
          scrolled
            ? "bg-white/90 backdrop-blur-[12px] shadow-sm"
            : "bg-surface"
        } border-b border-wire`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <span className="font-display text-xl font-semibold text-ink">
            Cairn<span className="text-gold">.</span>
          </span>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-wire px-4 py-2 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-90"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="px-4 pb-24 pt-36">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[rgba(184,134,42,0.2)] bg-tint px-4 py-1.5 text-sm text-gold">
            <span aria-hidden>✦</span>
            <span>Academic planner for busy students</span>
          </div>

          {/* H1 */}
          <h1 className="mb-6 font-display text-[clamp(2.4rem,5vw,3.6rem)] font-semibold leading-tight text-ink">
            Manage your workload,
            <br />
            not your <em className="italic text-gold">stress</em>
          </h1>

          {/* Sub */}
          <p className="mx-auto mb-10 max-w-xl text-lg font-light leading-relaxed text-dim">
            Track assignments, break work into tasks, and stay ahead of every
            exam — all from one clean dashboard.
          </p>

          {/* CTAs */}
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="rounded-lg bg-gold px-7 py-3 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
            >
              Start for free →
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-wire px-7 py-3 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features 2×2 ─────────────────────────────────────────────── */}
      <section className="border-t border-wire px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-14 text-center text-2xl font-semibold text-ink">
            Everything you need to stay on track
          </h2>
          <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-wire sm:grid-cols-2">
            {features.map((f, i) => {
              const isRight  = i % 2 === 1;
              const isBottom = i >= 2;
              return (
                <div
                  key={i}
                  className={[
                    "bg-surface p-8",
                    !isRight  ? "sm:border-r border-wire" : "",
                    !isBottom ? "border-b border-wire"    : "",
                  ].join(" ")}
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-tint text-lg">
                    {f.icon}
                  </div>
                  <h3 className="mb-2 text-sm font-medium text-ink">{f.title}</h3>
                  <p className="text-sm font-light leading-relaxed text-dim">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section className="bg-lift px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-16 text-center text-2xl font-semibold text-ink">
            How it works
          </h2>
          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={i} className="text-center">
                <div className="mb-3 font-display text-7xl font-semibold leading-none text-wire">
                  {i + 1}
                </div>
                <h3 className="mb-2 text-sm font-medium text-ink">{s.title}</h3>
                <p className="text-sm font-light leading-relaxed text-dim">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ───────────────────────────────────────────────── */}
      <section className="bg-lift px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 font-display text-3xl font-semibold text-ink">
            Ready to get organised?
          </h2>
          <p className="mb-8 font-light text-dim">
            Join students who use Cairn to stay on top of their studies.
          </p>
          <Link
            href="/register"
            className="inline-block rounded-lg bg-gold px-8 py-3 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
          >
            Start for free →
          </Link>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="border-t border-wire bg-surface px-4 py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-display font-semibold text-ink">
            Cairn<span className="text-gold">.</span>
          </span>
          <p className="text-sm text-dim">Built for students, by students.</p>
        </div>
      </footer>
    </div>
  );
}
