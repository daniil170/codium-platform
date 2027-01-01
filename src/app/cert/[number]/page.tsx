"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CertificateCard } from "@/components/CertificateCard";
import type { CertificateRecord } from "@/lib/certificate";

interface PortfolioSummary {
  id: string;
  title: string;
  type: string;
  lesson: string;
  description: string;
}

function PublicCertificateVerifyInner() {
  const params = useParams<{ number: string }>();
  const certNumber = decodeURIComponent(params?.number ?? "").toUpperCase();

  const [certificate, setCertificate] = useState<CertificateRecord | null>(
    null
  );
  const [projects, setProjects] = useState<PortfolioSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!certNumber) return;
    fetch(`/api/certificates?number=${encodeURIComponent(certNumber)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Сертификат не найден");
          return;
        }
        setCertificate(data.certificate);
        setProjects(data.portfolioProjects ?? []);
      })
      .catch(() => setError("Ошибка проверки сертификата"))
      .finally(() => setLoading(false));
  }, [certNumber]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FFFBF7] px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 print:bg-white print:p-0">
      <div className="mx-auto max-w-6xl space-y-6 print:max-w-none print:space-y-0">
        {/* Verification & Actions Bar (hidden in print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="rounded-xl border border-orange-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:text-zinc-200"
            >
              ← В платформу
            </Link>
            {certificate ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                ✓ Подлинный сертификат Codium School · № {certificate.certificateNumber}
              </span>
            ) : (
              <span className="text-xs font-semibold text-zinc-500">
                Проверка сертификата № {certNumber}
              </span>
            )}
          </div>

          {certificate && (
            <button
              type="button"
              onClick={handlePrint}
              className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-orange-600"
            >
              Распечатать / Сохранить в PDF
            </button>
          )}
        </div>

        {loading && (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Проверяем сертификат в реестре Codium School...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        {certificate && (
          <>
            <CertificateCard certificate={certificate} />

            {/* Verified Student Portfolio Projects (hidden when printing certificate) */}
            {projects.length > 0 && (
              <div className="no-print rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="font-bold">
                  Портфолио выпускника ({projects.length})
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <span className="text-[11px] font-bold text-orange-500">
                        {p.type} · {p.lesson}
                      </span>
                      <div className="mt-1 text-sm font-bold">{p.title}</div>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function PublicCertificateVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFBF7] px-4 py-12 text-center text-sm text-zinc-500 dark:bg-zinc-950">
          Загрузка сертификата...
        </div>
      }
    >
      <PublicCertificateVerifyInner />
    </Suspense>
  );
}
