"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IdleQuirk, RobotAction } from "@/lib/robot/animations";

const CodiBotCanvas = dynamic(
  () => import("./CodiBotCanvas").then((m) => m.CodiBotCanvas),
  { ssr: false }
);

interface ChatMessage {
  role: "user" | "bot";
  text: string;
  navigateTo?: string;
  navLabel?: string;
}

const ALL_QUIRKS: IdleQuirk[] = [
  "hop",
  "sneeze",
  "happyWiggle",
  "lookAround",
  "stretch",
  "touchFace",
];

export function CodiBotAssistantWidget() {
  const pathname = usePathname() || "/";
  const [role, setRole] = useState<"guest" | "student" | "teacher" | "parent">(
    "guest"
  );
  const [userName, setUserName] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<RobotAction>("idle");
  const [triggerQuirk, setTriggerQuirk] = useState<{
    quirk: IdleQuirk;
    id: number;
  } | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "bot",
      text: "Привет! Я Коди-Бот. Спроси меня про уроки, домашку, расписание или просто нажми на меня!",
    },
  ]);

  const resetTimer = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const syncUser = useCallback(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          setRole(data.user.role);
          setUserName(data.user.name);
        } else {
          setRole("guest");
          setUserName(null);
        }
      })
      .catch(() => {
        setRole("guest");
      });
  }, []);

  useEffect(() => {
    syncUser();
  }, [pathname, syncUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const handleOpenToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setAction("wave");
        if (resetTimer.current) window.clearTimeout(resetTimer.current);
        resetTimer.current = window.setTimeout(() => setAction("idle"), 2200);
      }
      return next;
    });
  };

  const triggerRandomTrick = () => {
    const picked = ALL_QUIRKS[Math.floor(Math.random() * ALL_QUIRKS.length)];
    setAction("idle");
    setTriggerQuirk({ quirk: picked, id: Date.now() + Math.random() });
  };

  const askQuestion = async (qText: string) => {
    const q = qText.trim();
    if (!q || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);
    setAction("think");

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, currentPath: pathname }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text:
            data.answer ||
            data.error ||
            "Не получилось ответить, попробуй переформулировать!",
          navigateTo: data.navigateTo,
          navLabel: data.navLabel,
        },
      ]);
      setAction(data.action ?? "talk");

      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setAction("idle"), 4000);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Связь с сервером прервалась. Попробуй ещё раз!",
        },
      ]);
      setAction("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    void askQuestion(input);
  };

  const quickPrompts =
    role === "teacher"
      ? [
          "Какой следующий урок?",
          "Сводка по ученикам",
          "Кто ждёт проверки ДЗ?",
          "Новые заявки",
        ]
      : role === "student"
      ? [
          "Во сколько следующий урок?",
          "Мои домашки",
          "Сколько у меня XP?",
        ]
      : role === "parent"
      ? ["Успехи ребёнка", "Какой следующий урок?"]
      : ["Какая программа курса?", "Как записаться?", "Где вход?"];

  const badgeTitle =
    role === "teacher"
      ? "Коди-Бот · Менеджер школы"
      : role === "parent"
      ? "Коди-Бот · Помощник родителя"
      : userName
      ? `Коди-Бот · Наставник (${userName})`
      : "Коди-Бот · Гид Codium";

  return (
    <div className="pointer-events-none fixed bottom-3 right-3 z-50 flex flex-col items-end gap-2 sm:bottom-4 sm:right-4">
      {open && (
        <div className="pointer-events-auto w-[320px] overflow-hidden rounded-2xl border border-orange-200/80 bg-[#12151e]/95 text-zinc-100 shadow-2xl backdrop-blur-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-orange-500" />
              <span className="text-xs font-bold sm:text-sm">{badgeTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer text-xs text-zinc-400 hover:text-white"
            >
              Свернуть
            </button>
          </div>

          <div className="max-h-64 space-y-2.5 overflow-y-auto p-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[88%] rounded-xl px-3 py-2 leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto border border-indigo-500/30 bg-indigo-500/25 text-indigo-100"
                    : "mr-auto border border-white/10 bg-zinc-900 text-zinc-200"
                }`}
              >
                <div>{m.text}</div>
                {m.navigateTo && (
                  <Link
                    href={m.navigateTo}
                    onClick={() => setOpen(false)}
                    className="mt-2 inline-block rounded-lg bg-orange-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-orange-400"
                  >
                    {m.navLabel || "Перейти →"}
                  </Link>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Role-Specific Prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-3 pt-2.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => void askQuestion(qp)}
                className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-zinc-300 transition hover:border-orange-400/60 hover:text-white disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="flex gap-2 bg-black/20 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                role === "teacher"
                  ? "Спросить о любом ученике или уроке..."
                  : "Спросить у Коди-Бота..."
              }
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-400 disabled:opacity-50"
            >
              {loading ? "..." : "Спросить"}
            </button>
          </form>
        </div>
      )}

      {/* Floating Interactive 3D Robot with Quick Trick Pill */}
      <div className="pointer-events-auto relative flex flex-col items-end">
        <div className="mb-1 flex items-center gap-1.5">
          <button
            type="button"
            onClick={triggerRandomTrick}
            title="Случайная анимация робота"
            className="cursor-pointer rounded-full border border-orange-200/80 bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-orange-600 shadow-sm backdrop-blur transition hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-orange-400"
          >
            Трюк!
          </button>
          <button
            type="button"
            onClick={handleOpenToggle}
            className="cursor-pointer rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            {open ? "Скрыть чат" : role === "teacher" ? "Менеджер" : "Спросить"}
          </button>
        </div>

        <div
          className="relative h-32 w-28 cursor-pointer drop-shadow-[0_12px_28px_rgba(249,115,22,0.28)] transition-transform hover:scale-105 sm:h-40 sm:w-36"
          title="Нажми на Коди-Бота, чтобы открыть помощника"
        >
          <CodiBotCanvas
            action={action}
            idleLife={true}
            followCursor={true}
            enableOrbit={false}
            triggerQuirk={triggerQuirk}
            onClick={handleOpenToggle}
          />
        </div>
      </div>
    </div>
  );
}
