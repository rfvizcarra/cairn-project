"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import AssignmentCard from "@/components/AssignmentCard";
import { SkeletonCard } from "@/components/Skeleton";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  due_date: string;
  status: string;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);

  useEffect(() => {
    api.get<Assignment[]>("/api/assignments")
      .then(setAssignments)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
          Assignments
        </h1>
        <Link
          href="/assignments/new"
          className="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
        >
          + Add Assignment
        </Link>
      </div>

      {loading && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      )}
      {error && <p className="mt-8 text-sm text-err-tx">{error}</p>}

      {!loading && !error && assignments.length === 0 && (
        <div className="mt-16 rounded-xl border border-dashed border-wire py-16 text-center">
          <p className="text-dim">No assignments yet.</p>
          <Link
            href="/assignments/new"
            className="mt-4 inline-block rounded-lg bg-gold px-4 py-2 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88"
          >
            Add your first assignment
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assignments.map((a) => (
          <AssignmentCard key={a.id} assignment={a} />
        ))}
      </div>
    </div>
  );
}
