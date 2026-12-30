import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json(
      { error: "Начисление XP доступно ученикам" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const xp = Math.min(Math.max(Number(body?.xp ?? 25), 5), 50);
  const coins = Math.min(Math.max(Number(body?.coins ?? 10), 0), 25);
  const gameName = String(body?.game ?? "Найди баг").trim();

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
