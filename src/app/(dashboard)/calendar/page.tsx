
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Circle,
  ArrowUpRight,
  Sparkles,
  Plus,
} from "lucide-react";
import { useTasks } from "@/hooks/use-tasks";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-muted ${className}`}
      aria-hidden="true"
    />
  );
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay();

  return Array.from({ length: 42 }, (_, index) => {
    return new Date(year, month, index - startDay + 1);
  });
}

function getStatusLabel(status: string) {
  if (status === "done") return "Completed";
  if (status === "progress") return "In Progress";
  return "To Do";
}

function getStatusStyle(status: string) {
  if (status === "done") {
    return "bg-emerald-500/10 text-emerald-500";
  }

  if (status === "progress") {
    return "bg-blue-500/10 text-blue-500";
  }

  return "bg-muted text-muted-foreground";
}

function getPriorityStyle(priority: string) {
  if (priority === "High") return "text-red-500";
  if (priority === "Medium") return "text-amber-500";
  return "text-emerald-500";
}

export default function CalendarPage() {
  const { tasks, loading, error } = useTasks();

  const [currentMonth, setCurrentMonth] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(formatDateKey(today));
  }, []);

  const calendarDays = useMemo(() => {
    if (!currentMonth) return [];

    return getCalendarDays(
      currentMonth.getFullYear(),
      currentMonth.getMonth()
    );
  }, [currentMonth]);

  const selectedTasks = useMemo(() => {
    return tasks
      .filter((task) => task.date === selectedDate)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  }, [tasks, selectedDate]);

  const monthTasks = useMemo(() => {
    if (!currentMonth) return [];

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    return tasks.filter((task) => {
      if (!task.date) return false;

      const date = new Date(`${task.date}T00:00:00`);

      return (
        date.getFullYear() === year &&
        date.getMonth() === month
      );
    });
  }, [tasks, currentMonth]);

  const completedCount = monthTasks.filter(
    (task) => task.status === "done"
  ).length;

  const pendingCount = monthTasks.filter(
    (task) => task.status !== "done"
  ).length;

  function changeMonth(direction: number) {
    if (!currentMonth) return;

    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + direction,
        1
      )
    );
  }

  function goToToday() {
    const today = new Date();

    setCurrentMonth(today);
    setSelectedDate(formatDateKey(today));
  }

  if (!currentMonth) {
    return (
      <main className="min-h-screen p-5 md:p-8">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="space-y-3">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rounded-xl border bg-card p-5">
                <Skeleton className="mb-4 h-4 w-28" />
                <Skeleton className="h-9 w-16" />
                <Skeleton className="mt-3 h-3 w-32" />
              </div>
            ))}
          </div>

          <div className="rounded-xl border bg-card p-6">
            <Skeleton className="mb-6 h-7 w-40" />
            <div className="grid grid-cols-7 gap-3">
              {Array.from({ length: 42 }).map((_, index) => (
                <Skeleton key={index} className="h-16 sm:h-20" />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const todayKey = formatDateKey(new Date());

  const stats = [
    {
      label: "Tasks this month",
      value: monthTasks.length,
      description: "Scheduled tasks",
      color: "text-foreground",
    },
    {
      label: "Completed",
      value: completedCount,
      description: "Finished tasks",
      color: "text-emerald-500",
    },
    {
      label: "Remaining",
      value: pendingCount,
      description: "To do and in progress",
      color: "text-amber-500",
    },
  ];

  return (
    <main className="min-h-screen p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays size={17} />
              Workspace / Calendar
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              Calendar
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Plan your schedule and keep track of your tasks.
            </p>
          </div>

          <Link
            href="/today"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:scale-[1.02] hover:opacity-90"
          >
            Manage Tasks
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              {loading ? (
                <>
                  <Skeleton className="mb-4 h-4 w-28" />
                  <Skeleton className="h-9 w-16" />
                  <Skeleton className="mt-3 h-3 w-32" />
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                  <p
                    className={`mt-2 text-3xl font-bold tabular-nums ${stat.color}`}
                  >
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500"
          >
            {error}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <section className="rounded-xl border border-border bg-card p-4 md:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{monthName}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Select a date to view its tasks.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToToday}
                  className="rounded-lg border border-border px-3 py-2 text-xs font-medium transition hover:bg-accent"
                >
                  Today
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="rounded-lg border border-border p-2 transition hover:bg-accent"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="rounded-lg border border-border p-2 transition hover:bg-accent"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 border-b border-border pb-3">
              {weekdays.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-semibold text-muted-foreground"
                >
                  {day}
                </div>
              ))}
            </div>

            <div
              className="grid grid-cols-7"
              aria-busy={loading}
            >
              {calendarDays.map((date) => {
                const dateKey = formatDateKey(date);
                const isCurrentMonth =
                  date.getMonth() === currentMonth.getMonth();
                const isToday = dateKey === todayKey;
                const isSelected = dateKey === selectedDate;

                const dayTasks = loading
                  ? []
                  : tasks.filter((task) => task.date === dateKey);

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => setSelectedDate(dateKey)}
                    aria-label={`${date.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}${dayTasks.length ? `, ${dayTasks.length} tasks` : ""}`}
                    aria-pressed={isSelected}
                    className={`flex min-h-20 flex-col items-center gap-2 border-b border-r border-border p-2 transition-all duration-200 sm:min-h-24 ${
                      isSelected
                        ? "bg-primary/10 ring-1 ring-inset ring-primary"
                        : "hover:bg-accent/60"
                    } ${!isCurrentMonth ? "opacity-35" : ""}`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {date.getDate()}
                    </span>

                    {loading ? (
                      <div className="flex gap-1">
                        <Skeleton className="h-1.5 w-1.5 rounded-full" />
                        <Skeleton className="h-1.5 w-1.5 rounded-full" />
                      </div>
                    ) : (
                      <>
                        <div className="flex max-w-full flex-wrap justify-center gap-1">
                          {dayTasks.slice(0, 4).map((task) => (
                            <span
                              key={task.id}
                              className={`h-1.5 w-1.5 rounded-full ${
                                task.status === "done"
                                  ? "bg-emerald-500"
                                  : task.status === "progress"
                                    ? "bg-blue-500"
                                    : "bg-amber-500"
                              }`}
                            />
                          ))}

                          {dayTasks.length > 4 && (
                            <span className="text-[9px] text-muted-foreground">
                              +{dayTasks.length - 4}
                            </span>
                          )}
                        </div>

                        {dayTasks.length > 0 && (
                          <span className="hidden text-[10px] text-muted-foreground sm:block">
                            {dayTasks.length}{" "}
                            {dayTasks.length === 1 ? "task" : "tasks"}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                To Do
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                In Progress
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Completed
              </span>
            </div>

            {!loading && !error && monthTasks.length === 0 && (
              <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-8 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Sparkles size={24} className="text-primary" />
                </div>

                <h3 className="font-semibold">
                  A fresh month awaits!
                </h3>

                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  You don't have any tasks scheduled for this month. Start
                  planning and make the most of your time.
                </p>

                <Link
                  href="/today"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  <Plus size={16} />
                  Add your first task
                </Link>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <div className="mb-5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Selected date
              </p>

              <h2 className="mt-2 text-lg font-semibold">
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }
                )}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {loading
                  ? "Loading tasks..."
                  : `${selectedTasks.length} scheduled ${
                      selectedTasks.length === 1 ? "task" : "tasks"
                    }`}
              </p>
            </div>

            <div className="space-y-3">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border p-4"
                  >
                    <Skeleton className="h-4 w-4/5" />

                    <div className="mt-4 flex gap-2">
                      <Skeleton className="h-5 w-20 rounded-full" />
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </div>

                    <div className="mt-4 flex justify-between">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))
              ) : error ? (
                <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
                  <CalendarDays
                    size={26}
                    className="mx-auto text-muted-foreground"
                  />
                  <p className="mt-3 text-sm font-medium">
                    Tasks unavailable
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    We couldn't load your scheduled tasks.
                  </p>
                </div>
              ) : selectedTasks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
                  <CalendarDays
                    size={28}
                    className="mx-auto text-muted-foreground"
                  />

                  <p className="mt-3 text-sm font-medium">
                    No tasks scheduled
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    There are no tasks for this date. Add one to start
                    planning.
                  </p>

                  <Link
                    href="/today"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Plus size={14} />
                    Create a task
                  </Link>
                </div>
              ) : (
                selectedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-lg border border-border p-4 transition-all duration-300 hover:border-primary/30 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold">{task.title}</p>

                      {task.status === "done" ? (
                        <CheckCircle2
                          size={17}
                          className="shrink-0 text-emerald-500"
                        />
                      ) : task.status === "progress" ? (
                        <Clock3
                          size={17}
                          className="shrink-0 text-blue-500"
                        />
                      ) : (
                        <Circle
                          size={17}
                          className="shrink-0 text-muted-foreground"
                        />
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-medium ${getStatusStyle(task.status)}`}
                      >
                        {getStatusLabel(task.status)}
                      </span>

                      <span
                        className={`text-[10px] font-semibold ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority} priority
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{task.category}</span>
                      <span>{task.time || "No time set"}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
