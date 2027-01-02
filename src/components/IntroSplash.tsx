"use client";

import { useCallback, useEffect, useState } from "react";

interface IntroSplashProps {
  onFinish: () => void;
}

const BOOT_STEPS = [
  "Инициализация AI-песочницы 8+...",
  "Подключение 3D-класса и редактора кода...",
  "Готово к старту · Добро пожаловать!",
];

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [progress, setProgress] = useState(12);
  const [wink, setWink] = useState(false);
  const [exiting, setExiting] = useState(false);

  const handleClose = useCallback(() => {
    setExiting((prev) => {
      if (prev) return prev;
      window.setTimeout(onFinish, 450);
      return true;
    });
  }, [onFinish]);

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setStepIdx(1);
      setProgress(58);
      setWink(true);
    }, 650);

    const t2 = window.setTimeout(() => {
      setWink(false);
      setStepIdx(2);
      setProgress(100);
    }, 1450);

    const t3 = window.setTimeout(() => {
      handleClose();
    }, 2250);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0A0B10] px-6 text-white transition-all duration-500 ease-out ${
        exiting
          ? "pointer-events-none scale-[1.03] opacity-0 blur-xs"
          : "scale-100 opacity-100"
      }`}
    >
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none absolute -top-28 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-orange-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-500/15 blur-[120px]" />

      {/* Subtle Tech Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* Skip Button */}
      <button
        type="button"
        onClick={handleClose}
        className="absolute right-5 top-5 cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 backdrop-blur transition hover:border-orange-400/50 hover:bg-white/10 hover:text-white"
      >
        Пропустить →
      </button>

      {/* Center Stage: Orbiting Badges + Animated Codi-Bot Emblem */}
      <div className="relative flex flex-col items-center text-center">
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48">
          {/* Spinning Orbital Ring */}
          <div className="animate-codium-orbit absolute inset-0 rounded-full border border-dashed border-orange-500/30">
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full border border-orange-400/40 bg-[#14151E] px-2 py-0.5 font-mono text-[10px] font-bold text-orange-400 shadow-sm">
              {"</>"}
            </span>
            <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-full border border-indigo-400/40 bg-[#14151E] px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-300 shadow-sm">
              AI 8+
            </span>
          </div>

          {/* Inner Soft Glow */}
          <div className="absolute h-28 w-28 rounded-full bg-orange-500/25 blur-2xl" />

          {/* Animated Brand Robot Head */}
          <div className="animate-codium-float relative flex h-28 w-28 items-center justify-center rounded-3xl border border-white/10 bg-[#13141C]/90 shadow-2xl">
            <svg viewBox="0 0 64 64" className="h-20 w-20" fill="none">
              <defs>
                <linearGradient
                  id="introBody"
                  x1="12"
                  y1="8"
                  x2="52"
                  y2="56"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FF7D29" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
                <linearGradient
                  id="introEar"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="100%" stopColor="#5B52F0" />
                </linearGradient>
              </defs>

              <rect x="2" y="21" width="12" height="22" rx="5" fill="url(#introEar)" />
              <rect x="50" y="21" width="12" height="22" rx="5" fill="url(#introEar)" />
              <rect x="8" y="9" width="48" height="46" rx="14" fill="url(#introBody)" />
              <rect x="16" y="17" width="32" height="30" rx="8.5" fill="#111318" />

              {/* Left Eye */}
              <path
                d="M21.5 30.5L25.8 26.2L30.1 30.5"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Right Eye (Winks dynamically!) */}
              {wink ? (
                <path
                  d="M34 29.5H42.5"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M33.9 30.5L38.2 26.2L42.5 30.5"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {/* Smile */}
              <path
                d="M26.2 36.2C28.4 40 35.6 40 37.8 36.2"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Brand Title */}
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
          Codium{" "}
          <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
            School
          </span>
        </h1>
        <p className="mt-2 max-w-md text-xs font-medium text-zinc-400 sm:text-sm">
          Онлайн-школа ИИ, промпт-инжиниринга и программирования для 4–6 классов
        </p>

        {/* Terminal Progress Line */}
        <div className="mt-6 w-72 space-y-2 sm:w-80">
          <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
            <span className="truncate text-orange-300">
              &gt; {BOOT_STEPS[stepIdx]}
            </span>
            <span className="shrink-0 pl-2 font-bold text-zinc-300">
              {progress}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-indigo-400 transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
