"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const COOKIE_CONSENT_KEY = "codium_cookie_consent_v1";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
        if (!saved) {
          setVisible(true);
        }
      } catch {
        setVisible(true);
      }
    }, 150);
    return () => window.clearTimeout(t);
  }, []);

  const acceptCookies = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, new Date().toISOString());
      document.cookie =
        "codium_cookie_ok=1; path=/; max-age=31536000; SameSite=Lax";
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Уведомление об использовании файлов cookie"
      className="fixed inset-x-3 bottom-4 z-50 mx-auto max-w-xl rounded-2xl border border-orange-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:inset-x-auto sm:left-1/2 sm:w-full sm:-translate-x-1/2 dark:border-zinc-700 dark:bg-zinc-900/95"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
          <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-white">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500/15 text-[11px] text-orange-600 dark:text-orange-400">
              🍪
            </span>
            Файлы Cookie и защита данных
          </div>
          <p>
            Мы используем только технические cookie (<code className="font-mono text-[11px]">codium_session</code>) для авторизации и безопасности — без рекламных трекеров. Подробнее:{" "}
            <Link
              href="/privacy"
              className="font-semibold text-orange-600 underline hover:text-orange-500 dark:text-orange-400"
            >
              Политика конфиденциальности
            </Link>{" "}
            и{" "}
            <Link
              href="/terms"
              className="font-semibold text-orange-600 underline hover:text-orange-500 dark:text-orange-400"
            >
              Условия пользования
            </Link>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={acceptCookies}
          className="shrink-0 cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-orange-600"
        >
          Принять
        </button>
      </div>
    </div>
  );
}
