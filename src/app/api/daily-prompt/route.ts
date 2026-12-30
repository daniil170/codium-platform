import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkChildSafety } from "@/lib/ai";

const DAILY_CHALLENGE = {
  title: "Промпт дня: Робот-путешественник",
  promptHint:
    "Собери короткий промпт: куда отправится робот Коди и какое доброе дело он сделает?",
  xp: 15,
  coins: 10,
};

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const todayPrefix = `Промпт дня [${new Date().toISOString().slice(0, 10)}]`;
  const existing = await prisma.activityLog.findFirst({
    where: {
      userId: user.id,
      text: { startsWith: todayPrefix },
    },
  });

  return NextResponse.json({
    challenge: DAILY_CHALLENGE,
    completedToday: Boolean(existing),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json(
      { error: "Задание дня доступно ученикам" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const answer = String(body?.answer ?? "").trim();
  if (answer.length < 10) {
    return NextResponse.json(
      { error: "Напиши промпт чуть подробнее (минимум 10 символов)" },
      { status: 400 }
    );
  }

  const safety = checkChildSafety(answer);
  if (!safety.safe) {
    return NextResponse.json({ error: safety.reason }, { status: 400 });
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayPrefix = `Промпт дня [${todayKey}]`;
  const alreadyDone = await prisma.activityLog.findFirst({
    where: { userId: user.id, text: { startsWith: todayPrefix } },
  });

  if (alreadyDone) {
    return NextResponse.json(
      { error: "Сегодня ты уже выполнил Промпт дня! Загляни завтра." },
      { status: 409 }
    );
  }

  const [updated] = await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        xp: { increment: DAILY_CHALLENGE.xp },
        coins: { increment: DAILY_CHALLENGE.coins },
      },
      select: { xp: true, coins: true },
    }),
    prisma.activityLog.create({
      data: {
        userId: user.id,
        text: `${todayPrefix}: «${answer.slice(0, 80)}» (+${DAILY_CHALLENGE.xp} XP)`,
        xpDelta: DAILY_CHALLENGE.xp,
        coinsDelta: DAILY_CHALLENGE.coins,
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    xp: updated.xp,
    coins: updated.coins,
    message: `Отличный промпт! Начислено +${DAILY_CHALLENGE.xp} XP и +${DAILY_CHALLENGE.coins} CC.`,
  });
}
