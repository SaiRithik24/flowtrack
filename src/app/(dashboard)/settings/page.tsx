
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  UserRound,
  Mail,
  CalendarDays,
  Palette,
  Sun,
  Moon,
  Monitor,
  Check,
  Save,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ThemeOption = "light" | "dark" | "system";

export default function SettingsPage() {
  const supabase = createClient();
  const { theme, setTheme } = useTheme();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    async function loadProfile() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        setError(error?.message || "Could not load your profile.");
        setLoading(false);
        return;
      }

      setFullName(
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : ""
      );

      setEmail(user.email ?? "");
      setCreatedAt(user.created_at);
      setLoading(false);
    }

    loadProfile();
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!fullName.trim()) {
      setError("Please enter your name.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
        },
      });

      if (error) throw error;

      setFullName(fullName.trim());
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  function formatDate(value: string) {
    if (!value) return "Unavailable";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const themeOptions = [
    {
      value: "light" as ThemeOption,
      label: "Light",
      description: "Bright and clean appearance",
      icon: Sun,
    },
    {
      value: "dark" as ThemeOption,
      label: "Dark",
      description: "Easy on the eyes",
      icon: Moon,
    },
    {
      value: "system" as ThemeOption,
      label: "System",
      description: "Follow your device settings",
      icon: Monitor,
    },
  ];

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-primary">
            YOUR WORKSPACE
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Settings
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage your account and customize your FlowTrack experience.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center">
            <Loader2 className="mx-auto mb-3 animate-spin text-primary" size={26} />
            <p className="text-sm text-muted-foreground">
              Loading your settings...
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-400"
              >
                {message}
              </div>
            )}

            <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <UserRound size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Profile settings</h2>
                  <p className="text-sm text-muted-foreground">
                    Update your personal information.
                  </p>
                </div>
              </div>

              <form onSubmit={saveProfile} className="space-y-5">
                <div>
                  <label
                    htmlFor="full-name"
                    className="mb-2 block text-sm font-medium"
                  >
                    Full name
                  </label>

                  <input
                    id="full-name"
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(event) => {
                      setFullName(event.target.value);
                      setMessage("");
                      setError("");
                    }}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <input
                      id="email"
                      type="email"
                      value={email}
                      disabled
                      className="w-full rounded-lg border border-border bg-muted py-3 pl-10 pr-4 text-sm text-muted-foreground"
                    />
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Your registered email address cannot be changed here.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays size={17} />
                    Member since {formatDate(createdAt)}
                  </div>

                  <button
                    type="submit"
                    disabled={saving || !fullName.trim()}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Palette size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Appearance</h2>
                  <p className="text-sm text-muted-foreground">
                    Choose how FlowTrack looks on your device.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = mounted && theme === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTheme(option.value)}
                      className={`relative rounded-xl border p-5 text-left transition ${
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50 hover:bg-accent/40"
                      }`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div
                          className={`rounded-lg p-3 ${
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon size={22} />
                        </div>

                        {selected && (
                          <Check size={19} className="text-primary" />
                        )}
                      </div>

                      <p className="font-semibold">{option.label}</p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <p className="mt-5 text-xs text-muted-foreground">
                Your theme preference is applied immediately and managed by
                your browser.
              </p>
            </section>

            <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Mail size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold">Account information</h2>
                  <p className="text-sm text-muted-foreground">
                    Your FlowTrack account details.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-border">
                <div className="flex flex-wrap justify-between gap-2 py-4">
                  <span className="text-sm text-muted-foreground">
                    Account status
                  </span>
                  <span className="text-sm font-medium text-emerald-500">
                    Active
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2 py-4">
                  <span className="text-sm text-muted-foreground">
                    Email address
                  </span>
                  <span className="break-all text-sm font-medium">
                    {email}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2 py-4">
                  <span className="text-sm text-muted-foreground">
                    Account created
                  </span>
                  <span className="text-sm font-medium">
                    {formatDate(createdAt)}
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
