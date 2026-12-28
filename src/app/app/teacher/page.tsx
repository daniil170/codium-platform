"use client";

import { useState } from "react";
import { INITIAL_HOMEWORKS, type HomeworkItem } from "@/lib/platform-data";

interface GroupItem {
  id: string;
  name: string;
  schedule: string;
  studentsCount: number;
  inviteCode: string;
}

const STUDENT_STATS = [
  { name: "София Р.", attendance: "100%", hwDone: "2/2", xp: 490 },
  { name: "Максим В.", attendance: "100%", hwDone: "2/2", xp: 420 },
  { name: "Артём К.", attendance: "100%", hwDone: "1/2", xp: 340 },
  { name: "Милана С.", attendance: "50%", hwDone: "1/2", xp: 310 },
];

export default function TeacherPage() {
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(INITIAL_HOMEWORKS);
  const [groups, setGroups] = useState<GroupItem[]>([
    {
      id: "g1",
      name: "Пилот-1 (3–4 класс)",
      schedule: "Пн / Чт · 18:00",
      studentsCount: 8,
      inviteCode: "PILOT-101",
    },
  ]);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupSchedule, setNewGroupSchedule] = useState("Вт / Пт · 17:00");

  const createGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    setGroups((prev) => [
      ...prev,
      {
        id: `g-${Date.now()}`,
        name: newGroupName.trim(),
        schedule: newGroupSchedule.trim() || "По расписанию",
        studentsCount: 0,
        inviteCode: `GRP-${Math.floor(100 + Math.random() * 900)}`,
      },
    ]);
    setNewGroupName("");
  };

  const approveHomework = (id: string) => {
    setHomeworks((prev) =>
      prev.map((hw) => (hw.id === id ? { ...hw, status: "approved" } : hw))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Кабинет преподавателя
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Статистика учеников, создание групп и проверка домашних заданий.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Средний XP</div>
          <div className="mt-2 text-2xl font-extrabold">390 XP</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Посещаемость</div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            88%
          </div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Сдача домашек</div>
          <div className="mt-2 text-2xl font-extrabold text-orange-500">75%</div>
        </div>
      </div>

      {/* Create Group + Active Groups */}
      <div className="grid gap-5 lg:grid-cols-12">
        <form
          onSubmit={createGroup}
          className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="font-bold">Создать новую группу</h2>
          <input
            type="text"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Название (например, Пилот-2)"
            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <input
            type="text"
            value={newGroupSchedule}
            onChange={(e) => setNewGroupSchedule(e.target.value)}
            placeholder="Расписание (например, Вт / Пт · 17:00)"
            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Создать группу
          </button>
        </form>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Мои группы ({groups.length})</h2>
          <div className="mt-4 space-y-3">
            {groups.map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div>
                  <div className="font-bold">{g.name}</div>
                  <div className="text-xs text-zinc-500">
                    {g.schedule} · Учеников: {g.studentsCount}
                  </div>
                </div>
                <span className="rounded-lg bg-orange-500/10 px-3 py-1 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                  Код: {g.inviteCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student Stats Table */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Статистика по ученикам</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 text-xs text-zinc-500 dark:border-zinc-800">
                <th className="pb-2">Ученик</th>
                <th className="pb-2">Посещаемость</th>
                <th className="pb-2">Домашки</th>
                <th className="pb-2">Опыт</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100/60 dark:divide-zinc-800">
              {STUDENT_STATS.map((st) => (
                <tr key={st.name}>
                  <td className="py-3 font-semibold">{st.name}</td>
                  <td className="py-3">{st.attendance}</td>
                  <td className="py-3">{st.hwDone}</td>
                  <td className="py-3 font-bold text-orange-500">{st.xp} XP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Homework Queue */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Очередь проверки домашних заданий</h2>
        <div className="mt-4 space-y-3">
          {homeworks.map((hw) => (
            <div
              key={hw.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="text-xs font-semibold text-orange-500">
                  {hw.studentName} · Урок {hw.lessonNumber}
                </div>
                <div className="mt-1 font-bold">{hw.title}</div>
                {hw.submissionText && (
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {hw.submissionText}
                  </p>
                )}
              </div>

              {hw.status === "approved" ? (
                <span className="shrink-0 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Принято (+{hw.xp} XP)
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => approveHomework(hw.id)}
                  className="shrink-0 cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  Зачесть (+{hw.xp} XP)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
