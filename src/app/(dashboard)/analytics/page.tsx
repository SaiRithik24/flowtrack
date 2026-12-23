
  import { Suspense } from "react";
  import { connection } from "next/server";
  import Link from "next/link";
  import { createClient } from "@/lib/supabase/server";
  import {
    ArrowLeft,
    TrendingUp,
    CheckCircle2,
    Clock3,
    Target,
    Brain,
    CalendarDays,
    Flame,
    Activity,
    Trophy,
    CalendarCheck,
  } from "lucide-react";

  export const instant = false;

  function getDateKey(date: Date) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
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

    const activeDates = new Set(uniqueDates);

    let currentStreak = 0;
    let streakDate = activeDates.has(today)
      ? today
      : getYesterday(today);

    while (activeDates.has(streakDate)) {
      currentStreak++;

      const previousDate = new Date(`${streakDate}T00:00:00Z`);
      previousDate.setUTCDate(previousDate.getUTCDate() - 1);
      streakDate = previousDate.toISOString().slice(0, 10);
    }

    return { currentStreak, personalBest };
  }

  function formatMinutes(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    if (hours === 0) return `${remaining} min`;
    if (remaining === 0) return `${hours} hr`;

    return `${hours} hr ${remaining} min`;
  }

  function formatTimestamp(timestamp: string) {
    return new Date(timestamp).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  }

  function getHeatmapColor(taskCount: number, focusSessions: number) {
    const activity = taskCount + focusSessions;

    if (activity === 0) return "bg-muted";
    if (activity <= 1) return "bg-emerald-200 dark:bg-emerald-950";
    if (activity <= 3) return "bg-emerald-400 dark:bg-emerald-800";
    if (activity <= 6) return "bg-emerald-600 dark:bg-emerald-600";
    return "bg-emerald-800 dark:bg-emerald-400";
  }

  function AnalyticsSkeleton() {
    return (
      <main className="min-h-screen bg-background p-5 md:p-8">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-8 h-5 w-40 rounded bg-muted" />

          <div className="mb-8 space-y-3">
            <div className="h-12 w-12 rounded-xl bg-muted" />
            <div className="h-9 w-48 rounded bg-muted" />
            <div className="h-4 w-80 max-w-full rounded bg-muted" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border p-5">
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="mt-5 h-9 w-20 rounded bg-muted" />
                <div className="mt-3 h-3 w-32 rounded bg-muted" />
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-xl border p-5">
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="mt-5 h-9 w-20 rounded bg-muted" />
                <div className="mt-3 h-3 w-36 rounded bg-muted" />
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border p-6">
            <div className="h-6 w-64 rounded bg-muted" />
            <div className="mt-6 flex gap-1">
              {Array.from({ length: 52 }).map((_, i) => (
                <div key={i} className="flex flex-1 flex-col gap-1">
                  {Array.from({ length: 7 }).map((_, j) => (
                    <div key={j} className="aspect-square rounded-sm bg-muted" />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="h-80 rounded-xl border bg-muted/30 lg:col-span-2" />
            <div className="h-80 rounded-xl border bg-muted/30" />
          </div>

          <div className="mt-6 h-56 rounded-xl border bg-muted/30" />
          <div className="mt-6 h-64 rounded-xl border bg-muted/30" />
        </div>
      </main>
    );
  }

  export default function AnalyticsPage() {
    return (
      <Suspense fallback={<AnalyticsSkeleton />}>
        <AnalyticsContent />
      </Suspense>
    );
  }

  async function AnalyticsContent() {
    await connection();

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const [
      { data: tasks, error: tasksError },
      { data: sessions, error: sessionsError },
    ] = await Promise.all([
      supabase
        .from("tasks")
        .select("id, title, status, date, created_at, completed_at")
        .eq("user_id", user.id),

      supabase
        .from("focus_sessions")
        .select("id, duration_minutes, completed_at")
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false }),
    ]);

    const allTasks = tasks ?? [];
    const allSessions = sessions ?? [];

    const today = getDateKey(new Date());
    const todayDate = new Date(`${today}T00:00:00Z`);
    const currentYear = Number(today.slice(0, 4));

    const monday = new Date(todayDate);
    const dayOfWeek = monday.getUTCDay();

    monday.setUTCDate(
      monday.getUTCDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1)
    );

    const weekStart = monday.toISOString().slice(0, 10);
    const monthStart = `${today.slice(0, 7)}-01`;

    const completedTasks = allTasks.filter(
      (task) => task.status === "done"
    );

    const totalTasks = allTasks.length;
    const completedCount = completedTasks.length;

    const completionRate =
      totalTasks === 0
        ? 0
        : Math.round((completedCount / totalTasks) * 100);

    const totalFocusMinutes = allSessions.reduce(
      (total, session) => total + session.duration_minutes,
      0
    );

    const todaySessions = allSessions.filter(
      (session) => getDateKey(new Date(session.completed_at)) === today
    );

    const weeklySessions = allSessions.filter((session) => {
      const date = getDateKey(new Date(session.completed_at));
      return date >= weekStart && date <= today;
    });

    const monthlySessions = allSessions.filter((session) => {
      const date = getDateKey(new Date(session.completed_at));
      return date >= monthStart && date <= today;
    });

    const sumMinutes = (items: typeof allSessions) =>
      items.reduce(
        (total, session) => total + session.duration_minutes,
        0
      );

    const todayFocusMinutes = sumMinutes(todaySessions);
    const weeklyFocusMinutes = sumMinutes(weeklySessions);
    const monthlyFocusMinutes = sumMinutes(monthlySessions);

    const taskActivityDates = completedTasks
      .filter((task) => task.completed_at)
      .map((task) => getDateKey(new Date(task.completed_at!)));

    const focusActivityDates = allSessions.map((session) =>
      getDateKey(new Date(session.completed_at))
    );

    const activityDates = [
      ...taskActivityDates,
      ...focusActivityDates,
    ];

    const uniqueActivityDates = [...new Set(activityDates)];

    const { currentStreak, personalBest } = calculateStreaks(
      activityDates,
      today
    );

    const weeklyTaskCount = completedTasks.filter(
      (task) =>
        task.completed_at !== null &&
        getDateKey(new Date(task.completed_at)) >= weekStart &&
        getDateKey(new Date(task.completed_at)) <= today
    ).length;

    const weekDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setUTCDate(monday.getUTCDate() + index);

      const dateKey = date.toISOString().slice(0, 10);

      const minutes = allSessions
        .filter(
          (session) =>
            getDateKey(new Date(session.completed_at)) === dateKey
        )
        .reduce(
          (total, session) => total + session.duration_minutes,
          0
        );

      const taskCount = completedTasks.filter(
        (task) =>
          task.completed_at &&
          getDateKey(new Date(task.completed_at)) === dateKey
      ).length;

      return {
        date: dateKey,
        label: new Intl.DateTimeFormat("en-IN", {
          weekday: "short",
          timeZone: "UTC",
        })
          .format(date)
          .slice(0, 1),
        minutes,
        taskCount,
      };
    });

    const maxMinutes = Math.max(
      1,
      ...weekDays.map((day) => day.minutes)
    );

    // Build yearly heatmap activity from real completion records.
    const heatmapActivity = new Map<
      string,
      { taskCount: number; focusMinutes: number; focusSessions: number }
    >();

    completedTasks.forEach((task) => {
      if (!task.completed_at) return;

      const dateKey = getDateKey(new Date(task.completed_at));

      const entry = heatmapActivity.get(dateKey) ?? {
        taskCount: 0,
        focusMinutes: 0,
        focusSessions: 0,
      };

      entry.taskCount++;
      heatmapActivity.set(dateKey, entry);
    });

    allSessions.forEach((session) => {
      const dateKey = getDateKey(new Date(session.completed_at));

      const entry = heatmapActivity.get(dateKey) ?? {
        taskCount: 0,
        focusMinutes: 0,
        focusSessions: 0,
      };

      entry.focusMinutes += session.duration_minutes;
      entry.focusSessions++;
      heatmapActivity.set(dateKey, entry);
    });

    // Align the calendar to Monday and Sunday.
    const yearStart = new Date(Date.UTC(currentYear, 0, 1));
    const yearEnd = new Date(Date.UTC(currentYear, 11, 31));

    const heatmapStart = new Date(yearStart);
    const startOffset = (heatmapStart.getUTCDay() + 6) % 7;
    heatmapStart.setUTCDate(heatmapStart.getUTCDate() - startOffset);

    const heatmapEnd = new Date(yearEnd);
    const endOffset = 6 - ((heatmapEnd.getUTCDay() + 6) % 7);
    heatmapEnd.setUTCDate(heatmapEnd.getUTCDate() + endOffset);

    const heatmapWeeks: {
      monthLabel: string;
      days: {
        date: string;
        inYear: boolean;
        future: boolean;
        taskCount: number;
        focusMinutes: number;
        focusSessions: number;
      }[];
    }[] = [];

    const cursor = new Date(heatmapStart);

    while (cursor <= heatmapEnd) {
      const days = [];

      for (let day = 0; day < 7; day++) {
        const dateKey = cursor.toISOString().slice(0, 10);
        const inYear = cursor.getUTCFullYear() === currentYear;
        const activity = heatmapActivity.get(dateKey);

        days.push({
          date: dateKey,
          inYear,
          future: dateKey > today,
          taskCount: activity?.taskCount ?? 0,
          focusMinutes: activity?.focusMinutes ?? 0,
          focusSessions: activity?.focusSessions ?? 0,
        });

        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }

      const firstDay = new Date(`${days[0].date}T00:00:00Z`);
      const monthStartDay = days.find((day) => {
        const date = new Date(`${day.date}T00:00:00Z`);
        return (
          day.inYear &&
          date.getUTCDate() === 1
        );
      });

      const monthLabel = monthStartDay
        ? new Intl.DateTimeFormat("en-IN", {
            month: "short",
            timeZone: "UTC",
          }).format(new Date(`${monthStartDay.date}T00:00:00Z`))
        : "";

      heatmapWeeks.push({ monthLabel, days });
    }

    const stats = [
      {
        label: "Total tasks",
        value: String(totalTasks),
        detail: `${completedCount} completed`,
        icon: CheckCircle2,
      },
      {
        label: "Completion rate",
        value: `${completionRate}%`,
        detail: `${totalTasks - completedCount} remaining`,
        icon: Target,
      },
      {
        label: "Total focus time",
        value: `${(totalFocusMinutes / 60).toFixed(1)} hrs`,
        detail: `${allSessions.length} focus sessions`,
        icon: Clock3,
      },
      {
        label: "Focus sessions",
        value: String(allSessions.length),
        detail: `${formatMinutes(totalFocusMinutes)} accumulated`,
        icon: Brain,
      },
    ];

    return (
      <main className="min-h-screen bg-background p-5 text-foreground md:p-8">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="mb-8">
            <div className="mb-3 inline-flex rounded-xl bg-primary/10 p-3 text-primary">
              <TrendingUp size={25} />
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Analytics
            </h1>

            <p className="mt-2 text-muted-foreground">
              Understand your productivity and track your progress.
            </p>
          </div>

          {(tasksError || sessionsError) && (
            <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              {tasksError && (
                <p>Could not load tasks: {tasksError.message}</p>
              )}
              {sessionsError && (
                <p>Could not load focus sessions: {sessionsError.message}</p>
              )}
            </div>
          )}

          {!tasksError &&
            !sessionsError &&
            totalTasks === 0 &&
            allSessions.length === 0 && (
              <div className="mb-6 rounded-xl border border-dashed border-border bg-card p-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Activity size={26} />
                </div>

                <h2 className="text-lg font-semibold">
                  Your productivity journey starts here
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Create your first task and complete a focus session. Your
                  productivity statistics, streaks, and activity history will
                  appear here.
                </p>

                <Link
                  href="/today"
                  className="mt-5 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  Create your first task
                </Link>
              </div>
            )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-primary/40"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {stat.label}
                    </p>
                    <Icon size={20} className="text-primary" />
                  </div>

                  <p className="mt-4 text-3xl font-bold">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {stat.detail}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Current streak
                </p>
                <Flame size={20} className="text-orange-400" />
              </div>

              <p className="mt-4 text-3xl font-bold">
                {currentStreak} {currentStreak === 1 ? "day" : "days"}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Consecutive productive days
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Personal best
                </p>
                <Trophy size={20} className="text-primary" />
              </div>

              <p className="mt-4 text-3xl font-bold">
                {personalBest} {personalBest === 1 ? "day" : "days"}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Your longest productive streak
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Productive days
                </p>
                <CalendarCheck size={20} className="text-primary" />
              </div>

              <p className="mt-4 text-3xl font-bold">
                {uniqueActivityDates.length}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Days with tasks completed or focus sessions
              </p>
            </div>
          </div>

          {/* Yearly productivity heatmap */}
          <div className="mt-6 rounded-xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarDays size={20} className="text-primary" />
                <h2 className="text-lg font-semibold">
                  {currentYear} Productivity Activity
                </h2>
              </div>

              <span className="text-xs text-muted-foreground">
                {uniqueActivityDates.filter(
                  (date) => date.startsWith(String(currentYear))
                ).length}{" "}
                active days
              </span>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Your daily task completions and focus sessions throughout the year.
            </p>

            <div className="mt-6 overflow-x-auto pb-3">
              <div className="min-w-[720px]">
                <div className="grid gap-[3px] pl-8"
                  style={{
                    gridTemplateColumns: `repeat(${heatmapWeeks.length}, minmax(0, 1fr))`,
                  }}
                >
                  {heatmapWeeks.map((week, index) => (
                    <div
                      key={index}
                      className="h-5 overflow-visible text-[10px] text-muted-foreground"
                    >
                      {week.monthLabel}
                    </div>
                  ))}
                </div>

                <div className="mt-1 flex gap-2">
                  <div className="flex w-6 shrink-0 flex-col justify-between pb-0.5 text-[10px] text-muted-foreground">
                    <span>Mon</span>
                    <span>Wed</span>
                    <span>Fri</span>
                  </div>

                  <div
                    className="grid flex-1 gap-[3px]"
                    style={{
                      gridTemplateColumns: `repeat(${heatmapWeeks.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {heatmapWeeks.map((week, weekIndex) => (
                      <div
                        key={weekIndex}
                        className="flex flex-col gap-[3px]"
                      >
                        {week.days.map((day) => {
                          const dateLabel = new Date(
                            `${day.date}T00:00:00Z`
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            timeZone: "UTC",
                          });

                          const activityCount =
                            day.taskCount + day.focusSessions;

                          const tooltip = day.future
                            ? `${dateLabel}: Future date`
                            : `${dateLabel}: ${day.taskCount} completed ${
                                day.taskCount === 1 ? "task" : "tasks"
                              }, ${formatMinutes(day.focusMinutes)} focus time across ${
                                day.focusSessions
                              } ${day.focusSessions === 1 ? "session" : "sessions"}`;

                          return (
                            <div
                              key={day.date}
                              title={tooltip}
                              aria-label={tooltip}
                              className={`aspect-square w-full rounded-[2px] border border-border/30 transition hover:ring-2 hover:ring-primary ${
                                !day.inYear
                                  ? "invisible"
                                  : day.future
                                    ? "bg-muted/30"
                                    : getHeatmapColor(
                                        day.taskCount,
                                        day.focusSessions
                                      )
                              }`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Each square represents one day. Hover over a square for details.
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  Less
                </span>
                {[
                  "bg-muted",
                  "bg-emerald-200 dark:bg-emerald-950",
                  "bg-emerald-400 dark:bg-emerald-800",
                  "bg-emerald-600",
                  "bg-emerald-800 dark:bg-emerald-400",
                ].map((color, index) => (
                  <div
                    key={index}
                    className={`h-3 w-3 rounded-[2px] ${color}`}
                  />
                ))}
                <span className="text-xs text-muted-foreground">
                  More
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
              <div className="flex items-center gap-2">
                <Activity size={20} className="text-primary" />
                <h2 className="text-lg font-semibold">
                  Weekly focus activity
                </h2>
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                Focus minutes recorded each day this week.
              </p>

              <div className="mt-8 flex h-52 items-end justify-between gap-3">
                {weekDays.map((day) => (
                  <div
                    key={day.date}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <span className="text-xs text-muted-foreground">
                      {day.minutes > 0 ? day.minutes : ""}
                    </span>

                    <div className="flex h-full w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-primary/80 transition hover:bg-primary"
                        style={{
                          height: `${(day.minutes / maxMinutes) * 100}%`,
                          minHeight: day.minutes > 0 ? "5px" : "0px",
                        }}
                        title={`${day.minutes} focus minutes`}
                      />
                    </div>

                    <span className="text-xs text-muted-foreground">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-lg bg-accent/50 p-4">
                <p className="text-sm font-medium">
                  This week's focus time
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {formatMinutes(weeklyFocusMinutes)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {weeklySessions.length} completed focus sessions
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2">
                <CalendarDays size={20} className="text-primary" />
                <h2 className="text-lg font-semibold">
                  Productivity summary
                </h2>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Today's focus
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {formatMinutes(todayFocusMinutes)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {todaySessions.length} sessions today
                  </p>
                </div>

                <div className="border-t border-border pt-5">
                  <p className="text-sm text-muted-foreground">
                    This month's focus
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {formatMinutes(monthlyFocusMinutes)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {monthlySessions.length} sessions this month
                  </p>
                </div>

                <div className="border-t border-border pt-5">
                  <p className="text-sm text-muted-foreground">
                    Tasks completed this week
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {weeklyTaskCount}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Based on actual completion dates
                  </p>
                </div>

                <div className="border-t border-border pt-5">
                  <p className="text-sm text-muted-foreground">
                    Overall task progress
                  </p>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {completionRate}% of all tasks completed
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <CalendarCheck size={20} className="text-primary" />
              <h2 className="text-lg font-semibold">
                Weekly task activity
              </h2>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Tasks completed on each day, based on their actual completion timestamps.
            </p>

            <div className="mt-6 grid grid-cols-7 gap-3">
              {weekDays.map((day) => (
                <div
                  key={day.date}
                  className="rounded-lg bg-accent/40 p-3 text-center"
                >
                  <p className="text-xs text-muted-foreground">
                    {day.label}
                  </p>
                  <p className="mt-2 text-xl font-bold">
                    {day.taskCount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {day.taskCount === 1 ? "task" : "tasks"}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              {weeklyTaskCount} tasks completed this week.
            </p>
          </div>

          <div className="mt-6 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <Clock3 size={20} className="text-primary" />
              <h2 className="text-lg font-semibold">
                Recent focus sessions
              </h2>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Your latest completed focus sessions.
            </p>

            {allSessions.length === 0 ? (
              <div className="py-12 text-center">
                <Brain
                  size={32}
                  className="mx-auto mb-3 text-muted-foreground"
                />
                <p className="font-medium">No focus sessions yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Complete a focus session to see your activity here.
                </p>
                <Link
                  href="/focus"
                  className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
                >
                  Start focusing
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {allSessions.slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-accent/40 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2 text-primary">
                        <Brain size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-medium">
                          Focus session completed
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatTimestamp(session.completed_at)}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-semibold">
                      {session.duration_minutes} min
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Flame size={20} className="text-primary" />
              <h2 className="font-semibold">Keep building consistency</h2>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              You have completed {completedCount} tasks and recorded{" "}
              {allSessions.length} focus sessions across{" "}
              {uniqueActivityDates.length} productive days. Your current
              streak is {currentStreak}{" "}
              {currentStreak === 1 ? "day" : "days"}. Keep showing up
              consistently and building better productivity habits.
            </p>
          </div>

          <footer className="mt-8 border-t border-border pt-5 text-center text-xs text-muted-foreground">
            FlowTrack © 2026 · Build better habits, one task at a time.
          </footer>
        </div>
      </main>
    );
  }
