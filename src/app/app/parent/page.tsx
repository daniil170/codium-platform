import { PORTFOLIO_PROJECTS } from "@/lib/platform-data";

export default function ParentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Кабинет родителя
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Еженедельная сводка по обучению ребёнка: Артём К. (Группа Пилот-1).
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Посещаемость
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            100% (2 из 2)
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Лимит AI-репетитора
          </div>
          <div className="mt-2 text-2xl font-extrabold">24 / 30</div>
          <div className="mt-1 text-xs text-zinc-500">Запросов сегодня</div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Текущий тариф
          </div>
          <div className="mt-2 text-lg font-extrabold text-orange-500">
            Расширенный · с Коди-ботом
          </div>
          <div className="mt-1 text-xs text-zinc-500">Фильтры 8+ активны</div>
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
