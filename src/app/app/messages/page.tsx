"use client";

import { useCallback, useEffect, useState } from "react";
import PusherClient from "pusher-js";

interface MessageItem {
  id: string;
  sender: "me" | "other";
  author: string;
  text: string;
  time: string;
}

interface ChatThread {
  id: string;
  slug: string;
  kind: "group" | "dm" | "bot";
  name: string;
  role: string;
  online: boolean;
  messages: MessageItem[];
}

export default function MessagesPage() {
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [input, setInput] = useState("");
  const [typingChatId, setTypingChatId] = useState<string | null>(null);

  const loadThreads = useCallback(async () => {
    const res = await fetch("/api/messages", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const list: ChatThread[] = data.threads ?? [];
    setChats(list);
    setActiveId((prev) =>
      prev && list.some((c) => c.id === prev) ? prev : list[0]?.id || ""
    );
  }, []);

  useEffect(() => {
    let active = true;
    const sync = () => {
      fetch("/api/messages", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          const list: ChatThread[] = data.threads ?? [];
          setChats(list);
          setActiveId((prev) =>
            prev && list.some((c) => c.id === prev) ? prev : list[0]?.id || ""
          );
        })
        .catch(() => {});
    };
    sync();

    // Local SSE transport
    const es = new EventSource("/api/realtime");
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        if (parsed.channel === "messages") sync();
      } catch {
        // ignore heartbeat
      }
    };

    // Cloud Pusher transport (when NEXT_PUBLIC_PUSHER_KEY & CLUSTER are configured)
    let pusher: PusherClient | null = null;
    const pKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const pCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (pKey && pCluster) {
      pusher = new PusherClient(pKey, { cluster: pCluster });
      const channel = pusher.subscribe("codium-realtime");
      channel.bind("messages", () => sync());
    }

    const timer = setInterval(sync, 4000);
    return () => {
      active = false;
      es.close();
      pusher?.disconnect();
      clearInterval(timer);
    };
  }, []);

  const activeChat = chats.find((c) => c.id === activeId) ?? chats[0];

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeChat) return;
    const text = input.trim();
    const targetChatId = activeChat.id;
    const isBot = activeChat.kind === "bot";
    setInput("");

    if (isBot) {
      setTypingChatId(targetChatId);
    }

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: targetChatId, text }),
      });
      if (res.ok) {
        await loadThreads();
      }
    } finally {
      setTypingChatId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Мессенджер платформы
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Приватные диалоги 1-на-1 с преподавателем, чат группы и личный Коди-бот.
        </p>
      </div>

      <div className="grid overflow-hidden rounded-3xl border border-orange-100 bg-white lg:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900">
        {/* Chat List */}
        <div className="border-b border-orange-100 p-3 lg:col-span-4 lg:border-r lg:border-b-0 dark:border-zinc-800">
          <div className="space-y-1.5">
            {chats.length === 0 && (
              <div className="p-3 text-xs text-zinc-500">
                Чаты появятся сразу после добавления группы или учеников.
              </div>
            )}
            {chats.map((chat) => {
              const isActive = chat.id === activeChat?.id;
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
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Chat Window */}
        <div className="flex h-[460px] flex-col lg:col-span-8">
          <div className="flex items-center justify-between border-b border-orange-100 px-5 py-3.5 dark:border-zinc-800">
            <div>
              <div className="text-sm font-bold">
                {activeChat?.name ?? "Выберите чат"}
              </div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400">
                {typingChatId === activeChat?.id ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-orange-500">
                    <span>печатает</span>
                    <span className="inline-flex gap-0.5">
                      <span className="h-1 w-1 animate-bounce rounded-full bg-orange-500 [animation-delay:0ms]" />
                      <span className="h-1 w-1 animate-bounce rounded-full bg-orange-500 [animation-delay:150ms]" />
                      <span className="h-1 w-1 animate-bounce rounded-full bg-orange-500 [animation-delay:300ms]" />
                    </span>
                  </span>
                ) : activeChat ? (
                  "В сети"
                ) : (
                  "—"
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {activeChat && activeChat.messages.length === 0 && (
              <div className="rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
                Сообщений пока нет — напишите первое сообщение!
              </div>
            )}
            {activeChat?.messages.map((m) => (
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
                    m.sender === "me" ? "text-orange-100" : "text-orange-500"
                  }`}
                >
                  {m.author} · {m.time}
                </div>
                <div>{m.text}</div>
              </div>
            ))}

            {typingChatId === activeChat?.id && (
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
              disabled={!activeChat}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Написать сообщение..."
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-4 py-2.5 text-sm outline-none focus:border-orange-400 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              disabled={!activeChat}
              className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              Отправить
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
