"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RobotIcon } from "@/components/RobotIcon";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submitLogin = async (loginEmail: string, loginPass: string) => {
    setError(null);
    if (!loginEmail.trim() || !loginPass) {
      setError("Введите email и пароль или нажмите кнопку быстрого входа ниже.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка входа");
        return;
      }
      const target =
        nextPath && nextPath.startsWith("/app") ? nextPath : data.redirectTo;
      window.location.assign(target);
    } catch {
      setError("Не удалось подключиться к серверу");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="w-full max-w-md space-y-6 rounded-3xl border border-orange-100 bg-white p-7 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10">
          <RobotIcon className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Вход в Codium Platform
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Кабинет ученика, преподавателя или родителя
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            Email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@codium.school"
            className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            Пароль
          </span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2.5 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full cursor-pointer rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
        >
          {submitting ? "Входим..." : "Войти"}
        </button>
      </form>

      {/* Quick Demo Accounts */}
      <div className="border-t border-orange-100 pt-4 dark:border-zinc-800">
        <div className="text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Быстрый демо-вход (пароль: codium123)
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { label: "Ученик", email: "student@codium.school" },
            { label: "Преподаватель", email: "teacher@codium.school" },
            { label: "Родитель", email: "parent@codium.school" },
          ].map((demo) => (
            <button
              key={demo.email}
              type="button"
              disabled={submitting}
              onClick={() => submitLogin(demo.email, "codium123")}
              className="cursor-pointer rounded-xl border border-orange-200 bg-orange-50/70 px-2 py-2 text-xs font-semibold text-orange-700 transition hover:bg-orange-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-orange-300"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <Link href="/" className="hover:text-orange-500">
          ← На главную
        </Link>
        <Link href="/register" className="font-semibold text-orange-500 hover:underline">
          Создать аккаунт
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFBF7] px-4 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-orange-100 bg-white p-8 text-sm text-zinc-500">
            Загрузка формы входа...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
