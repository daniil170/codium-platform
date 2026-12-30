"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { RobotIcon } from "./RobotIcon";
import { useUser } from "./UserProvider";
import type { UserRole } from "@/lib/auth";

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  roles: UserRole[];
}> = [
  { href: "/app", label: "Дашборд", roles: ["student"] },
  { href: "/app/calls", label: "Видеозвонки", roles: ["student", "teacher"] },
  {
    href: "/app/messages",
    label: "Мессенджер",
    roles: ["student", "teacher", "parent"],
  },
  {
    href: "/app/lessons",
    label: "Уроки и конспекты",
    roles: ["student", "teacher"],
  },
  {
    href: "/app/workspace",
    label: "Песочница & Код",
    roles: ["student", "teacher"],
  },
  { href: "/app/games", label: "Игры и XP", roles: ["student"] },
  { href: "/app/shop", label: "Магазин", roles: ["student"] },
  { href: "/app/league", label: "Лига и портфолио", roles: ["student"] },
  { href: "/app/teacher", label: "Дашборд", roles: ["teacher"] },
  { href: "/app/parent", label: "Дашборд", roles: ["parent"] },
  {
    href: "/app/emulator",
    label: "Эмуляторы (Dev)",
    roles: ["student", "teacher", "parent"],
  },
];

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, switchDemoRole } = useUser();
  const [dark, setDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const role: UserRole = user?.role ?? "student";
  const owned = user?.ownedTitles ?? [];
  const hasNeonFrame = owned.includes("Неоновая рамка аватара");
  const hasCyberNight = owned.includes("Тема «Кибер-ночь»");
  const hasBugBadge = owned.includes("Бейдж «Охотник за багами»");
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
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
                </svg>
              </button>

              <Link href="/" className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 ${
                    hasNeonFrame
                      ? "ring-2 ring-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.55)]"
                      : ""
                  }`}
                >
                  <RobotIcon className="h-7 w-7" />
                </div>
                <span className="text-base font-bold tracking-tight sm:text-lg">
                  Codium <span className="text-orange-500">Platform</span>
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Student XP & CC badge */}
              {user && user.role === "student" && (
                <div className="hidden items-center gap-2 rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-bold md:flex dark:border-zinc-800 dark:bg-zinc-900">
                  {hasBugBadge && (
                    <span
                      title="Бейдж «Охотник за багами»"
                      className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-400"
                    >
                      BugHunter
                    </span>
                  )}
                  {hasCyberNight && (
                    <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] text-indigo-600 dark:text-indigo-400">
                      Cyber
                    </span>
                  )}
                  <span className="text-orange-500">{user.xp} XP</span>
                  <span className="text-zinc-300 dark:text-zinc-700">|</span>
                  <span className="text-indigo-500">{user.coins} CC</span>
                </div>
              )}

              {/* Quick Demo Role Switcher */}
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
                    onClick={() => switchDemoRole(r.id)}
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

              {/* User profile & logout */}
              {user && (
                <div className="hidden items-center gap-2 rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold md:flex dark:border-zinc-800 dark:bg-zinc-900">
                  <span className="max-w-[120px] truncate">{user.name}</span>
                  <button
                    type="button"
                    onClick={logout}
                    className="cursor-pointer text-zinc-400 hover:text-rose-500"
                    title="Выйти"
                  >
                    Выйти
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label="Переключить тему"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {dark ? (
                  <svg
                    viewBox="0 0 20 20"
                    className="h-4 w-4 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="10" cy="10" r="3.5" />
                    <path
                      d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 20 20"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      d="M15.5 12.2A6 6 0 017.8 4.5a6 6 0 107.7 7.7z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="border-t border-orange-100 bg-white px-4 py-3 lg:hidden dark:border-zinc-800 dark:bg-zinc-900">
              {user && (
                <div className="mb-3 flex items-center justify-between rounded-xl bg-orange-50/70 px-3 py-2 text-xs font-semibold dark:bg-zinc-800">
                  <span>{user.name}</span>
                  <button
                    type="button"
                    onClick={logout}
                    className="text-rose-500"
                  >
                    Выйти
                  </button>
                </div>
              )}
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
                    onClick={() => switchDemoRole(r.id)}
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
