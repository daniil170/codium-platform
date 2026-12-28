"use client";

import { useState } from "react";

const BUG_QUIZ = [
  {
    code: `<button onclik="alert('Привет')">Жми</button>`,
    question: "Где ошибка в этой HTML-кнопке?",
    options: [
      "Опечатка в onclik (нужно onclick)",
      "Тег button не закрывается",
      "Слово Привет нельзя писать по-русски",
    ],
    correct: 0,
    xp: 25,
  },
  {
    code: `color: #ff0000; font-size 16px;`,
    question: "Что забыли в CSS-стиле?",
    options: [
      "Двоеточие после font-size",
      "Точку перед color",
      "Кавычки вокруг 16px",
    ],
    correct: 0,
    xp: 25,
  },
];

export default function GamesPage() {
  const [xp, setXp] = useState(340);
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const current = BUG_QUIZ[step % BUG_QUIZ.length];

  const answer = (idx: number) => {
    if (idx === current.correct) {
      setXp((prev) => prev + current.xp);
      setFeedback(`Верно! +${current.xp} XP начислено в лигу.`);
      setTimeout(() => {
        setFeedback(null);
        setStep((s) => s + 1);
      }, 1100);
    } else {
      setFeedback("Почти! Попробуй ещё раз — посмотри внимательно на символы.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Игры и геймификация
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Мини-игры на поиск багов и промпты — зарабатывай XP для своей лиги.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-white px-4 py-2 text-sm font-extrabold text-orange-500 dark:border-zinc-800 dark:bg-zinc-900">
          Ваш баланс: {xp} XP
        </div>
      </div>

      {/* Bug Hunt Mini-Game */}
      <div className="rounded-3xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
            Мини-игра: Найди баг
          </span>
          <span className="text-xs font-semibold text-zinc-400">
            Раунд {(step % BUG_QUIZ.length) + 1} из {BUG_QUIZ.length}
          </span>
        </div>

        <pre className="mt-4 overflow-x-auto rounded-2xl bg-zinc-950 p-4 font-mono text-sm text-orange-300">
          {current.code}
        </pre>

        <h2 className="mt-4 text-lg font-bold">{current.question}</h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {current.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => answer(idx)}
              className="cursor-pointer rounded-2xl border border-orange-200 bg-[#FFFBF7] p-4 text-left text-sm font-semibold transition hover:border-orange-500 dark:border-zinc-800 dark:bg-zinc-950"
            >
              {opt}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="mt-4 rounded-xl bg-orange-500/10 px-4 py-2.5 text-sm font-semibold text-orange-600 dark:text-orange-400">
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
}
