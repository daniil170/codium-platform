"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { IdleQuirk, RobotAction } from "@/lib/robot/animations";
import type { UserRole } from "@/lib/auth";

const LearningTownScene = dynamic(
  () =>
    import("@/components/robot/LearningTownScene").then(
      (m) => m.LearningTownScene
    ),
  { ssr: false }
);

export function LearningTownCard({ role = "student" }: { role?: UserRole }) {
  const [status, setStatus] = useState(
    "Коди-Бот патрулирует Учебный городок Codium"
  );
  const [cmd, setCmd] = useState<{
    type: "action" | "quirk";
    value: RobotAction | IdleQuirk;
    id: number;
  } | null>(null);

  const sendCmd = (type: "action" | "quirk", value: RobotAction | IdleQuirk) => {
    setCmd({ type, value, id: Date.now() + Math.random() });
  };

  const townBuildings =
    role === "teacher"
      ? [
          { href: "/app/lessons", label: "Школа уроков" },
          { href: "/app/calls", label: "Видеокласс" },
          { href: "/app/messages", label: "Мессенджер" },
          { href: "/app/workspace", label: "Лаборатория кода" },
        ]
      : role === "parent"
      ? [{ href: "/app/messages", label: "Чат с учителем" }]
      : [
          { href: "/app/lessons", label: "Школа уроков" },
          { href: "/app/calls", label: "Видеокласс" },
          { href: "/app/workspace", label: "Лаборатория ИИ" },
          { href: "/app/games", label: "Арена игр" },
          { href: "/app/shop", label: "Магазин" },
        ];

  return (
    <div className="overflow-hidden rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50/90 via-white to-indigo-50/80 p-4 sm:p-5 dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-orange-500" />
            <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
              Учебный городок Codium (3D)
            </h2>
          </div>
          <p className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {status} · Кликни по поляне в городке, чтобы Коди-Бот побежал туда!
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => sendCmd("action", "wave")}
            className="cursor-pointer rounded-xl border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Махнуть
          </button>
          <button
            type="button"
            onClick={() => sendCmd("quirk", "hop")}
            className="cursor-pointer rounded-xl border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Прыжок
          </button>
          <button
            type="button"
            onClick={() => sendCmd("quirk", "sneeze")}
            className="cursor-pointer rounded-xl border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Чихнуть
          </button>
          <button
            type="button"
            onClick={() => sendCmd("quirk", "happyWiggle")}
            className="cursor-pointer rounded-xl border border-orange-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Танец
          </button>
          <button
            type="button"
            onClick={() => sendCmd("action", "celebrate")}
            className="cursor-pointer rounded-xl bg-orange-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-orange-600"
          >
            Победа!
          </button>
        </div>
      </div>

      <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-b from-sky-100/70 via-amber-50/40 to-emerald-50/40 sm:h-72 dark:border-zinc-800 dark:from-zinc-950 dark:via-indigo-950/30 dark:to-zinc-950">
        <LearningTownScene triggerCommand={cmd} onStatusChange={setStatus} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {townBuildings.map((b) => (
          <Link
            key={b.href}
            href={b.href}
            className="rounded-xl border border-orange-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-orange-400 hover:text-orange-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            {b.label} →
          </Link>
        ))}
      </div>
    </div>
  );
}
