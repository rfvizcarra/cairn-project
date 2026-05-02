"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import ProgressBar from "@/components/ProgressBar";
import Spinner from "@/components/Spinner";

interface AssignmentProgress {
  id: string;
  title: string;
  subject: string;
  due_date: string;
  status: string;
  total_tasks: number;
  completed_tasks: number;
  percent: number;
}

interface TaskSummary {
  id: string;
  assignment_id: string;
  assignment_title: string;
  title: string;
  due_date: string;
  is_completed: boolean;
}

interface ExamSummary {
  id: string;
  title: string;
  subject: string;
  exam_date: string;
  location: string | null;
}

interface DashboardData {
  assignment_progress: AssignmentProgress[];
  upcoming_tasks: TaskSummary[];
  overdue_tasks: TaskSummary[];
  upcoming_exams: ExamSummary[];
}

function fmt(dateStr: string) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day:   "numeric",
  });
}

/* ── Shared row label ──────────────────────────────────────────────── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 text-[11px] font-medium uppercase tracking-[0.06em] text-dim">
      {children}
    </h2>
  );
}

export default function DashboardPage() {
  const [data,    setData]    = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    api.get<DashboardData>("/api/dashboard")
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error)   return <p className="text-sm text-err-tx">{error}</p>;
  if (!data)   return null;

  const { assignment_progress, upcoming_tasks, overdue_tasks, upcoming_exams } = data;
  const isEmpty = assignment_progress.length === 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
          Dashboard
        </h1>
        <Link
          href="/assignments/new"
          className="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
        >
          + Add Assignment
        </Link>
      </div>

      {isEmpty && (
        <div className="rounded-xl border border-dashed border-wire py-16 text-center">
          <p className="text-dim">No assignments yet.</p>
          <Link
            href="/assignments/new"
            className="mt-4 inline-block rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
          >
            Add your first assignment
          </Link>
        </div>
      )}

      {/* ── Overdue ────────────────────────────────────────────────── */}
      {overdue_tasks.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <SectionLabel>Overdue</SectionLabel>
            <span className="rounded-[100px] border border-err-bd bg-err-bg px-2 py-0.5 text-[11px] font-medium text-err-tx">
              {overdue_tasks.length}
            </span>
          </div>
          <div className="overflow-hidden rounded-lg">
            {overdue_tasks.map((t) => (
              <Link
                key={t.id}
                href={`/assignments/${t.assignment_id}`}
                className="flex items-center justify-between border-b border-err-bd bg-err-bg px-4 py-3 last:border-b-0 hover:brightness-[0.97] transition-[filter]"
                style={{ borderLeft: "3px solid var(--danger-text)" }}
              >
                <div>
                  <p className="text-sm font-medium text-ink">{t.title}</p>
                  <p className="text-xs text-err-tx">{t.assignment_title}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-err-tx">
                  Was due {fmt(t.due_date)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Upcoming exams ─────────────────────────────────────────── */}
      {upcoming_exams?.length > 0 && (
        <section>
          <SectionLabel>Upcoming exams</SectionLabel>
          <div className="overflow-hidden rounded-lg">
            {upcoming_exams.map((exam) => (
              <Link
                key={exam.id}
                href={`/exams/${exam.id}`}
                className="flex items-center justify-between border-b border-wire bg-surface px-4 py-3 last:border-b-0 hover:bg-lift transition-colors"
                style={{ borderLeft: "3px solid var(--accent)" }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-tint px-2 py-0.5 text-[10px] font-medium text-gold">
                      EXAM
                    </span>
                    <p className="text-sm font-medium text-ink">{exam.title}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-dim">{exam.subject}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-dim">
                  {fmt(exam.exam_date)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Upcoming tasks ─────────────────────────────────────────── */}
      {upcoming_tasks.length > 0 && (
        <section>
          <SectionLabel>Upcoming tasks</SectionLabel>
          <div className="overflow-hidden rounded-lg">
            {upcoming_tasks.map((t) => (
              <Link
                key={t.id}
                href={`/assignments/${t.assignment_id}`}
                className="flex items-center justify-between border-b border-wire bg-surface px-4 py-3 last:border-b-0 hover:bg-lift transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{t.title}</p>
                  <p className="text-xs text-dim">{t.assignment_title}</p>
                </div>
                <span className="shrink-0 text-xs text-dim">
                  Due {fmt(t.due_date)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Assignment progress ────────────────────────────────────── */}
      {assignment_progress.length > 0 && (
        <section>
          <SectionLabel>Assignments</SectionLabel>
          <div className="space-y-3">
            {assignment_progress.map((a) => (
              <Link
                key={a.id}
                href={`/assignments/${a.id}`}
                className="block rounded-xl border border-wire bg-surface px-5 py-4 transition-colors hover:bg-lift"
              >
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{a.title}</p>
                    <p className="text-xs text-dim">{a.subject} · Due {fmt(a.due_date)}</p>
                  </div>
                  <span className="shrink-0 text-sm text-dim">
                    {a.completed_tasks}/{a.total_tasks}
                  </span>
                </div>
                <ProgressBar value={a.percent} />
                <p className="mt-1.5 text-[11px] font-light text-dim">{a.percent}% complete</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
