"use client";

import { useState } from "react";

interface ShopItem {
  id: string;
  category: "Ачивка" | "Кастомизация" | "Бонус";
  title: string;
  desc: string;
  price: number;
}

const SHOP_ITEMS: ShopItem[] = [
  {
    id: "s1",
    category: "Ачивка",
    title: "Бейдж «Охотник за багами»",
    desc: "Редкий значок в профиль и таблицу лиги.",
    price: 50,
  },
  {
    id: "s2",
    category: "Кастомизация",
    title: "Неоновая рамка аватара",
    desc: "Светящаяся оранжево-индиго рамка вокруг вашего робота.",
    price: 80,
  },
  {
    id: "s3",
    category: "Кастомизация",
    title: "Тема «Кибер-ночь»",
    desc: "Эксклюзивный акцентный стиль для рабочего пространства.",
    price: 120,
  },
  {
    id: "s4",
    category: "Бонус",
    title: "+10 запросов к Коди-боту",
    desc: "Дополнительный дневной лимит на подсказки AI-репетитора.",
    price: 40,
  },
];

export default function ShopPage() {
  const [coins, setCoins] = useState(150);
  const [owned, setOwned] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const buyItem = (item: ShopItem) => {
    if (owned.includes(item.id)) return;
    if (coins < item.price) {
      setNotice("Недостаточно Кодикоинов. Заработай их в играх и за домашки!");
      return;
    }
    setCoins((c) => c - item.price);
    setOwned((prev) => [...prev, item.id]);
    setNotice(`Куплено: ${item.title}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Виртуальный магазин
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Трать Кодикоины (CC) на ачивки, кастомизацию профиля и бонусы.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-white px-4 py-2 text-sm font-extrabold text-orange-500 dark:border-zinc-800 dark:bg-zinc-900">
          Баланс: {coins} CC
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {SHOP_ITEMS.map((item) => {
          const isOwned = owned.includes(item.id);
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div>
                <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                  {item.category}
                </span>
                <h2 className="mt-2.5 text-lg font-bold">{item.title}</h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {item.desc}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-orange-100 pt-4 dark:border-zinc-800">
                <span className="text-sm font-extrabold text-orange-500">
                  {item.price} CC
                </span>
                <button
                  type="button"
                  disabled={isOwned}
                  onClick={() => buyItem(item)}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    isOwned
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-orange-500 text-white hover:bg-orange-600"
                  }`}
                >
                  {isOwned ? "Куплено" : "Купить"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
