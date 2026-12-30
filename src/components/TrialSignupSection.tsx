"use client";

import { useState } from "react";

export function TrialSignupSection() {
  const [plan, setPlan] = useState<"basic" | "extended">("extended");
  const [parentName, setParentName] = useState("");
  const [childName, setChildName] = useState("");
  const [childAge, setChildAge] = useState("3 класс (9 лет)");
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parentName, childName, childAge, contact, plan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось отправить заявку");
        return;
      }
      setSubmitted(true);
      setParentName("");
      setChildName("");
      setContact("");
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="signup"
      className="relative z-10 border-t border-orange-100 bg-white/90 py-16 backdrop-blur-sm sm:py-20 dark:border-zinc-800 dark:bg-zinc-900/70"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Pricing Cards */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Тарифы и запись на пробный урок
            </h2>
            <p className="text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
              Пилотная группа 6–10 учеников · 8 недель (16 живых занятий). Первое занятие-знакомство — бесплатно.
            </p>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPlan("basic")}
                className={`cursor-pointer rounded-2xl border p-5 text-left transition ${
                  plan === "basic"
                    ? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20 dark:bg-orange-500/10"
                    : "border-orange-100 bg-white hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-950"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Базовый</span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    Старт
                  </span>
                </div>
                <div className="mt-2 text-2xl font-extrabold">
                  2 живых урока/нед
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <li>• Электронные конспекты и домашки</li>
                  <li>• Браузерный редактор HTML/CSS/JS</li>
                  <li>• Лига, игры, магазин и портфолио</li>
                </ul>
              </button>

              <button
                type="button"
                onClick={() => setPlan("extended")}
                className={`cursor-pointer rounded-2xl border p-5 text-left transition ${
                  plan === "extended"
                    ? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20 dark:bg-orange-500/10"
                    : "border-orange-100 bg-white hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-950"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">С Коди-ботом</span>
                  <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Рекомендуем
                  </span>
                </div>
                <div className="mt-2 text-2xl font-extrabold text-orange-500">
                  Всё + AI-репетитор
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <li>• Всё из Базового тарифа</li>
                  <li>• Сократический Коди-бот (30 запросов/день)</li>
                  <li>• Расширенная сводка прогресса родителю</li>
                </ul>
              </button>
            </div>
          </div>

          {/* Lead Form */}
          <div className="rounded-3xl border border-orange-200 bg-[#FFFBF7] p-6 shadow-sm lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-lg font-bold">Записаться на пробное занятие</h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Выбранный тариф:{" "}
              <span className="font-semibold text-orange-500">
                {plan === "extended" ? "С Коди-ботом" : "Базовый"}
              </span>
            </p>

            {submitted ? (
              <div className="mt-5 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <div className="font-bold">Заявка принята!</div>
                <p className="text-xs">
                  Преподаватель уже видит вашу заявку в кабинете и свяжется с вами в ближайшее время.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Отправить ещё одну
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                {error && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                    {error}
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Имя родителя"
                  className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="Имя ребёнка"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                  />
                  <input
                    type="text"
                    value={childAge}
                    onChange={(e) => setChildAge(e.target.value)}
                    placeholder="Класс / возраст"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Telegram (@username) или телефон"
                  className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
                >
                  {submitting ? "Отправляем..." : "Записаться бесплатно"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
