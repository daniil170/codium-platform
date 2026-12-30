import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Доступ только для преподавателя" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const lessonId = String(body?.lessonId ?? "");
  const studentId = String(body?.studentId ?? "");
  const present = body?.present !== false;

  if (!lessonId || !studentId) {
    return NextResponse.json(
      { error: "Выберите урок и ученика" },
      { status: 400 }
    );
  }

  const [lesson, student, existing] = await Promise.all([
    prisma.lesson.findUnique({ where: { id: lessonId } }),
    prisma.user.findUnique({ where: { id: studentId } }),
    prisma.attendance.findUnique({
      where: { lessonId_studentId: { lessonId, studentId } },
    }),
  ]);

  if (!lesson || !student) {
    return NextResponse.json(
      { error: "Урок или ученик не найден" },
      { status: 404 }
    );
  }

  if (!existing && present) {
    await prisma.$transaction([
      prisma.attendance.create({
        data: { lessonId, studentId, present: true },
      }),
      prisma.user.update({
        where: { id: studentId },
        data: { xp: { increment: 50 }, coins: { increment: 20 } },
      }),
      prisma.activityLog.create({
        data: {
          userId: studentId,
          text: `Посещение живого созвона: Урок ${lesson.number} (+50 XP, +20 CC)`,
          xpDelta: 50,
          coinsDelta: 20,
        },
      }),
    ]);
    return NextResponse.json({
      ok: true,
      awarded: true,
      message: `${student.name} отмечен на Уроке ${lesson.number} (+50 XP, +20 CC)`,
    });
  }

  await prisma.attendance.upsert({
    where: { lessonId_studentId: { lessonId, studentId } },
    update: { present },
    create: { lessonId, studentId, present },
  });

  return NextResponse.json({
    ok: true,
    awarded: false,
    message: `Статус посещаемости ${student.name} для Урока ${lesson.number} обновлён`,
  });
}
