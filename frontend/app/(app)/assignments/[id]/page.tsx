"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import ProgressBar from "@/components/ProgressBar";
import TaskList from "@/components/TaskList";
import { type Task } from "@/components/TaskItem";
import Spinner from "@/components/Spinner";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  due_date: string;
  description: string | null;
  status: string;
  brief_url: string | null;
  tasks: Task[];
  start_date?: string | null;
}

export default function AssignmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router  = useRouter();
  const [assignment,   setAssignment]   = useState<Assignment | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState<string | null>(null);
  const [deleting,     setDeleting]     = useState(false);
  const [showDelete,   setShowDelete]   = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [liveTasks,    setLiveTasks]    = useState<Task[]>([]);

  useEffect(() => {
    api.get<Assignment>(`/api/assignments/${id}`)
      .then((a) => { setAssignment(a); setLiveTasks(a.tasks); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleRegenerate() {
    if (!confirm("Replace all AI-generated tasks with a new plan? Manually added tasks will be kept.")) return;
    setRegenerating(true);
    try {
      const result = await api.post<{ tasks: Task[] }>(`/api/assignments/${id}/generate-plan`, {});
      const merged = [...result.tasks, ...liveTasks.filter((t) => !t.is_ai_generated)];
      setAssignment((prev) => prev ? { ...prev, tasks: merged } : prev);
      setLiveTasks(merged);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Failed to regenerate plan");
    } finally {
      setRegenerating(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/api/assignments/${id}`);
      router.push("/assignments");
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Failed to delete");
      setDeleting(false);
    }
  }

  if (loading)     return <Spinner />;
  if (error)       return <p className="text-sm text-err-tx">{error}</p>;
  if (!assignment) return null;

  const total = liveTasks.length;
  const done  = liveTasks.filter((t) => t.is_completed).length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  const fmtDate = (d: string) =>
    new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
            {assignment.title}
          </h1>
          <p className="mt-1 text-sm text-dim">{assignment.subject}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href={`/assignments/${id}/edit`}
            className="rounded-lg border border-wire px-3 py-1.5 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink"
          >
            Edit
          </Link>
          <button
            onClick={() => setShowDelete(true)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-dim">
        {assignment.start_date && (
          <span>Start: <strong className="text-ink">{fmtDate(assignment.start_date)}</strong></span>
        )}
        <span>Due: <strong className="text-ink">{fmtDate(assignment.due_date)}</strong></span>
        <span>Status: <strong className="text-ink capitalize">{assignment.status}</strong></span>
      </div>

      {assignment.description && (
        <p className="mt-3 text-sm text-dim">{assignment.description}</p>
      )}

      {assignment.brief_url && (
        <a
          href={assignment.brief_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 text-sm text-gold hover:underline"
        >
          View brief ↗
        </a>
      )}

      {/* Progress */}
      {total > 0 && (
        <div className="mt-6">
          <div className="mb-1.5 flex justify-between text-xs text-dim">
            <span>{done} of {total} tasks complete</span>
            <span>{pct}%</span>
          </div>
          <ProgressBar value={pct} />
        </div>
      )}

      {/* Tasks */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-ink">Tasks</h2>
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="rounded-lg border border-wire px-3 py-1.5 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink disabled:opacity-50"
          >
            {regenerating ? "Generating…" : "Regenerate Plan"}
          </button>
        </div>

        {regenerating ? (
          <p className="text-sm text-dim">Generating your task plan…</p>
        ) : (
          <TaskList assignmentId={id} initialTasks={assignment.tasks} onTasksChange={setLiveTasks} />
        )}
      </div>

      {/* Delete modal */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-2xl border border-wire bg-surface p-6 shadow-xl">
            <h3 className="text-base font-semibold text-ink">Delete assignment?</h3>
            <p className="mt-2 text-sm text-dim">
              This will permanently delete <strong className="text-ink">{assignment.title}</strong> and
              all its tasks. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowDelete(false)}
                className="rounded-lg border border-wire px-4 py-2 text-sm font-medium text-dim transition-colors hover:bg-lift"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-88 disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
