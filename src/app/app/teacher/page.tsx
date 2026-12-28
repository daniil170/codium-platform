"use client";

import { useState } from "react";
import { INITIAL_HOMEWORKS, type HomeworkItem } from "@/lib/platform-data";

export default function TeacherPage() {
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(INITIAL_HOMEWORKS);
  const [attendance, setAttendance] = useState<Record<string, boolean>>({
    "Артём К.": true,
    "София Р.": true,
    "Максим В.": true,
    "Милана С.": false,
  });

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
          Управление группой Пилот-1, посещаемость и проверка домашних заданий.
        </p>
      </div>

      {/* Attendance */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Посещаемость урока 2 (Пилот-1)</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(attendance).map(([name, present]) => (
            <button
              key={name}
              type="button"
              onClick={() =>
                setAttendance((prev) => ({ ...prev, [name]: !prev[name] }))
              }
              className={`cursor-pointer rounded-xl border p-3.5 text-left text-sm transition ${
                present
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950"
              }`}
            >
              <div className="font-bold">{name}</div>
              <div className="mt-1 text-xs">
                {present ? "Был на созвоне (+50 XP)" : "Отсутствовал"}
              </div>
            </button>
          ))}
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
