import Link from "next/link";
import { RobotIcon } from "@/components/RobotIcon";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFBF7] px-4 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-orange-100 bg-white p-7 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10">
            <RobotIcon className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Доступ выдаётся преподавателем
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Закрытая система учётных записей @codium.school
            </p>
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
          <p>
            В Codium School нет свободной самостоятельной регистрации — это защищает личные данные учеников 4–6 классов.
          </p>
          <p>
            После заявки на бесплатный пробный курс и прохождения отбора по базовой математике преподаватель сам создаёт аккаунты с почтами{" "}
            <span className="font-mono font-bold text-orange-600 dark:text-orange-400">
              name@codium.school
            </span>{" "}
            и паролями отдельно для ученика и для родителя.
          </p>
        </div>

        <div className="space-y-2.5">
          <Link
            href="/login"
            className="block w-full rounded-xl bg-orange-500 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
          >
            Войти по выданному логину
          </Link>
          <Link
            href="/#signup"
            className="block w-full rounded-xl border border-orange-200 bg-white py-2.5 text-center text-sm font-semibold text-zinc-700 transition hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            Оставить заявку на пробный курс
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <Link href="/" className="hover:text-orange-500">
            ← На главную страницу
          </Link>
          <div className="flex gap-3 font-semibold">
            <Link href="/privacy" className="hover:text-orange-500">
              Конфиденциальность
            </Link>
            <Link href="/terms" className="hover:text-orange-500">
              Условия
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
