import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const [lessons, news] = await Promise.all([
    prisma.lesson.findMany({ orderBy: { number: "asc" } }),
    prisma.newsPost.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return NextResponse.json({ lessons, news });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Добавлять уроки может только преподаватель" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const number = Number(body?.number);
  const moduleName = String(body?.module ?? "Модуль 1 · ИИ и безопасность").trim();
  const title = String(body?.title ?? "").trim();
  const date = String(body?.date ?? "Скоро").trim();
  const summary = String(body?.summary ?? "").trim();
  const promptExample = String(body?.promptExample ?? "").trim();
  const codeExample = String(body?.codeExample ?? "").trim();
  const zoomUrl = String(body?.zoomUrl ?? "").trim() || null;

  if (!number || !title || !summary) {
    return NextResponse.json(
      { error: "Заполните номер, название и конспект урока" },
      { status: 400 }
    );
  }

  const lesson = await prisma.lesson.create({
    data: {
      number,
      module: moduleName,
      title,
      date,
      status: "upcoming",
      summary,
      promptExample:
        promptExample ||
        "Ты добрый наставник. Объясни тему урока в 3 коротких предложениях.",
      codeExample: codeExample || `<button>Урок ${number}</button>`,
      zoomUrl,
    },
  });

  // Automatically create homework stub for all students
  const students = await prisma.user.findMany({
    where: { role: "student" },
    select: { id: true },
  });
  if (students.length > 0) {
    await prisma.homework.createMany({
      data: students.map((s) => ({
        lessonNumber: number,
        title: `Практика к уроку ${number}: ${title}`,
        status: "todo",
        xp: 100,
        coinsReward: 40,
        studentId: s.id,
      })),
    });
  }

  return NextResponse.json({ lesson });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const lessonId = String(body?.lessonId ?? "");
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) {
    return NextResponse.json({ error: "Урок не найден" }, { status: 404 });
  }

  if (user.role === "teacher") {
    const updated = await prisma.lesson.update({
      where: { id: lesson.id },
      data: {
        number: body?.number ? Number(body.number) : lesson.number,
        module: body?.module ? String(body.module).trim() : lesson.module,
        title: body?.title ? String(body.title).trim() : lesson.title,
        date: body?.date ? String(body.date).trim() : lesson.date,
        summary: body?.summary ? String(body.summary).trim() : lesson.summary,
        promptExample:
          body?.promptExample !== undefined
            ? String(body.promptExample).trim()
            : lesson.promptExample,
        codeExample:
          body?.codeExample !== undefined
            ? String(body.codeExample)
            : lesson.codeExample,
        status: body?.status ? String(body.status) : lesson.status,
        zoomUrl:
          body?.zoomUrl !== undefined
            ? String(body.zoomUrl).trim() || null
            : lesson.zoomUrl,
      },
    });
    return NextResponse.json({ lesson: updated });
  }

  // Student marks lesson summary as read (+20 XP, +10 CC once via Attendance)
  const existingAtt = await prisma.attendance.findUnique({
    where: { lessonId_studentId: { lessonId: lesson.id, studentId: user.id } },
  });

  if (!existingAtt) {
    await prisma.$transaction([
      prisma.attendance.create({
        data: { lessonId: lesson.id, studentId: user.id, present: true },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { xp: { increment: 20 }, coins: { increment: 10 } },
      }),
      prisma.activityLog.create({
        data: {
          userId: user.id,
          text: `Пройден конспект Урока ${lesson.number} (+20 XP, +10 CC)`,
          xpDelta: 20,
          coinsDelta: 10,
        },
      }),
    ]);
    return NextResponse.json({ awarded: true, xp: 20, coins: 10 });
  }

  return NextResponse.json({ awarded: false });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Удалять уроки может только преподаватель" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const lessonId = searchParams.get("lessonId") ?? "";
  if (!lessonId) {
    return NextResponse.json({ error: "Укажите lessonId" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.attendance.deleteMany({ where: { lessonId } }),
    prisma.lesson.delete({ where: { id: lessonId } }),
  ]);

  return NextResponse.json({ ok: true });
}
