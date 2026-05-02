"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { api } from "@/lib/api";
import TaskItem, { type Task } from "./TaskItem";

interface Props {
  assignmentId: string;
  initialTasks: Task[];
  onTasksChange?: (tasks: Task[]) => void;
}

export default function TaskList({ assignmentId, initialTasks, onTasksChange }: Props) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  function updateTasks(next: Task[]) {
    setTasks(next);
    onTasksChange?.(next);
  }
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", start_date: "", due_date: "" });
  const [adding, setAdding] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleUpdate(updated: Task) {
    updateTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
  }

  function handleDelete(id: string) {
    updateTasks(tasks.filter((t) => t.id !== id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = tasks.findIndex((t) => t.id === active.id);
    const newIndex = tasks.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(tasks, oldIndex, newIndex).map((t, i) => ({
      ...t,
      sort_order: i,
    }));
    updateTasks(reordered);

    await api.patch("/api/tasks/reorder", reordered.map((t) => ({ id: t.id, sort_order: t.sort_order })));
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    try {
      const created = await api.post<Task>(`/api/assignments/${assignmentId}/tasks`, {
        ...newTask,
        sort_order: tasks.length,
      });
      updateTasks([...tasks, created]);
      setNewTask({ title: "", description: "", start_date: "", due_date: "" });
      setShowAddForm(false);
    } finally {
      setAdding(false);
    }
  }

  const total = tasks.length;
  const done = tasks.filter((t) => t.is_completed).length;

  return (
    <div>
      {/* Summary */}
      {total > 0 && (
        <p className="mb-3 text-sm text-gray-500">
          {done} of {total} tasks complete
        </p>
      )}

      {/* Sortable list */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <ul className="space-y-3">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      {/* Empty state */}
      {total === 0 && !showAddForm && (
        <p className="text-sm text-gray-400">No tasks yet.</p>
      )}

      {/* Add task form */}
      {showAddForm ? (
        <form onSubmit={handleAddTask} className="mt-4 rounded-lg border border-dashed border-gray-300 p-4 space-y-3">
          <input
            required
            placeholder="Task title *"
            value={newTask.title}
            onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
            className="block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <textarea
            placeholder="Description (optional)"
            value={newTask.description}
            onChange={(e) => setNewTask((p) => ({ ...p, description: e.target.value }))}
            rows={2}
            className="block w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="block text-xs text-gray-400 mb-0.5">Start date (optional)</label>
              <input
                type="date"
                value={newTask.start_date}
                onChange={(e) => setNewTask((p) => ({ ...p, start_date: e.target.value }))}
                className="block rounded border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-0.5">Due date *</label>
              <input
                required
                type="date"
                value={newTask.due_date}
                onChange={(e) => setNewTask((p) => ({ ...p, due_date: e.target.value }))}
                className="block rounded border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={adding}
              className="rounded bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {adding ? "Adding…" : "Add Task"}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded border border-gray-300 px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="mt-4 text-sm font-medium text-brand-600 hover:underline"
        >
          + Add task manually
        </button>
      )}
    </div>
  );
}
