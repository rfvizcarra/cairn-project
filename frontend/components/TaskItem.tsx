"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { api } from "@/lib/api";
import { useToast } from "@/components/Toast";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  due_date: string;
  is_completed: boolean;
  is_ai_generated: boolean;
  sort_order: number;
}

interface Props {
  task: Task;
  onUpdate: (updated: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskItem({ task, onUpdate, onDelete }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: task.title,
    description: task.description ?? "",
    start_date: task.start_date ?? "",
    due_date: task.due_date,
  });
  const [saving, setSaving] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  async function handleToggle() {
    try {
      const updated = await api.put<Task>(`/api/tasks/${task.id}`, {
        is_completed: !task.is_completed,
      });
      onUpdate(updated);
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : "Failed to update task", "error");
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await api.put<Task>(`/api/tasks/${task.id}`, form);
      onUpdate(updated);
      setEditing(false);
      showToast("Task saved", "success");
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : "Failed to save task", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.delete(`/api/tasks/${task.id}`);
      onDelete(task.id);
      showToast("Task deleted", "success");
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : "Failed to delete task", "error");
    }
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-4"
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="mt-0.5 cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        ⠿
      </button>

      {/* Checkbox */}
      <input
        type="checkbox"
        checked={task.is_completed}
        onChange={handleToggle}
        className="mt-1 h-4 w-4 cursor-pointer rounded border-gray-300 text-brand-600 focus:ring-brand-500"
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="space-y-2">
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="block w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              rows={2}
              placeholder="Description (optional)"
              className="block w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <div className="flex gap-2 flex-wrap">
              <div>
                <label className="block text-xs text-gray-400 mb-0.5">Start date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                  className="block rounded border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-0.5">Due date</label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                  className="block rounded border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded bg-brand-600 px-3 py-1 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                onClick={() => { setEditing(false); setForm({ title: task.title, description: task.description ?? "", start_date: task.start_date ?? "", due_date: task.due_date }); }}
                className="rounded border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className={`text-sm font-medium ${task.is_completed ? "line-through text-gray-400" : "text-gray-900"}`}>
              {task.title}
            </p>
            {task.description && (
              <p className="mt-0.5 text-xs text-gray-500">{task.description}</p>
            )}
            <p className="mt-1 text-xs text-gray-400">
              {task.start_date && <>Start {new Date(task.start_date + "T00:00:00").toLocaleDateString()} · </>}Due {new Date(task.due_date + "T00:00:00").toLocaleDateString()}
            </p>
          </>
        )}
      </div>

      {/* Actions */}
      {!editing && (
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => setEditing(true)}
            className="rounded px-2 py-1 text-xs text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="rounded px-2 py-1 text-xs text-red-400 hover:bg-red-50 hover:text-red-600"
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}
