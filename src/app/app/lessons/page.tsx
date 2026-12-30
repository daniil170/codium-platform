"use client";

import { useCallback, useEffect, useState } from "react";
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
  const isTeacher = user?.role === "teacher";

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedModule, setSelectedModule] = useState<string>("all");
  const [activeScreen, setActiveScreen] = useState<"map" | "create">("map");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create lesson state (teacher only)
  const [lessonNumber, setLessonNumber] = useState("1");
  const [lessonModule, setLessonModule] = useState("Модуль 1 · Знакомство с ИИ");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDate, setLessonDate] = useState("Пн, 18:00");
  const [lessonSummary, setLessonSummary] = useState("");
  const [lessonPrompt, setLessonPrompt] = useState("");
  const [lessonCode, setLessonCode] = useState("");
  const [lessonZoomUrl, setLessonZoomUrl] = useState("");
  const [lessonHwTitle, setLessonHwTitle] = useState("");
  const [lessonHwXp, setLessonHwXp] = useState("100");
  const [submitting, setSubmitting] = useState(false);

  // Edit lesson state (teacher only)
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editModule, setEditModule] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editZoomUrl, setEditZoomUrl] = useState("");

  const loadLessons = useCallback(async () => {
    const res = await fetch("/api/lessons", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const list: Lesson[] = data?.lessons ?? [];
    setLessons(list);
    if (list.length > 0) {
      const maxNum = Math.max(...list.map((l) => l.number));
      setLessonNumber(String(Math.min(99, maxNum + 1)));
    } else {
      setLessonNumber("1");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/lessons", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.lessons) return;
        const list: Lesson[] = data.lessons;
        setLessons(list);
        if (list.length > 0) {
          const maxNum = Math.max(...list.map((l) => l.number));
          setLessonNumber(String(Math.min(99, maxNum + 1)));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const markRead = async (lessonId: string) => {
    setNotice(null);
    setErrorMsg(null);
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

  const createLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: Number(lessonNumber) || 1,
          module: lessonModule.trim(),
          title: lessonTitle.trim(),
          date: lessonDate.trim(),
          summary: lessonSummary.trim(),
          promptExample: lessonPrompt.trim(),
          codeExample: lessonCode,
          zoomUrl: lessonZoomUrl.trim(),
          homeworkTitle: lessonHwTitle.trim(),
          homeworkXp: Number(lessonHwXp) || 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Проверьте формат полей урока");
        return;
      }
      setLessonTitle("");
      setLessonSummary("");
      setLessonPrompt("");
      setLessonCode("");
      setLessonHwTitle("");
      setLessonZoomUrl("");
      await loadLessons();
      setNotice("Урок, конспект и домашнее задание добавлены на карту!");
      setActiveScreen("map");
    } finally {
      setSubmitting(false);
    }
  };

  const startEditLesson = (l: Lesson) => {
    setEditingLessonId(l.id);
    setEditTitle(l.title);
    setEditModule(l.module);
    setEditDate(l.date);
    setEditSummary(l.summary);
    setEditPrompt(l.promptExample);
    setEditCode(l.codeExample);
    setEditZoomUrl(l.zoomUrl ?? "");
  };

  const saveEditLesson = async (lessonId: string) => {
    setErrorMsg(null);
    setNotice(null);
    const res = await fetch("/api/lessons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId,
        title: editTitle,
        module: editModule,
        date: editDate,
        summary: editSummary,
        promptExample: editPrompt,
        codeExample: editCode,
        zoomUrl: editZoomUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Не удалось обновить урок");
      return;
    }
    setEditingLessonId(null);
    setNotice("Урок и конспект обновлены!");
    await loadLessons();
  };

  const toggleLessonStatus = async (l: Lesson) => {
    const nextStatus = l.status === "completed" ? "upcoming" : "completed";
    const res = await fetch("/api/lessons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: l.id, status: nextStatus }),
    });
    if (res.ok) {
      setNotice(`Статус Урока ${l.number} обновлён.`);
      await loadLessons();
    }
  };

  const deleteLesson = async (lessonId: string) => {
    const res = await fetch(
      `/api/lessons?lessonId=${encodeURIComponent(lessonId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setNotice("Урок удалён с карты.");
      await loadLessons();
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
            {isTeacher
              ? "Конструктор программы курса и интерактивная карта созданных уроков."
              : "Карта программы курса, конспекты и мгновенный запуск примеров в песочнице."}
          </p>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-orange-500 dark:border-zinc-800 dark:bg-zinc-900">
          Пройдено: {completedCount} / {lessons.length} уроков
        </div>
      </div>

      {/* Screen Switcher for Teacher (Map vs Add Lesson) */}
      {isTeacher && (
        <div className="inline-flex rounded-2xl border border-orange-200 bg-white p-1.5 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setActiveScreen("map")}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeScreen === "map"
                ? "bg-orange-500 text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            }`}
          >
            Карта уроков ({lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen("create")}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeScreen === "create"
                ? "bg-indigo-500 text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            }`}
          >
            + Добавить урок и конспект
          </button>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* SCREEN 2: CREATE LESSON FORM (TEACHER ONLY) */}
      {isTeacher && activeScreen === "create" ? (
        <form
          onSubmit={createLesson}
          className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              Добавить урок, конспект и домашнее задание
            </h2>
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              Сразу появится на карте у всех учеников
            </span>
          </div>

          {/* Instruction Cheat Sheet */}
          <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
            <div className="font-bold text-orange-600 dark:text-orange-400">
              Инструкция по формату и количеству символов:
            </div>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              <li>
                • <b>Номер урока:</b> целое число от <code>1</code> до{" "}
                <code>99</code>.
              </li>
              <li>
                • <b>Модуль (3–60 симв.):</b> формат{" "}
                <code>Модуль 1 · Название</code>.
              </li>
              <li>
                • <b>Название темы (5–100 симв.):</b> короткий понятный
                заголовок.
              </li>
              <li>
                • <b>Дата и время (2–40 симв.):</b> напр. <code>Пн, 18:00</code>{" "}
                или <code>12 янв, 18:00</code>.
              </li>
              <li>
                • <b>Краткий конспект (20–600 симв.):</b> 2–4 простых предложения
                для 8–10 лет.
              </li>
              <li>
                • <b>Пример промпта (до 400 симв.):</b> в 4 блоках:{" "}
                <i>Роль, Задача, Стиль, Формат</i>.
              </li>
              <li>
                • <b>Пример кода (до 2000 симв.):</b> рабочий HTML-фрагмент для
                песочницы.
              </li>
              <li>
                • <b>Ссылка на созвон:</b> URL с <code>https://...</code>{" "}
                (необязательно).
              </li>
            </ul>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block">
              <span className="text-[11px] font-semibold text-zinc-500">
                Номер (1–99)
              </span>
              <input
                type="number"
                min={1}
                max={99}
                required
                value={lessonNumber}
                onChange={(e) => setLessonNumber(e.target.value)}
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
                <span>Модуль</span>
                <span>{lessonModule.length}/60</span>
              </span>
              <input
                type="text"
                required
                maxLength={60}
                value={lessonModule}
                onChange={(e) => setLessonModule(e.target.value)}
                placeholder="Модуль 1 · Знакомство с ИИ"
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
                <span>Дата / время</span>
                <span>{lessonDate.length}/40</span>
              </span>
              <input
                type="text"
                required
                maxLength={40}
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                placeholder="Пн, 18:00"
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
          </div>

          <label className="block">
            <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
              <span>Название темы урока (5–100 символов)</span>
              <span>{lessonTitle.length}/100</span>
            </span>
            <input
              type="text"
              required
              minLength={5}
              maxLength={100}
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              placeholder="Как работают нейросети и что такое промпт"
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <label className="block">
            <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
              <span>Краткий электронный конспект (20–600 символов)</span>
              <span>{lessonSummary.length}/600</span>
            </span>
            <textarea
              required
              minLength={20}
              maxLength={600}
              value={lessonSummary}
              onChange={(e) => setLessonSummary(e.target.value)}
              rows={3}
              placeholder="Объясните главную мысль урока простым языком..."
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="block">
              <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
                <span>Пример промпта (для кнопки «Попробовать»)</span>
                <span>{lessonPrompt.length}/400</span>
              </span>
              <textarea
                maxLength={400}
                value={lessonPrompt}
                onChange={(e) => setLessonPrompt(e.target.value)}
                rows={3}
                placeholder="Ты добрый учитель. Объясни тему простыми словами..."
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
                <span>Пример HTML/CSS/JS кода (до 2000 симв.)</span>
                <span>{lessonCode.length}/2000</span>
              </span>
              <textarea
                maxLength={2000}
                value={lessonCode}
                onChange={(e) => setLessonCode(e.target.value)}
                rows={3}
                placeholder='<button onclick="alert(1)">Нажми</button>'
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-zinc-500">
                Домашнее задание к уроку (необязательно)
              </span>
              <input
                type="text"
                value={lessonHwTitle}
                onChange={(e) => setLessonHwTitle(e.target.value)}
                placeholder="По умолчанию: Практика к уроку №..."
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-zinc-500">
                Награда XP
              </span>
              <input
                type="number"
                min={10}
                max={500}
                value={lessonHwXp}
                onChange={(e) => setLessonHwXp(e.target.value)}
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-zinc-500">
                Ссылка Zoom/Meet
              </span>
              <input
                type="url"
                value={lessonZoomUrl}
                onChange={(e) => setLessonZoomUrl(e.target.value)}
                placeholder="https://zoom.us/j/..."
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-60"
            >
              {submitting
                ? "Сохраняем урок..."
                : "Добавить урок и создать ДЗ ученикам"}
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("map")}
              className="cursor-pointer rounded-xl border border-orange-200 px-4 py-2.5 text-xs font-semibold text-zinc-600 hover:border-orange-400 dark:border-zinc-700 dark:text-zinc-300"
            >
              Вернуться к карте уроков
            </button>
          </div>
        </form>
      ) : (
        /* SCREEN 1: ROADMAP / MAP OF CREATED LESSONS */
        <div className="space-y-5">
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

          {visibleLessons.length === 0 ? (
            <div className="rounded-2xl border border-orange-100 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {isTeacher
                  ? "На карте пока нет ни одного урока — откройте вкладку «+ Добавить урок и конспект», чтобы создать первый урок."
                  : "Уроки курса ещё не добавлены — преподаватель скоро опубликует расписание и первые конспекты."}
              </p>
              {isTeacher && (
                <button
                  type="button"
                  onClick={() => setActiveScreen("create")}
                  className="mt-4 cursor-pointer rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  + Создать первый урок
                </button>
              )}
            </div>
          ) : (
            /* Connected Lesson Roadmap */
            <div className="relative space-y-5 pl-6 sm:pl-10">
              <div
                aria-hidden="true"
                className="absolute bottom-6 left-2.5 top-6 w-0.5 bg-gradient-to-b from-orange-400 via-indigo-400 to-emerald-400 sm:left-4"
              />

              {visibleLessons.map((lesson) => {
                const sandboxUrl = `/app/workspace?task=${encodeURIComponent(
                  lesson.promptExample
                )}&code=${encodeURIComponent(lesson.codeExample)}`;
                const codeUrl = `/app/workspace?mode=code&code=${encodeURIComponent(
                  lesson.codeExample
                )}`;
                const isDone = lesson.status === "completed";

                return (
                  <div key={lesson.id} className="relative">
                    {/* Map Node Marker */}
                    <div
                      className={`absolute -left-6 top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-extrabold shadow-sm sm:-left-9 sm:h-7 sm:w-7 ${
                        isDone
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-orange-500 bg-white text-orange-600 dark:bg-zinc-900 dark:text-orange-400"
                      }`}
                    >
                      {lesson.number}
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
                      {isTeacher && editingLessonId === lesson.id ? (
                        <div className="space-y-3">
                          <div className="text-xs font-bold text-indigo-500">
                            Редактирование Урока {lesson.number}
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            <input
                              type="text"
                              value={editModule}
                              onChange={(e) => setEditModule(e.target.value)}
                              placeholder="Модуль"
                              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Название темы"
                              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            <input
                              type="text"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              placeholder="Дата / время"
                              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                          </div>
                          <textarea
                            value={editSummary}
                            onChange={(e) => setEditSummary(e.target.value)}
                            rows={2}
                            placeholder="Краткий конспект"
                            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                          />
                          <div className="grid gap-2.5 md:grid-cols-2">
                            <textarea
                              value={editPrompt}
                              onChange={(e) => setEditPrompt(e.target.value)}
                              rows={2}
                              placeholder="Пример промпта"
                              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            <textarea
                              value={editCode}
                              onChange={(e) => setEditCode(e.target.value)}
                              rows={2}
                              placeholder="Пример кода"
                              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 font-mono text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                            />
                          </div>
                          <input
                            type="url"
                            value={editZoomUrl}
                            onChange={(e) => setEditZoomUrl(e.target.value)}
                            placeholder="Ссылка Zoom / Meet (https://...)"
                            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-950"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => saveEditLesson(lesson.id)}
                              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              Сохранить изменения
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingLessonId(null)}
                              className="cursor-pointer rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold dark:border-zinc-700"
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-orange-500">
                              {lesson.module} · Урок {lesson.number}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  isDone
                                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                    : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                                }`}
                              >
                                {isDone ? "Проведён" : lesson.date}
                              </span>
                              {lesson.zoomUrl && (
                                <a
                                  href={lesson.zoomUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                  Ссылка на урок
                                </a>
                              )}
                            </div>
                          </div>

                          <h2 className="mt-2 text-lg font-bold">
                            {lesson.title}
                          </h2>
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
                              <div className="mb-1 font-sans text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                                Пример кода
                              </div>
                              <code className="break-all">
                                {lesson.codeExample}
                              </code>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-2.5">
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

                            {isTeacher && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleLessonStatus(lesson)}
                                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                                    isDone
                                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                      : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                                  }`}
                                >
                                  {isDone ? "Проведён" : "Отметить проведённым"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEditLesson(lesson)}
                                  className="cursor-pointer rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs font-semibold hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                  Изменить
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteLesson(lesson.id)}
                                  className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                                >
                                  Удалить
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
