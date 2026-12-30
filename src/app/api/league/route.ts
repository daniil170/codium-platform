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

  const [projects, allProjects] = await Promise.all([
    prisma.portfolioProject.findMany({
      where: { studentId: targetStudentId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.portfolioProject.findMany({
      include: {
        student: { select: { id: true, name: true } },
        reactions: { select: { userId: true, type: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const showcase = allProjects.map((p) => {
    const counts = { idea: 0, design: 0, prompt: 0 };
    const myReactions: string[] = [];
    for (const r of p.reactions) {
      if (r.type === "idea" || r.type === "design" || r.type === "prompt") {
        counts[r.type] += 1;
      }
      if (r.userId === user.id) {
        myReactions.push(r.type);
      }
    }
    return {
      id: p.id,
      title: p.title,
      type: p.type,
      lesson: p.lesson,
      description: p.description,
      code: p.code,
      authorName: p.student.name,
      isMine: p.studentId === user.id,
      counts,
      myReactions,
    };
  });

  return NextResponse.json({ members, projects, showcase });
}
