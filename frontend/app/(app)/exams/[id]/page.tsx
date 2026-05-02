"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import Spinner from "@/components/Spinner";

interface Exam {
  id: string;
  title: string;
  subject: string;
  exam_date: string;
  location: string | null;
  description: string | null;
  status: string;
}

export default function ExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router  = useRouter();
  const [exam,            setExam]            = useState<Exam | null>(null);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting,        setDeleting]        = useState(false);
  const [togglingStatus,  setTogglingStatus]  = useState(false);

  useEffect(() => {
    api.get<Exam>(`/api/exams/${id}`)
      .then(setExam)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleToggleStatus() {
    if (!exam) return;
    setTogglingStatus(true);
    try {
      const updated = await api.put<Exam>(`/api/exams/${id}`, {
        status: exam.status === "upcoming" ? "completed" : "upcoming",
      });
      setExam(updated);
    } finally {
      setTogglingStatus(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/api/exams/${id}`);
      router.push("/exams");
    } catch {
      setDeleting(false);
    }
  }

  if (loading) return <Spinner />;
  if (error)   return <p className="text-sm text-err-tx">{error}</p>;
  if (!exam)   return null;

  const examDate = new Date(exam.exam_date + "T00:00:00");
  const isOverdue = exam.status === "upcoming" && examDate < new Date(new Date().toDateString());

  return (
    <div className="mx-auto max-w-xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
            {exam.title}
          </h1>
          <p className="mt-1 text-sm text-dim">{exam.subject}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href={`/exams/${id}/edit`}
            className="rounded-lg border border-wire px-3 py-1.5 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink"
          >
            Edit
          </Link>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Details card */}
      <div className="mt-6 space-y-4 rounded-xl border border-wire bg-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-dim">Exam Date</p>
            <p className={`mt-1 text-lg font-semibold ${isOverdue ? "text-err-tx" : "text-ink"}`}>
              {examDate.toLocaleDateString("en-US", {
                weekday: "long", year: "numeric", month: "long", day: "numeric",
              })}
            </p>
            {isOverdue && <p className="text-xs text-err-tx">This exam date has passed</p>}
          </div>
          <button
            onClick={handleToggleStatus}
            disabled={togglingStatus}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-opacity disabled:opacity-50 ${
              exam.status === "completed"
                ? "bg-green-50 text-green-700 hover:opacity-80"
                : "bg-tint text-gold hover:opacity-80"
            }`}
          >
            {togglingStatus ? "…" : exam.status === "completed" ? "✓ Completed" : "Mark complete"}
          </button>
        </div>

        {exam.location && (
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-dim">Location</p>
            <p className="mt-1 text-sm text-ink">{exam.location}</p>
          </div>
        )}

        {exam.description && (
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-dim">Notes</p>
            <p className="mt-1 text-sm text-ink">{exam.description}</p>
          </div>
        )}
      </div>

      {/* Delete modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-2xl border border-wire bg-surface p-6 shadow-xl">
            <h3 className="text-base font-semibold text-ink">Delete exam?</h3>
            <p className="mt-2 text-sm text-dim">
              This will permanently delete{" "}
              <strong className="text-ink">{exam.title}</strong>. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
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
