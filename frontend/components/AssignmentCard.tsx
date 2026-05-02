"use client";

import Link from "next/link";
import ProgressBar from "./ProgressBar";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  due_date: string;
  status: string;
  total_tasks?: number;
  completed_tasks?: number;
}

export default function AssignmentCard({ assignment }: { assignment: Assignment }) {
  const total = assignment.total_tasks ?? 0;
  const done  = assignment.completed_tasks ?? 0;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  const isOverdue =
    assignment.status === "active" &&
    new Date(assignment.due_date + "T00:00:00") < new Date(new Date().toDateString());

  const dueLabel = new Date(assignment.due_date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day:   "numeric",
    year:  "numeric",
  });

  return (
    <Link
      href={`/assignments/${assignment.id}`}
      className="block rounded-xl border border-wire bg-surface p-6 transition-colors hover:bg-lift"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium text-ink">{assignment.title}</h3>
          <p className="mt-0.5 truncate text-sm text-dim">{assignment.subject}</p>
        </div>

        {/* Status badge */}
        {assignment.status === "completed" ? (
          <span className="shrink-0 rounded-lg bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 border border-green-200">
            completed
          </span>
        ) : assignment.status === "archived" ? (
          <span className="shrink-0 rounded-lg bg-lift px-2.5 py-0.5 text-xs font-medium text-dim border border-wire">
            archived
          </span>
        ) : isOverdue ? (
          <span className="shrink-0 rounded-lg bg-err-bg px-2.5 py-0.5 text-xs font-medium text-err-tx border border-err-bd">
            overdue
          </span>
        ) : (
          <span className="shrink-0 rounded-lg bg-tint px-2.5 py-0.5 text-xs font-medium text-gold border border-[rgba(184,134,42,0.2)]">
            active
          </span>
        )}
      </div>

      <p className={`mt-3 text-xs ${isOverdue ? "font-medium text-err-tx" : "text-dim"}`}>
        Due {dueLabel}
      </p>

      {total > 0 ? (
        <div className="mt-3">
          <ProgressBar value={pct} />
          <p className="mt-1.5 text-[11px] font-light text-dim">{done} of {total} tasks done</p>
        </div>
      ) : (
        <p className="mt-3 text-xs text-dim">No tasks yet</p>
      )}
    </Link>
  );
}
