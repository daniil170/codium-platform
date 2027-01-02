"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";

const CodiBotCanvas = dynamic(
  () =>
    import("@/components/robot/CodiBotCanvas").then((m) => m.CodiBotCanvas),
  { ssr: false }
);

interface IntroSplashProps {
  onFinish: () => void;
}

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const [curtainUp, setCurtainUp] = useState(false);

  const handleClose = useCallback(() => {
    setCurtainUp((prev) => {
      if (prev) return prev;
      window.setTimeout(onFinish, 680);
      return true;
    });
  }, [onFinish]);

  useEffect(() => {
    const autoTimer = window.setTimeout(handleClose, 2100);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleClose]);

  return (
    <div
      style={{
        transition: "transform 700ms cubic-bezier(0.76, 0, 0.24, 1)",
      }}
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#FFFBF7] px-6 py-8 text-zinc-900 sm:px-12 sm:py-10 ${
        curtainUp ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      {/* Top Editorial Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-zinc-900/10 pb-4">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
          Codium School
        </span>
        <button
          type="button"
          onClick={handleClose}
          className="cursor-pointer rounded-full border border-zinc-900/15 px-3.5 py-1 text-xs font-semibold text-zinc-600 transition hover:border-orange-500 hover:text-orange-600"
        >
          Пропустить
        </button>
      </div>

      {/* Main Kinetic Stage */}
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-7">
          <div className="overflow-hidden">
            <h1 className="animate-mask-line-1 text-5xl font-extrabold tracking-[-0.04em] text-zinc-900 sm:text-7xl">
              Пишем код.
            </h1>
          </div>
          <div className="overflow-hidden">
            <p className="animate-mask-line-2 text-5xl font-extrabold tracking-[-0.04em] text-orange-500 sm:text-7xl">
              Приручаем ИИ.
            </p>
          </div>
          <div className="overflow-hidden pt-2">
            <p className="animate-mask-line-3 max-w-md text-sm font-medium text-zinc-500 sm:text-base">
              Онлайн-школа для учеников 4–6 классов: своя платформа, живые уроки и первые настоящие проекты.
            </p>
          </div>
        </div>

        {/* Clean Floating 3D Mascot waving hello */}
        <div className="relative flex h-[320px] items-center justify-center sm:h-[420px] md:col-span-5">
          <CodiBotCanvas
            action="wave"
            expression="happy"
            idleLife={false}
            followCursor={true}
            enableOrbit={false}
            cameraPosition={[0, 1.32, 4.55]}
            cameraTarget={[0, 1.18, 0]}
          />
        </div>
      </div>

      {/* Bottom Swiss Footer Line */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-t border-zinc-900/10 pt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
        <span>4–6 классы · Пилотный набор</span>
        <span className="text-orange-500">Добро пожаловать ↓</span>
      </div>
    </div>
  );
}
