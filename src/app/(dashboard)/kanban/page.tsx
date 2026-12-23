
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  GripVertical,
  KanbanSquare,
  CheckCircle2,
  Circle,
  LoaderCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { useTasks, type TaskStatus } from "@/hooks/use-tasks";

const columns: {
  id: TaskStatus;
  title: string;
  description: string;
  icon: typeof Circle;
}[] = [
  {
    id: "todo",
    title: "To Do",
    description: "Tasks waiting to be started",
    icon: Circle,
  },
  {
    id: "progress",
    title: "In Progress",
    description: "Tasks currently underway",
    icon: LoaderCircle,
  },
  {
    id: "done",
    title: "Completed",
    description: "Tasks successfully finished",
    icon: CheckCircle2,
  },
];

const priorityStyles = {
  Low: "bg-blue-500/10 text-blue-500",
  Medium: "bg-amber-500/10 text-amber-500",
  High: "bg-red-500/10 text-red-500",
};

const emptyMessages = {
  todo: {
    title: "All caught up!",
    description: "New tasks waiting to be started will appear here.",
  },
  progress: {
    title: "Nothing in progress",
    description: "Move a task here when you start working on it.",
  },
  done: {
    title: "No completed tasks yet",
    description: "Complete your first task and celebrate the progress.",
  },
};

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-muted ${className}`}
      aria-hidden="true"
    />
  );
}

function formatDate(value: string) {
  if (!value) return "No date";

  const [year, month, day] = value.split("-");
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

export default function KanbanPage() {
  const { tasks, loading, error, updateTask } = useTasks();

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  async function updateTaskStatus(taskId: string, status: TaskStatus) {
    setActionError("");
    setUpdatingTaskId(taskId);

    try {
      await updateTask(taskId, { status });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update task status."
      );
    } finally {
      setUpdatingTaskId(null);
    }
  }

  function handleDrop(status: TaskStatus) {
    if (draggedTaskId) {
      const task = tasks.find((item) => item.id === draggedTaskId);

      if (task && task.status !== status) {
        void updateTaskStatus(draggedTaskId, status);
      }
    }

    setDraggedTaskId(null);
  }

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100);

  return (
    <main className="min-h-screen bg-background px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
              <KanbanSquare size={18} />
              YOUR WORKSPACE
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Kanban Board
            </h1>

            <p className="mt-2 text-muted-foreground">
              Organize your workflow and track every task visually.
            </p>
          </div>

          <div className="w-full rounded-xl border bg-card px-5 py-4 sm:w-64">
            {loading ? (
              <>
                <Skeleton className="mb-3 h-4 w-28" />
                <Skeleton className="mb-2 h-8 w-16" />
                <Skeleton className="h-3 w-36" />
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Overall progress
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {progress}%
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {completedTasks} of {tasks.length} tasks completed
                </p>
              </>
            )}
          </div>
        </div>

        {(error || actionError) && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {actionError || error}
          </div>
        )}

        {loading ? (
          <div
            className="grid grid-cols-1 gap-5 md:grid-cols-3"
            aria-label="Loading Kanban board"
            aria-busy="true"
          >
            {columns.map((column) => (
              <section
                key={column.id}
                className="min-h-[450px] rounded-2xl border bg-muted/30 p-4"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                  <Skeleton className="h-6 w-6 rounded-full" />
                </div>

                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="rounded-xl border bg-card p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-4 w-4" />
                      </div>

                      <Skeleton className="mb-3 h-4 w-4/5" />
                      <Skeleton className="mb-5 h-4 w-2/5" />

                      <Skeleton className="mb-4 h-6 w-24" />

                      <div className="flex gap-4">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-16" />
                      </div>

                      <div className="mt-4 border-t pt-3">
                        <Skeleton className="mb-2 h-3 w-24" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : !error && tasks.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10">
              <KanbanSquare size={38} className="text-primary" />
            </div>

            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={17} className="text-primary" />
              <span className="text-sm font-medium text-primary">
                YOUR WORKFLOW STARTS HERE
              </span>
            </div>

            <h2 className="text-2xl font-bold">
              Your board is ready!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Your Kanban board is waiting for its first task. Create a task
              and watch your workflow come to life as you move it through
              each stage.
            </p>

            <Link
              href="/today"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:scale-[1.03] hover:opacity-90 active:scale-[0.98]"
            >
              <Plus size={17} />
              Create your first task
            </Link>
          </div>
        ) : (
          <div className="kanban-board grid grid-cols-1 gap-5 md:grid-cols-3">
            {columns.map((column) => {
              const Icon = column.icon;
              const columnTasks = tasks.filter(
                (task) => task.status === column.id
              );

              return (
                <section
                  key={column.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDrop(column.id)}
                  className="kanban-column min-h-[450px] rounded-2xl border bg-muted/30 p-4 transition-colors duration-300"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Icon size={18} className="text-primary" />
                        <h2 className="font-semibold">{column.title}</h2>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">
                          {columnTasks.length}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {column.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <article
                        key={task.id}
                        draggable={updatingTaskId !== task.id}
                        onDragStart={() => setDraggedTaskId(task.id)}
                        onDragEnd={() => setDraggedTaskId(null)}
                        className={`kanban-task-card group cursor-grab rounded-xl border bg-card p-4 shadow-sm transition-all duration-300 hover:border-primary/50 hover:shadow-xl active:cursor-grabbing ${
                          draggedTaskId === task.id
                            ? "scale-95 opacity-40"
                            : "hover:-translate-y-1 hover:scale-[1.02]"
                        }`}
                      >
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                            {task.category}
                          </span>
                          <GripVertical
                            size={16}
                            className="text-muted-foreground opacity-50"
                          />
                        </div>

                        <h3 className="font-medium leading-snug">
                          {task.title}
                        </h3>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-1 text-xs font-medium ${
                              priorityStyles[task.priority] ??
                              priorityStyles.Medium
                            }`}
                          >
                            {task.priority} Priority
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={13} />
                            {formatDate(task.date)}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock3 size={13} />
                            {task.time || "No time"}
                          </span>
                        </div>

                        <div className="mt-4 border-t pt-3">
                          <label
                            htmlFor={`status-${task.id}`}
                            className="mb-1 block text-xs text-muted-foreground"
                          >
                            Change status
                          </label>

                          <select
                            id={`status-${task.id}`}
                            value={task.status}
                            disabled={updatingTaskId === task.id}
                            onChange={(event) =>
                              void updateTaskStatus(
                                task.id,
                                event.target.value as TaskStatus
                              )
                            }
                            className="w-full rounded-lg border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                          >
                            <option value="todo">To Do</option>
                            <option value="progress">In Progress</option>
                            <option value="done">Completed</option>
                          </select>
                        </div>
                      </article>
                    ))}

                    {columnTasks.length === 0 && (
                      <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/50 p-5 text-center transition-colors duration-300">
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
                          <Icon
                            size={23}
                            className="text-muted-foreground"
                          />
                        </div>

                        <p className="text-sm font-semibold">
                          {emptyMessages[column.id].title}
                        </p>

                        <p className="mt-2 max-w-52 text-xs leading-5 text-muted-foreground">
                          {emptyMessages[column.id].description}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
