"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

const inputCls =
  "mt-1.5 block w-full rounded-lg border border-wire bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-dim focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold";

export default function NewAssignmentPage() {
  const router  = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form,     setForm]     = useState({ title: "", subject: "", start_date: "", due_date: "", description: "" });
  const [fileName, setFileName] = useState<string | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileName(e.target.files?.[0]?.name ?? null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title",       form.title);
      fd.append("subject",     form.subject);
      fd.append("start_date",  form.start_date);
      fd.append("due_date",    form.due_date);
      fd.append("description", form.description);
      if (fileRef.current?.files?.[0]) fd.append("brief", fileRef.current.files[0]);

      const assignment = await api.postForm<{ id: string }>("/api/assignments", fd);
      router.push(`/assignments/${assignment.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-ink">
        New Assignment
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {error && (
          <div className="rounded-lg bg-err-bg px-4 py-3 text-sm text-err-tx">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-ink">Title *</label>
          <input name="title" required value={form.title} onChange={handleChange}
            className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">Subject / Course *</label>
          <input name="subject" required value={form.subject} onChange={handleChange}
            className={inputCls} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink">Start Date *</label>
            <input name="start_date" type="date" required value={form.start_date} onChange={handleChange}
              className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink">Due Date *</label>
            <input name="due_date" type="date" required value={form.due_date} onChange={handleChange}
              className={inputCls} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">
            Description <span className="text-dim">(optional)</span>
          </label>
          <textarea name="description" rows={4} value={form.description} onChange={handleChange}
            placeholder="Describe the assignment…"
            className={inputCls} />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">
            Upload Brief <span className="text-dim">(optional — PDF or Word, max 10 MB)</span>
          </label>
          <div className="mt-1.5 flex items-center gap-3">
            <label className="cursor-pointer rounded-lg border border-wire px-4 py-2 text-sm font-medium text-dim transition-colors hover:bg-lift hover:text-ink">
              Choose file
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx"
                onChange={handleFileChange} className="sr-only" />
            </label>
            <span className="text-sm text-dim">{fileName ?? "No file chosen"}</span>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="rounded-lg bg-gold px-5 py-2.5 text-sm font-medium text-[#FFF8ED] transition-opacity hover:opacity-88 disabled:opacity-50">
            {loading ? "Creating & generating plan…" : "Create Assignment"}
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
