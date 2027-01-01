"use client";

import { useState } from "react";

interface TeamMember {
  id: string;
  initials: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
}

const TEAM: TeamMember[] = [
  {
    id: "daniil",
    initials: "ID",
    name: "Ivakin Daniil",
    role: "Co-Founder & CEO",
    bio: "Отвечает за стратегию развития школы, концепцию платформы, отбор учеников и качество обучения для 4–6 классов.",
    focus: ["Стратегия & продукт", "Запуск курсов", "Работа с родителями"],
  },
  {
    id: "adilzhan",
    initials: "DA",
    name: "Dutpayev Adilzhan",
    role: "Co-Founder & CTO",
    bio: "Создаёт техническую архитектуру платформы, 3D-помощника Коди-Бота, ИИ-песочницу, редактор кода и систему видеосозвонов.",
    focus: ["Архитектура & Backend", "AI-песочница & 3D", "Инфраструктура"],
  },
  {
    id: "mentors",
    initials: "CM",
    name: "Codium Mentors",
    role: "Lead Instructors & Mentors",
    bio: "Проводят живые онлайн-созвоны в мини-группах, разбирают домашние задания и помогают каждому ребёнку дойти до готового проекта.",
    focus: ["Живые созвоны", "Проверка ДЗ", "Поддержка учеников"],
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
                  {member.initials}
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
