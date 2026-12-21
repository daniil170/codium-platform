"use client";

import { useEffect, useState } from "react";
import { NeuronBackground } from "@/components/NeuronBackground";
import { ProgramRoadmap } from "@/components/ProgramRoadmap";

const PROGRAMS = [
  {
    tag: "Модуль 1 · Уроки 1–3",
    title: "Знакомство с ИИ и безопасность",
    desc: "Как устроены нейросети, правила личных данных и первые осознанные промпты без слепого копирования.",
  },
  {
    tag: "Модуль 2 · Уроки 4–7",
    title: "Интерактивный комикс",
    desc: "Придумываем сюжет, генерируем персонажей и собираем собственный цифровой комикс в портфолио.",
  },
  {
    tag: "Модуль 3 · Уроки 8–12",
    title: "Первый сайт в редакторе кода",
    desc: "Основы HTML, CSS и базового JS в встроенном браузерном редакторе с мгновенным превью.",
  },
  {
    tag: "Модуль 4 · Уроки 13–16",
    title: "Веб-игра и защита проекта",
    desc: "Создаём мини-игру, зарабатываем XP в лигах и презентуем готовый проект родителям.",
  },
];

const TEAM = [
  {
    name: "Даниил Ивакин",
    role: "Основатель & Fullstack-разработчик",
    bio: "Отвечает за архитектуру платформы, AI-песочницу, редактор кода и техническое развитие Codium School.",
  },
  {
    name: "Адиль",
    role: "Продуктовый дизайнер & Методолог",
    bio: "Проектирует интерфейсы, учебную программу на 16 уроков и систему геймификации с лигами и XP.",
  },
  {
    name: "Команда наставников",
    role: "Преподаватели живых созвонов",
    bio: "Помогают ученикам 3–4 классов шаг за шагом осваивать ИИ и программирование в мини-группах.",
  },
];

export default function Home() {
  const [dark, setDark] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 2400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={dark ? "dark" : ""}>
      {/* Intro Splash with animated robot drawing */}
      {showIntro && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFBF7] text-zinc-900 transition-opacity duration-500 dark:bg-zinc-950 dark:text-zinc-50">
          <svg
            viewBox="0 0 120 120"
            className="h-28 w-28 text-orange-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Antenna */}
            <path d="M60 14v12" className="animate-draw" />
            <circle cx="60" cy="10" r="4" className="animate-draw" />
            {/* Head */}
            <rect x="24" y="28" width="72" height="58" rx="16" className="animate-draw" />
            {/* Ears */}
            <path d="M16 48v18M104 48v18" className="animate-draw" />
            {/* Eyes */}
            <circle cx="44" cy="54" r="6" className="animate-draw" />
            <circle cx="76" cy="54" r="6" className="animate-draw" />
            {/* Smile */}
            <path d="M46 72c5 5 23 5 28 0" className="animate-draw" />
          </svg>
          <p className="animate-fade-up mt-5 text-2xl font-bold tracking-tight">
            Codium <span className="text-orange-500">School</span>
          </p>
          <button
            onClick={() => setShowIntro(false)}
            className="mt-6 text-xs text-zinc-400 hover:text-orange-500"
          >
            Пропустить →
          </button>
        </div>
      )}

      <div className="relative min-h-screen bg-[#FFFBF7] text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
        <NeuronBackground dark={dark} />

        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#FFFBF7]/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Codium School"
                className="h-10 w-10 rounded-xl object-cover ring-1 ring-orange-200 dark:ring-zinc-700"
              />
              <span className="text-lg font-bold tracking-tight">
                Codium <span className="text-orange-500">School</span>
              </span>
            </div>

            <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex dark:text-zinc-300">
              <a href="#about" className="hover:text-orange-500">О нас</a>
              <a href="#programs" className="hover:text-orange-500">Программы</a>
              <a href="#team" className="hover:text-orange-500">Команда</a>
            </nav>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDark((d) => !d)}
                aria-label="Переключить тему"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {dark ? (
                  <>
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-orange-400" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="10" cy="10" r="3.5" />
                      <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1" strokeLinecap="round" />
                    </svg>
                    <span className="hidden sm:inline">Светлая</span>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-zinc-600" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M15.5 12.2A6 6 0 017.8 4.5a6 6 0 107.7 7.7z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="hidden sm:inline">Тёмная</span>
                  </>
                )}
              </button>
              <a
                href="#programs"
                className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
              >
                Пробный урок
              </a>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section id="about" className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-semibold text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400">
            Для учеников 3–4 классов (8–11 лет)
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Онлайн-школа ИИ и программирования с{" "}
            <span className="text-orange-500">собственной платформой</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            Мы учим детей осознанно работать с нейросетями и писать первый код: 2 живых созвона в неделю, готовые электронные конспекты, безопасная AI-песочница и браузерный редактор.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#programs"
              className="rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
            >
              Смотреть программу курса
            </a>
            <a
              href="#team"
              className="rounded-xl border border-orange-200 bg-white px-6 py-3.5 text-sm font-semibold text-zinc-800 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              Кто мы такие
            </a>
          </div>
        </section>

        {/* Course Programs */}
        <section id="programs" className="relative z-10 border-t border-orange-100 bg-white/85 py-16 backdrop-blur-sm sm:py-20 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Программы курсов</h2>
            <p className="mt-2 text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
              Пилотный трек на 8 недель (16 занятий): от первых промптов до собственной веб-игры.
            </p>
            <ProgramRoadmap />
          </div>
        </section>

        {/* Team / Developers */}
        <section id="team" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-3xl font-bold tracking-tight">Команда и разработчики</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Люди, которые создают платформу и ведут первые группы.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-sm font-bold text-orange-500">
                  {member.name.slice(0, 2).toUpperCase()}
                </div>
                <h3 className="mt-4 text-lg font-bold">{member.name}</h3>
                <p className="text-xs font-medium text-orange-500">{member.role}</p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{member.bio}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 border-t border-orange-100 bg-[#FFFBF7]/90 py-10 text-sm text-zinc-500 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-400">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.jpg"
                  alt="Codium School"
                  className="h-8 w-8 rounded-lg object-cover ring-1 ring-orange-200 dark:ring-zinc-700"
                />
                <span className="font-bold text-zinc-900 dark:text-zinc-100">
                  Codium <span className="text-orange-500">School</span>
                </span>
              </div>

              <nav className="flex flex-wrap gap-5 text-xs font-medium sm:text-sm">
                <a href="#about" className="hover:text-orange-500">О нас</a>
                <a href="#programs" className="hover:text-orange-500">Программы</a>
                <a href="#team" className="hover:text-orange-500">Команда</a>
              </nav>
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-orange-100 pt-5 text-xs sm:flex-row sm:items-center dark:border-zinc-800">
              <p>© 2026 Codium School. Все права защищены.</p>
              <p>Онлайн-школа ИИ и программирования для детей 8–11 лет · Пилотный поток</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
