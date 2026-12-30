import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Зачислять учеников может только преподаватель" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const rawPassword = String(body?.password ?? "").trim();
  const groupId = body?.groupId ? String(body.groupId) : null;
  const plan = body?.plan === "basic" ? "basic" : "extended";
  const leadId = body?.leadId ? String(body.leadId) : null;

  if (!name || !email) {
    return NextResponse.json(
      { error: "Укажите имя и email (логин) ученика" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "Пользователь с таким email уже существует" },
      { status: 409 }
    );
  }

  const targetGroup = groupId
    ? await prisma.group.findUnique({ where: { id: groupId } })
    : await prisma.group.findFirst();

  const plainPassword =
    rawPassword.length >= 6
      ? rawPassword
      : `codium-${Math.floor(1000 + Math.random() * 9000)}`;
  const passwordHash = await bcrypt.hash(plainPassword, 10);
  const linkCode = `CODIUM-${Math.floor(1000 + Math.random() * 9000)}`;
  const today = new Date().toISOString().slice(0, 10);

  const student = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "student",
      xp: 50,
      coins: 100,
      badges: 1,
      linkCode,
      plan,
      aiDailyLimit: plan === "extended" ? 30 : 5,
      aiLastResetDate: today,
      groupId: targetGroup?.id ?? null,
    },
  });

  await prisma.$transaction([
    prisma.homework.create({
      data: {
        lessonNumber: 1,
        title: "Собери промпт из 4 блоков для своей идеи сайта",
        status: "todo",
        xp: 100,
        coinsReward: 40,
        studentId: student.id,
      },
    }),
    prisma.activityLog.create({
      data: {
        userId: student.id,
        text: "Преподаватель зачислил ученика в группу (+50 XP стартовый бонус)",
        xpDelta: 50,
        coinsDelta: 100,
      },
    }),
    ...(leadId
      ? [
          prisma.trialLead.updateMany({
            where: { id: leadId },
            data: { status: "enrolled" },
          }),
        ]
      : []),
  ]);

  return NextResponse.json({
    student: {
      id: student.id,
      name: student.name,
      email: student.email,
      linkCode: student.linkCode,
      groupId: student.groupId,
    },
    credentials: {
      name: student.name,
      email: student.email,
      password: plainPassword,
      linkCode,
      groupName: targetGroup?.name ?? "Без группы",
      plan,
    },
  });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Доступ только для преподавателя" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const studentId = String(body?.studentId ?? "");
  const groupId = body?.groupId ? String(body.groupId) : null;

  if (!studentId) {
    return NextResponse.json({ error: "Укажите studentId" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: studentId },
    data: { groupId },
    select: { id: true, groupId: true },
  });

  return NextResponse.json({ student: updated });
}
