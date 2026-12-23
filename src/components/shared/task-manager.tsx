
"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  Plus,
  X,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useTasks, type TaskStatus } from "@/hooks/use-tasks";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function TaskManager() {
  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
  } = useTasks();

  const [isOpen, setIsOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Learning");
  const [date, setDate] = useState(getTodayDate());
  const [time, setTime] = useState("09:00");
  const [priority, setPriority] = useState("Medium");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isSaving, setIsSaving] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  function resetForm() {
    setTitle("");
    setCategory("Learning");
    setDate(getTodayDate());
    setTime("09:00");
    setPriority("Medium");
    setEditingTaskId(null);
  }

  function openCreateDialog() {
    resetForm();
    setActionError("");
    setIsOpen(true);
  }

  function openEditDialog(task: (typeof tasks)[number]) {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setCategory(task.category);
    setDate(task.date || getTodayDate());
    setTime(task.time || "09:00");
    setPriority(task.priority);
    setActionError("");
    setIsOpen(true);
  }

  async function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    setIsSaving(true);
    setActionError("");

    const isEditing = Boolean(editingTaskId);

    try {
      const taskData = {
        title: title.trim(),
        category,
        date,
        time,
        priority: priority as "Low" | "Medium" | "High",
      };

      if (editingTaskId) {
        await updateTask(editingTaskId, taskData);
        toast.success("Task updated successfully", {
          description: `"${taskData.title}" has been updated.`,
        });
      } else {
        await createTask({
          ...taskData,
          status: "todo",
        });
        toast.success("Task created successfully", {
          description: `"${taskData.title}" has been added to your workspace.`,
        });
      }

      resetForm();
      setIsOpen(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save the task.";

      setActionError(message);
      toast.error(isEditing ? "Could not update task" : "Could not create task", {
        description: message,
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTask(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setDeletingTaskId(id);
    setActionError("");

    const task = tasks.find((item) => item.id === id);

    try {
      await deleteTask(id);
      toast.success("Task deleted successfully", {
        description: task ? `"${task.title}" has been deleted.` : undefined,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete the task.";

      setActionError(message);
      toast.error("Could not delete task", {
        description: message,
      });
    } finally {
      setDeletingTaskId(null);
    }
  }

  async function updateStatus(id: string, status: TaskStatus) {
    setUpdatingTaskId(id);
    setActionError("");

    const task = tasks.find((item) => item.id === id);

    try {
      await updateTask(id, { status });

      toast.success("Task status updated", {
        description: task
          ? `"${task.title}" moved to ${
              status === "todo"
                ? "To do"
                : status === "progress"
                  ? "In progress"
                  : "Completed"
            }.`
          : "Your task status has been changed.",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not update task status.";

      setActionError(message);
      toast.error("Could not update task", {
        description: message,
      });
    } finally {
      setUpdatingTaskId(null);
    }
  }

  function formatTime(value: string) {
    if (!value) return "No time";

    const [hours, minutes] = value.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${suffix}`;
  }

  const filteredTasks = tasks
    .filter((task) =>
      task.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter(
      (task) =>
        categoryFilter === "All" || task.category === categoryFilter
    )
    .filter(
      (task) =>
        priorityFilter === "All" || task.priority === priorityFilter
    )
    .filter(
      (task) => statusFilter === "All" || task.status === statusFilter
    );

  return (
    <>
      <button
        type="button"
        onClick={openCreateDialog}
        className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/30 active:translate-y-0 active:scale-95"
      >
        <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20 transition-transform duration-300 group-hover:rotate-90">
          <Plus size={18} strokeWidth={2.5} />
        </span>

        <span className="relative flex flex-col items-start">
          <span>Create a new task</span>
          <span className="text-[10px] font-normal text-white/70">
            Plan your next achievement
          </span>
        </span>

        <ArrowRight
          size={17}
          className="relative ml-1 transition-transform duration-300 group-hover:translate-x-1"
        />
      </button>

      <div className="rounded-xl border border-border bg-card p-5 xl:col-span-2">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Your tasks</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your productivity overview
            </p>
          </div>

          <Link
            href="/today"
            className="text-sm text-primary hover:underline"
          >
            View all <ArrowRight size={14} className="inline" />
          </Link>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="relative sm:col-span-2">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="All">All categories</option>
            <option value="Learning">Learning</option>
            <option value="Coding">Coding</option>
            <option value="Projects">Projects</option>
            <option value="Revision">Revision</option>
            <option value="Personal">Personal</option>
            <option value="Other">Other</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="All">All priorities</option>
            <option value="Low">Low priority</option>
            <option value="Medium">Medium priority</option>
            <option value="High">High priority</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary sm:col-span-2"
          >
            <option value="All">All statuses</option>
            <option value="todo">To do</option>
            <option value="progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        {(error || actionError) && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {actionError || error}
          </div>
        )}

        <div className="task-list space-y-3">
          {loading && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading your tasks from Supabase...
            </p>
          )}

          {!loading && filteredTasks.map((task, index) => (
            <div
              key={task.id}
              style={{
                animationDelay: `${index * 70}ms`,
              }}
              className="task-list-item group flex flex-wrap items-center gap-3 rounded-lg border border-border/70 bg-card p-4 transition hover:bg-accent/40"
            >
              {task.status === "done" ? (
                <CheckCircle2
                  size={20}
                  className="shrink-0 text-emerald-500"
                />
              ) : task.status === "progress" ? (
                <Clock3 size={20} className="shrink-0 text-primary" />
              ) : (
                <Circle
                  size={20}
                  className="shrink-0 text-muted-foreground"
                />
              )}

              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-medium ${
                    task.status === "done"
                      ? "text-muted-foreground line-through"
                      : ""
                  }`}
                >
                  {task.title}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {task.category} · {task.priority} priority
                </p>
              </div>

              <span className="text-xs text-muted-foreground">
                {formatTime(task.time)}
              </span>

              <select
                aria-label={`Status of ${task.title}`}
                value={task.status}
                disabled={updatingTaskId === task.id}
                onChange={(event) =>
                  void updateStatus(
                    task.id,
                    event.target.value as TaskStatus
                  )
                }
                className="rounded-full border border-border bg-background px-2.5 py-1 text-xs outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              >
                <option value="todo">To do</option>
                <option value="progress">In progress</option>
                <option value="done">Done</option>
              </select>

              <button
                type="button"
                onClick={() => openEditDialog(task)}
                aria-label={`Edit ${task.title}`}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-primary"
              >
                <Pencil size={16} />
              </button>

              <button
                type="button"
                disabled={deletingTaskId === task.id}
                onClick={() => void handleDeleteTask(task.id)}
                aria-label={`Delete ${task.title}`}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          {!loading && filteredTasks.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No matching tasks found.
            </p>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-dialog-title"
            className="task-dialog w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 id="task-dialog-title" className="text-xl font-bold">
                  {editingTaskId ? "Edit task" : "Create a new task"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {editingTaskId
                    ? "Update your task details."
                    : "Add a task to your productivity workspace."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  resetForm();
                }}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveTask} className="space-y-5">
              <div>
                <label
                  htmlFor="task-title"
                  className="mb-2 block text-sm font-medium"
                >
                  Task title
                </label>

                <input
                  id="task-title"
                  type="text"
                  required
                  autoFocus
                  maxLength={100}
                  placeholder="Enter your task"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="task-category"
                  className="mb-2 block text-sm font-medium"
                >
                  Category
                </label>

                <select
                  id="task-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                >
                  <option>Learning</option>
                  <option>Coding</option>
                  <option>Projects</option>
                  <option>Revision</option>
                  <option>Personal</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="task-date"
                    className="mb-2 flex items-center gap-2 text-sm font-medium"
                  >
                    <CalendarDays size={15} />
                    Due date
                  </label>

                  <input
                    id="task-date"
                    type="date"
                    required
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="w-full min-w-0 rounded-lg border border-border bg-background px-2 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="task-time"
                    className="mb-2 flex items-center gap-2 text-sm font-medium"
                  >
                    <Clock3 size={15} />
                    Time
                  </label>

                  <input
                    id="task-time"
                    type="time"
                    required
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    className="w-full min-w-0 rounded-lg border border-border bg-background px-2 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="task-priority"
                  className="mb-2 block text-sm font-medium"
                >
                  Priority
                </label>

                <select
                  id="task-priority"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>

              {actionError && (
                <p role="alert" className="text-sm text-destructive">
                  {actionError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    setIsOpen(false);
                    resetForm();
                  }}
                  className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-accent disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : editingTaskId
                      ? "Update task"
                      : "Save task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
