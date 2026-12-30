"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/components/UserProvider";

interface Lesson {
  id: string;
  number: number;
  module: string;
  title: string;
  date: string;
  status: string;
  summary: string;
  promptExample: string;
  codeExample: string;
  zoomUrl: string | null;
}

export default function LessonsPage() {
  const { user, refreshUser } = useUser();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedModule, setSelectedModule] = useState<string>("all");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/lessons")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.lessons) setLessons(data.lessons);
      })
      .catch(() => {});
  }, []);

  const markRead = async (lessonId: string) => {
    setNotice(null);
    const res = await fetch("/api/lessons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId }),
    });
    const data = await res.json();
    if (data?.awarded) {
      setNotice(`Конспект изучен! Начислено +${data.xp} XP и +${data.coins} CC.`);
      await refreshUser();
    } else {
      setNotice("Этот конспект уже отмечен как изученный.");
    }
  };

  const modules = Array.from(new Set(lessons.map((l) => l.module)));
  const visibleLessons =
    selectedModule === "all"
      ? lessons
      : lessons.filter((l) => l.module === selectedModule);
  const completedCount = lessons.filter((l) => l.status === "completed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Уроки и электронные конспекты
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Программа курса, конспекты и мгновенный запуск примеров в песочнице.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-orange-500 dark:border-zinc-800 dark:bg-zinc-900">
          Пройдено: {completedCount} / {lessons.length} уроков
        </div>
      </div>

      {/* Adventure Map Module Filter */}
      {modules.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedModule("all")}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedModule === "all"
                ? "bg-orange-500 text-white"
                : "border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            }`}
          >
            Все модули ({lessons.length})
          </button>
          {modules.map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => setSelectedModule(mod)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                selectedModule === mod
                  ? "bg-orange-500 text-white"
                  : "border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <div className="space-y-5">
        {visibleLessons.length === 0 && (
          <div className="rounded-2xl border border-orange-100 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            Уроки курса ещё не добавлены — преподаватель скоро опубликует расписание и первые конспекты.
          </div>
        )}
        {visibleLessons.map((lesson) => {
          const sandboxUrl = `/app/workspace?task=${encodeURIComponent(
            lesson.promptExample
          )}&code=${encodeURIComponent(lesson.codeExample)}`;
          const codeUrl = `/app/workspace?mode=code&code=${encodeURIComponent(
            lesson.codeExample
          )}`;

          return (
            <div
              key={lesson.id}
              className="rounded-2xl border border-orange-100 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-orange-500">
                  {lesson.module} · Урок {lesson.number}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    lesson.status === "completed"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                  }`}
                >
                  {lesson.status === "completed"
                    ? "Пройден (+20 XP)"
                    : lesson.date}
                </span>
              </div>

              <h2 className="mt-2 text-lg font-bold">{lesson.title}</h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {lesson.summary}
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-orange-500">
                    Пример промпта
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {lesson.promptExample}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs text-zinc-200">
                  <div className="mb-1 text-[11px] font-sans font-bold uppercase tracking-wider text-indigo-400">
                    Пример кода
                  </div>
                  <code className="break-all">{lesson.codeExample}</code>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={sandboxUrl}
                  className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  Попробовать промпт в песочнице
                </Link>
                <Link
                  href={codeUrl}
                  className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  Запустить код в редакторе
                </Link>
                {user?.role === "student" && (
                  <button
                    type="button"
                    onClick={() => markRead(lesson.id)}
                    className="cursor-pointer rounded-xl border border-orange-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    Отметить прочитанным (+20 XP)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
