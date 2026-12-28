"use client";

import { useState } from "react";

type WorkspaceMode = "sandbox" | "code" | "codibot";

export default function WorkspacePage() {
  const [mode, setMode] = useState<WorkspaceMode>("sandbox");

  // AI Sandbox 4-block state
  const [role, setRole] = useState("Добрый учитель информатики");
  const [task, setTask] = useState("Придумай идею мини-игры про космос");
  const [style, setStyle] = useState("Простым языком для 3 класса");
  const [format, setFormat] = useState("3 коротких шага");
  const [sandboxOutput, setSandboxOutput] = useState(
    "Нажми «Запустить промпт», чтобы увидеть результат с проверкой безопасности 8+."
  );

  // Code Editor state
  const [htmlCode, setHtmlCode] = useState(
    `<div style="font-family:sans-serif;padding:24px;text-align:center;">
  <h2 style="color:#f97316;">Мой первый сайт</h2>
  <p>Нажми на кнопку ниже!</p>
  <button onclick="document.body.style.background='#eef2ff'" style="background:#f97316;color:#fff;border:none;padding:10px 18px;border-radius:10px;cursor:pointer;font-weight:bold;">
    Сменить фон
  </button>
</div>`
  );

  // Codi-bot Socratic state
  const [botInput, setBotInput] = useState("");
  const [botMessages, setBotMessages] = useState([
    {
      sender: "bot",
      text: "Привет! Я Коди-бот. Готовый код не отдаю, но помогу разобраться. Что хочешь сделать?",
    },
  ]);

  const runSandbox = () => {
    const combined = `${role} ${task} ${style} ${format}`.toLowerCase();
    if (combined.includes("телефон") || combined.includes("адрес")) {
      setSandboxOutput(
        "Фильтр безопасности: не вводи личные данные (телефон, адрес, фамилию) в промпт."
      );
      return;
    }
    setSandboxOutput(
      `Ответ ИИ (${role}):\n1. Главный герой — маленький робот-исследователь.\n2. Игрок собирает звёзды и обходит астероиды.\n3. За каждые 5 звёзд открывается новый уровень!`
    );
  };

  const sendBotMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!botInput.trim()) return;
    const userText = botInput.trim();
    setBotInput("");
    setBotMessages((prev) => [
      ...prev,
      { sender: "user", text: userText },
      {
        sender: "bot",
        text: "Хороший вопрос! Давай подумаем вместе: какой элемент на странице должен реагировать на клик и что именно должно измениться?",
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Рабочее пространство
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            AI-песочница, браузерный редактор кода и сократический репетитор Коди-бот.
          </p>
        </div>

        <div className="flex rounded-xl border border-orange-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {(
            [
              { id: "sandbox", label: "AI-песочница" },
              { id: "code", label: "Редактор кода" },
              { id: "codibot", label: "Коди-бот" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMode(t.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === t.id
                  ? "bg-orange-500 text-white"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "sandbox" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-bold">Конструктор промпта (4 блока)</h2>
            {[
              { label: "1. Роль", value: role, set: setRole },
              { label: "2. Задача", value: task, set: setTask },
              { label: "3. Стиль", value: style, set: setStyle },
              { label: "4. Формат", value: format, set: setFormat },
            ].map((field) => (
              <label key={field.label} className="block">
                <span className="text-xs font-semibold text-orange-500">
                  {field.label}
                </span>
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => field.set(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-orange-100 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
                />
              </label>
            ))}
            <button
              type="button"
              onClick={runSandbox}
              className="w-full cursor-pointer rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Запустить промпт
            </button>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Результат</h2>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Фильтр 8+ активен
              </span>
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 font-sans text-sm leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              {sandboxOutput}
            </pre>
          </div>
        </div>
      )}

      {mode === "code" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <div className="mb-2 text-xs font-semibold text-orange-400">
              HTML / CSS / JS
            </div>
            <textarea
              value={htmlCode}
              onChange={(e) => setHtmlCode(e.target.value)}
              rows={12}
              className="w-full resize-none bg-transparent font-mono text-xs leading-relaxed text-zinc-100 outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-orange-100 px-4 py-2.5 text-xs font-semibold text-zinc-500 dark:border-zinc-800">
              Изолированное превью (sandbox)
            </div>
            <iframe
              title="Code Preview"
              sandbox="allow-scripts"
              srcDoc={htmlCode}
              className="h-72 w-full bg-white"
            />
          </div>
        </div>
      )}

      {mode === "codibot" && (
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between border-b border-orange-100 pb-3 dark:border-zinc-800">
            <div>
              <h2 className="font-bold">Коди-бот (сократический режим)</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Помогает подсказками и вопросами, без готовых ответов
              </p>
            </div>
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Лимит: 24 / 30
            </span>
          </div>

          <div className="my-4 max-h-72 space-y-3 overflow-y-auto">
            {botMessages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl p-3.5 text-sm ${
                  msg.sender === "user"
                    ? "ml-auto bg-orange-500 text-white"
                    : "border border-orange-100 bg-[#FFFBF7] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <form onSubmit={sendBotMessage} className="flex gap-2">
            <input
              type="text"
              value={botInput}
              onChange={(e) => setBotInput(e.target.value)}
              placeholder="Спроси Коди-бота..."
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-4 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Отправить
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
