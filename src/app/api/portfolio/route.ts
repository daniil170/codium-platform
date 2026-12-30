import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const targetStudentId =
    user.role === "parent" && user.children && user.children.length > 0
      ? user.children[0].id
      : user.id;

  const projects = await prisma.portfolioProject.findMany({
    where: { studentId: targetStudentId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const rate = checkRateLimit(`portfolio:${user.id}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Слишком частая публикация проектов. Подождите немного." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const title = String(body?.title ?? "").trim().slice(0, 80);
  const type = String(body?.type ?? "HTML / CSS").trim().slice(0, 40);
  const lesson = String(body?.lesson ?? "Песочница").trim().slice(0, 60);
  const description = String(body?.description ?? "").trim().slice(0, 500);
  const code = String(body?.code ?? "").slice(0, 30000);

  if (!title || !description) {
    return NextResponse.json(
      { error: "Укажите название и описание проекта" },
      { status: 400 }
    );
  }

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayProjectsCount = await prisma.portfolioProject.count({
    where: { studentId: user.id, createdAt: { gte: todayStart } },
  });
  const awardBonus = todayProjectsCount < 5;

  const [project] = await prisma.$transaction([
    prisma.portfolioProject.create({
      data: {
        title,
        type,
        lesson,
        description,
        code,
        studentId: user.id,
      },
    }),
    ...(awardBonus
      ? [
          prisma.user.update({
            where: { id: user.id },
            data: { xp: { increment: 25 }, coins: { increment: 15 } },
          }),
          prisma.activityLog.create({
            data: {
              userId: user.id,
              text: `Опубликован проект в портфолио: «${title}» (+25 XP)`,
              xpDelta: 25,
              coinsDelta: 15,
            },
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ project });
}
