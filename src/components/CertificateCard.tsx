"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import QRCode from "qrcode";
import {
  formatProjectsCountLabel,
  type CertificateRecord,
} from "@/lib/certificate";

const CodiBotCanvas = dynamic(
  () =>
    import("@/components/robot/CodiBotCanvas").then((m) => m.CodiBotCanvas),
  { ssr: false }
);

const SKILL_DOT_COLORS = ["#F97316", "#4F46E5", "#10B981", "#F59E0B"];

export function CertificateCard({
  certificate,
  verifyBaseUrl,
}: {
  certificate: CertificateRecord;
  verifyBaseUrl?: string;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [qrSvg, setQrSvg] = useState<string>("");
  const [robotSnapshot, setRobotSnapshot] = useState<string | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(1, w / 1123));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const origin =
      verifyBaseUrl ||
      (typeof window !== "undefined"
        ? window.location.origin
        : "https://codium-platform.vercel.app");
    const targetUrl = `${origin}/cert/${certificate.certificateNumber}`;
    QRCode.toString(targetUrl, {
      type: "svg",
      margin: 0,
      width: 58,
      color: { dark: "#18181B", light: "#FAFAFA" },
    })
      .then((svg) => setQrSvg(svg))
      .catch(() => {});
  }, [certificate.certificateNumber, verifyBaseUrl]);

  return (
    <div
      ref={wrapperRef}
      className="w-full overflow-hidden print:overflow-visible"
      style={{ height: `${Math.round(794 * scale)}px` }}
    >
      <div
        className="print-certificate-sheet relative h-[794px] w-[1123px] origin-top-left overflow-hidden rounded-[20px] bg-[#FAFAFA] text-[#18181B] shadow-xl print:rounded-none"
        style={{
          transform: `scale(${scale})`,
          fontFamily: "var(--font-onest), var(--font-geist-sans), sans-serif",
        }}
      >
        {/* Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-52 h-[520px] w-[520px] rounded-full bg-[#FED7AA]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-56 -left-44 h-[480px] w-[480px] rounded-full bg-[#C7D2FE]/45 blur-3xl"
        />

        {/* Subtle Corner Decorations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[30px] top-[30px] h-[88px] w-[88px] rounded-tr-[20px] border-r-4 border-t-4 border-[#FED7AA]/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[30px] left-[30px] h-[88px] w-[88px] rounded-bl-[20px] border-b-4 border-l-4 border-[#C7D2FE]/80"
        />

        {/* Inner White Certificate Card */}
        <div className="absolute inset-[32px] flex flex-col overflow-hidden rounded-[20px] border-[1.5px] border-[#E4E4E7] bg-white/95 shadow-sm">
          {/* Top 6px Gradient Bar */}
          <div
            className="h-[6px] w-full shrink-0"
            style={{
              background:
                "linear-gradient(90deg, #F97316 0%, #FB923C 55%, #4F46E5 100%)",
            }}
          />

          <div className="flex flex-1 flex-col justify-between px-[48px] py-[32px]">
            {/* 1. Header */}
            <div className="flex h-[56px] items-center justify-between">
              <div className="flex h-[56px] items-center gap-[12px] rounded-full border border-[#FED7AA] bg-[#FFF7ED] pl-[12px] pr-[20px]">
                <img
                  src="/avatar.png"
                  alt="Codium School"
                  className="h-[38px] w-[38px] rounded-xl object-cover"
                />
                <span className="text-[20px] tracking-tight">
                  <strong className="font-extrabold text-[#18181B]">
                    Codium
                  </strong>{" "}
                  <span className="font-medium text-[#52525B]">School</span>
                </span>
              </div>

              <div className="flex h-[36px] items-center gap-[8px] rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-[16px]">
                <svg
                  viewBox="0 0 16 16"
                  className="h-[15px] w-[15px] text-[#4F46E5]"
                  fill="currentColor"
                >
                  <path d="M8 0l1.9 5.5L15.5 8l-5.6 2.5L8 16l-1.9-5.5L.5 8l5.6-2.5L8 0z" />
                </svg>
                <span
                  className="text-[12px] font-bold tracking-[0.04em] text-[#4F46E5]"
                  style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                >
                  {certificate.trackBadge}
                </span>
              </div>
            </div>

            {/* 2. Hero Row */}
            <div className="flex items-center justify-between gap-6">
              <div className="max-w-[730px]">
                <div
                  className="text-[13px] font-bold tracking-[0.12em] text-[#F97316]"
                  style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                >
                  СЕРТИФИКАТ О ЗАВЕРШЕНИИ КУРСА
                </div>
                <p className="mt-[12px] text-[16px] text-[#52525B]">
                  Настоящим подтверждается, что
                </p>

                <div className="mt-[10px]">
                  <div className="text-[46px] font-extrabold leading-[54px] tracking-[-0.02em] text-[#18181B]">
                    {certificate.studentName}
                  </div>
                  <div
                    className="mt-[8px] h-[4px] w-[320px] rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #F97316 0%, #4F46E5 100%)",
                    }}
                  />
                </div>

                <div className="mt-[16px] space-y-1">
                  <p className="text-[16px] text-[#52525B]">
                    успешно прошёл(а) практическую программу и защитил(а) проекты
                    на Demo Day:
                  </p>
                  <p className="text-[23px] font-bold leading-[30px] text-[#18181B]">
                    {certificate.courseTitle}
                  </p>
                </div>
              </div>

              {/* Codi-Bot 3D Stage */}
              <div className="relative flex h-[236px] w-[220px] shrink-0 items-center justify-center">
                <div className="absolute top-[22px] h-[192px] w-[192px] rounded-full bg-[#FFF7ED] ring-1 ring-[#FED7AA]/60" />
                <div className="absolute bottom-[6px] h-[18px] w-[116px] rounded-full bg-zinc-900/10 blur-[3px]" />
                <div className="relative z-10 h-[228px] w-[190px]">
                  <CodiBotCanvas
                    action="point"
                    expression="logo"
                    idleLife={false}
                    followCursor={false}
                    enableOrbit={false}
                    cameraPosition={[-0.35, 1.48, 3.65]}
                    preserveDrawingBuffer={true}
                    onSnapshot={setRobotSnapshot}
                    className={`h-full w-full ${
                      robotSnapshot ? "print:hidden" : ""
                    }`}
                  />
                  {robotSnapshot && (
                    <img
                      src={robotSnapshot}
                      alt="Коди-Бот 3D"
                      className="hidden h-full w-full object-contain print:block"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 3. Achievements & Skills Panel */}
            <div className="rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] px-[24px] py-[20px]">
              <div className="flex flex-wrap items-center gap-[8px]">
                <span className="mr-1 text-[13px] font-semibold text-[#52525B]">
                  Освоенные навыки:
                </span>
                {certificate.skills.map((skill, idx) => (
                  <span
                    key={skill}
                    className="inline-flex h-[33px] items-center gap-[8px] rounded-full border border-[#E4E4E7] bg-white px-[14px] text-[13px] font-semibold text-[#18181B]"
                  >
                    <span
                      className="h-[8px] w-[8px] rounded-full"
                      style={{
                        backgroundColor:
                          SKILL_DOT_COLORS[idx % SKILL_DOT_COLORS.length],
                      }}
                    />
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-[16px] grid grid-cols-3 gap-[14px]">
                <div className="rounded-[14px] border border-[#E4E4E7] bg-white px-[18px] py-[14px]">
                  <div className="text-[20px] font-extrabold text-[#F97316]">
                    {formatProjectsCountLabel(certificate.projectsCount)}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12px] text-[#52525B]">
                    {certificate.projectsSummary}
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#E4E4E7] bg-white px-[18px] py-[14px]">
                  <div className="text-[20px] font-extrabold text-[#4F46E5]">
                    {certificate.lessonsSummary}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12px] text-[#52525B]">
                    {certificate.lessonsSub}
                  </div>
                </div>

                <div className="rounded-[14px] border border-[#FDE68A] bg-[#FFFBEB] px-[18px] py-[14px]">
                  <div className="text-[20px] font-extrabold text-[#D97706]">
                    {certificate.achievementTitle}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[12px] text-[#52525B]">
                    Успешная защита проекта и +
                    {certificate.xpSnapshot.toLocaleString("ru-RU")} XP
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Footer */}
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-[44px]">
                {/* Handwritten Signature Block */}
                <div className="w-[190px]">
                  <svg
                    viewBox="0 0 136 36"
                    className="h-[34px] w-[132px] text-[#18181B]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M8 28 C12 10, 22 6, 20 26 C18 29, 30 12, 34 22 C37 28, 43 17, 48 24 C53 30, 56 15, 62 24 C67 16, 75 6, 72 30 C71 22, 85 17, 94 22 C104 26, 118 20, 128 23" />
                    <path d="M12 24 Q65 20 124 22" strokeWidth="1.4" />
                  </svg>
                  <div className="mt-[6px] h-[1.5px] w-full bg-[#E4E4E7]" />
                  <div className="mt-[6px] text-[14px] font-bold text-[#18181B]">
                    {certificate.issuedByName}
                  </div>
                  <div className="text-[12px] text-[#52525B]">
                    {certificate.issuedByRole}
                  </div>
                </div>

                {/* Date & Certificate ID */}
                <div className="space-y-[10px]">
                  <div>
                    <div className="text-[10px] font-semibold tracking-wider text-[#52525B]">
                      ДАТА ВЫДАЧИ
                    </div>
                    <div className="text-[14px] font-bold text-[#18181B]">
                      {certificate.issuedDateLabel}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold tracking-wider text-[#52525B]">
                      НОМЕР СЕРТИФИКАТА
                    </div>
                    <div
                      className="text-[14px] font-bold text-[#4F46E5]"
                      style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                    >
                      {certificate.certificateNumber}
                    </div>
                  </div>
                </div>
              </div>

              {/* Seal & QR Verification */}
              <div className="flex items-center gap-[18px]">
                {/* Codium Verified Seal */}
                <div className="relative flex h-[82px] w-[82px] flex-col items-center justify-center rounded-full border-[1.5px] border-dashed border-[#F97316] bg-[#FFF7ED]">
                  <div className="flex h-[28px] w-[28px] items-center justify-center rounded-lg bg-[#F97316] text-[16px] font-extrabold text-white shadow-xs">
                    C
                  </div>
                  <span
                    className="mt-1 text-[8px] font-extrabold tracking-widest text-[#F97316]"
                    style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                  >
                    VERIFIED
                  </span>
                </div>

                {/* QR Verification Card */}
                <div className="flex h-[80px] w-[246px] items-center gap-[12px] rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-[12px] py-[10px]">
                  <div
                    className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-md bg-white p-0.5 [&>svg]:h-full [&>svg]:w-full"
                    dangerouslySetInnerHTML={{
                      __html:
                        qrSvg ||
                        '<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#e4e4e7"/></svg>',
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#18181B]">
                      Проверка и портфолио
                    </div>
                    <div
                      className="mt-0.5 truncate text-[10px] text-[#52525B]"
                      style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                    >
                      /cert/
                      <br />
                      {certificate.certificateNumber}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
