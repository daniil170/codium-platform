"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RobotIcon } from "@/components/RobotIcon";
import type { UserRole } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, inviteCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка регистрации");
        return;
      }
      router.push(data.redirectTo || "/app");
      router.refresh();
    } catch {
      setError("Не удалось подключиться к серверу");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFBF7] px-4 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-orange-100 bg-white p-7 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10">
            <RobotIcon className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Регистрация в Codium
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Создайте профиль за 30 секунд
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Кто регистрируется?
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "student", label: "Ученик" },
                  { id: "parent", label: "Родитель" },
                  { id: "teacher", label: "Учитель" },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`cursor-pointer rounded-xl py-2 text-xs font-semibold transition ${
                    role === r.id
                      ? "bg-orange-500 text-white"
                      : "border border-orange-200 bg-[#FFFBF7] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Имя и фамилия
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Иван Петров"
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ivan@example.com"
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Пароль (от 6 символов)
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          {role === "student" && (
            <label className="block">
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Код группы (необязательно, например PILOT-101)
              </span>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="PILOT-101"
                className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2.5 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
          >
            {submitting ? "Создаём профиль..." : "Зарегистрироваться"}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-zinc-500">
          <Link href="/" className="hover:text-orange-500">
            ← На главную
          </Link>
          <Link href="/login" className="font-semibold text-orange-500 hover:underline">
            Уже есть аккаунт? Войти
          </Link>
        </div>
      </div>
    </div>
  );
}
