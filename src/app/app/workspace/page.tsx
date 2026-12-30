"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useUser } from "@/components/UserProvider";

type WorkspaceMode = "sandbox" | "code" | "codibot";
type BotRole = "code" | "prompt" | "school";

interface HomeworkOption {
  id: string;
  lessonNumber: number;
  title: string;
  status: string;
}

interface SavedPromptItem {
  id: string;
  title: string;
  roleBlock: string;
  taskBlock: string;
  styleBlock: string;
  formatBlock: string;
}

const CODE_TEMPLATES = [
  {
    id: "card",
    label: "Сайт-визитка",
    code: `<div style="font-family:sans-serif;padding:24px;text-align:center;background:#fff7ed;border-radius:16px;">
  <h2 style="color:#f97316;margin:0 0 8px;">Привет! Я юный разработчик</h2>
  <p style="color:#52525b;">Люблю космос, роботов и создавать сайты.</p>
  <button onclick="alert('Добро пожаловать на мой сайт!')" style="background:#f97316;color:#fff;border:none;padding:10px 18px;border-radius:10px;cursor:pointer;font-weight:bold;">
    Поздороваться
  </button>
</div>`,
  },
  {
    id: "clicker",
    label: "Мини-кликер",
    code: `<div style="font-family:sans-serif;padding:24px;text-align:center;">
  <h2 style="color:#6366f1;">Кликер звёзд</h2>
  <p id="score" style="font-size:24px;font-weight:bold;">Очки: 0</p>
  <button onclick="window.pts=(window.pts||0)+1;document.getElementById('score').textContent='Очки: '+window.pts;" style="background:#6366f1;color:#fff;border:none;padding:12px 22px;border-radius:12px;cursor:pointer;font-weight:bold;">
    Поймать звезду ⭐
  </button>
</div>`,
  },
  {
    id: "quiz",
    label: "Космо-квиз",
    code: `<div style="font-family:sans-serif;padding:24px;background:#0f172a;color:#fff;border-radius:16px;text-align:center;">
  <h3>Вопрос: какая планета красная?</h3>
  <button onclick="this.textContent='Верно! Это Марс! 🚀';this.style.background='#10b981'" style="margin:6px;padding:10px 16px;border-radius:10px;border:none;background:#f97316;color:#fff;cursor:pointer;">Марс</button>
  <button onclick="this.textContent='Подумай ещё!'" style="margin:6px;padding:10px 16px;border-radius:10px;border:none;background:#334155;color:#fff;cursor:pointer;">Венера</button>
</div>`,
  },
  {
    id: "comic",
    label: "Комикс-сцена",
    code: `<div style="font-family:sans-serif;padding:20px;border:3px solid #f97316;border-radius:16px;background:#fffbeb;">
  <div style="font-size:12px;font-weight:bold;color:#ea580c;">СЦЕНА 1 · ОРБИТА</div>
  <h3 style="margin:6px 0;">Робот Коди нашёл сигнал!</h3>
  <p>«Бип-буп! Кто-то просит помощи на Луне!»</p>
  <button onclick="alert('Коди включает ракетный двигатель!')" style="background:#f97316;color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;">Полететь →</button>
</div>`,
  },
];

function WorkspaceContent() {
  const searchParams = useSearchParams();
  const initialModeParam = searchParams.get("mode");
  const initialTaskParam = searchParams.get("task");
  const initialCodeParam = searchParams.get("code");

  const { user, refreshUser } = useUser();
  const [mode, setMode] = useState<WorkspaceMode>(
    initialModeParam === "code"
      ? "code"
      : initialModeParam === "codibot"
      ? "codibot"
      : "sandbox"
  );

  // AI Sandbox 4-block state
  const [role, setRole] = useState("Добрый учитель информатики");
  const [task, setTask] = useState(
    initialTaskParam || "Придумай идею мини-игры про космос"
  );
  const [style, setStyle] = useState("Простым языком для 3 класса");
  const [format, setFormat] = useState("3 коротких шага");
  const [sandboxOutput, setSandboxOutput] = useState(
    "Нажми «Запустить промпт», чтобы увидеть результат с проверкой безопасности 8+."
  );
  const [sandboxLoading, setSandboxLoading] = useState(false);

  // PromptBook state
  const [savedPrompts, setSavedPrompts] = useState<SavedPromptItem[]>([]);
  const [promptTitle, setPromptTitle] = useState("");

  // Code Editor state
  const [htmlCode, setHtmlCode] = useState(
    initialCodeParam || CODE_TEMPLATES[0].code
  );

  // Codi-bot Socratic state
  const [botRole, setBotRole] = useState<BotRole>("code");
  const [botInput, setBotInput] = useState("");
  const [botLoading, setBotLoading] = useState(false);
  const [botMessages, setBotMessages] = useState([
    {
      sender: "bot",
      text: "Привет! Я Коди-бот. Готовый код не отдаю, но помогу разобраться шаг за шагом. Что хочешь сделать?",
    },
  ]);

  const [aiOverride, setAiOverride] = useState<{
    used: number;
    limit: number;
  } | null>(null);
  const aiUsed = aiOverride?.used ?? user?.aiRequestsToday ?? 0;
  const aiLimit = aiOverride?.limit ?? user?.aiDailyLimit ?? 30;

  // Homework & Portfolio submission
  const [homeworks, setHomeworks] = useState<HomeworkOption[]>([]);
  const [selectedHwId, setSelectedHwId] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const loadPrompts = useCallback(async () => {
    const res = await fetch("/api/prompts");
    if (res.ok) {
      const data = await res.json();
      setSavedPrompts(data.prompts ?? []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/homeworks")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.homeworks?.length) return;
        setHomeworks(data.homeworks);
        const todo =
          data.homeworks.find((h: HomeworkOption) => h.status === "todo") ??
          data.homeworks[0];
        setSelectedHwId(todo.id);
      })
      .catch(() => {});

    fetch("/api/prompts")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.prompts) setSavedPrompts(data.prompts);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const runSandbox = async () => {
    setSandboxLoading(true);
    setStatusNotice(null);
    try {
      const res = await fetch("/api/ai/sandbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, task, style, format }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSandboxOutput(data.error || "Ошибка запуска промпта");
        return;
      }
      setSandboxOutput(data.output);
      setAiOverride({ used: data.used, limit: data.limit });
      await refreshUser();
    } catch {
      setSandboxOutput("Ошибка соединения с сервером.");
    } finally {
      setSandboxLoading(false);
    }
  };

  const savePromptToBook = async () => {
    const title = promptTitle.trim() || task.slice(0, 32) || "Мой промпт";
    const res = await fetch("/api/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, role, task, style, format }),
    });
    if (res.ok) {
      setPromptTitle("");
      setStatusNotice(`Промпт «${title}» сохранён в Книгу промптов!`);
      await loadPrompts();
    }
  };

  const deletePrompt = async (id: string) => {
    await fetch(`/api/prompts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadPrompts();
  };

  const sendBotMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!botInput.trim() || botLoading) return;
    const userText = botInput.trim();
    setBotInput("");
    setBotMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setBotLoading(true);

    try {
      const res = await fetch("/api/ai/codibot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, mode: botRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBotMessages((prev) => [
          ...prev,
          { sender: "bot", text: data.error || "Не удалось получить ответ." },
        ]);
        return;
      }
      setBotMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
      if (typeof data.used === "number") {
        setAiOverride({ used: data.used, limit: data.limit });
        await refreshUser();
      }
    } catch {
      setBotMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Ошибка соединения с сервером." },
      ]);
    } finally {
      setBotLoading(false);
    }
  };

  const submitHomework = async () => {
    if (!selectedHwId) return;
    setStatusNotice(null);
    const submissionText = `Роль: ${role}. Задача: ${task}. Стиль: ${style}. Формат: ${format}.`;
    const res = await fetch("/api/homeworks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        homeworkId: selectedHwId,
        submissionText,
        submissionCode: htmlCode,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNotice("Домашнее задание отправлено преподавателю на проверку!");
      setHomeworks((prev) =>
        prev.map((h) =>
          h.id === selectedHwId ? { ...h, status: "review" } : h
        )
      );
    } else {
      setStatusNotice(data.error || "Не удалось отправить задание");
    }
  };

  const publishToPortfolio = async () => {
    const title = projectTitle.trim() || "Мой интерактивный проект";
    setStatusNotice(null);
    const res = await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        type: mode === "code" ? "HTML / CSS / JS" : "AI-промпт",
        lesson: "Песочница",
        description: task || "Проект создан в рабочем пространстве Codium.",
        code: htmlCode,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setProjectTitle("");
      setStatusNotice(
        `Проект «${title}» опубликован в портфолио (+25 XP, +15 CC)!`
      );
      await refreshUser();
    } else {
      setStatusNotice(data.error || "Не удалось сохранить проект");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Рабочее пространство
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            AI-песочница, Книга промптов, редактор кода с шаблонами и Коди-бот.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Лимит AI: {aiUsed} / {aiLimit}
          </span>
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
      </div>

      {statusNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {statusNotice}
        </div>
      )}

      {mode === "sandbox" && (
        <div className="space-y-5">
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
                disabled={sandboxLoading}
                onClick={runSandbox}
                className="w-full cursor-pointer rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
              >
                {sandboxLoading ? "Думаю..." : "Запустить промпт"}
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

          {/* PromptBook */}
          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">Моя «Книга промптов» ({savedPrompts.length})</h2>
                <p className="text-xs text-zinc-500">
                  Сохраняй удачные формулы промптов и загружай их в 1 клик.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promptTitle}
                  onChange={(e) => setPromptTitle(e.target.value)}
                  placeholder="Название для закладки..."
                  className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-1.5 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
                <button
                  type="button"
                  onClick={savePromptToBook}
                  className="cursor-pointer rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  Сохранить промпт
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedPrompts.map((sp) => (
                <div
                  key={sp.id}
                  className="flex flex-col justify-between rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <div className="font-bold text-orange-600 dark:text-orange-400">
                      {sp.title}
                    </div>
                    <p className="mt-1 line-clamp-2 text-zinc-600 dark:text-zinc-400">
                      {sp.taskBlock}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRole(sp.roleBlock);
                        setTask(sp.taskBlock);
                        setStyle(sp.styleBlock);
                        setFormat(sp.formatBlock);
                      }}
                      className="cursor-pointer rounded-lg bg-orange-500 px-2.5 py-1 font-semibold text-white hover:bg-orange-600"
                    >
                      Загрузить
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePrompt(sp.id)}
                      className="cursor-pointer text-zinc-400 hover:text-rose-500"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === "code" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-zinc-500">
              Стартовые шаблоны:
            </span>
            {CODE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setHtmlCode(tpl.code)}
                className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {tpl.label}
              </button>
            ))}
          </div>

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
        </div>
      )}

      {mode === "codibot" && (
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orange-100 pb-3 dark:border-zinc-800">
            <div>
              <h2 className="font-bold">Коди-бот (сократический режим)</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Помогает подсказками и вопросами, без готовых ответов
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "code", label: "Помощник по коду" },
                  { id: "prompt", label: "Тренер по промптам" },
                  { id: "school", label: "Школьный помощник" },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setBotRole(r.id)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    botRole === r.id
                      ? "bg-indigo-500 text-white"
                      : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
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
              disabled={botLoading}
              className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {botLoading ? "..." : "Отправить"}
            </button>
          </form>
        </div>
      )}

      {/* Submit Homework & Publish to Portfolio Bar */}
      {user?.role === "student" && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="font-bold">Сдать домашнее задание</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Отправит текущий промпт и код из редактора на проверку преподавателю.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <select
                value={selectedHwId}
                onChange={(e) => setSelectedHwId(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
              >
                {homeworks.map((h) => (
                  <option key={h.id} value={h.id}>
                    Урок {h.lessonNumber}: {h.title} ({h.status})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={submitHomework}
                disabled={!selectedHwId}
                className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                Сдать преподавателю
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="font-bold">Опубликовать в портфолио (+25 XP)</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Сохрани свой проект в витрине лиги и покажи родителям.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Название проекта (напр. Космо-сайт)"
                className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
              />
              <button
                type="button"
                onClick={publishToPortfolio}
                className="cursor-pointer rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                Опубликовать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-orange-100 bg-white p-8 text-sm text-zinc-500">
          Загрузка рабочего пространства...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
