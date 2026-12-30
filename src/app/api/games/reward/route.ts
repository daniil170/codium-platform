import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json(
      { error: "Начисление XP доступно ученикам" },
      { status: 403 }
    );
  }

  const cooldown = checkRateLimit(`game:${user.id}`, 1, 8000);
  if (!cooldown.allowed) {
    return NextResponse.json(
      { error: "Подождите немного перед следующей игровой наградой." },
      { status: 429 }
    );
  }

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayRewardsCount = await prisma.activityLog.count({
    where: {
      userId: user.id,
      text: { startsWith: "Мини-игра " },
      createdAt: { gte: todayStart },
    },
  });
  if (todayRewardsCount >= 10) {
    return NextResponse.json(
      { error: "Достигнут дневной лимит игровых наград (10 за день)." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const xp = Math.min(Math.max(Math.round(Number(body?.xp ?? 25)) || 25, 5), 50);
  const coins = Math.min(
    Math.max(Math.round(Number(body?.coins ?? 10)) || 10, 0),
    25
  );
  const gameName = String(body?.game ?? "Найди баг").trim().slice(0, 50);

  const [updated] = await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        xp: { increment: xp },
        coins: { increment: coins },
      },
      select: { xp: true, coins: true },
    }),
    prisma.activityLog.create({
      data: {
        userId: user.id,
        text: `Мини-игра «${gameName}»: верный ответ (+${xp} XP, +${coins} CC)`,
        xpDelta: xp,
        coinsDelta: coins,
      },
    }),
  ]);

  return NextResponse.json({ xp: updated.xp, coins: updated.coins });
}
