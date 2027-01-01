"use client";

import { useState } from "react";

type FaqCategory = "all" | "admission" | "platform" | "payment";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "all">;
  badge: string;
  question: string;
  answer: string;
}

const CATEGORIES: Array<{ id: FaqCategory; label: string }> = [
  { id: "all", label: "Все вопросы" },
  { id: "admission", label: "Отбор и требования" },
  { id: "platform", label: "Обучение и платформа" },
  { id: "payment", label: "Стоимость (₸) и сертификат" },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "pilot-cost",
    category: "payment",
    badge: "0 ₸ · Пробный курс",
    question: "Сколько стоит участие в пробном курсе и в какой валюте цены?",
    answer:
      "Сейчас мы запускаем первый пробный поток — обучение на нём полностью бесплатное (0 ₸) с полным доступом к живым созвонам, редактору кода и ИИ-песочнице. Единственное условие: в конце курса мы попросим честный отзыв от родителей и ученика. Все дальнейшие программы школы рассчитываются в тенге (₸).",
  },
  {
    id: "selection-test",
    category: "admission",
    badge: "Отбор",
    question: "Как проходит отбор детей на бесплатный пробный курс?",
    answer:
      "Отбор проходит по короткому входному тестированию — в него входит только базовая математика (логика и простые вычисления), и всё. Знать программирование или уметь работать с нейросетями заранее не нужно.",
  },
  {
    id: "requirements",
    category: "admission",
    badge: "4–6 класс",
    question: "Какие требования нужны, чтобы попасть в группу?",
    answer:
      "Нужно соответствовать 5 простым пунктам: ученик учится в 4–6 классе, у ребёнка есть собственное желание и согласие учиться, родители подтверждают своё согласие, ученик проходит базовый математический тест, а по итогам курса семья делится обратной связью.",
  },
  {
    id: "how-lessons-work",
    category: "platform",
    badge: "Формат",
    question: "Как проходят занятия и что понадобится ребёнку?",
    answer:
      "Занятия проходят онлайн 2 раза в неделю прямо на нашей платформе: видеосозвоны с преподавателем, интерактивная карта уроков с конспектами, браузерная песочница для HTML/CSS/JS с автодополнением тегов, а также 3D-помощник Коди-Бот. Потребуется только ноутбук или компьютер с браузером и стабильным интернетом.",
  },
  {
    id: "ai-safety",
    category: "platform",
    badge: "Безопасность",
    question: "Безопасен ли встроенный ИИ-помощник для детей?",
    answer:
      "Да. В нашей AI-песочнице работают фильтры безопасности для школьников: система блокирует отправку личных данных и неподходящих тем, помогает формулировать учебные промпты и ограничивает количество запросов в день в рамках урока.",
  },
  {
    id: "parent-cabinet",
    category: "platform",
    badge: "Для родителей",
    question: "Как родители контролируют успеваемость ребёнка?",
    answer:
      "После зачисления преподаватель выдаёт родителю отдельный аккаунт формата name@codium.school с паролем, который сразу привязан к профилю ученика. В личном кабинете родителя видны посещаемость созвонов, проверка домашних заданий, очки опыта (XP), готовые проекты и сертификаты.",
  },
  {
    id: "certificate",
    category: "payment",
    badge: "Сертификат",
    question: "Выдаётся ли сертификат по окончании курса?",
    answer:
      "Да! Когда ученик завершает программу и защищает проекты, преподаватель выдаёт именной электронный сертификат Codium School. У каждого диплома есть уникальный номер (CS-YYYY-XXXX) и QR-код для мгновенной проверки на платформе — сертификат хранится в профиле и легко печатается или сохраняется в PDF формата A4.",
  },
  {
    id: "after-signup",
    category: "admission",
    badge: "Заявка",
    question: "Что происходит сразу после отправки заявки на сайте?",
    answer:
      "Укажите имя и фамилию родителя, имя и фамилию ученика, класс и контакт (Telegram или телефон). Преподаватель свяжется с вами, отправит ссылку на тест по базовой математике и после отбора сам выдаст почты @codium.school и пароли для ученика и родителя.",
  },
];

export function FaqSection() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("all");
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleItems =
    activeCategory === "all"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? "" : id));
  };

  return (
    <section
      id="faq"
      className="relative z-10 border-t border-orange-100 bg-[#FFFBF7]/90 py-16 backdrop-blur-sm sm:py-20 dark:border-zinc-800 dark:bg-zinc-950/90"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-semibold text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400">
              FAQ · Ответы на главные вопросы
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Часто задаваемые вопросы
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
              Всё о бесплатном пробном курсе, тесте по базовой математике, сертификатах и работе платформы.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-orange-200 bg-white p-1.5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-zinc-600 hover:bg-orange-50 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion Grid */}
        <div className="mt-8 grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {visibleItems.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? "border-orange-300 bg-white shadow-sm dark:border-orange-500/40 dark:bg-zinc-900"
                      : "border-orange-100 bg-white/80 hover:border-orange-200 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-xs font-extrabold text-orange-600 dark:text-orange-400">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-100">
                        {item.question}
                      </span>
                      <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-600 dark:bg-zinc-800 dark:text-orange-300">
                        {item.badge}
                      </span>
                    </div>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 ${
                        isOpen
                          ? "rotate-45 border-orange-500 bg-orange-500 text-white"
                          : "border-orange-200 bg-[#FFFBF7] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                      }`}
                    >
                      <svg
                        viewBox="0 0 20 20"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="M10 4.5v11M4.5 10h11" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-orange-100/80 px-5 py-4 text-sm leading-relaxed text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Side Help Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 shadow-sm dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950">
              <div className="inline-flex rounded-xl bg-orange-500/15 px-3 py-1 text-xs font-bold text-orange-600 dark:text-orange-400">
                Быстрая консультация
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-zinc-900 dark:text-white">
                Остались вопросы о пробном курсе?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Оставьте заявку ниже или спросите нашего 3D-помощника Коди-Бота в правом нижнем углу — он сразу подскажет детали отбора и программы.
              </p>

              <div className="mt-5 space-y-2.5 rounded-2xl border border-orange-100 bg-white/90 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Стоимость пилота</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    0 ₸ (бесплатно)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Отбор</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    Базовая математика
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Возраст</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    4–6 класс
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Итог курса</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    Сертификат + фидбек
                  </span>
                </div>
              </div>

              <a
                href="#signup"
                className="mt-5 block w-full rounded-xl bg-orange-500 py-3 text-center text-xs font-bold text-white shadow-sm transition hover:bg-orange-600"
              >
                Перейти к заявке на курс →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
