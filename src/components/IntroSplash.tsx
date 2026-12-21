"use client";

import { useEffect, useState } from "react";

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

    const finishTimer = setTimeout(onFinish, 2700);

    return () => {
      clearInterval(typeInterval);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  const visibleText = FULL_TEXT.slice(0, typedCount);
  const firstPart = visibleText.slice(0, 6);
  const secondPart = visibleText.slice(6);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFBF7] text-zinc-900 transition-opacity duration-500 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Robot logo with drawing ring & reveal */}
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg
          viewBox="0 0 128 128"
          className="absolute inset-0 h-full w-full -rotate-90 text-orange-500"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="6"
            width="116"
            height="116"
            rx="28"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="animate-draw"
          />
        </svg>

        <img
          src="/avatar.png"
          alt="Codium School"
          className="h-24 w-24 rounded-2xl object-cover shadow-md animate-reveal"
        />
      </div>

      {/* Typewriter title */}
      <p className="mt-6 min-h-[2.25rem] font-mono text-2xl font-bold tracking-tight sm:text-3xl">
        <span>{firstPart}</span>
        <span className="text-orange-500">{secondPart}</span>
        <span className="ml-0.5 inline-block h-6 w-0.5 animate-pulse bg-orange-500 align-middle" />
      </p>

      <button
        type="button"
        onClick={onFinish}
        className="mt-6 cursor-pointer text-xs font-medium text-zinc-400 transition-colors hover:text-orange-500"
      >
        Пропустить →
      </button>
    </div>
  );
}
