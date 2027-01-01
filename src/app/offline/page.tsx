"use client";

import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFBF7] px-4 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="w-full max-w-md space-y-5 rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/10">
          <svg viewBox="0 0 64 64" className="h-11 w-11" fill="none">
            <rect x="2" y="21" width="12" height="22" rx="5" fill="#6366F1" />
            <rect x="50" y="21" width="12" height="22" rx="5" fill="#6366F1" />
            <rect x="8" y="9" width="48" height="46" rx="14" fill="#F97316" />
            <rect x="16" y="17" width="32" height="30" rx="8.5" fill="#111318" />
            <path
              d="M22 30h6M36 30h6"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M27 38c3-2 7-2 10 0"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div>
          <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-600 dark:text-orange-400">
            Офлайн-режим Codium PWA
          </span>
          <h1 className="mt-3 text-xl font-extrabold tracking-tight">
            Нет подключения к интернету
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Коди-Бот ждёт, когда появится сеть, чтобы загрузить уроки, мессенджер и видеозвонки.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 cursor-pointer rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-600"
          >
            Обновить страницу
          </button>
          <Link
            href="/app"
            className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-4 py-2.5 text-xs font-bold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            В кабинет →
          </Link>
        </div>
      </div>
    </div>
  );
}
