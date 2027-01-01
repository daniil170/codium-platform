"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_STORAGE_KEY = "codium_pwa_banner_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosInstallable, setIsIosInstallable] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if ("serviceWorker" in navigator) {
      if (isLocalhost) {
        // Avoid stale Next.js dev chunks & hydration mismatches on localhost
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => {});
        if ("caches" in window) {
          caches
            .keys()
            .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
            .catch(() => {});
        }
      } else {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/" })
          .catch(() => {});
      }
    }

    const timer = window.setTimeout(() => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as { standalone?: boolean }).standalone === true;
      if (standalone) {
        setInstalled(true);
        return;
      }

      const dismissedRaw = localStorage.getItem(DISMISS_STORAGE_KEY);
      const recentlyDismissed =
        dismissedRaw &&
        Number.isFinite(Number(dismissedRaw)) &&
        Date.now() - Number(dismissedRaw) < DISMISS_TTL_MS;
      setDismissed(Boolean(recentlyDismissed));

      const ua = window.navigator.userAgent;
      const isIos =
        /iPad|iPhone|iPod/.test(ua) ||
        (ua.includes("Mac") && "ontouchend" in document);
      const isSafari =
        /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome/.test(ua);
      if (isIos && isSafari) {
        setIsIosInstallable(true);
      }
    }, 0);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setIsIosInstallable(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosGuide(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIosInstallable) {
      setShowIosGuide((prev) => !prev);
    }
  };

  if (installed || dismissed || (!deferredPrompt && !isIosInstallable)) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-xs">
      {showIosGuide && (
        <div className="mb-2 rounded-2xl border border-orange-200 bg-white p-3.5 text-xs text-zinc-700 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
          <div className="font-bold text-zinc-900 dark:text-white">
            Установка на iPhone / iPad
          </div>
          <ol className="mt-1.5 space-y-1 text-[11px] leading-relaxed">
            <li>
              1. Нажмите кнопку <b>«Поделиться»</b> (квадрат со стрелкой вверх)
              внизу Safari.
            </li>
            <li>
              2. Выберите <b>«На экран Домой»</b> → <b>«Добавить»</b>.
            </li>
          </ol>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-2xl border border-orange-200 bg-white/95 p-2 pr-2.5 shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95">
        <Image
          src="/icons/icon-192.png"
          alt="Codium School"
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-bold text-zinc-900 dark:text-white">
            Codium App
          </div>
          <div className="truncate text-[10px] text-zinc-500">
            Установить как приложение
          </div>
        </div>
        <button
          type="button"
          onClick={handleInstallClick}
          className="shrink-0 cursor-pointer rounded-xl bg-orange-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-orange-600"
        >
          Установить
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Скрыть подсказку"
          className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
