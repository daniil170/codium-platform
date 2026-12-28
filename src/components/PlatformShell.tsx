"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { RobotIcon } from "./RobotIcon";
import type { UserRole } from "@/lib/platform-data";

const NAV_ITEMS = [
  { href: "/app", label: "Дашборд", roles: ["student", "teacher", "parent"] },
  { href: "/app/calls", label: "Видеозвонки", roles: ["student", "teacher"] },
  { href: "/app/messages", label: "Мессенджер", roles: ["student", "teacher", "parent"] },
  { href: "/app/lessons", label: "Уроки и конспекты", roles: ["student", "teacher"] },
  { href: "/app/workspace", label: "Песочница & Код", roles: ["student", "teacher"] },
  { href: "/app/games", label: "Игры и XP", roles: ["student"] },
  { href: "/app/shop", label: "Магазин", roles: ["student"] },
  { href: "/app/league", label: "Лига и портфолио", roles: ["student"] },
  { href: "/app/teacher", label: "Преподаватель", roles: ["teacher"] },
  { href: "/app/parent", label: "Родитель", roles: ["parent"] },
];

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [role, setRole] = useState<UserRole>("student");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const switchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === "student") router.push("/app");
    if (nextRole === "teacher") router.push("/app/teacher");
    if (nextRole === "parent") router.push("/app/parent");
  };

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-[#FFFBF7] text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
        {/* Top Header */}
        <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#FFFBF7]/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-label="Открыть меню"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-white lg:hidden dark:border-zinc-800 dark:bg-zinc-900"
              >
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
                </svg>
              </button>

              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10">
                  <RobotIcon className="h-7 w-7" />
                </div>
                <span className="text-base font-bold tracking-tight sm:text-lg">
                  Codium <span className="text-orange-500">Platform</span>
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Role Switcher */}
              <div className="hidden rounded-xl border border-orange-200 bg-white p-1 sm:flex dark:border-zinc-800 dark:bg-zinc-900">
                {(
                  [
                    { id: "student", label: "Ученик" },
                    { id: "teacher", label: "Преподаватель" },
                    { id: "parent", label: "Родитель" },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => switchRole(r.id)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      role === r.id
                        ? "bg-orange-500 text-white"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label="Переключить тему"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {dark ? (
                  <svg viewBox="0 0 20 20" className="h-4 w-4 text-orange-400" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="10" cy="10" r="3.5" />
                    <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M15.5 12.2A6 6 0 017.8 4.5a6 6 0 107.7 7.7z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="border-t border-orange-100 bg-white px-4 py-3 lg:hidden dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-3 flex gap-1.5 sm:hidden">
                {(
                  [
                    { id: "student", label: "Ученик" },
                    { id: "teacher", label: "Преподаватель" },
                    { id: "parent", label: "Родитель" },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => switchRole(r.id)}
                    className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold ${
                      role === r.id
                        ? "bg-orange-500 text-white"
                        : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <nav className="grid grid-cols-2 gap-2">
                {visibleNav.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                        active
                          ? "bg-orange-500 text-white"
                          : "bg-orange-50/70 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}
        </header>

        {/* Main Layout */}
        <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
          {/* Desktop Sidebar */}
          <aside className="hidden w-60 shrink-0 lg:block">
            <nav className="sticky top-20 space-y-1.5 rounded-2xl border border-orange-100 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              {visibleNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? "bg-orange-500 text-white shadow-xs"
                        : "text-zinc-700 hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-orange-400"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="mt-4 border-t border-orange-100 pt-3 dark:border-zinc-800">
                <Link
                  href="/"
                  className="block rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-500 hover:text-orange-500 dark:text-zinc-400"
                >
                  ← Вернуться на лендинг
                </Link>
              </div>
            </nav>
          </aside>

          {/* Page Content */}
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
