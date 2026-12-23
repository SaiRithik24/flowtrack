
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useTasks, type Task, type TaskStatus } from "@/hooks/use-tasks";

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-muted ${className}`}
      aria-hidden="true"
    />
  );
}

export default function TodayPage() {
  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask: removeTask,
  } = useTasks();

  const [today, setToday] = useState("2026-12-21");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isOpen, setIsOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Learning");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [priority, setPriority] = useState("Medium");

  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const currentDate = new Date();

    const localDate = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(localDate);
  }, []);

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "todo"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "progress"
  ).length;

  const filteredTasks = useMemo(() => {
    return tasks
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
        (task) =>
          statusFilter === "All" || task.status === statusFilter
      )
      .sort((a, b) => {
        const dateComparison = a.date.localeCompare(b.date);
        return dateComparison || a.time.localeCompare(b.time);
      });
  }, [tasks, search, categoryFilter, priorityFilter, statusFilter]);

  const hasActiveFilters =
    search.trim() !== "" ||
    categoryFilter !== "All" ||
    priorityFilter !== "All" ||
    statusFilter !== "All";

  function clearFilters() {
    setSearch("");
    setCategoryFilter("All");
    setPriorityFilter("All");
    setStatusFilter("All");
  }

  function resetForm() {
    setTitle("");
    setCategory("Learning");
    setDate(today);
    setTime("09:00");
    setPriority("Medium");
    setEditingTaskId(null);
    setActionError("");
  }

  function openCreateDialog() {
    resetForm();
    setIsOpen(true);
  }

  function openEditDialog(task: Task) {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setCategory(task.category);
    setDate(task.date);
    setTime(task.time);
    setPriority(task.priority);
    setActionError("");
    setIsOpen(true);
  }

  async function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    setSaving(true);
    setActionError("");

    try {
      if (editingTaskId) {
        await updateTask(editingTaskId, {
          title: title.trim(),
          category,
          date,
          time,
          priority: priority as Task["priority"],
        });
      } else {
        await createTask({
          title: title.trim(),
          category,
          date,
          time,
          priority: priority as Task["priority"],
          status: "todo",
        });
      }

      setIsOpen(false);
      resetForm();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : editingTaskId
            ? "Could not update task."
            : "Could not create task."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: TaskStatus) {
    setActionError("");

    try {
      await updateTask(id, { status });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update task status."
      );
    }
  }

  async function handleDeleteTask(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await removeTask(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete task."
      );
    }
  }

  function formatDate(value: string) {
    if (!value) return "No date";

    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatTime(value: string) {
    if (!value) return "No time";

    const [hours, minutes] = value.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${String(displayHours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")} ${suffix}`;
  }

  const stats = [
    {
      label: "Total tasks",
      value: totalTasks,
      icon: ListTodo,
      color: "text-primary",
    },
    {
      label: "Completed",
      value: completedTasks,
      icon: CheckCircle2,
      color: "text-emerald-500",
    },
    {
      label: "In progress",
      value: inProgressTasks,
      icon: Clock3,
      color: "text-primary",
    },
    {
      label: "To do",
      value: pendingTasks,
      icon: Circle,
      color: "text-muted-foreground",
    },
  ];

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-primary">
              YOUR WORKSPACE
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Tasks
            </h1>

            <p className="mt-2 text-muted-foreground">
              Manage, organize, and track all your tasks in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateDialog}
            className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/30 active:translate-y-0 active:scale-95"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20 transition-transform duration-300 group-hover:rotate-90">
              <Plus size={18} strokeWidth={2.5} />
            </span>

            <span className="relative">Create Task</span>

            <ArrowRight
              size={17}
              className="relative ml-1 transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {loading ? (
                  <>
                    <div className="mb-4 flex items-center justify-between">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-5 w-5 rounded-full" />
                    </div>
                    <Skeleton className="h-9 w-14" />
                  </>
                ) : (
                  <>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {stat.label}
                      </span>
                      <Icon className={stat.color} size={20} />
                    </div>
                    <p className="text-3xl font-bold tabular-nums">
                      {stat.value}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">All tasks</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Search and filter your tasks.
            </p>
          </div>

          {(error || actionError) && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {actionError || error}
            </div>
          )}

          <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2 lg:col-span-4">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-primary"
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
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="All">All statuses</option>
              <option value="todo">To do</option>
              <option value="progress">In progress</option>
              <option value="done">Completed</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-border px-3 py-2.5 text-sm transition hover:bg-accent"
            >
              Clear filters
            </button>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {loading
                ? "Loading your tasks..."
                : `Showing ${filteredTasks.length} of ${totalTasks} tasks`}
            </p>
          </div>

          <div className="space-y-3" aria-live="polite">
            {loading &&
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border/70 p-4"
                >
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3 max-w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              ))}

            {!loading &&
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border/70 p-4 transition-all duration-300 hover:border-primary/30 hover:bg-accent/30 hover:shadow-sm"
                >
                  {task.status === "done" ? (
                    <CheckCircle2
                      size={21}
                      className="shrink-0 text-emerald-500"
                    />
                  ) : task.status === "progress" ? (
                    <Clock3 size={21} className="shrink-0 text-primary" />
                  ) : (
                    <Circle
                      size={21}
                      className="shrink-0 text-muted-foreground"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold ${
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

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays size={14} />
                    {formatDate(task.date)}
                  </div>

                  <span className="text-xs text-muted-foreground">
                    {formatTime(task.time)}
                  </span>

                  <select
                    aria-label={`Status of ${task.title}`}
                    value={task.status}
                    onChange={(event) =>
                      updateStatus(task.id, event.target.value as TaskStatus)
                    }
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-primary"
                  >
                    <option value="todo">To do</option>
                    <option value="progress">In progress</option>
                    <option value="done">Completed</option>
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
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

            {!loading && !error && tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                  <ListTodo size={32} className="text-primary" />
                </div>

                <h3 className="text-xl font-semibold">
                  Your workspace is waiting!
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                  You haven't created any tasks yet. Start organizing your
                  day by adding your first task.
                </p>

                <button
                  type="button"
                  onClick={openCreateDialog}
                  className="group relative mt-6 inline-flex items-center justify-center gap-3 overflow-hidden rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/30 active:translate-y-0 active:scale-95"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20 transition-transform duration-300 group-hover:rotate-90">
                    <Plus size={18} strokeWidth={2.5} />
                  </span>

                  <span className="relative">Create your first task</span>

                  <ArrowRight
                    size={17}
                    className="relative ml-1 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </div>
            )}

            {!loading &&
              !error &&
              tasks.length > 0 &&
              filteredTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                    <Search size={27} className="text-muted-foreground" />
                  </div>

                  <h3 className="text-lg font-semibold">
                    No matching tasks
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    We couldn't find any tasks matching your search or
                    selected filters. Try adjusting your filters.
                  </p>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-5 rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-accent"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              )}
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-dialog-title"
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 id="task-dialog-title" className="text-xl font-bold">
                  {editingTaskId ? "Edit task" : "Create task"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {editingTaskId
                    ? "Update your task details."
                    : "Add a new task to your workspace."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  resetForm();
                }}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent"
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
                  maxLength={100}
                  autoFocus
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Enter your task title"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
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
                    className="mb-2 block text-sm font-medium"
                  >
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
                    className="mb-2 block text-sm font-medium"
                  >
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
                  disabled={saving}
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
                  disabled={saving}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingTaskId
                      ? "Update task"
                      : "Create task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
