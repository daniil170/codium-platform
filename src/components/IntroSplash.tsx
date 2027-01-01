"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const ClassroomIntroScene = dynamic(
  () =>
    import("@/components/robot/ClassroomIntroScene").then(
      (m) => m.ClassroomIntroScene
    ),
  { ssr: false }
);

interface IntroSplashProps {
  onFinish: () => void;
}

const FULL_TEXT = "Codium School";

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    const typeInterval = setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= FULL_TEXT.length) {
          clearInterval(typeInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 95);

    const finishTimer = setTimeout(onFinish, 4500);

    return () => {
      clearInterval(typeInterval);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  const visibleText = FULL_TEXT.slice(0, typedCount);
  const firstPart = visibleText.slice(0, 6);
  const secondPart = visibleText.slice(6);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFBF7] px-4 text-zinc-900 transition-opacity duration-500 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Live 3D Classroom Stage: Robot with Pointer Stick + Board + Students at Desks */}
      <div className="relative h-64 w-full max-w-2xl overflow-hidden rounded-3xl border border-orange-200/80 bg-gradient-to-b from-orange-50/90 via-[#FFFBF7] to-indigo-50/60 shadow-2xl sm:h-80 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
        <ClassroomIntroScene enableOrbit={false} />
        <div className="pointer-events-none absolute left-4 top-3 rounded-full border border-orange-200 bg-white/90 px-3 py-1 text-[11px] font-bold text-orange-600 shadow-xs backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-orange-400">
          3D-класс · Коди-Бот объясняет новый урок
        </div>
      </div>

      {/* Typewriter title */}
      <p className="mt-5 min-h-[2.25rem] font-mono text-2xl font-bold tracking-tight sm:text-3xl">
        <span>{firstPart}</span>
        <span className="text-orange-500">{secondPart}</span>
        <span className="ml-0.5 inline-block h-6 w-0.5 animate-pulse bg-orange-500 align-middle" />
      </p>
      <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        Онлайн-школа ИИ и программирования для учеников 4–6 классов
      </p>

      <button
        type="button"
        onClick={onFinish}
        className="mt-5 cursor-pointer rounded-xl bg-orange-500 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600"
      >
        Открыть сайт →
      </button>
    </div>
  );
}
