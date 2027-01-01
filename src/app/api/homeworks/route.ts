import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPushToUsers } from "@/lib/push";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  if (user.role === "teacher") {
    const homeworks = await prisma.homework.findMany({
      include: {
        student: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ status: "asc" }, { lessonNumber: "asc" }],
    });
    return NextResponse.json({ homeworks });
  }

  const targetStudentId =
    user.role === "parent" && user.children && user.children.length > 0
      ? user.children[0].id
      : user.id;

  const homeworks = await prisma.homework.findMany({
    where: { studentId: targetStudentId },
    orderBy: { lessonNumber: "asc" },
  });

  return NextResponse.json({ homeworks });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Необходима авторизация" },
      { status: 401 }
    );
  }

  const body = await req.json();

  // Teacher manually creates a new homework assignment
  if (user.role === "teacher") {
    const title = String(body?.title ?? "").trim().slice(0, 200);
    const lessonNumberRaw = Number(body?.lessonNumber ?? 1);
    const lessonNumber =
      Number.isFinite(lessonNumberRaw) && lessonNumberRaw >= 1
        ? Math.floor(lessonNumberRaw)
        : 1;
    const xpRaw = Number(body?.xp ?? 100);
    const xp = Number.isFinite(xpRaw)
      ? Math.max(10, Math.min(500, Math.floor(xpRaw)))
      : 100;
    const coinsRaw = Number(body?.coinsReward ?? 40);
    const coinsReward = Number.isFinite(coinsRaw)
      ? Math.max(0, Math.min(200, Math.floor(coinsRaw)))
      : 40;
    const targetType = String(body?.targetType ?? "all"); // "all" | "group" | "student"
    const groupId = body?.groupId ? String(body.groupId) : "";
    const studentId = body?.studentId ? String(body.studentId) : "";

    if (title.length < 3) {
      return NextResponse.json(
        { error: "Опишите домашнее задание (минимум 3 символа)" },
        { status: 400 }
      );
    }

    const students = await prisma.user.findMany({
      where: {
        role: "student",
        ...(targetType === "group" && groupId ? { groupId } : {}),
        ...(targetType === "student" && studentId ? { id: studentId } : {}),
      },
      select: { id: true, parentId: true },
    });

    if (students.length === 0) {
      return NextResponse.json(
        { error: "Не найдено ни одного ученика для выдачи задания" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.homework.createMany({
        data: students.map((s) => ({
          lessonNumber,
          title,
          status: "todo",
          xp,
          coinsReward,
          studentId: s.id,
        })),
      }),
      prisma.activityLog.createMany({
        data: students.map((s) => ({
          userId: s.id,
          text: `Новое домашнее задание по Уроку ${lessonNumber}: ${title}`,
        })),
      }),
    ]);

    const pushTargets = students.flatMap((s) =>
      s.parentId ? [s.id, s.parentId] : [s.id]
    );
    await sendPushToUsers(pushTargets, {
      title: `Новое ДЗ · Урок ${lessonNumber}`,
      body: title.slice(0, 120),
      url: "/app",
      tag: `hw-new-${lessonNumber}`,
    });

    return NextResponse.json({ ok: true, createdCount: students.length });
  }

  if (user.role !== "student") {
    return NextResponse.json(
      { error: "Сдавать домашнее задание может только ученик" },
      { status: 403 }
    );
  }

  const homeworkId = String(body?.homeworkId ?? "");
  const submissionText = String(body?.submissionText ?? "").trim().slice(0, 5000);
  const submissionCode = String(body?.submissionCode ?? "").slice(0, 30000);

  if (!homeworkId || (!submissionText && !submissionCode.trim())) {
    return NextResponse.json(
      { error: "Заполните решение перед отправкой" },
      { status: 400 }
    );
  }

  const existing = await prisma.homework.findFirst({
    where: { id: homeworkId, studentId: user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Задание не найдено" }, { status: 404 });
  }
  if (existing.status === "approved") {
    return NextResponse.json(
      { error: "Это домашнее задание уже принято преподавателем." },
      { status: 409 }
    );
  }

  const [updated] = await prisma.$transaction([
    prisma.homework.update({
      where: { id: existing.id },
      data: {
        submissionText,
        submissionCode,
        status: "review",
      },
    }),
    prisma.activityLog.create({
      data: {
        userId: user.id,
        text: `Отправлена домашка по Уроку ${existing.lessonNumber} (на проверке)`,
      },
    }),
  ]);

  return NextResponse.json({ homework: updated });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Проверять задания может только преподаватель" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const homeworkId = String(body?.homeworkId ?? "");
  const action = String(body?.action ?? "approve"); // "approve" | "revision"
  const teacherComment = String(body?.teacherComment ?? "")
    .trim()
    .slice(0, 1000);
  const bonusXp = Number(body?.bonusXp ?? 0) || 0;

  const hw = await prisma.homework.findUnique({
    where: { id: homeworkId },
    include: { student: { select: { parentId: true } } },
  });
  if (!hw) {
    return NextResponse.json({ error: "Задание не найдено" }, { status: 404 });
  }

  const pushRecipients = hw.student.parentId
    ? [hw.studentId, hw.student.parentId]
    : [hw.studentId];

  if (action === "revision") {
    const [updated] = await prisma.$transaction([
      prisma.homework.update({
        where: { id: hw.id },
        data: { status: "needs_revision", teacherComment },
      }),
      prisma.activityLog.create({
        data: {
          userId: hw.studentId,
          text: `Урок ${hw.lessonNumber}: отправлено на доработку (${teacherComment || "см. комментарий"})`,
        },
      }),
    ]);
    await sendPushToUsers(pushRecipients, {
      title: `Домашка (Урок ${hw.lessonNumber}) — на доработку`,
      body: teacherComment || "Преподаватель оставил комментарий — проверьте задание",
      url: "/app",
      tag: `hw-review-${hw.id}`,
    });
    return NextResponse.json({ homework: updated });
  }

  if (hw.status === "approved") {
    return NextResponse.json({ homework: hw });
  }

  const totalXp = hw.xp + Math.max(0, Math.min(bonusXp, 50));
  const totalCoins = hw.coinsReward;

  const [updated] = await prisma.$transaction([
    prisma.homework.update({
      where: { id: hw.id },
      data: { status: "approved", teacherComment },
    }),
    prisma.user.update({
      where: { id: hw.studentId },
      data: {
        xp: { increment: totalXp },
        coins: { increment: totalCoins },
      },
    }),
    prisma.activityLog.create({
      data: {
        userId: hw.studentId,
        text: `Принята домашка по Уроку ${hw.lessonNumber} (+${totalXp} XP, +${totalCoins} CC)`,
        xpDelta: totalXp,
        coinsDelta: totalCoins,
      },
    }),
  ]);

  await sendPushToUsers(pushRecipients, {
    title: `Домашка принята! +${totalXp} XP`,
    body: teacherComment
      ? `Урок ${hw.lessonNumber}: «${teacherComment}»`
      : `Задание по Уроку ${hw.lessonNumber} зачтено (+${totalCoins} CC)`,
    url: "/app",
    tag: `hw-approved-${hw.id}`,
  });

  return NextResponse.json({ homework: updated });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Удалять домашние задания может только преподаватель" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ error: "Укажите id задания" }, { status: 400 });
  }

  await prisma.homework.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
