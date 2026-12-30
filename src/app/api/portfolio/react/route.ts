import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_TYPES = ["idea", "design", "prompt"] as const;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const projectId = String(body?.projectId ?? "");
  const type = String(body?.type ?? "idea");

  if (!projectId || !ALLOWED_TYPES.includes(type as (typeof ALLOWED_TYPES)[number])) {
    return NextResponse.json({ error: "Неверная реакция" }, { status: 400 });
  }

  const project = await prisma.portfolioProject.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    return NextResponse.json({ error: "Проект не найден" }, { status: 404 });
  }

  const existing = await prisma.projectReaction.findUnique({
    where: {
      projectId_userId_type: { projectId, userId: user.id, type },
    },
  });

  if (existing) {
    await prisma.projectReaction.delete({ where: { id: existing.id } });
    return NextResponse.json({ toggled: "removed" });
  }

  await prisma.projectReaction.create({
    data: { projectId, userId: user.id, type },
  });

  if (project.studentId !== user.id) {
    await prisma.user.update({
      where: { id: project.studentId },
      data: { xp: { increment: 5 } },
    });
  }

  return NextResponse.json({ toggled: "added" });
}
