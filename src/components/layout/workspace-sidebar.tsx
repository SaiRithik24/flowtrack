
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckCircle2,
  KanbanSquare,
  Clock3,
  TrendingUp,
  ListTodo,
  CalendarDays,
  Settings,
  Menu,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import ProfileMenu from "@/components/shared/profile-menu";

type WorkspaceSidebarProps = {
  email: string;
  fullName: string;
  createdAt: string;
};

const navigation = [
  { name: "Dashboard", shortName: "Home", href: "/", icon: LayoutDashboard },
  { name: "My Tasks", shortName: "Tasks", href: "/today", icon: CheckCircle2 },
  { name: "Kanban Board", shortName: "Board", href: "/kanban", icon: KanbanSquare },
  { name: "Calendar", shortName: "Calendar", href: "/calendar", icon: CalendarDays },
  { name: "Focus Timer", shortName: "Focus", href: "/focus", icon: Clock3 },
  { name: "Analytics", shortName: "Analytics", href: "/analytics", icon: TrendingUp },
  { name: "Settings", shortName: "Settings", href: "/settings", icon: Settings },
];

const bottomNavigation = navigation.filter((item) =>
  ["/", "/today", "/kanban", "/focus", "/analytics"].includes(item.href)
);

export default function WorkspaceSidebar({
  email,
  fullName,
  createdAt,
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function isActive(href: string) {
    return pathname === href ||
      (href !== "/" && pathname.startsWith(href + "/"));
  }

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 30 };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-sidebar p-5 lg:flex">
        <Link href="/" className="mb-10 flex items-center gap-3">
          <motion.div
            whileHover={shouldReduceMotion ? undefined : { rotate: -8, scale: 1.08 }}
            transition={transition}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          >
            <ListTodo size={22} />
          </motion.div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">FlowTrack</h1>
            <p className="text-xs text-muted-foreground">
              Productivity workspace
            </p>
          </div>
        </Link>

        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <motion.div
                key={item.href}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                transition={transition}
              >
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-3 overflow-hidden rounded-lg px-3 py-3 text-sm transition-colors duration-200 ${
                    active
                      ? "font-medium text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {active && (
                    <span className="absolute inset-0 rounded-lg bg-accent" />
                  )}

                  <motion.span
                    className="relative z-10 flex items-center gap-3"
                    animate={{ opacity: 1 }}
                  >
                    <motion.span
                      animate={
                        active && !shouldReduceMotion
                          ? { scale: [1, 1.12, 1] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.3 }}
                    >
                      <Icon size={18} />
                    </motion.span>
                    {item.name}
                  </motion.span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border pt-4">
          <ProfileMenu
            email={email}
            fullName={fullName}
            createdAt={createdAt}
          />
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <motion.div
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"
          >
            <ListTodo size={20} />
          </motion.div>
          <span className="text-lg font-bold">FlowTrack</span>
        </Link>

        <motion.button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
          className="rounded-lg border border-border p-2 transition hover:bg-accent"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={menuOpen ? "close" : "open"}
              initial={shouldReduceMotion ? false : { rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex"
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            />

            <motion.aside
              initial={shouldReduceMotion ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: shouldReduceMotion ? 0 : "100%" }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed inset-y-0 right-0 z-50 flex w-[min(300px,85vw)] flex-col border-l border-border bg-sidebar p-5 shadow-2xl lg:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="text-lg font-bold">Workspace</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-2 transition hover:bg-accent"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 space-y-2">
                {navigation.map((item, index) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <motion.div
                      key={item.href}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.2,
                        delay: shouldReduceMotion ? 0 : index * 0.04,
                      }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex items-center gap-3 overflow-hidden rounded-lg px-3 py-3 text-sm transition-colors ${
                          active
                            ? "font-medium text-accent-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <span className="absolute inset-0 rounded-lg bg-accent" />
                        )}

                        <span className="relative z-10 flex items-center gap-3">
                          <Icon size={19} />
                          {item.name}
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <div className="border-t border-border pt-4">
                <ProfileMenu
                  email={email}
                  fullName={fullName}
                  createdAt={createdAt}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-background/95 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur lg:hidden">
        {bottomNavigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-col items-center gap-1 overflow-hidden rounded-lg py-2 text-[10px] font-medium transition ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {active && (
                <span className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-primary" />
              )}

              <motion.span
                whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                className="relative z-10 flex flex-col items-center gap-1"
              >
                <Icon size={20} />
                <span className="truncate">{item.shortName}</span>
              </motion.span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
