"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LearningTownCard } from "@/components/robot/LearningTownCard";
import { CertificateCard } from "@/components/CertificateCard";
import type { CertificateRecord } from "@/lib/certificate";

interface ChildData {
  id: string;
  name: string;
  linkCode: string | null;
  plan: string;
  xp: number;
  coins: number;
  aiRequestsToday: number;
  aiDailyLimit: number;
  groupName: string;
  attendancePct: number;
  presentCount: number;
  totalLessons: number;
  hwTotal: number;
  hwSubmitted: number;
  hwReview: number;
  rank: number;
  projects: Array<{
    id: string;
    title: string;
    type: string;
    lesson: string;
    description: string;
  }>;
  activities: Array<{
    id: string;
    text: string;
    createdAt: string;
  }>;
}

export default function ParentPage() {
  const [childrenList, setChildrenList] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [child, setChild] = useState<ChildData | null>(null);
  const [linkCode, setLinkCode] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);

  const loadChild = useCallback(async (childId?: string) => {
    const query = childId ? `?childId=${encodeURIComponent(childId)}` : "";
    const [res, certRes] = await Promise.all([
      fetch(`/api/parent/dashboard${query}`, { cache: "no-store" }),
      fetch("/api/certificates", { cache: "no-store" }),
    ]);
    if (res.ok) {
      const data = await res.json();
      setChildrenList(data.childrenList ?? []);
      setChild(data.child ?? null);
      if (data.child?.id) {
        setSelectedChildId(data.child.id);
      }
      if (data.child?.linkCode) {
        setLinkCode(data.child.linkCode);
      }
    }
    if (certRes.ok) {
      const certData = await certRes.json();
      setCertificates(certData.certificates ?? []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/parent/dashboard", { cache: "no-store" }).then((res) =>
        res.ok ? res.json() : null
      ),
      fetch("/api/certificates", { cache: "no-store" }).then((res) =>
        res.ok ? res.json() : null
      ),
    ])
      .then(([data, certData]) => {
        if (!active) return;
        if (data) {
          setChildrenList(data.childrenList ?? []);
          setChild(data.child ?? null);
          if (data.child?.id) {
            setSelectedChildId(data.child.id);
          }
          if (data.child?.linkCode) {
            setLinkCode(data.child.linkCode);
          }
        }
        if (certData) {
          setCertificates(certData.certificates ?? []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/parent/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Не удалось привязать аккаунт");
      return;
    }
    setNotice(`Аккаунт успешно привязан к ученику: ${data.studentName}`);
    await loadChild();
  };

  const switchPlan = async (plan: "basic" | "extended") => {
    setNotice(null);
    const res = await fetch("/api/parent/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, childId: selectedChildId || undefined }),
    });
    if (res.ok) {
      setNotice(
        `Тариф переключён на «${
          plan === "extended" ? "Расширенный (с Коди-ботом)" : "Базовый"
        }»`
      );
      await loadChild(selectedChildId || undefined);
    }
  };

  const childStats = child
    ? [
        {
          label: "Посещаемость",
          value: `${child.attendancePct}% (${child.presentCount}/${child.totalLessons})`,
          sub: child.attendancePct === 100 ? "Без пропусков" : "Есть пропуски",
        },
        {
          label: "Домашки сданы",
          value: `${child.hwSubmitted} из ${child.hwTotal}`,
          sub: `${child.hwReview} на проверке`,
        },
        {
          label: "Опыт и лига",
          value: `${child.xp} XP`,
          sub: `${child.rank} место · ${child.coins} CC`,
        },
        {
          label: "Лимит Коди-бота",
          value: `${child.aiRequestsToday} / ${child.aiDailyLimit}`,
          sub: "Запросов сегодня",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Кабинет родителя
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {child
              ? `Полная сводка по ребёнку: ${child.name} · ${child.groupName}.`
              : "Привяжите аккаунт ребёнка по коду из его профиля."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-orange-500/10 px-3.5 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
            Тариф:{" "}
            {child?.plan === "basic"
              ? "Базовый"
              : "Расширенный (с Коди-ботом)"}
          </span>
          {child && (
            <button
              type="button"
              onClick={() =>
                switchPlan(child.plan === "basic" ? "extended" : "basic")
              }
              className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {child.plan === "basic"
                ? "Подключить Коди-бота"
                : "Перейти на Базовый"}
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300">
          {notice}
        </div>
      )}

      {childrenList.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500">Дети:</span>
          {childrenList.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => loadChild(c.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedChildId === c.id
                  ? "bg-orange-500 text-white"
                  : "border border-orange-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* 3D Learning Town */}
      <LearningTownCard role="parent" />

      {/* Key Metrics */}
      {child && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {childStats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                {s.label}
              </div>
              <div className="mt-2 text-2xl font-extrabold">{s.value}</div>
              <div className="mt-1 text-xs text-orange-500">{s.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Activity + Parent-Child Link */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Последняя активность ребёнка</h2>
          <div className="mt-4 space-y-3">
            {child?.activities?.length ? (
              child.activities.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {item.text}
                  </span>
                  <span className="shrink-0 text-xs text-zinc-400">
                    {new Date(item.createdAt).toLocaleDateString("ru-RU")}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-zinc-500">
                Пока нет записей активности.
              </p>
            )}
          </div>
        </div>

        <form
          onSubmit={handleLink}
          className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="font-bold">Связь с аккаунтом ученика</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Введите код из профиля ребёнка (например, CODIUM-4821), чтобы привязать его прогресс.
          </p>
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={linkCode}
              onChange={(e) => setLinkCode(e.target.value)}
              placeholder="CODIUM-4821"
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 font-mono text-xs font-bold outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Привязать
            </button>
          </div>
          {child && (
            <div className="mt-3 text-xs text-emerald-600 dark:text-emerald-400">
              Аккаунт связан с {child.name} (Лига: {child.xp} XP)
            </div>
          )}
        </form>
      </div>

      {/* Child Projects */}
      {child && (
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Готовые проекты ребёнка</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {child.projects.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="text-xs font-semibold text-orange-500">
                  {p.type} · {p.lesson}
                </div>
                <div className="mt-1 font-bold">{p.title}</div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Child Certificates */}
      {child && (
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold">Сертификаты ребёнка</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Официальный сертификат об окончании курса с проверкой по QR-коду и печатью в PDF.
              </p>
            </div>
          </div>
          {certificates.filter((c) => c.studentId === child.id).length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-orange-200 bg-[#FFFBF7] p-5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
              После завершения курса преподаватель выдаст сертификат — он появится в этом разделе и в профиле ученика.
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              {certificates
                .filter((c) => c.studentId === child.id)
                .map((cert) => (
                  <div
                    key={cert.id}
                    className="space-y-3 rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                        {cert.certificateNumber} · {cert.issuedDateLabel}
                      </span>
                      <Link
                        href={`/cert/${cert.certificateNumber}`}
                        className="rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600"
                      >
                        Распечатать / Скачать PDF →
                      </Link>
                    </div>
                    <CertificateCard certificate={cert} />
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
