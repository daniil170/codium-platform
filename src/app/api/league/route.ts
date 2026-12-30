import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const students = await prisma.user.findMany({
    where: { role: "student" },
    orderBy: [{ xp: "desc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      xp: true,
      badges: true,
    },
  });

  const members = students.map((s, idx) => ({
    rank: idx + 1,
    id: s.id,
    name: s.id === user.id ? `${s.name} (Вы)` : s.name,
    xp: s.xp,
    badges: s.badges,
    isMe: s.id === user.id,
  }));

  const targetStudentId =
    user.role === "parent" && user.children && user.children.length > 0
      ? user.children[0].id
      : user.id;

  const projects = await prisma.portfolioProject.findMany({
    where: { studentId: targetStudentId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ members, projects });
}
