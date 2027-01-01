"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/components/UserProvider";
import { LearningTownCard } from "@/components/robot/LearningTownCard";
import { CertificateCard } from "@/components/CertificateCard";
import type { CertificateRecord } from "@/lib/certificate";

interface LessonItem {
  id: string;
  number: number;
  module: string;
  title: string;
  date: string;
  status: string;
  summary: string;
}

interface HomeworkItem {
  id: string;
  lessonNumber: number;
  title: string;
  status: string;
  xp: number;
}

interface NewsItem {
  id: string;
  text: string;
}

export default function PlatformDashboardPage() {
  const { user, refreshUser } = useUser();
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [leagueInfo, setLeagueInfo] = useState<{ rank: number; total: number }>({
    rank: 1,
    total: 1,
  });

  // Daily prompt challenge state
  const [dailyHint, setDailyHint] = useState(
    "Собери короткий промпт: куда отправится робот Коди и какое доброе дело он сделает?"
  );
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [dailyAnswer, setDailyAnswer] = useState("");
  const [dailyNotice, setDailyNotice] = useState<string | null>(null);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/lessons").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/homeworks").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/league").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/daily-prompt").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/certificates").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([lessonData, hwData, leagueData, dailyData, certData]) => {
        if (lessonData) {
          setLessons(lessonData.lessons ?? []);
          setNews(lessonData.news ?? []);
        }
        if (hwData) {
          setHomeworks(hwData.homeworks ?? []);
        }
        if (leagueData?.members) {
          const me = leagueData.members.find(
            (m: { isMe?: boolean; rank: number }) => m.isMe
          );
          setLeagueInfo({
            rank: me?.rank ?? 1,
            total: leagueData.members.length,
          });
        }
        if (dailyData) {
          if (dailyData.challenge?.promptHint) {
            setDailyHint(dailyData.challenge.promptHint);
          }
          setDailyCompleted(Boolean(dailyData.completedToday));
        }
        if (certData?.certificates) {
          setCertificates(certData.certificates);
        }
      })
      .catch(() => {});
  }, []);

  const submitDailyPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    setDailyNotice(null);
    const res = await fetch("/api/daily-prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: dailyAnswer }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDailyNotice(data.error || "Не удалось отправить Промпт дня");
      return;
    }
    setDailyCompleted(true);
    setDailyAnswer("");
    setDailyNotice(data.message);
    await refreshUser();
  };

  const nextLesson =
    lessons.find((l) => l.status === "upcoming") ?? lessons[0];
  const activeHomework =
    homeworks.find((h) => h.status !== "approved") ?? homeworks[0];

  const hwBadge = (status?: string) => {
    if (status === "approved")
      return {
        text: "Принято",
        cls: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      };
    if (status === "review")
      return {
        text: "На проверке",
        cls: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
      };
    if (status === "needs_revision")
      return {
        text: "На доработку",
        cls: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      };
    return {
      text: "Нужно сделать",
      cls: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    };
  };

  const badge = hwBadge(activeHomework?.status);
  const xpProgress = Math.min(100, Math.round(((user?.xp ?? 0) % 500) / 5));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Привет, {user?.name ?? "Ученик"}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {user?.group?.name ?? "Группа Пилот-1"} ·{" "}
            {user?.group?.schedule ?? "8-недельный трек «ИИ и первый код»"}
            {user?.linkCode && (
              <span className="ml-2 font-mono text-xs text-orange-500">
                · Код для родителя: {user.linkCode}
              </span>
            )}
          </p>
        </div>

        <Link
          href="/app/calls"
          className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
        >
          Подключиться к уроку
        </Link>
      </div>

      {/* Top Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        {/* Next Call */}
        <div className="rounded-2xl border border-orange-200 bg-white p-5 md:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
              Ближайший созвон · {nextLesson?.date ?? "Скоро"}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Комната готова
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold">
            {nextLesson
              ? `Урок ${nextLesson.number}: ${nextLesson.title}`
              : "Уроки скоро появятся"}
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            {nextLesson?.summary ??
              "Преподаватель добавит первый урок и расписание занятий в ближайшее время."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/app/calls"
              className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Войти в видеокомнату
            </Link>
            <Link
              href="/app/lessons"
              className="rounded-xl border border-orange-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:text-zinc-200"
            >
              Уроки и конспекты ({lessons.length})
            </Link>
          </div>
        </div>

        {/* League Card */}
        <div className="rounded-2xl border border-orange-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-xs font-semibold text-orange-500">
            Лига «Бронзовые роботы»
          </span>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{user?.xp ?? 0} XP</span>
            <span className="text-sm font-bold text-indigo-500">
              {user?.coins ?? 0} CC
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {leagueInfo.rank} место из {leagueInfo.total} в вашей мини-лиге
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-orange-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-orange-500 transition-all"
              style={{ width: `${Math.max(10, xpProgress)}%` }}
            />
          </div>
          <Link
            href="/app/league"
            className="mt-4 inline-block text-xs font-semibold text-orange-500 hover:underline"
          >
            Рейтинг, портфолио и витрина →
          </Link>
        </div>
      </div>

      {/* 3D Learning Town with running Codi-Bot */}
      <LearningTownCard role="student" />

      {/* Daily Prompt Challenge */}
      <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50/80 to-indigo-50/60 p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
              Промпт дня · +15 XP и +10 CC
            </span>
            <p className="mt-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              {dailyHint}
            </p>
          </div>
          {dailyCompleted && (
            <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Выполнено сегодня!
            </span>
          )}
        </div>

        {dailyNotice && (
          <div className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-orange-700 dark:bg-zinc-950 dark:text-orange-300">
            {dailyNotice}
          </div>
        )}

        {!dailyCompleted && (
          <form onSubmit={submitDailyPrompt} className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={dailyAnswer}
              onChange={(e) => setDailyAnswer(e.target.value)}
              placeholder="Напиши промпт (Роль + Задача + Стиль)..."
              className="min-w-[220px] flex-1 rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Отправить (+15 XP)
            </button>
          </form>
        )}
      </div>

      {/* Bottom Grid: Homework + News */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold">Текущее домашнее задание</h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}
            >
              {badge.text}
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {activeHomework
              ? `Урок ${activeHomework.lessonNumber}: ${activeHomework.title} (+${activeHomework.xp} XP)`
              : "Все задания выполнены!"}
          </p>
          <Link
            href="/app/workspace"
            className="mt-4 inline-block rounded-xl border border-orange-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:text-zinc-200"
          >
            Открыть в песочнице
          </Link>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="font-bold">Лента новостей школы</h3>
          {news.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              Пока нет новостей от преподавателя.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              {news.map((item) => (
                <li key={item.id} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Course Certificates in Student Profile */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold">Мои сертификаты Codium School</h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Именной диплом об окончании курса с номером и QR-подтверждением подлинности.
            </p>
          </div>
          {certificates.length > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              Выдано: {certificates.length}
            </span>
          )}
        </div>

        {certificates.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-orange-200 bg-[#FFFBF7] p-5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            После завершения курса и сдачи финального проекта преподаватель выдаст тебе сертификат — он сразу сохранится здесь, и его можно будет распечатать или сохранить в PDF.
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="space-y-3 rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                      {cert.certificateNumber}
                    </span>
                    <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                      {cert.courseTitle} · {cert.issuedDateLabel}
                    </span>
                  </div>
                  <Link
                    href={`/cert/${cert.certificateNumber}`}
                    className="rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600"
                  >
                    Распечатать / Скачать PDF →
                  </Link>
                </div>
                <CertificateCard certificate={cert} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
