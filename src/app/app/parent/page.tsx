"use client";

import { useState } from "react";
import { LEAGUE_MEMBERS, PORTFOLIO_PROJECTS } from "@/lib/platform-data";

export default function ParentPage() {
  const [linkCode, setLinkCode] = useState("CODIUM-4821");
  const [linked, setLinked] = useState(true);

  const childStats = [
    { label: "Посещаемость", value: "100% (2/2)", sub: "Без пропусков" },
    { label: "Домашки сданы", value: "2 из 2", sub: "1 на проверке" },
    { label: "Опыт и лига", value: "340 XP", sub: "3 место · Бронзовые роботы" },
    { label: "Лимит Коди-бота", value: "24 / 30", sub: "Запросов сегодня" },
  ];

  const recentActivity = [
    { date: "Сегодня, 18:00", text: "Запланирован живой созвон: Урок 2" },
    { date: "Вчера", text: "Сдана домашка по Уроку 1 (+100 XP)" },
    { date: "2 дня назад", text: "Пройден конспект Урока 1 (+20 XP)" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Кабинет родителя
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Полная сводка по ребёнку: Артём К. · 3–4 класс · Группа Пилот-1.
          </p>
        </div>

        <span className="rounded-full bg-orange-500/10 px-3.5 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
          Тариф: Расширенный (с Коди-ботом)
        </span>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {childStats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {s.label}
            </div>
            <div className="mt-2 text-2xl font-extrabold">{s.value}</div>
            <div className="mt-1 text-xs text-orange-500">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Activity + Parent-Child Link */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Последняя активность ребёнка</h2>
          <div className="mt-4 space-y-3">
            {recentActivity.map((item, i) => (
              <div
                key={i}
                className="flex items-start justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
              >
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {item.text}
                </span>
                <span className="shrink-0 text-xs text-zinc-400">
                  {item.date}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Связь с аккаунтом ученика</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Введите код из профиля ребёнка, чтобы привязать его прогресс.
          </p>
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={linkCode}
              onChange={(e) => {
                setLinkCode(e.target.value);
                setLinked(false);
              }}
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 font-mono text-xs font-bold outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="button"
              onClick={() => setLinked(true)}
              className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              {linked ? "Привязан" : "Привязать"}
            </button>
          </div>
          <div className="mt-3 text-xs text-emerald-600 dark:text-emerald-400">
            {linked
              ? `Аккаунт связан с Артём К. (Лига: ${LEAGUE_MEMBERS[2].xp} XP)`
              : "Нажмите «Привязать» для подтверждения кода"}
          </div>
        </div>
      </div>

      {/* Child Projects */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Готовые проекты ребёнка</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PORTFOLIO_PROJECTS.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="text-xs font-semibold text-orange-500">
                {p.type} · {p.lesson}
              </div>
              <div className="mt-1 font-bold">{p.title}</div>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                {p.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
