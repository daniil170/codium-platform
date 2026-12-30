import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const body = await req.json();
  const title = String(body?.title ?? "").trim();
  const type = String(body?.type ?? "HTML / CSS").trim();
  const lesson = String(body?.lesson ?? "Песочница").trim();
  const description = String(body?.description ?? "").trim();
  const code = String(body?.code ?? "");

  if (!title || !description) {
    return NextResponse.json(
      { error: "Укажите название и описание проекта" },
      { status: 400 }
    );
  }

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
  ]);

  return NextResponse.json({ project });
}
