import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "parent") {
    return NextResponse.json({ error: "Доступ только для родителя" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const requestedChildId = searchParams.get("childId");

  const childrenList = await prisma.user.findMany({
    where: { parentId: user.id, role: "student" },
    select: { id: true, name: true },
    orderBy: { createdAt: "asc" },
  });

  const targetId =
    (requestedChildId && childrenList.some((c) => c.id === requestedChildId)
      ? requestedChildId
      : childrenList[0]?.id) ?? null;

  const child = targetId
    ? await prisma.user.findUnique({
        where: { id: targetId },
        include: {
          group: true,
          homeworks: true,
          attendances: true,
          projects: { orderBy: { createdAt: "desc" } },
          activities: { orderBy: { createdAt: "desc" }, take: 8 },
        },
      })
    : null;

  if (!child) {
    return NextResponse.json({ child: null, childrenList: [] });
  }

  const [totalLessons, allStudents] = await Promise.all([
    prisma.lesson.count(),
    prisma.user.findMany({
      where: { role: "student" },
      orderBy: [{ xp: "desc" }, { createdAt: "asc" }],
      select: { id: true },
    }),
  ]);

  const presentCount = child.attendances.filter((a) => a.present).length;
  const attendancePct =
    totalLessons > 0 ? Math.round((presentCount / totalLessons) * 100) : 100;
  const rank = allStudents.findIndex((s) => s.id === child.id) + 1;

  return NextResponse.json({
    childrenList,
    child: {
      id: child.id,
      name: child.name,
      linkCode: child.linkCode,
      plan: child.plan,
      xp: child.xp,
      coins: child.coins,
      aiRequestsToday: child.aiRequestsToday,
      aiDailyLimit: child.aiDailyLimit,
      groupName: child.group?.name ?? "Без группы",
      attendancePct: Math.min(100, attendancePct),
      presentCount,
      totalLessons,
      hwTotal: child.homeworks.length,
      hwSubmitted: child.homeworks.filter((h) => h.status !== "todo").length,
      hwReview: child.homeworks.filter((h) => h.status === "review").length,
      rank: rank > 0 ? rank : 1,
      projects: child.projects,
      activities: child.activities,
    },
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "parent") {
    return NextResponse.json({ error: "Доступ только для родителя" }, { status: 403 });
  }

  const rate = checkRateLimit(`linkCode:${user.id}`, 6, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Слишком много попыток ввода кода. Попробуйте через 15 минут." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const linkCode = String(body?.linkCode ?? "").trim().toUpperCase();

  if (!linkCode || linkCode.length > 32) {
    return NextResponse.json({ error: "Введите корректный код ученика" }, { status: 400 });
  }

  const student = await prisma.user.findFirst({
    where: { linkCode, role: "student" },
  });

  if (!student) {
    return NextResponse.json(
      { error: "Ученик с таким кодом не найден" },
      { status: 404 }
    );
  }

  if (student.parentId && student.parentId !== user.id) {
    return NextResponse.json(
      {
        error:
          "Этот ученик уже привязан к другому аккаунту родителя. Обратитесь к преподавателю.",
      },
      { status: 409 }
    );
  }

  await prisma.user.update({
    where: { id: student.id },
    data: { parentId: user.id },
  });

  return NextResponse.json({ ok: true, studentName: student.name });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "parent") {
    return NextResponse.json({ error: "Доступ только для родителя" }, { status: 403 });
  }

  const body = await req.json();
  const plan = body?.plan === "basic" ? "basic" : "extended";
  const aiDailyLimit = plan === "extended" ? 30 : 5;
  const childId = body?.childId ? String(body.childId) : null;

  const child = await prisma.user.findFirst({
    where: {
      parentId: user.id,
      role: "student",
      ...(childId ? { id: childId } : {}),
    },
  });
  if (!child) {
    return NextResponse.json(
      { error: "Сначала привяжите аккаунт ребёнка" },
      { status: 404 }
    );
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: child.id },
      data: { plan, aiDailyLimit },
    }),
    prisma.activityLog.create({
      data: {
        userId: child.id,
        text: `Родитель обновил тариф на «${
          plan === "extended"
            ? "Расширенный (с Коди-ботом)"
            : "Базовый"
        }»`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, plan, aiDailyLimit });
}
