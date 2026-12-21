"use client";

import { useRef, useState } from "react";

interface RoadmapModule {
  id: string;
  tag: string;
  shortTitle: string;
  title: string;
  desc: string;
  lessons: string[];
  outcome: string;
}

const ROADMAP_MODULES: RoadmapModule[] = [
  {
    id: "m1",
    tag: "Модуль 1 · Уроки 1–3",
    shortTitle: "ИИ и безопасность",
    title: "Знакомство с ИИ и безопасность",
    desc: "Как устроены нейросети, правила личных данных и первые осознанные промпты без слепого копирования.",
    lessons: [
      "Урок 1: Как работают нейросети и что такое промпт",
      "Урок 2: Цифровая безопасность и защита личных данных",
      "Урок 3: Практика — формулируем точные запросы к ИИ",
    ],
    outcome: "Ребёнок понимает границы ИИ и умеет задавать осмысленные запросы.",
  },
  {
    id: "m2",
    tag: "Модуль 2 · Уроки 4–7",
    shortTitle: "Интерактивный комикс",
    title: "Интерактивный комикс",
    desc: "Придумываем сюжет, генерируем персонажей и собираем собственный цифровой комикс в портфолио.",
    lessons: [
      "Урок 4: Сценарий, герои и визуальный стиль",
      "Урок 5: Генерация иллюстраций и единый стиль",
      "Урок 6: Сборка интерактивных сцен и диалогов",
      "Урок 7: Публикация комикса в портфолио ученика",
    ],
    outcome: "Готовый интерактивный комикс со ссылкой для друзей и родителей.",
  },
  {
    id: "m3",
    tag: "Модуль 3 · Уроки 8–12",
    shortTitle: "Первый сайт в коде",
    title: "Первый сайт в редакторе кода",
    desc: "Основы HTML, CSS и базового JS во встроенном браузерном редакторе с мгновенным превью.",
    lessons: [
      "Урок 8: Структура HTML-страницы и базовые теги",
      "Урок 9: Стилизация в CSS — цвета, шрифты и сетка",
      "Урок 10: Адаптив под телефон и планшет",
      "Урок 11: Основы JavaScript — клики и события",
      "Урок 12: Сборка и публикация личного сайта",
    ],
    outcome: "Понимание кода на практике и собственный сайт с интерактивом.",
  },
  {
    id: "m4",
    tag: "Модуль 4 · Уроки 13–16",
    shortTitle: "Веб-игра и защита",
    title: "Веб-игра и защита проекта",
    desc: "Создаём мини-игру, зарабатываем XP в лигах и презентуем готовый проект родителям.",
    lessons: [
      "Урок 13: Идея веб-игры и игровая логика",
      "Урок 14: Разработка механик и подсчёт очков",
      "Урок 15: Полировка интерфейса и тестирование",
      "Урок 16: Demo Day — защита проекта перед родителями",
    ],
    outcome: "Собственная веб-игра в портфолио и опыт публичной защиты.",
  },
];

export function ProgramRoadmap() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string>(ROADMAP_MODULES[0].id);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, moved: false });

  const activeModule =
    ROADMAP_MODULES.find((m) => m.id === activeId) ?? ROADMAP_MODULES[0];
  const activeIndex = ROADMAP_MODULES.findIndex((m) => m.id === activeId);

  const scrollByAmount = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    setIsDragging(true);
    dragState.current = {
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) {
      dragState.current.moved = true;
    }
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="mt-10 rounded-3xl border border-orange-200/80 bg-[#FFFBF7]/90 p-4 shadow-sm backdrop-blur sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/90">
      {/* Widget Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400">
            Интерактивный роадмап
          </span>
          <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
            Перетаскивайте мышкой или выберите модуль
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount(-260)}
            aria-label="Прокрутить роадмап влево"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-white text-zinc-700 transition hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12.5 15l-5-5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(260)}
            aria-label="Прокрутить роадмап вправо"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-white text-zinc-700 transition hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7.5 15l5-5-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Draggable Roadmap Track */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative mt-4 overflow-x-auto pb-4 select-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div className="relative flex min-w-[740px] items-center gap-4 px-2 py-4">
          <div
            aria-hidden="true"
            className="absolute left-8 right-8 top-1/2 z-0 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-orange-300/70 dark:border-zinc-700"
          />

          {ROADMAP_MODULES.map((mod, idx) => {
            const isActive = mod.id === activeId;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  if (!dragState.current.moved) {
                    setActiveId(mod.id);
                  }
                }}
                className={`relative z-10 min-w-[195px] flex-1 cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                  idx % 2 === 1 ? "translate-y-2" : "-translate-y-2"
                } ${
                  isActive
                    ? "-translate-y-3 border-orange-500 bg-orange-50/90 shadow-md dark:border-orange-500 dark:bg-zinc-800"
                    : "border-orange-100 bg-white hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-950/80 dark:hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-orange-500">
                    {mod.tag}
                  </span>
                  <span className="text-[11px] font-bold text-zinc-400">
                    0{idx + 1}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {mod.shortTitle}
                </div>
                <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {mod.lessons.length} занятия
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Module Details */}
      <div className="mt-4 rounded-2xl border border-orange-100 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
              {activeModule.tag}
            </span>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Модуль {activeIndex + 1} из {ROADMAP_MODULES.length}
            </span>
          </div>

          <div className="flex gap-1.5">
            {ROADMAP_MODULES.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveId(m.id)}
                aria-label={`Перейти к модулю ${i + 1}`}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  m.id === activeId
                    ? "w-6 bg-orange-500"
                    : "w-2 bg-zinc-200 dark:bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>

        <h3 className="mt-3 text-xl font-bold text-zinc-900 dark:text-zinc-100">
          {activeModule.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          {activeModule.desc}
        </p>

        <div className="mt-5 grid gap-4 border-t border-orange-100 pt-4 md:grid-cols-2 dark:border-zinc-800">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-orange-500">
              План занятий
            </div>
            <ul className="mt-2.5 space-y-2">
              {activeModule.lessons.map((lesson) => (
                <li
                  key={lesson}
                  className="flex items-start gap-2 text-xs font-medium text-zinc-700 sm:text-sm dark:text-zinc-300"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                  <span>{lesson}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-orange-100 bg-orange-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-xs font-bold uppercase tracking-wider text-orange-500">
              Результат модуля
            </div>
            <p className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {activeModule.outcome}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
