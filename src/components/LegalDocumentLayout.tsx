import Link from "next/link";
import { RobotIcon } from "@/components/RobotIcon";

interface TocItem {
  id: string;
  label: string;
}

export function LegalDocumentLayout({
  activeDoc,
  badge,
  title,
  subtitle,
  toc,
  children,
}: {
  activeDoc: "privacy" | "terms";
  badge: string;
  title: string;
  subtitle: string;
  toc: TocItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FFFBF7] text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#FFFBF7]/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10">
              <RobotIcon className="h-6 w-6" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Codium <span className="text-orange-500">School</span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            <Link
              href="/privacy"
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeDoc === "privacy"
                  ? "bg-orange-500 text-white"
                  : "border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
            >
              Политика конфиденциальности
            </Link>
            <Link
              href="/terms"
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeDoc === "terms"
                  ? "bg-orange-500 text-white"
                  : "border border-orange-200 bg-white text-zinc-700 hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
            >
              Условия пользования
            </Link>
            <Link
              href="/login"
              className="rounded-xl bg-zinc-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700"
            >
              Войти
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Hero Card */}
        <div className="rounded-3xl border border-orange-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400">
            {badge}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {subtitle}
          </p>
        </div>

        {/* Content + TOC */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Содержание документа
              </div>
              <nav className="space-y-1.5">
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-xl px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-orange-400"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="border-t border-orange-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <Link
                  href="/#signup"
                  className="font-bold text-orange-500 hover:underline"
                >
                  К заявке на бесплатный курс →
                </Link>
              </div>
            </div>
          </aside>

          <article className="space-y-5 lg:col-span-8">{children}</article>
        </div>
      </main>

      <footer className="mt-10 border-t border-orange-100 bg-white/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span>© 2027 Codium School · Официальные документы платформы</span>
          <div className="flex flex-wrap gap-4 font-semibold">
            <Link href="/" className="hover:text-orange-500">
              Главная
            </Link>
            <Link href="/privacy" className="hover:text-orange-500">
              Политика конфиденциальности
            </Link>
            <Link href="/terms" className="hover:text-orange-500">
              Условия пользования
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
