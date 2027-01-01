import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPushToUsers } from "@/lib/push";
import {
  formatRuCertificateDate,
  parseSkillsJson,
} from "@/lib/certificate";

function serializeCertificate(c: {
  id: string;
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  trackBadge: string;
  skillsJson: string;
  projectsCount: number;
  projectsSummary: string;
  lessonsSummary: string;
  lessonsSub: string;
  achievementTitle: string;
  xpSnapshot: number;
  issuedDateLabel: string;
  issuedByName: string;
  issuedByRole: string;
  issuedAt: Date;
  studentId: string;
}) {
  return {
    id: c.id,
    certificateNumber: c.certificateNumber,
    studentName: c.studentName,
    courseTitle: c.courseTitle,
    trackBadge: c.trackBadge,
    skills: parseSkillsJson(c.skillsJson),
    projectsCount: c.projectsCount,
    projectsSummary: c.projectsSummary,
    lessonsSummary: c.lessonsSummary,
    lessonsSub: c.lessonsSub,
    achievementTitle: c.achievementTitle,
    xpSnapshot: c.xpSnapshot,
    issuedDateLabel: c.issuedDateLabel,
    issuedByName: c.issuedByName,
    issuedByRole: c.issuedByRole,
    issuedAt: c.issuedAt.toISOString(),
    studentId: c.studentId,
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const number = searchParams.get("number")?.trim().toUpperCase();

    // Public QR verification endpoint
    if (number) {
      const cert = await prisma.certificate.findUnique({
        where: { certificateNumber: number },
        include: {
          student: {
            select: {
              projects: {
                select: {
                  id: true,
                  title: true,
                  type: true,
                  lesson: true,
                  description: true,
                },
                orderBy: { createdAt: "desc" },
                take: 6,
              },
            },
          },
        },
      });

      if (!cert) {
        return NextResponse.json(
          { error: "Сертификат с таким номером не найден" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        certificate: serializeCertificate(cert),
        portfolioProjects: cert.student.projects,
      });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Необходима авторизация" },
        { status: 401 }
      );
    }

    if (user.role === "teacher") {
      const list = await prisma.certificate.findMany({
        orderBy: { issuedAt: "desc" },
      });
      return NextResponse.json({
        certificates: list.map(serializeCertificate),
      });
    }

    if (user.role === "parent") {
      const list = await prisma.certificate.findMany({
        where: { student: { parentId: user.id } },
        orderBy: { issuedAt: "desc" },
      });
      return NextResponse.json({
        certificates: list.map(serializeCertificate),
      });
    }

    const list = await prisma.certificate.findMany({
      where: { studentId: user.id },
      orderBy: { issuedAt: "desc" },
    });
    return NextResponse.json({
      certificates: list.map(serializeCertificate),
    });
  } catch (err) {
    console.error("GET /api/certificates error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить сертификаты" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Выдавать сертификаты может только преподаватель" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const studentId = String(body?.studentId ?? "").trim();
  if (!studentId) {
    return NextResponse.json({ error: "Выберите ученика" }, { status: 400 });
  }

  const student = await prisma.user.findFirst({
    where: { id: studentId, role: "student" },
    include: {
      projects: { select: { title: true } },
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Ученик не найден" }, { status: 404 });
  }

  const year = new Date().getFullYear();
  const totalCerts = await prisma.certificate.count();
  let seq = totalCerts + 1;
  let certificateNumber = `CS-${year}-${String(seq).padStart(4, "0")}`;

  while (
    await prisma.certificate.findUnique({
      where: { certificateNumber },
      select: { id: true },
    })
  ) {
    seq += 1;
    certificateNumber = `CS-${year}-${String(seq).padStart(4, "0")}`;
  }

  const courseTitle =
    String(body?.courseTitle ?? "").trim().slice(0, 120) ||
    "«Основы ИИ, промпт-инжиниринга и веб-разработки»";
  const trackBadge =
    String(body?.trackBadge ?? "").trim().slice(0, 50) ||
    "AI & CODING · JUNIOR TRACK";
  const lessonsSummary =
    String(body?.lessonsSummary ?? "").trim().slice(0, 60) ||
    "16 уроков · 8 недель";
  const lessonsSub =
    String(body?.lessonsSub ?? "").trim().slice(0, 100) ||
    "Живые занятия с наставником + AI-песочница";
  const achievementTitle =
    String(body?.achievementTitle ?? "").trim().slice(0, 60) ||
    "Финалист Demo Day";
  const projectsCount = student.projects.length;
  const projectsSummary =
    String(body?.projectsSummary ?? "").trim().slice(0, 120) ||
    (student.projects.length > 0
      ? student.projects
          .slice(0, 3)
          .map((p) => p.title)
          .join(", ")
      : "Интерактивный комикс, сайт-визитка и веб-игра");

  const skillsArray = Array.isArray(body?.skills)
    ? body.skills.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 4)
    : [
        "Промпт-инжиниринг",
        "Безопасность с ИИ",
        "HTML / CSS / JS",
        "Презентация проектов",
      ];

  const issuedDateLabel = formatRuCertificateDate(new Date());
  const issuedByName =
    String(body?.issuedByName ?? "").trim().slice(0, 60) || "Ivakin Daniil";
  const issuedByRole =
    String(body?.issuedByRole ?? "").trim().slice(0, 60) || "Co-founder & CEO";

  const [created] = await prisma.$transaction([
    prisma.certificate.create({
      data: {
        certificateNumber,
        studentName: student.name,
        courseTitle,
        trackBadge,
        skillsJson: JSON.stringify(skillsArray),
        projectsCount,
        projectsSummary,
        lessonsSummary,
        lessonsSub,
        achievementTitle,
        xpSnapshot: student.xp,
        issuedDateLabel,
        issuedByName,
        issuedByRole,
        studentId: student.id,
      },
    }),
    prisma.activityLog.create({
      data: {
        userId: student.id,
        text: `Получен сертификат об окончании курса № ${certificateNumber}!`,
      },
    }),
  ]);

  const certRecipients = student.parentId
    ? [student.id, student.parentId]
    : [student.id];
  await sendPushToUsers(certRecipients, {
    title: "Выдан сертификат Codium School!",
    body: `${student.name} получил(а) сертификат № ${certificateNumber}. Откройте для скачивания в PDF.`,
    url: `/cert/${certificateNumber}`,
    tag: `cert-${certificateNumber}`,
  });

  return NextResponse.json({
    certificate: serializeCertificate(created),
  });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Доступ только для преподавателя" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ error: "Укажите id сертификата" }, { status: 400 });
  }

  await prisma.certificate.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
