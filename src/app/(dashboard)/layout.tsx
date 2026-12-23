
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import WorkspaceSidebar from "@/components/layout/workspace-sidebar";
import PageTransition from "@/components/shared/page-transition";
import { createClient } from "@/lib/supabase/server";

type DashboardContentProps = {
  children: React.ReactNode;
};

export const instant = false;

export default function DashboardLayout({
  children,
}: DashboardContentProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DashboardContent>{children}</DashboardContent>
    </Suspense>
  );
}

async function DashboardContent({
  children,
}: DashboardContentProps) {
  await io();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";

  return (
    <div className="min-h-screen bg-background">
      <WorkspaceSidebar
        email={user.email ?? ""}
        fullName={fullName}
        createdAt={user.created_at}
      />

      <main className="min-h-screen pt-16 pb-20 lg:pb-0 lg:pt-0 lg:pl-64">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
