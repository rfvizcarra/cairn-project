"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

const inputCls =
  "mt-1.5 block w-full rounded-lg border border-wire bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-dim focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold";

export default function NewExamPage() {
  const router = useRouter();
  const [form,    setForm]    = useState({ title: "", subject: "", exam_date: "", location: "", description: "" });
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const exam = await api.post<{ id: string }>("/api/exams", form);
      router.push(`/exams/${exam.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
        New Exam / Test
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {error && (
          <div className="rounded-lg bg-err-bg px-4 py-3 text-sm text-err-tx">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-ink">Title *</label>
          <input name="title" required value={form.title} onChange={handleChange}
            placeholder="e.g. Midterm Exam, Quiz 3"
            className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">Subject / Course *</label>
          <input name="subject" required value={form.subject} onChange={handleChange}
            className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">Exam Date *</label>
          <input name="exam_date" type="date" required value={form.exam_date} onChange={handleChange}
            className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">
            Location <span className="text-dim">(optional — room, building)</span>
          </label>
          <input name="location" value={form.location} onChange={handleChange}
            placeholder="e.g. Room 204, Science Building"
            className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">
            Notes <span className="text-dim">(optional)</span>
          </label>
          <textarea name="description" rows={3} value={form.description} onChange={handleChange}
            placeholder="Topics covered, materials allowed, etc."
            className={inputCls} />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="rounded-lg bg-gold px-5 py-2.5 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88 disabled:opacity-50">
            {loading ? "Saving…" : "Add Exam"}
          </button>
          <button type="button" onClick={() => router.back()}
            className="rounded-lg border border-wire px-5 py-2.5 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
