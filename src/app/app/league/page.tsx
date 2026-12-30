"use client";

import { useCallback, useEffect, useState } from "react";

interface LeagueMember {
  rank: number;
  id: string;
  name: string;
  xp: number;
  badges: number;
  isMe?: boolean;
}

interface PortfolioProject {
  id: string;
  title: string;
  type: string;
  lesson: string;
  description: string;
  code: string;
}

interface ShowcaseProject extends PortfolioProject {
  authorName: string;
  isMine: boolean;
  counts: { idea: number; design: number; prompt: number };
  myReactions: string[];
}

const REACTIONS = [
  { type: "idea", label: "Крутая идея" },
  { type: "design", label: "Красивый дизайн" },
  { type: "prompt", label: "Умный промпт" },
] as const;

export default function LeaguePage() {
  const [members, setMembers] = useState<LeagueMember[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [showcase, setShowcase] = useState<ShowcaseProject[]>([]);
  const [previewProject, setPreviewProject] = useState<ShowcaseProject | null>(
    null
  );

  const loadLeague = useCallback(async () => {
    const res = await fetch("/api/league", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setMembers(data.members ?? []);
    setProjects(data.projects ?? []);
    setShowcase(data.showcase ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/league", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setMembers(data.members ?? []);
        setProjects(data.projects ?? []);
        setShowcase(data.showcase ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleReaction = async (projectId: string, type: string) => {
    const res = await fetch("/api/portfolio/react", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, type }),
    });
    if (res.ok) {
      await loadLeague();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Лига, портфолио и витрина класса
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Сезон 1 · Лига «Бронзовые роботы», ваши проекты и работы одноклассников.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Leaderboard */}
        <div className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Рейтинг мини-лиги</h2>
          <div className="mt-4 space-y-2.5">
            {members.map((m) => (
              <div
                key={m.id}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                  m.isMe
                    ? "border-orange-500 bg-orange-50/70 font-bold dark:bg-orange-500/10"
                    : "border-orange-100 bg-[#FFFBF7] dark:border-zinc-800 dark:bg-zinc-950"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-orange-500">
                    #{m.rank}
                  </span>
                  <span>{m.name}</span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {m.badges} бейджа
                  </span>
                  <span className="rounded-lg bg-orange-500/10 px-2.5 py-1 font-bold text-orange-600 dark:text-orange-400">
                    {m.xp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* My Portfolio */}
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-bold">Моё портфолио ({projects.length})</h2>
          {projects.length === 0 && (
            <div className="rounded-2xl border border-orange-100 bg-white p-5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Опубликуй свой первый проект из Рабочего пространства!
            </div>
          )}
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-orange-500">{proj.type}</span>
                <span className="text-zinc-400">{proj.lesson}</span>
              </div>
              <h3 className="mt-2 font-bold">{proj.title}</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {proj.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Class Showcase */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold">Витрина класса ({showcase.length})</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Запускай проекты одноклассников и поддерживай авторов добрыми стикерами (+5 XP автору).
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {showcase.length === 0 && (
            <div className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
              В Витрине класса пока нет опубликованных работ.
            </div>
          )}
          {showcase.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-orange-500">
                    {item.authorName} · {item.type}
                  </span>
                  <span className="text-zinc-400">{item.lesson}</span>
                </div>
                <h3 className="mt-1.5 font-bold">{item.title}</h3>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-orange-100 pt-3 dark:border-zinc-800">
                <div className="flex flex-wrap gap-1.5">
                  {REACTIONS.map((r) => {
                    const active = item.myReactions.includes(r.type);
                    const count = item.counts[r.type];
                    return (
                      <button
                        key={r.type}
                        type="button"
                        onClick={() => toggleReaction(item.id, r.type)}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? "bg-orange-500 text-white"
                            : "border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                        }`}
                      >
                        {r.label} {count > 0 ? `(${count})` : ""}
                      </button>
                    );
                  })}
                </div>

                {item.code && (
                  <button
                    type="button"
                    onClick={() => setPreviewProject(item)}
                    className="cursor-pointer rounded-lg bg-indigo-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-indigo-600"
                  >
                    Открыть проект
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-orange-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-orange-100 px-5 py-4 dark:border-zinc-800">
              <div>
                <div className="text-xs font-semibold text-orange-500">
                  {previewProject.authorName} · {previewProject.type}
                </div>
                <div className="font-bold">{previewProject.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProject(null)}
                className="cursor-pointer rounded-xl border border-orange-200 px-3 py-1.5 text-xs font-semibold hover:border-orange-400 dark:border-zinc-700"
              >
                Закрыть
              </button>
            </div>
            <iframe
              title={previewProject.title}
              sandbox="allow-scripts"
              srcDoc={previewProject.code}
              className="h-80 w-full bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
