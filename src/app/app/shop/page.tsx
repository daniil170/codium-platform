"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/components/UserProvider";

interface ShopItem {
  id: string;
  category: string;
  title: string;
  desc: string;
  price: number;
  isConsumable: boolean;
}

export default function ShopPage() {
  const { refreshUser } = useUser();
  const [coins, setCoins] = useState(0);
  const [items, setItems] = useState<ShopItem[]>([]);
  const [owned, setOwned] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/shop")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setCoins(data.coins ?? 0);
          setItems(data.items ?? []);
          setOwned(data.ownedIds ?? []);
        }
      })
      .catch(() => {});
  }, []);

  const buyItem = async (item: ShopItem) => {
    if (!item.isConsumable && owned.includes(item.id)) return;
    setBuyingId(item.id);
    setNotice(null);

    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Не удалось купить предмет");
        return;
      }
      setCoins(data.coins);
      if (!item.isConsumable) {
        setOwned((prev) => [...prev, item.id]);
      }
      setNotice(`Куплено: ${item.title}`);
      await refreshUser();
    } finally {
      setBuyingId(null);
    }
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
        {items.map((item) => {
          const isOwned = !item.isConsumable && owned.includes(item.id);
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
                  disabled={isOwned || buyingId === item.id}
                  onClick={() => buyItem(item)}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    isOwned
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-60"
                  }`}
                >
                  {isOwned
                    ? "Куплено"
                    : buyingId === item.id
                    ? "Покупка..."
                    : "Купить"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
