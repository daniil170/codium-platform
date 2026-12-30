"use client";

import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/components/UserProvider";

interface EmulatorState {
  hasGeminiKey: boolean;
  aiForceDemo: boolean;
  callSimSpeaking: boolean;
  callSimHand: boolean;
  counts: {
    users: number;
    lessons: number;
    homeworks: number;
    messages: number;
  };
  students: Array<{
    id: string;
    name: string;
    email: string;
    xp: number;
    coins: number;
    plan: string;
    aiRequestsToday: number;
    aiDailyLimit: number;
  }>;
  threads: Array<{ id: string; slug: string; name: string }>;
}

export default function EmulatorPage() {
  const { user, refreshUser, switchDemoRole } = useUser();
  const [state, setState] = useState<EmulatorState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [chatSlug, setChatSlug] = useState("group");
  const [chatAuthor, setChatAuthor] = useState("София Р.");
  const [chatText, setChatText] = useState(
    "Привет! Я уже сделала свой мини-сайт в песочнице!"
  );

  const [callAuthor, setCallAuthor] = useState("Даниил Ивакин");
  const [callText, setCallText] = useState(
    "Открываем редактор кода, проверяем кнопку!"
  );

  const loadState = useCallback(async () => {
    const res = await fetch("/api/dev/emulator", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setState(data);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/dev/emulator", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setState(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const runAction = async (payload: Record<string, unknown>) => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/dev/emulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setNotice(data.message || data.error || "Готово");
      await loadState();
      await refreshUser();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Локальные эмуляторы (Dev Console)
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Управляй БД, ИИ-лимитами, чатами, звонком, тарифом и домашками прямо на localhost.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => runAction({ action: "reset_db" })}
          className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
        >
          Сбросить БД в исходное состояние
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* DB & Current Session Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">SQLite БД</div>
          <div className="mt-1 text-lg font-extrabold">
            {state?.counts.users ?? "—"} польз. · {state?.counts.lessons ?? "—"} уроков
          </div>
          <div className="text-xs text-zinc-400">
            {state?.counts.homeworks ?? 0} ДЗ · {state?.counts.messages ?? 0} сообщ.
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Текущая сессия</div>
          <div className="mt-1 truncate text-lg font-extrabold">
            {user?.name ?? "—"}
          </div>
          <div className="text-xs text-orange-500 font-semibold">
            Роль: {user?.role} · {user?.xp ?? 0} XP · {user?.coins ?? 0} CC
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">ИИ-режим</div>
          <div className="mt-1 text-lg font-extrabold">
            {state?.aiForceDemo || !state?.hasGeminiKey
              ? "Локальный эмулятор"
              : "Gemini 2.5 Flash"}
          </div>
          <div className="text-xs text-zinc-400">
            GEMINI_API_KEY: {state?.hasGeminiKey ? "задан" : "не задан (demo)"}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Быстрая смена роли</div>
          <div className="mt-2 flex gap-1.5">
            {(["student", "teacher", "parent"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => switchDemoRole(r)}
                className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold ${
                  user?.role === r
                    ? "bg-orange-500 text-white"
                    : "bg-orange-50 text-orange-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {r === "student" ? "Уч." : r === "teacher" ? "Преп." : "Род."}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Emulators Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* 1. AI & Quota Emulator */}
        <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">1. Эмулятор ИИ, квот и тарифов</h2>
          <p className="text-xs text-zinc-500">
            Тестируйте лимиты запросов (429), переключение тарифа и принудительный оффлайн-эмулятор Gemini.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({
                  action: "toggle_ai_demo",
                  forceDemo: !state?.aiForceDemo,
                })
              }
              className="cursor-pointer rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-700 hover:bg-orange-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-orange-300"
            >
              {state?.aiForceDemo
                ? "Разрешить Gemini API"
                : "Принудительно эмулятор ИИ"}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({ action: "set_ai_usage", mode: "reset" })
              }
              className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Сбросить лимит AI (0)
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({ action: "set_ai_usage", mode: "exhaust" })
              }
              className="cursor-pointer rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Исчерпать лимит (тест 429)
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => runAction({ action: "toggle_plan" })}
              className="cursor-pointer rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
            >
              Переключить тариф (Basic / Extended)
            </button>
          </div>
        </div>

        {/* 2. Economy & Homework Emulator */}
        <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">2. Эмулятор экономики и домашних заданий</h2>
          <p className="text-xs text-zinc-500">
            Мгновенно выдавайте XP/CC для теста магазина и лиги или создавайте сданные домашки для кабинета учителя.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({ action: "grant_rewards", xp: 100, coins: 100 })
              }
              className="cursor-pointer rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              +100 XP и +100 CC ученику
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => runAction({ action: "simulate_homework" })}
              className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              Симулировать сдачу ДЗ (для учителя)
            </button>
          </div>
        </div>

        {/* 3. Messenger Emulator */}
        <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">3. Эмулятор входящих сообщений в чате</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={chatSlug}
              onChange={(e) => setChatSlug(e.target.value)}
              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
            >
              <option value="group">Общий чат группы</option>
              <option value="teacher">Чат с преподавателем</option>
            </select>
            <input
              type="text"
              value={chatAuthor}
              onChange={(e) => setChatAuthor(e.target.value)}
              placeholder="От имени..."
              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({
                  action: "simulate_chat",
                  slug: chatSlug,
                  authorName: chatAuthor,
                  text: chatText,
                })
              }
              className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Отправить в чат
            </button>
          </div>
        </div>

        {/* 4. Call Room Emulator */}
        <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">4. Эмулятор видеокомнаты (/app/calls)</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({
                  action: "simulate_call",
                  subAction: "toggle_speaking",
                })
              }
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold ${
                state?.callSimSpeaking
                  ? "bg-emerald-600 text-white"
                  : "border border-orange-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              }`}
            >
              Речь Софии Р.: {state?.callSimSpeaking ? "ВКЛ" : "ВЫКЛ"}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({ action: "simulate_call", subAction: "toggle_hand" })
              }
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold ${
                state?.callSimHand
                  ? "bg-orange-500 text-white"
                  : "border border-orange-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              }`}
            >
              Поднятая рука Софии: {state?.callSimHand ? "ВКЛ" : "ВЫКЛ"}
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={callAuthor}
              onChange={(e) => setCallAuthor(e.target.value)}
              className="w-36 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={callText}
              onChange={(e) => setCallText(e.target.value)}
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAction({
                  action: "simulate_call",
                  subAction: "message",
                  authorName: callAuthor,
                  text: callText,
                })
              }
              className="cursor-pointer rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
            >
              В чат звонка
            </button>
          </div>
        </div>
      </div>

      {/* Students table */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Состояние учеников в локальной БД</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-orange-100 text-zinc-500 dark:border-zinc-800">
                <th className="pb-2">Имя</th>
                <th className="pb-2">Email</th>
                <th className="pb-2">Тариф</th>
                <th className="pb-2">AI сегодня</th>
                <th className="pb-2">XP / CC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100/60 dark:divide-zinc-800">
              {(state?.students ?? []).map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 font-semibold">{s.name}</td>
                  <td className="py-2.5 font-mono text-zinc-500">{s.email}</td>
                  <td className="py-2.5">{s.plan}</td>
                  <td className="py-2.5">
                    {s.aiRequestsToday} / {s.aiDailyLimit}
                  </td>
                  <td className="py-2.5 font-bold text-orange-500">
                    {s.xp} XP · {s.coins} CC
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
