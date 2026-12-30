"use client";

import { useEffect, useState } from "react";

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
}

export default function LeaguePage() {
  const [members, setMembers] = useState<LeagueMember[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    fetch("/api/league")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setMembers(data.members ?? []);
          setProjects(data.projects ?? []);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Лига и портфолио
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Сезон 1 · Лига «Бронзовые роботы» и витрина ваших проектов.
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

        {/* Portfolio */}
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-bold">Моё портфолио ({projects.length})</h2>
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
    </div>
  );
}
