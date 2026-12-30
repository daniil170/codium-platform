"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { RobotIcon } from "./RobotIcon";

const ClassroomIntroScene = dynamic(
  () =>
    import("@/components/robot/ClassroomIntroScene").then(
      (m) => m.ClassroomIntroScene
    ),
  { ssr: false }
);

type TabId = "classroom" | "ai" | "code" | "xp";

const TABS: { id: TabId; label: string }[] = [
  { id: "classroom", label: "3D Класс" },
  { id: "ai", label: "Коди-бот" },
  { id: "code", label: "Редактор" },
  { id: "xp", label: "Лиги & XP" },
];

export function HeroPreviewWidget() {
  const [tab, setTab] = useState<TabId>("classroom");

  return (
    <div className="rounded-3xl border border-orange-200/80 bg-white/95 p-5 shadow-lg backdrop-blur sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/95">
      {/* Top Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
            <RobotIcon className="h-6 w-6" />
          </div>
          <div>
            <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Платформа Codium
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Живой 3D-класс и превью
            </div>
          </div>
        </div>

        <div className="flex flex-wrap rounded-xl border border-orange-100 bg-[#FFFBF7] p-1 dark:border-zinc-800 dark:bg-zinc-950">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-orange-500 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-4 min-h-[250px]">
        {tab === "classroom" && (
          <div className="space-y-2.5">
            <div className="relative h-60 w-full overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-b from-orange-50/70 to-indigo-50/50 dark:border-zinc-800 dark:from-zinc-950 dark:to-zinc-900">
              <ClassroomIntroScene enableOrbit={true} />
              <div className="pointer-events-none absolute bottom-2.5 left-3 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                Покрути мышкой · Коди-Бот у доски и ученики за партами
              </div>
            </div>
          </div>
        )}

        {tab === "ai" && (
          <div className="space-y-3 text-sm">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-orange-100 bg-[#FFFBF7] p-3.5 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              Привет! Какую игру или сайт мы сегодня собираем?
            </div>
            <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-zinc-900 p-3.5 text-white dark:bg-orange-500">
              Хочу кнопку, которая меняет цвет фона!
            </div>
            <div className="max-w-[90%] rounded-2xl rounded-bl-sm border border-orange-200 bg-orange-50/70 p-3.5 font-medium text-zinc-800 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-zinc-200">
              Отлично! Давай вместе: какой HTML-тег отвечает за кнопку и какое событие сработает при клике?
            </div>
          </div>
        )}

        {tab === "code" && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
              <div>
                <span className="text-indigo-400">&lt;button</span>{" "}
                <span className="text-orange-400">onClick</span>=
                <span className="text-emerald-400">&quot;nextColor()&quot;</span>
                <span className="text-indigo-400">&gt;</span>
              </div>
              <div className="pl-4 text-zinc-100">Сменить тему</div>
              <div>
                <span className="text-indigo-400">&lt;/button&gt;</span>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-orange-100 bg-[#FFFBF7] px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                Мгновенный предпросмотр в браузере
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                Готово
              </span>
            </div>
          </div>
        )}

        {tab === "xp" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div>
                <div className="text-xs font-semibold text-orange-500">
                  Лига «Бронзовые роботы»
                </div>
                <div className="mt-0.5 text-base font-bold text-zinc-900 dark:text-zinc-100">
                  340 XP · 4 место в группе
                </div>
              </div>
              <span className="rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-white">
                +15 XP
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-orange-100 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="font-bold text-zinc-900 dark:text-zinc-100">
                  Промпт дня
                </div>
                <div className="mt-1 text-zinc-500 dark:text-zinc-400">
                  Выполнено 5 дней подряд
                </div>
              </div>
              <div className="rounded-xl border border-orange-100 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="font-bold text-zinc-900 dark:text-zinc-100">
                  Портфолио
                </div>
                <div className="mt-1 text-zinc-500 dark:text-zinc-400">
                  2 готовых проекта
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
