"use client";

import { useState } from "react";
import Link from "next/link";
import { NeuronBackground } from "@/components/NeuronBackground";
import { ProgramRoadmap } from "@/components/ProgramRoadmap";
import { RobotIcon } from "@/components/RobotIcon";
import { HeroPreviewWidget } from "@/components/HeroPreviewWidget";
import { TeamSection } from "@/components/TeamSection";
import { IntroSplash } from "@/components/IntroSplash";
import { TrialSignupSection } from "@/components/TrialSignupSection";
import { FaqSection } from "@/components/FaqSection";

export default function Home() {
  const [dark, setDark] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  return (
    <div className={dark ? "dark" : ""}>
      {showIntro && <IntroSplash onFinish={() => setShowIntro(false)} />}

      <div className="relative min-h-screen bg-[#FFFBF7] text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
        <NeuronBackground dark={dark} />

        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#FFFBF7]/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <a href="#" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                <RobotIcon className="h-6 w-6" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Codium <span className="text-orange-500">School</span>
              </span>
            </a>

            <nav className="hidden items-center gap-5 text-xs font-medium text-zinc-600 md:flex lg:gap-7 lg:text-sm dark:text-zinc-300">
              <a href="#about" className="whitespace-nowrap hover:text-orange-500">О нас</a>
              <a href="#programs" className="whitespace-nowrap hover:text-orange-500">Программы</a>
              <a href="#team" className="whitespace-nowrap hover:text-orange-500">Команда</a>
              <a href="#faq" className="whitespace-nowrap hover:text-orange-500">Часто задаваемые вопросы</a>
              <a href="#signup" className="whitespace-nowrap hover:text-orange-500">Записаться</a>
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
              <Link
                href="/app"
                prefetch={false}
                className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
              >
                Войти в платформу
              </Link>
            </div>
          </div>

          <nav className="flex items-center gap-4 overflow-x-auto border-t border-orange-100/70 px-6 py-2 text-xs font-medium text-zinc-600 md:hidden dark:border-zinc-800 dark:text-zinc-300">
            <a href="#about" className="whitespace-nowrap hover:text-orange-500">О нас</a>
            <a href="#programs" className="whitespace-nowrap hover:text-orange-500">Программы</a>
            <a href="#team" className="whitespace-nowrap hover:text-orange-500">Команда</a>
            <a href="#faq" className="whitespace-nowrap hover:text-orange-500">Часто задаваемые вопросы</a>
            <a href="#signup" className="whitespace-nowrap hover:text-orange-500">Записаться</a>
          </nav>
        </header>

        {/* Hero */}
        <section id="about" className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-semibold text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400">
                Для учеников 4–6 классов · Бесплатный пробный курс
              </div>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Онлайн-школа ИИ и программирования с{" "}
                <span className="text-orange-500">собственной платформой</span>
              </h1>
              <p className="mt-5 text-base text-zinc-600 sm:text-lg dark:text-zinc-400">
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
            </div>

            <div className="lg:col-span-6">
              <HeroPreviewWidget />
            </div>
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
          <TeamSection />
        </section>

        <FaqSection />

        <TrialSignupSection />

        {/* Footer */}
        <footer className="relative z-10 border-t border-orange-100 bg-[#FFFBF7]/90 py-10 text-sm text-zinc-500 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-400">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
                  <RobotIcon className="h-5 w-5" />
                </div>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">
                  Codium <span className="text-orange-500">School</span>
                </span>
              </div>

              <nav className="flex flex-wrap gap-5 text-xs font-medium sm:text-sm">
                <a href="#about" className="hover:text-orange-500">О нас</a>
                <a href="#programs" className="hover:text-orange-500">Программы</a>
                <a href="#team" className="hover:text-orange-500">Команда</a>
                <a href="#faq" className="hover:text-orange-500">Часто задаваемые вопросы</a>
                <a href="#signup" className="hover:text-orange-500">Записаться</a>
              </nav>
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-orange-100 pt-5 text-xs sm:flex-row sm:items-center dark:border-zinc-800">
              <p>© 2027 Codium School. Все права защищены.</p>
              <div className="flex flex-wrap items-center gap-4 font-medium">
                <Link href="/privacy" className="hover:text-orange-500">
                  Политика конфиденциальности
                </Link>
                <Link href="/terms" className="hover:text-orange-500">
                  Условия пользования
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
