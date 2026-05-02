"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { SkeletonCard } from "@/components/Skeleton";

interface Exam {
  id: string;
  title: string;
  subject: string;
  exam_date: string;
  location: string | null;
  status: string;
}

function fmt(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });
}

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Exam[]>("/api/exams")
      .then(setExams)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const upcoming = exams.filter((e) => e.status === "upcoming");
  const completed = exams.filter((e) => e.status === "completed");

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
          Exams &amp; Tests
        </h1>
        <Link
          href="/exams/new"
          className="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
        >
          + Add Exam
        </Link>
      </div>

      {loading && (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      )}
      {error && <p className="mt-8 text-sm text-red-600">{error}</p>}

      {!loading && !error && exams.length === 0 && (
        <div className="mt-16 rounded-xl border border-dashed border-wire py-16 text-center">
          <p className="text-dim">No exams or tests added yet.</p>
          <Link
            href="/exams/new"
            className="mt-4 inline-block rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
          >
            Add your first exam
          </Link>
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-dim">
            Upcoming
          </h2>
          <div className="overflow-hidden rounded-lg">
            {upcoming.map((exam) => <ExamRow key={exam.id} exam={exam} />)}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-dim">
            Completed
          </h2>
          <div className="overflow-hidden rounded-lg">
            {completed.map((exam) => <ExamRow key={exam.id} exam={exam} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function ExamRow({ exam }: { exam: Exam }) {
  const isOverdue =
    exam.status === "upcoming" &&
    new Date(exam.exam_date + "T00:00:00") < new Date(new Date().toDateString());

  return (
    <Link
      href={`/exams/${exam.id}`}
      className="flex items-center justify-between border-b border-wire bg-surface px-4 py-3.5 last:border-b-0 hover:bg-lift transition-colors"
      style={{ borderLeft: "3px solid var(--accent)" }}
    >
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-tint px-2 py-0.5 text-[10px] font-medium text-gold">
            EXAM
          </span>
          <h3 className="text-sm font-medium text-ink">{exam.title}</h3>
        </div>
        <p className="mt-0.5 text-xs text-dim">{exam.subject}</p>
        {exam.location && <p className="mt-0.5 text-xs text-dim">{exam.location}</p>}
      </div>
      <div className="ml-4 shrink-0 text-right">
        <p className={`text-sm font-medium ${isOverdue ? "text-err-tx" : "text-ink"}`}>
          {fmt(exam.exam_date)}
        </p>
        <span className={`text-[11px] ${
          exam.status === "completed" ? "text-green-600"
          : isOverdue ? "text-err-tx"
          : "text-gold"
        }`}>
          {exam.status === "completed" ? "Completed" : isOverdue ? "Past" : "Upcoming"}
        </span>
      </div>
    </Link>
  );
}
