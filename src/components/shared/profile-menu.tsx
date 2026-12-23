"use client";

import LogoutButton from "@/components/shared/logout-button";
import { ChevronDown, UserRound, CalendarDays } from "lucide-react";

type ProfileMenuProps = {
  email: string;
  fullName: string;
  createdAt: string;
};

export default function ProfileMenu({
  email,
  fullName,
  createdAt,
}: ProfileMenuProps) {
  const initials = fullName
    ? fullName
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SR";

  const accountCreated = new Date(createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <details className="group relative w-full">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg p-2 transition hover:bg-accent [&::-webkit-details-marker]:hidden">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
          {initials}
        </div>

        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-semibold">
            {fullName || "FlowTrack User"}
          </p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>

        <ChevronDown
          size={16}
          className="shrink-0 text-muted-foreground transition group-open:rotate-180"
        />
      </summary>

      <div className="absolute bottom-full left-0 z-50 mb-2 w-full min-w-56 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
        <div className="border-b border-border p-4">
          <p className="font-semibold">{fullName || "FlowTrack User"}</p>
          <p className="mt-1 break-all text-xs text-muted-foreground">
            {email}
          </p>
        </div>

        <div className="space-y-4 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Account information
          </p>

          <div className="flex items-start gap-3">
            <UserRound size={18} className="mt-0.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Email address</p>
              <p className="break-all text-sm font-medium">{email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="shrink-0 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Member since</p>
              <p className="text-sm font-medium">{accountCreated}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-border p-3">
          <LogoutButton />
        </div>
      </div>
    </details>
  );
}