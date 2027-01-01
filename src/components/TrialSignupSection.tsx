"use client";

import Link from "next/link";
import { useState } from "react";

const GRADE_OPTIONS = ["4 класс", "5 класс", "6 класс"] as const;

export function TrialSignupSection() {
  const [parentFirstName, setParentFirstName] = useState("");
  const [parentLastName, setParentLastName] = useState("");
  const [childFirstName, setChildFirstName] = useState("");
  const [childLastName, setChildLastName] = useState("");
  const [childGrade, setChildGrade] = useState<string>("4 класс");
  const [contact, setContact] = useState("");
  const [studentConsent, setStudentConsent] = useState(false);
  const [parentConsent, setParentConsent] = useState(false);
  const [legalConsent, setLegalConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      parentFirstName.trim().length < 2 ||
      parentLastName.trim().length < 2 ||
      childFirstName.trim().length < 2 ||
      childLastName.trim().length < 2
    ) {
      setError("Укажите имя и фамилию родителя, а также имя и фамилию ученика.");
      return;
    }

    if (!studentConsent || !parentConsent || !legalConsent) {
      setError(
        "Подтвердите согласие ученика, согласие родителей и принятие условий платформы."
      );
      return;
    }

    setSubmitting(true);
    try {
      const parentName = `${parentFirstName.trim()} ${parentLastName.trim()}`;
      const childName = `${childFirstName.trim()} ${childLastName.trim()}`;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentFirstName: parentFirstName.trim(),
          parentLastName: parentLastName.trim(),
          childFirstName: childFirstName.trim(),
          childLastName: childLastName.trim(),
          parentName,
          childName,
          childAge: childGrade,
          contact,
          plan: "extended",
          acceptedLegal: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось отправить заявку");
        return;
      }
      setSubmitted(true);
      setParentFirstName("");
      setParentLastName("");
      setChildFirstName("");
      setChildLastName("");
      setContact("");
      setStudentConsent(false);
      setParentConsent(false);
      setLegalConsent(false);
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
          {/* Free Pilot Course & Selection Requirements */}
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              Пилотный запуск · Полностью бесплатно (0 ₸)
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Запись на бесплатный пробный курс
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Сейчас мы запускаем первый <b>пробный курс</b> — обучение для участников{" "}
              <b>полностью бесплатное</b>, со всем доступом к платформе, урокам и Коди-Боту.
              В конце курса мы попросим только честный <b>фидбек от родителей и учеников</b>,
              которые прошли обучение, чтобы сделать платформу ещё лучше.
            </p>

            {/* Two Info Cards: Testing Selection + Requirements */}
            <div className="grid gap-4 pt-1 sm:grid-cols-2">
              <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Как проходит отбор
                  </span>
                  <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Тестирование
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Отбор на пробный курс проходит по короткому входному тестированию.
                </p>
                <div className="mt-3 rounded-xl border border-orange-200/80 bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="font-bold text-orange-600 dark:text-orange-400">
                    Что входит в тест:
                  </div>
                  <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                    <b>Только базовая математика</b> (логика и простые вычисления) — и всё.
                    Опыт в программировании или работе с ИИ не требуется.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Требования к участнику
                  </span>
                  <span className="rounded-full bg-indigo-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    4–6 класс
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-orange-500">1.</span>
                    <span>
                      <b>Ученик 4–6 класса</b> общеобразовательной школы.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-orange-500">2.</span>
                    <span>
                      <b>Согласие самого ученика</b> (желание учиться и пройти тест).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-orange-500">3.</span>
                    <span>
                      <b>Согласие родителей</b> на обучение и участие в курсе.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-orange-500">4.</span>
                    <span>
                      <b>Прохождение базового теста по математике</b> для зачисления в группу.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-orange-500">5.</span>
                    <span>
                      <b>Фидбек в конце курса</b> от родителя и ученика после завершения обучения.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Application Form */}
          <div className="rounded-3xl border border-orange-200 bg-[#FFFBF7] p-6 shadow-sm lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-lg font-bold">Подать заявку на пробный курс</h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Участие полностью бесплатно · После заявки отправим ссылку на тест по базовой математике.
            </p>

            {submitted ? (
              <div className="mt-5 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <div className="font-bold">Заявка на пробный курс принята!</div>
                <p className="text-xs">
                  Преподаватель свяжется с вами по указанному контакту, отправит короткий тест по базовой математике и после отбора выдаст доступ на платформу.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Отправить ещё одну заявку
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                {error && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Данные родителя
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={parentFirstName}
                      onChange={(e) => setParentFirstName(e.target.value)}
                      placeholder="Имя родителя"
                      className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                    />
                    <input
                      type="text"
                      required
                      value={parentLastName}
                      onChange={(e) => setParentLastName(e.target.value)}
                      placeholder="Фамилия родителя"
                      className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Данные ученика
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={childFirstName}
                      onChange={(e) => setChildFirstName(e.target.value)}
                      placeholder="Имя ученика"
                      className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                    />
                    <input
                      type="text"
                      required
                      value={childLastName}
                      onChange={(e) => setChildLastName(e.target.value)}
                      placeholder="Фамилия ученика"
                      className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <select
                    value={childGrade}
                    onChange={(e) => setChildGrade(e.target.value)}
                    aria-label="Класс ученика"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Telegram (@username) или телефон"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 sm:col-span-2 dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>

                <div className="space-y-2 rounded-2xl border border-orange-100 bg-white p-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      required
                      checked={studentConsent}
                      onChange={(e) => setStudentConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-orange-500"
                    />
                    <span>
                      Есть <b>согласие ученика</b> (4–6 класс) пройти тест по базовой математике и учиться на курсе.
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      required
                      checked={parentConsent}
                      onChange={(e) => setParentConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-orange-500"
                    />
                    <span>
                      Есть <b>согласие родителей</b> на обучение и обратную связь (фидбек) по итогам бесплатного пробного курса.
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 border-t border-orange-100 pt-2 dark:border-zinc-800">
                    <input
                      type="checkbox"
                      required
                      checked={legalConsent}
                      onChange={(e) => setLegalConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-orange-500"
                    />
                    <span>
                      Я принимаю{" "}
                      <Link
                        href="/terms"
                        target="_blank"
                        className="font-bold text-orange-600 underline hover:text-orange-500 dark:text-orange-400"
                      >
                        Условия пользования
                      </Link>{" "}
                      и{" "}
                      <Link
                        href="/privacy"
                        target="_blank"
                        className="font-bold text-orange-600 underline hover:text-orange-500 dark:text-orange-400"
                      >
                        Политику конфиденциальности
                      </Link>
                      .
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
                >
                  {submitting
                    ? "Отправляем заявку..."
                    : "Подать заявку на бесплатный курс"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
