import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSafeHttpUrl } from "@/lib/security";

function validateLessonInput(body: Record<string, unknown>) {
  const number = Number(body?.number);
  const moduleName = String(body?.module ?? "").trim();
  const title = String(body?.title ?? "").trim();
  const date = String(body?.date ?? "").trim();
  const summary = String(body?.summary ?? "").trim();
  const promptExample = String(body?.promptExample ?? "").trim();
  const codeExample = String(body?.codeExample ?? "").trim();
  const zoomUrl = String(body?.zoomUrl ?? "").trim() || null;
  const recordingUrl = String(body?.recordingUrl ?? "").trim() || null;
  const homeworkTitle = String(body?.homeworkTitle ?? "").trim();
  const homeworkXp = Number(body?.homeworkXp ?? 100);
  const homeworkCoins = Number(body?.homeworkCoins ?? 40);

  if (!Number.isInteger(number) || number < 1 || number > 99) {
    return { error: "Номер урока должен быть целым числом от 1 до 99" };
  }
  if (moduleName.length < 3 || moduleName.length > 60) {
    return { error: "Модуль должен содержать от 3 до 60 символов" };
  }
  if (title.length < 5 || title.length > 100) {
    return { error: "Название темы должно содержать от 5 до 100 символов" };
  }
  if (date.length < 2 || date.length > 40) {
    return { error: "Дата и время должны содержать от 2 до 40 символов" };
  }
  if (summary.length < 20 || summary.length > 600) {
    return { error: "Краткий конспект должен содержать от 20 до 600 символов" };
  }
  if (promptExample.length > 400) {
    return { error: "Пример промпта не должен превышать 400 символов" };
  }
  if (codeExample.length > 2000) {
    return { error: "Пример кода не должен превышать 2000 символов" };
  }
  if (zoomUrl && !isSafeHttpUrl(zoomUrl)) {
    return { error: "Ссылка на созвон должна начинаться с https:// или http://" };
  }
  if (recordingUrl && !isSafeHttpUrl(recordingUrl)) {
    return { error: "Ссылка на запись должна начинаться с https:// или http://" };
  }

  return {
    data: {
      number,
      module: moduleName,
      title,
      date,
      summary,
      promptExample:
        promptExample ||
        "Ты добрый наставник. Объясни тему урока ученику 3 класса в 3 коротких предложениях.",
      codeExample:
        codeExample ||
        `<button onclick="alert('Урок ${number}')">Проверить</button>`,
      zoomUrl,
      recordingUrl,
      homeworkTitle: homeworkTitle || `Практика к уроку ${number}: ${title}`,
      homeworkXp: Number.isFinite(homeworkXp)
        ? Math.min(Math.max(homeworkXp, 10), 500)
        : 100,
      homeworkCoins: Number.isFinite(homeworkCoins)
        ? Math.min(Math.max(homeworkCoins, 0), 200)
        : 40,
    },
  };
}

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
  const validated = validateLessonInput(body);
  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const { homeworkTitle, homeworkXp, homeworkCoins, ...lessonFields } =
    validated.data;

  const lesson = await prisma.lesson.create({
    data: {
      ...lessonFields,
      status: "upcoming",
    },
  });

  const students = await prisma.user.findMany({
    where: { role: "student" },
    select: { id: true },
  });
  if (students.length > 0) {
    await prisma.homework.createMany({
      data: students.map((s) => ({
        lessonNumber: lessonFields.number,
        title: homeworkTitle,
        status: "todo",
        xp: homeworkXp,
        coinsReward: homeworkCoins,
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
    const title =
      body?.title !== undefined ? String(body.title).trim() : lesson.title;
    const summary =
      body?.summary !== undefined
        ? String(body.summary).trim()
        : lesson.summary;
    if (title.length < 5 || title.length > 100) {
      return NextResponse.json(
        { error: "Название темы должно содержать от 5 до 100 символов" },
        { status: 400 }
      );
    }
    if (summary.length < 20 || summary.length > 600) {
      return NextResponse.json(
        { error: "Краткий конспект должен содержать от 20 до 600 символов" },
        { status: 400 }
      );
    }

    const nextZoomUrl =
      body?.zoomUrl !== undefined
        ? String(body.zoomUrl).trim() || null
        : lesson.zoomUrl;
    const nextRecordingUrl =
      body?.recordingUrl !== undefined
        ? String(body.recordingUrl).trim() || null
        : lesson.recordingUrl;
    const nextStatus = body?.status ? String(body.status) : lesson.status;
    const nextNumber = body?.number ? Number(body.number) : lesson.number;

    if (nextZoomUrl && !isSafeHttpUrl(nextZoomUrl)) {
      return NextResponse.json(
        { error: "Ссылка на созвон должна начинаться с https:// или http://" },
        { status: 400 }
      );
    }
    if (nextRecordingUrl && !isSafeHttpUrl(nextRecordingUrl)) {
      return NextResponse.json(
        { error: "Ссылка на запись должна начинаться с https:// или http://" },
        { status: 400 }
      );
    }
    if (nextStatus !== "upcoming" && nextStatus !== "completed") {
      return NextResponse.json(
        { error: "Некорректный статус урока" },
        { status: 400 }
      );
    }
    if (!Number.isInteger(nextNumber) || nextNumber < 1 || nextNumber > 99) {
      return NextResponse.json(
        { error: "Номер урока должен быть целым числом от 1 до 99" },
        { status: 400 }
      );
    }

    const updated = await prisma.lesson.update({
      where: { id: lesson.id },
      data: {
        number: nextNumber,
        module: body?.module ? String(body.module).trim() : lesson.module,
        title,
        date: body?.date ? String(body.date).trim() : lesson.date,
        summary,
        promptExample:
          body?.promptExample !== undefined
            ? String(body.promptExample).trim()
            : lesson.promptExample,
        codeExample:
          body?.codeExample !== undefined
            ? String(body.codeExample)
            : lesson.codeExample,
        status: nextStatus,
        zoomUrl: nextZoomUrl,
        recordingUrl: nextRecordingUrl,
      },
    });
    return NextResponse.json({ lesson: updated });
  }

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
