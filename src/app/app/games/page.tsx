"use client";

import { useState } from "react";
import { useUser } from "@/components/UserProvider";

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
    coins: 10,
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
    coins: 10,
  },
  {
    code: `<h1>Привет, мир!<h2>`,
    question: "Что не так с закрывающим тегом заголовка?",
    options: [
      "Открыт <h1>, а закрыть нужно </h1> (без слэша и другим уровнем)",
      "Внутри h1 нельзя ставить запятую",
      "Заголовки работают только в CSS",
    ],
    correct: 0,
    xp: 30,
    coins: 15,
  },
];

export default function GamesPage() {
  const { user, refreshUser } = useUser();
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const current = BUG_QUIZ[step % BUG_QUIZ.length];

  const answer = async (idx: number) => {
    if (busy) return;
    if (idx === current.correct) {
      setBusy(true);
      try {
        const res = await fetch("/api/games/reward", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            xp: current.xp,
            coins: current.coins,
            game: "Найди баг",
          }),
        });
        if (res.ok) {
          await refreshUser();
          setFeedback(
            `Верно! +${current.xp} XP и +${current.coins} CC начислено в профиль.`
          );
        } else {
          setFeedback(`Верно! (+${current.xp} XP)`);
        }
      } finally {
        setTimeout(() => {
          setFeedback(null);
          setStep((s) => s + 1);
          setBusy(false);
        }, 1100);
      }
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
            Мини-игры на поиск багов и промпты — зарабатывай XP и Кодикоины.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-orange-200 bg-white px-4 py-2 text-sm font-extrabold dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-orange-500">{user?.xp ?? 0} XP</span>
          <span className="text-zinc-300">|</span>
          <span className="text-indigo-500">{user?.coins ?? 0} CC</span>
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
              disabled={busy}
              onClick={() => answer(idx)}
              className="cursor-pointer rounded-2xl border border-orange-200 bg-[#FFFBF7] p-4 text-left text-sm font-semibold transition hover:border-orange-500 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950"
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
