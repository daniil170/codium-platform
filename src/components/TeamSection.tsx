"use client";

import { useState } from "react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
}

const TEAM: TeamMember[] = [
  {
    id: "daniil",
    name: "Даниил Ивакин",
    role: "Основатель & Fullstack-разработчик",
    bio: "Отвечает за архитектуру платформы, AI-песочницу, редактор кода и техническое развитие Codium School.",
    focus: ["Next.js & TypeScript", "AI-песочница", "Редактор кода"],
  },
  {
    id: "adil",
    name: "Адиль",
    role: "Продуктовый дизайнер & Методолог",
    bio: "Проектирует интерфейсы, учебную программу на 16 уроков и систему геймификации с лигами и XP.",
    focus: ["UI/UX дизайн", "Методология 8–11 лет", "Геймификация & XP"],
  },
  {
    id: "mentors",
    name: "Команда наставников",
    role: "Преподаватели живых созвонов",
    bio: "Помогают ученикам 3–4 классов шаг за шагом осваивать ИИ и программирование в мини-группах.",
    focus: ["Мини-группы 6–8 детей", "Разбор проектов", "Поддержка родителей"],
  },
];

export function TeamSection() {
  const [selectedId, setSelectedId] = useState<string>(TEAM[0].id);

  return (
    <div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {TEAM.map((member) => {
          const isSelected = member.id === selectedId;
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => setSelectedId(member.id)}
              className={`cursor-pointer rounded-2xl border p-6 text-left transition-all ${
                isSelected
                  ? "border-orange-500 bg-orange-50/70 shadow-md dark:border-orange-500 dark:bg-zinc-900"
                  : "border-orange-100 bg-white hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/15 text-sm font-bold text-orange-500">
                  {member.name.slice(0, 2).toUpperCase()}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    isSelected
                      ? "bg-orange-500 text-white"
                      : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {isSelected ? "Выбрано" : "Подробнее"}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {member.name}
              </h3>
              <p className="text-xs font-medium text-orange-500">
                {member.role}
              </p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {member.bio}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {member.focus.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-orange-200/70 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
