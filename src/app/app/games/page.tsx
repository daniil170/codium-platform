"use client";

import { useState } from "react";
import { useUser } from "@/components/UserProvider";

type GameTab = "bug" | "detective" | "safety";

interface QuizQuestion {
  snippet: string;
  question: string;
  options: string[];
  correct: number;
  xp: number;
  coins: number;
  explanation: string;
}

const GAMES: Record<
  GameTab,
  { title: string; badge: string; items: QuizQuestion[] }
> = {
  bug: {
    title: "Найди баг в коде",
    badge: "HTML / CSS",
    items: [
      {
        snippet: `<button onclik="alert('Привет')">Жми</button>`,
        question: "Где ошибка в этой HTML-кнопке?",
        options: [
          "Опечатка в onclik (нужно onclick)",
          "Тег button не закрывается",
          "Слово Привет нельзя писать по-русски",
        ],
        correct: 0,
        xp: 25,
        coins: 10,
        explanation: "В HTML событие клика всегда пишется как onclick!",
      },
      {
        snippet: `color: #ff0000; font-size 16px;`,
        question: "Что забыли в CSS-стиле?",
        options: [
          "Двоеточие после font-size",
          "Точку перед color",
          "Кавычки вокруг 16px",
        ],
        correct: 0,
        xp: 25,
        coins: 10,
        explanation: "В CSS после свойства всегда ставится двоеточие: font-size: 16px;",
      },
      {
        snippet: `<h1>Привет, мир!<h2>`,
        question: "Что не так с закрывающим тегом заголовка?",
        options: [
          "Открыт <h1>, а закрыть нужно </h1>",
          "Внутри h1 нельзя ставить запятую",
          "Заголовки работают только в CSS",
        ],
        correct: 0,
        xp: 30,
        coins: 15,
        explanation: "Закрывающий тег начинается со слэша / и совпадает с открытым тегом.",
      },
    ],
  },
  detective: {
    title: "AI-Детектив: поймай ошибку ИИ",
    badge: "Фактчекинг",
    items: [
      {
        snippet: `Ответ ИИ: «На Марсе растут огромные дубовые леса, а сутки длятся ровно 10 минут.»`,
        question: "Что здесь выдумка (галлюцинация) нейросети?",
        options: [
          "И леса, и 10-минутные сутки — выдумка ИИ",
          "На Марсе правда есть леса, но нет воды",
          "Всё верно, ИИ никогда не ошибается",
        ],
        correct: 0,
        xp: 30,
        coins: 15,
        explanation: "Нейросеть может уверенно фантазировать — факты всегда нужно проверять!",
      },
      {
        snippet: `Ответ ИИ: «Чтобы сделать красный текст в HTML, напиши style="paint: red;"»`,
        question: "Какую ошибку допустил ИИ в подсказке по CSS?",
        options: [
          "Свойства paint нет — нужен color: red;",
          "Красный цвет нельзя задавать словом red",
          "style пишется внутри текста, а не в теге",
        ],
        correct: 0,
        xp: 30,
        coins: 15,
        explanation: "За цвет текста отвечает свойство color, а не paint.",
      },
    ],
  },
  safety: {
    title: "Безопасный промпт 8+",
    badge: "Приватность",
    items: [
      {
        snippet: `Промпт: «Привет, я Артём Иванов, живу на ул. Мира 12, телефон +7 999 000-11-22. Придумай сказку!»`,
        question: "Почему этот промпт нельзя отправлять в нейросеть?",
        options: [
          "В нём есть личные данные: фамилия, адрес и телефон",
          "Нейросети не умеют придумывать сказки",
          "Нельзя здороваться с нейросетью",
        ],
        correct: 0,
        xp: 25,
        coins: 15,
        explanation: "Золотое правило: никогда не пиши в ИИ адрес, телефон, фамилию и пароли!",
      },
      {
        snippet: `Промпт: «Ты дизайнер игр. Придумай 3 идеи квеста про космос для 9 лет в виде списка.»`,
        question: "Чего здесь хватает для сильного промпта?",
        options: [
          "Всех 4 блоков: Роль, Задача, Стиль/аудитория и Формат",
          "Только адреса школы",
          "Нужно удалить слово «список»",
        ],
        correct: 0,
        xp: 25,
        coins: 15,
        explanation: "Отличный безопасный промпт из 4 блоков!",
      },
    ],
  },
};

export default function GamesPage() {
  const { user, refreshUser } = useUser();
  const [tab, setTab] = useState<GameTab>("bug");
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const game = GAMES[tab];
  const current = game.items[step % game.items.length];

  const switchTab = (next: GameTab) => {
    setTab(next);
    setStep(0);
    setFeedback(null);
  };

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
            game: game.title,
          }),
        });
        if (res.ok) {
          await refreshUser();
          setFeedback(
            `Верно! ${current.explanation} (+${current.xp} XP, +${current.coins} CC)`
          );
        } else {
          setFeedback(`Верно! ${current.explanation}`);
        }
      } finally {
        setTimeout(() => {
          setFeedback(null);
          setStep((s) => s + 1);
          setBusy(false);
        }, 1400);
      }
    } else {
      setFeedback("Почти! Попробуй ещё раз — посмотри внимательно.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Игры и тренажёры
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Ищи баги в коде, лови выдумки ИИ и тренируй безопасность за XP и Кодикоины.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-orange-200 bg-white px-4 py-2 text-sm font-extrabold dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-orange-500">{user?.xp ?? 0} XP</span>
          <span className="text-zinc-300">|</span>
          <span className="text-indigo-500">{user?.coins ?? 0} CC</span>
        </div>
      </div>

      {/* Game Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "bug", label: "Найди баг" },
            { id: "detective", label: "AI-Детектив" },
            { id: "safety", label: "Безопасный промпт 8+" },
          ] as const
        ).map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => switchTab(g.id)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === g.id
                ? "bg-orange-500 text-white"
                : "border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Active Mini-Game */}
      <div className="rounded-3xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
            {game.badge} · {game.title}
          </span>
          <span className="text-xs font-semibold text-zinc-400">
            Раунд {(step % game.items.length) + 1} из {game.items.length}
          </span>
        </div>

        <pre className="mt-4 whitespace-pre-wrap overflow-x-auto rounded-2xl bg-zinc-950 p-4 font-mono text-sm text-orange-300">
          {current.snippet}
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
