import Link from "next/link";
import { LESSONS } from "@/lib/platform-data";

export default function LessonsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Уроки и электронные конспекты
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Конспекты, примеры промптов и кода — всё запускается прямо в браузере.
        </p>
      </div>

      <div className="space-y-5">
        {LESSONS.map((lesson) => (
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
                {lesson.status === "completed" ? "Пройден (+20 XP)" : `Скоро · ${lesson.date}`}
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
                <code>{lesson.codeExample}</code>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/app/workspace"
                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
              >
                Попробовать в песочнице
              </Link>
              <Link
                href="/app/calls"
                className="rounded-xl border border-orange-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:text-zinc-200"
              >
                Запись созвона
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
