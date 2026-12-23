
import { connection } from "next/server";
import TaskManager from "@/components/shared/task-manager";
import { createClient } from "@/lib/supabase/server";
import {
  CheckCircle2,
  Clock3,
  Flame,
  Target,
  Sparkles,
} from "lucide-react";

export const instant = false;

function getIndiaDate(date: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getTodayDate() {
  return getIndiaDate();
}

function formatDisplayDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getYesterday(date: string) {
  const yesterday = new Date(`${date}T00:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return yesterday.toISOString().slice(0, 10);
}

function calculateStreaks(activityDates: string[], today: string) {
  const uniqueDates = [...new Set(activityDates)].sort();

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, personalBest: 0 };
  }

  let personalBest = 1;
  let currentRun = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const previous = new Date(`${uniqueDates[i - 1]}T00:00:00Z`);
    const current = new Date(`${uniqueDates[i]}T00:00:00Z`);

    const difference =
      (current.getTime() - previous.getTime()) / 86400000;

    if (difference === 1) {
      currentRun++;
    } else {
      currentRun = 1;
    }

    personalBest = Math.max(personalBest, currentRun);
  }

  const activeDateSet = new Set(uniqueDates);

  let currentStreak = 0;
  let streakDate = activeDateSet.has(today) ? today : getYesterday(today);

  if (activeDateSet.has(streakDate)) {
    while (activeDateSet.has(streakDate)) {
      currentStreak++;

      const previousDate = new Date(`${streakDate}T00:00:00Z`);
      previousDate.setUTCDate(previousDate.getUTCDate() - 1);
      streakDate = previousDate.toISOString().slice(0, 10);
    }
  }

  return { currentStreak, personalBest };
}

export default async function Home() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const [
    { data: tasks, error: tasksError },
    { data: focusSessions, error: focusError },
  ] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, status, date, completed_at")
      .eq("user_id", user.id),

    supabase
      .from("focus_sessions")
      .select("id, duration_minutes, completed_at")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false }),
  ]);

  const allTasks = tasks ?? [];
  const allFocusSessions = focusSessions ?? [];

  const today = getTodayDate();

  const completedTasks = allTasks.filter(
    (task) => task.status === "done"
  ).length;

  const todayTasks = allTasks.filter(
    (task) => task.date === today
  );

  const todayCompleted = todayTasks.filter(
    (task) => task.status === "done"
  ).length;

  const dailyProgress =
    todayTasks.length === 0
      ? 0
      : Math.round((todayCompleted / todayTasks.length) * 100);

  const totalFocusMinutes = allFocusSessions.reduce(
    (total, session) => total + session.duration_minutes,
    0
  );

  const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);

  const taskActivityDates = allTasks
    .filter((task) => task.status === "done" && task.completed_at)
    .map((task) => getIndiaDate(new Date(task.completed_at!)));

  const focusActivityDates = allFocusSessions
    .filter((session) => session.completed_at)
    .map((session) => getIndiaDate(new Date(session.completed_at)));

  const activityDates = [
    ...taskActivityDates,
    ...focusActivityDates,
  ];

  const { currentStreak, personalBest } = calculateStreaks(
    activityDates,
    today
  );

  const nowDate = new Date(`${today}T00:00:00Z`);
  const dayOfWeek = nowDate.getUTCDay();
  const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const monday = new Date(nowDate);
  monday.setUTCDate(monday.getUTCDate() - mondayOffset);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setUTCDate(monday.getUTCDate() + index);

    return {
      date: date.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        timeZone: "UTC",
      })
        .format(date)
        .slice(0, 1),
    };
  });

  const weeklyCounts = weekDays.map((day) =>
    allTasks.filter(
      (task) =>
        task.status === "done" &&
        task.completed_at &&
        getIndiaDate(new Date(task.completed_at)) === day.date
    ).length
  );

  const maxWeeklyCount = Math.max(1, ...weeklyCounts);

  const stats = [
    {
      label: "Tasks completed",
      value: String(completedTasks),
      change: `${allTasks.length} total tasks`,
      icon: CheckCircle2,
    },
    {
      label: "Hours focused",
      value: `${totalFocusHours} hrs`,
      change: `${allFocusSessions.length} completed sessions`,
      icon: Clock3,
    },
    {
      label: "Current streak",
      value: `${currentStreak} ${currentStreak === 1 ? "day" : "days"}`,
      change: `Personal best: ${personalBest} ${personalBest === 1 ? "day" : "days"}`,
      icon: Flame,
    },
    {
      label: "Daily progress",
      value: `${dailyProgress}%`,
      change: `${todayCompleted} of ${todayTasks.length} tasks`,
      icon: Target,
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <section className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-border px-4 sm:px-5 md:px-8">
          <div className="text-xs sm:text-sm text-muted-foreground">
            Workspace / <span className="text-foreground">Dashboard</span>
          </div>

          <span className="hidden max-w-[220px] truncate text-sm text-muted-foreground sm:block">
            {user.email}
          </span>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 p-4 sm:space-y-8 sm:p-5 md:p-8">
          <div className="dashboard-hero dashboard-reveal relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="dashboard-glow pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />

            <div className="relative z-10">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles size={14} />
                Your personal workspace
              </div>

              <p className="mb-2 text-sm text-muted-foreground">
                {formatDisplayDate(today)}
              </p>

              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
                Your productivity hub.
              </h2>

              <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                Stay focused. Make progress. Achieve more.
              </p>
            </div>
          </div>

          {tasksError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              Could not load task statistics: {tasksError.message}
            </div>
          )}

          {focusError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              Could not load focus statistics: {focusError.message}
            </div>
          )}

          <div className="dashboard-stats grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="dashboard-stat-card rounded-xl border border-border bg-card p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {stat.label}
                    </p>
                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                      <Icon size={19} />
                    </div>
                  </div>

                  <p className="mt-4 text-3xl font-bold tracking-tight">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {stat.change}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="dashboard-reveal min-w-0">
              <TaskManager />
            </div>

            <div className="dashboard-reveal rounded-xl border border-border bg-card p-5">
              <h3 className="text-lg font-semibold">Weekly overview</h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Completed tasks this week
              </p>

              <div className="mt-8 flex h-40 items-end justify-between gap-2">
                {weekDays.map((day, index) => (
                  <div
                    key={day.date}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                  >
                    <div className="flex h-full w-full items-end">
                      <div
                        className="dashboard-chart-bar w-full rounded-t-md bg-primary/80 hover:bg-primary"
                        style={{
                          height: `${
                            (weeklyCounts[index] / maxWeeklyCount) * 100
                          }%`,
                          minHeight:
                            weeklyCounts[index] > 0 ? "4px" : "0px",
                          animationDelay: `${index * 100}ms`,
                        }}
                        title={`${weeklyCounts[index]} completed tasks`}
                      />
                    </div>

                    <span className="text-xs text-muted-foreground">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-lg bg-accent/50 p-4 transition-colors hover:bg-accent">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Flame size={17} className="text-orange-400" />
                  Keep making progress!
                </div>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  You have completed{" "}
                  {weeklyCounts.reduce(
                    (total, count) => total + count,
                    0
                  )}{" "}
                  tasks this week. Keep working towards your goals.
                </p>
              </div>
            </div>
          </div>

          <footer className="border-t border-border pt-5 text-center text-xs text-muted-foreground">
            FlowTrack © 2026 · Build better habits, one task at a time.
          </footer>
        </div>
      </section>
    </div>
  );
}
