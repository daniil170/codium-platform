import Link from "next/link";
import { LESSONS, LEAGUE_MEMBERS } from "@/lib/platform-data";

export default function PlatformDashboardPage() {
  const nextLesson = LESSONS[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Привет, Артём
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Группа Пилот-1 · 8-недельный трек «ИИ и первый код»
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
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
              Ближайший созвон · {nextLesson.date}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Комната готова
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold">
            Урок {nextLesson.number}: {nextLesson.title}
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            {nextLesson.summary}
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
              Открыть конспект
            </Link>
          </div>
        </div>

        {/* League Card */}
        <div className="rounded-2xl border border-orange-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-xs font-semibold text-orange-500">
            Лига «Бронзовые роботы»
          </span>
          <div className="mt-2 text-3xl font-extrabold">340 XP</div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            3 место из {LEAGUE_MEMBERS.length} в вашей мини-лиге
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-orange-100 dark:bg-zinc-800">
            <div className="h-full w-3/4 rounded-full bg-orange-500" />
          </div>
          <Link
            href="/app/league"
            className="mt-4 inline-block text-xs font-semibold text-orange-500 hover:underline"
          >
            Смотреть рейтинг и портфолио →
          </Link>
        </div>
      </div>

      {/* Bottom Grid: Homework + News */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Текущее домашнее задание</h3>
            <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              На проверке
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Урок 1: Собери промпт из 4 блоков для своей идеи сайта (+100 XP)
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
          <ul className="mt-3 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <span>Запущена встроенная видеосвязь и мессенджер внутри платформы.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <span>Промпт дня: придумай квест про роботов за +15 XP.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
