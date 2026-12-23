
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Brain,
  Coffee,
  Bell,
  Settings2,
  CheckCircle2,
  Sparkles,
  Timer,
} from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";

const MODES: {
  id: TimerMode;
  label: string;
  description: string;
  icon: typeof Brain;
}[] = [
  {
    id: "focus",
    label: "Focus",
    description: "Time to concentrate",
    icon: Brain,
  },
  {
    id: "shortBreak",
    label: "Short Break",
    description: "Take a quick breather",
    icon: Coffee,
  },
  {
    id: "longBreak",
    label: "Long Break",
    description: "Recharge your mind",
    icon: Sparkles,
  },
];

const CIRCLE_RADIUS = 112;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export default function FocusPage() {
  const [mode, setMode] = useState<TimerMode>("focus");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("25");
  const [seconds, setSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [saveStatus, setSaveStatus] = useState("");

  const audioContextRef = useRef<AudioContext | null>(null);
  const completionHandled = useRef(false);

  const durations: Record<TimerMode, number> = {
    focus: focusMinutes * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  const modeLabels: Record<TimerMode, string> = {
    focus: "Focus Session",
    shortBreak: "Short Break",
    longBreak: "Long Break",
  };

  const progress = Math.min(
    100,
    Math.max(0, ((durations[mode] - seconds) / durations[mode]) * 100)
  );

  const strokeOffset =
    CIRCLE_CIRCUMFERENCE -
    (progress / 100) * CIRCLE_CIRCUMFERENCE;

  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");

  const remainingSeconds = (seconds % 60)
    .toString()
    .padStart(2, "0");

  const playAlarm = () => {
    const audioContext = audioContextRef.current;

    if (!audioContext) return;

    void audioContext.resume().then(() => {
      [880, 660, 880].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        const startTime = audioContext.currentTime + index * 0.4;

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          startTime + 0.25
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.25);
      });
    });
  };

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      setSeconds((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (seconds !== 0 || !isRunning || completionHandled.current) {
      return;
    }

    completionHandled.current = true;
    setIsRunning(false);

    if (mode === "focus") {
      setCompletedSessions((count) => count + 1);
      setSaveStatus("Saving your focus session...");

      const saveSession = async () => {
        const supabase = createClient();

        try {
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();

          if (userError || !user) {
            setSaveStatus("Could not identify your account.");

            toast.error("Could not identify your account", {
              description: "Please log in again and try another focus session.",
            });

            return;
          }

          const { error } = await supabase
            .from("focus_sessions")
            .insert({
              duration_minutes: focusMinutes,
            });

          if (error) {
            console.error("Focus session save error:", error);

            setSaveStatus("Could not save focus session.");

            toast.error("Focus session could not be saved", {
              description: error.message,
            });

            return;
          }

          setSaveStatus("Focus session saved successfully!");

          toast.success("Focus session completed!", {
            description: `${focusMinutes} minutes of focused work saved successfully.`,
          });
        } catch (error) {
          console.error("Focus session error:", error);

          setSaveStatus("Could not save focus session.");

          toast.error("Something went wrong", {
            description: "Your focus session could not be saved.",
          });
        }
      };

      void saveSession();
    } else {
      setSaveStatus("Break completed. Ready for another session?");
    }

    playAlarm();
  }, [seconds, isRunning, mode, focusMinutes]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        void audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  const startTimer = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    void audioContextRef.current.resume();

    if (seconds > 0) {
      completionHandled.current = false;
      setSaveStatus("");
      setIsRunning(true);
    }
  };

  const changeMode = (newMode: TimerMode) => {
    completionHandled.current = false;
    setIsRunning(false);
    setSaveStatus("");
    setMode(newMode);

    setSeconds(
      newMode === "focus"
        ? focusMinutes * 60
        : newMode === "shortBreak"
          ? 5 * 60
          : 15 * 60
    );
  };

  const resetTimer = () => {
    completionHandled.current = false;
    setIsRunning(false);
    setSaveStatus("");
    setSeconds(durations[mode]);
  };

  const applyCustomTimer = () => {
    const value = Number(customMinutes);

    if (!Number.isInteger(value) || value < 1 || value > 180) {
      alert("Please enter a duration between 1 and 180 minutes.");
      return;
    }

    completionHandled.current = false;
    setIsRunning(false);
    setSaveStatus("");
    setFocusMinutes(value);
    setSeconds(value * 60);
    setMode("focus");
  };

  const activeMode = MODES.find((item) => item.id === mode)!;
  const ActiveIcon = activeMode.icon;

  return (
    <main className="focus-page-enter min-h-screen overflow-hidden bg-background px-4 py-6 text-foreground sm:px-6 md:px-10 md:py-10">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="focus-background-glow absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="focus-background-glow absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-primary/5 blur-[100px]" />
      </div>

      <div className="relative z-10">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:-translate-x-1 hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="mx-auto max-w-4xl">
          <header className="focus-header-enter mb-9 text-center">
            <div className="mb-4 inline-flex rounded-2xl border border-primary/20 bg-primary/10 p-4 text-primary shadow-lg shadow-primary/5">
              <Brain size={30} />
            </div>

            <div className="mb-2 flex items-center justify-center gap-2">
              <Sparkles size={16} className="text-primary" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                Productivity mode
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Focus Timer
            </h1>

            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Focus deeply. Rest intentionally. Achieve more.
            </p>
          </header>

          <section className="focus-panel-enter rounded-3xl border border-border/70 bg-card/80 p-5 shadow-2xl shadow-black/5 backdrop-blur-xl sm:p-8 md:p-10">
            <div className="mb-9 grid grid-cols-3 gap-2 rounded-2xl bg-muted/70 p-1.5">
              {MODES.map((timerMode) => {
                const Icon = timerMode.icon;
                const isActive = mode === timerMode.id;

                return (
                  <button
                    key={timerMode.id}
                    onClick={() => changeMode(timerMode.id)}
                    className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 text-xs font-semibold transition-all duration-300 sm:flex-row sm:gap-2 sm:text-sm ${
                      isActive
                        ? "scale-[1.02] bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-muted-foreground hover:bg-background hover:text-foreground"
                    }`}
                  >
                    <Icon size={17} />
                    {timerMode.label}
                  </button>
                );
              })}
            </div>

            <div className="mb-5 text-center">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isRunning ? "animate-pulse bg-emerald-500" : "bg-primary"
                  }`}
                />
                {isRunning ? "Session in progress" : modeLabels[mode]}
              </div>

              <p className="text-sm text-muted-foreground">
                {activeMode.description}
              </p>
            </div>

            <div className="focus-timer-ring relative mx-auto flex aspect-square w-full max-w-[310px] items-center justify-center">
              <svg
                viewBox="0 0 250 250"
                className="absolute inset-0 h-full w-full -rotate-90 overflow-visible"
                aria-hidden="true"
              >
                <circle
                  cx="125"
                  cy="125"
                  r={CIRCLE_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-muted"
                />

                <circle
                  cx="125"
                  cy="125"
                  r={CIRCLE_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className="text-primary focus-progress-ring"
                  style={{
                    strokeDasharray: CIRCLE_CIRCUMFERENCE,
                    strokeDashoffset: strokeOffset,
                  }}
                />
              </svg>

              <div
                className={`absolute inset-5 rounded-full bg-primary/5 blur-2xl ${
                  isRunning ? "focus-ring-glow" : ""
                }`}
              />

              <div className="relative z-10 text-center">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                  {isRunning ? "Time remaining" : "Your timer"}
                </p>

                <div
                  className="text-6xl font-bold tabular-nums tracking-tighter sm:text-7xl"
                  aria-live="off"
                  aria-label={`${minutes} minutes and ${remainingSeconds} seconds remaining`}
                >
                  {minutes}:{remainingSeconds}
                </div>

                <p className="mt-3 text-sm text-muted-foreground">
                  {seconds === 0
                    ? "Session complete!"
                    : isRunning
                      ? "Stay in the zone..."
                      : "Ready when you are"}
                </p>
              </div>
            </div>

            <div className="mx-auto mt-7 max-w-sm">
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>Session progress</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {Math.round(progress)}%
                </span>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Timer progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-1000 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={isRunning ? () => setIsRunning(false) : startTimer}
                disabled={seconds === 0}
                className="focus-control-button inline-flex min-w-40 items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRunning ? <Pause size={19} /> : <Play size={19} />}
                {isRunning ? "Pause Timer" : "Start Focus"}
              </button>

              <button
                onClick={resetTimer}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-6 py-3.5 font-semibold transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:bg-muted active:scale-95"
              >
                <RotateCcw size={18} />
                Reset
              </button>
            </div>

            {seconds === 0 && (
              <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={18} />
                {mode === "focus"
                  ? "Great work! Your focus session is complete."
                  : "Break complete! You're ready to get back to work."}
              </div>
            )}
          </section>

          <section className="focus-panel-enter mt-6 rounded-2xl border border-border/70 bg-card/80 p-5 shadow-lg shadow-black/5 backdrop-blur-xl sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                <Settings2 size={20} />
              </div>

              <div>
                <h2 className="font-semibold">Customize your session</h2>
                <p className="text-xs text-muted-foreground">
                  Set your preferred focus duration
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                min="1"
                max="180"
                value={customMinutes}
                onChange={(event) => setCustomMinutes(event.target.value)}
                disabled={isRunning}
                aria-label="Custom focus duration in minutes"
                className="w-28 rounded-xl border border-border bg-background px-4 py-3 text-center font-semibold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              />

              <span className="text-sm text-muted-foreground">minutes</span>

              <button
                onClick={applyCustomTimer}
                disabled={isRunning}
                className="rounded-xl bg-primary/10 px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply Duration
              </button>

              <p className="w-full text-xs text-muted-foreground">
                Choose between 1 and 180 minutes. Pause the timer before changing its duration.
              </p>
            </div>
          </section>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="focus-stat-card rounded-2xl border border-border/70 bg-card p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <CheckCircle2 size={22} />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Completed focus sessions
                  </p>
                  <p className="text-3xl font-bold tabular-nums">
                    {completedSessions}
                  </p>
                </div>
              </div>
            </div>

            <div className="focus-stat-card rounded-2xl border border-border/70 bg-card p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Timer size={22} />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Current session length
                  </p>
                  <p className="text-3xl font-bold tabular-nums">
                    {durations[mode] / 60}{" "}
                    <span className="text-base font-medium text-muted-foreground">
                      min
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {saveStatus && (
            <p
              aria-live="polite"
              className="mt-5 text-center text-sm text-muted-foreground"
            >
              {saveStatus}
            </p>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground sm:text-sm">
            <Bell size={16} className="shrink-0 text-primary" />
            An alarm will play when your timer finishes.
          </div>
        </div>
      </div>
    </main>
  );
}
