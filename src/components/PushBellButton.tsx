"use client";

import { useCallback, useEffect, useState } from "react";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PushBellButton() {
  const [supported, setSupported] = useState(false);
  const [iosNeedsInstall, setIosNeedsInstall] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const syncSubscriptionState = useCallback(async () => {
    if (typeof window === "undefined") return;
    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (ua.includes("Mac") && "ontouchend" in document);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;

    if (isIos && !standalone) {
      setSupported(true);
      setIosNeedsInstall(true);
      return;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      return;
    }

    setSupported(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      setSubscribed(Boolean(existing) && Notification.permission === "granted");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      syncSubscriptionState();
    }, 0);
    return () => window.clearTimeout(t);
  }, [syncSubscriptionState]);

  const subscribeDevice = async () => {
    setNotice(null);
    if (iosNeedsInstall) {
      setMenuOpen(true);
      return;
    }
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      setNotice("Браузер не поддерживает push-уведомления");
      return;
    }

    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setNotice("Разрешите уведомления в настройках браузера");
        setMenuOpen(true);
        return;
      }

      const keyRes = await fetch("/api/push", { cache: "no-store" });
      const keyData = await keyRes.json();
      if (!keyRes.ok || !keyData?.publicKey) {
        setNotice("Не удалось получить ключ уведомлений");
        setMenuOpen(true);
        return;
      }

      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
        });
      }

      const saveRes = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });

      if (!saveRes.ok) {
        setNotice("Не удалось сохранить подписку устройства");
        setMenuOpen(true);
        return;
      }

      setSubscribed(true);
      setNotice("Уведомления включены на этом устройстве!");
      setMenuOpen(true);
    } catch {
      setNotice("Ошибка при включении уведомлений");
      setMenuOpen(true);
    } finally {
      setBusy(false);
    }
  };

  const sendTestPush = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Ошибка тестового пуша");
        return;
      }
      setNotice(
        data.sent > 0
          ? "Тестовое уведомление отправлено!"
          : "Сначала подтвердите подписку на этом устройстве"
      );
    } finally {
      setBusy(false);
    }
  };

  const unsubscribeDevice = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      const endpoint = existing?.endpoint;
      if (existing) {
        await existing.unsubscribe();
      }
      await fetch("/api/push", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint }),
      });
      setSubscribed(false);
      setNotice("Уведомления на этом устройстве отключены");
    } finally {
      setBusy(false);
    }
  };

  if (!supported) return null;

  return (
    <div className="relative">
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (subscribed || iosNeedsInstall) {
            setMenuOpen((o) => !o);
          } else {
            subscribeDevice();
          }
        }}
        title={
          subscribed
            ? "Уведомления на устройстве включены"
            : "Включить уведомления на устройстве"
        }
        className={`relative flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition ${
          subscribed
            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
            : "border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        }`}
      >
        <svg
          viewBox="0 0 20 20"
          className="h-4 w-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            d="M15 7a5 5 0 10-10 0c0 4.5-2 6-2 6h14s-2-1.5-2-6zM8.5 16a1.5 1.5 0 003 0"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="hidden md:inline">
          {busy
            ? "..."
            : subscribed
              ? "Уведомления вкл"
              : "Уведомления"}
        </span>
        {subscribed && (
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
        )}
      </button>

      {menuOpen && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-orange-200 bg-white p-3.5 text-xs shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-zinc-900 dark:text-white">
              Пуш-уведомления
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="cursor-pointer rounded-md px-1.5 py-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              ✕
            </button>
          </div>

          {iosNeedsInstall ? (
            <p className="mt-2 leading-relaxed text-zinc-600 dark:text-zinc-300">
              На iPhone и iPad уведомления приходят после установки приложения на главный экран: нажмите{" "}
              <b>«Поделиться»</b> в Safari → <b>«На экран Домой»</b>, откройте Codium с иконки и нажмите колокольчик.
            </p>
          ) : (
            <>
              <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Приходят при новых сообщениях, домашних заданиях, проверке ДЗ и выдаче сертификата.
              </p>

              {notice && (
                <div className="mt-2 rounded-xl bg-orange-50 px-2.5 py-1.5 text-[11px] font-semibold text-orange-700 dark:bg-zinc-800 dark:text-orange-300">
                  {notice}
                </div>
              )}

              <div className="mt-3 flex flex-col gap-2">
                {subscribed ? (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={sendTestPush}
                      className="cursor-pointer rounded-xl bg-orange-500 px-3 py-2 text-[11px] font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                    >
                      Отправить тестовое уведомление
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={unsubscribeDevice}
                      className="cursor-pointer rounded-xl border border-rose-200 px-3 py-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                      Отключить на этом устройстве
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={subscribeDevice}
                    className="cursor-pointer rounded-xl bg-orange-500 px-3 py-2 text-[11px] font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                  >
                    Включить уведомления
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
