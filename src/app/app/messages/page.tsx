"use client";

import { useState } from "react";
import { INITIAL_CHATS, type ChatThread } from "@/lib/platform-data";

export default function MessagesPage() {
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [activeId, setActiveId] = useState<string>(INITIAL_CHATS[0].id);
  const [input, setInput] = useState("");
  const [typingChatId, setTypingChatId] = useState<string | null>(null);

  const activeChat = chats.find((c) => c.id === activeId) ?? chats[0];

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    const targetChatId = activeChat.id;
    setInput("");

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === targetChatId
          ? {
              ...chat,
              unread: 0,
              messages: [
                ...chat.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: "me" as const,
                  author: "Вы",
                  text,
                  time: "Сейчас",
                },
              ],
            }
          : chat
      )
    );

    if (targetChatId === "codibot" || targetChatId === "teacher") {
      setTypingChatId(targetChatId);
      setTimeout(() => {
        setTypingChatId(null);
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === targetChatId
              ? {
                  ...chat,
                  messages: [
                    ...chat.messages,
                    {
                      id: `m-${Date.now() + 1}`,
                      sender: "other" as const,
                      author:
                        targetChatId === "codibot"
                          ? "Коди-бот"
                          : "Даниил Ивакин",
                      text:
                        targetChatId === "codibot"
                          ? "Отличная мысль! Попробуй сформулировать это в 4 блоках: Роль, Задача, Стиль, Формат."
                          : "Принял! Посмотрю на уроке или чуть позже в проверке.",
                      time: "Сейчас",
                    },
                  ],
                }
              : chat
          )
        );
      }, 1200);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Мессенджер платформы
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Общение с группой, преподавателем и Коди-ботом без сторонних приложений.
        </p>
      </div>

      <div className="grid overflow-hidden rounded-3xl border border-orange-100 bg-white lg:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900">
        {/* Chat List */}
        <div className="border-b border-orange-100 p-3 lg:col-span-4 lg:border-r lg:border-b-0 dark:border-zinc-800">
          <div className="space-y-1.5">
            {chats.map((chat) => {
              const isActive = chat.id === activeChat.id;
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setActiveId(chat.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-2xl p-3 text-left transition ${
                    isActive
                      ? "bg-orange-500 text-white"
                      : "hover:bg-orange-50 dark:hover:bg-zinc-800"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">{chat.name}</div>
                    <div
                      className={`truncate text-xs ${
                        isActive
                          ? "text-orange-100"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {chat.role}
                    </div>
                  </div>
                  {chat.unread > 0 && !isActive && (
                    <span className="ml-2 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                      {chat.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Chat Window */}
        <div className="flex h-[460px] flex-col lg:col-span-8">
          <div className="flex items-center justify-between border-b border-orange-100 px-5 py-3.5 dark:border-zinc-800">
            <div>
              <div className="text-sm font-bold">{activeChat.name}</div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400">
                {typingChatId === activeChat.id ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-orange-500">
                    <span>печатает</span>
                    <span className="inline-flex gap-0.5">
                      <span className="h-1 w-1 animate-bounce rounded-full bg-orange-500 [animation-delay:0ms]" />
                      <span className="h-1 w-1 animate-bounce rounded-full bg-orange-500 [animation-delay:150ms]" />
                      <span className="h-1 w-1 animate-bounce rounded-full bg-orange-500 [animation-delay:300ms]" />
                    </span>
                  </span>
                ) : activeChat.online ? (
                  "В сети"
                ) : (
                  "Не в сети"
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {activeChat.messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[80%] rounded-2xl p-3.5 text-sm shadow-xs transition-all ${
                  m.sender === "me"
                    ? "ml-auto bg-orange-500 text-white"
                    : "border border-orange-100 bg-[#FFFBF7] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                }`}
              >
                <div
                  className={`mb-1 text-[11px] font-semibold ${
                    m.sender === "me"
                      ? "text-orange-100"
                      : "text-orange-500"
                  }`}
                >
                  {m.author} · {m.time}
                </div>
                <div>{m.text}</div>
              </div>
            ))}

            {typingChatId === activeChat.id && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl border border-orange-100 bg-[#FFFBF7] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
                <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400 [animation-delay:300ms]" />
              </div>
            )}
          </div>

          <form
            onSubmit={sendMessage}
            className="flex gap-2 border-t border-orange-100 p-4 dark:border-zinc-800"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Написать сообщение..."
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
      </div>
    </div>
  );
}
