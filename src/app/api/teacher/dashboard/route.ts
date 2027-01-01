import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptIssuedPassword, generateInviteCode } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json({ error: "Доступ только для преподавателя" }, { status: 403 });
  }

  const [groups, students, parents, totalLessons, homeworks, lessons, leads] =
    await Promise.all([
      prisma.group.findMany({
        include: { _count: { select: { students: true } } },
        orderBy: { createdAt: "asc" },
      }),
      prisma.user.findMany({
        where: { role: "student" },
        include: {
          attendances: true,
          homeworks: true,
          parent: { select: { id: true, name: true, email: true } },
        },
        orderBy: { xp: "desc" },
      }),
      prisma.user.findMany({
        where: { role: "parent" },
        select: {
          id: true,
          name: true,
          email: true,
          issuedPasswordEncrypted: true,
          children: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.lesson.count(),
      prisma.homework.findMany({
        include: { student: { select: { id: true, name: true } } },
        orderBy: [{ status: "asc" }, { lessonNumber: "asc" }],
      }),
      prisma.lesson.findMany({
        select: {
          id: true,
          number: true,
          module: true,
          title: true,
          date: true,
          status: true,
          summary: true,
          zoomUrl: true,
        },
        orderBy: { number: "asc" },
      }),
      prisma.trialLead.findMany({
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const studentStats = students.map((st) => {
    const presentCount = st.attendances.filter((a) => a.present).length;
    const attendancePct =
      totalLessons > 0 ? Math.round((presentCount / totalLessons) * 100) : 100;
    const doneHw = st.homeworks.filter((h) => h.status === "approved").length;
    const submittedHw = st.homeworks.filter(
      (h) => h.status === "approved" || h.status === "review"
    ).length;

    return {
      id: st.id,
      name: st.name,
      email: st.email,
      issuedPassword: decryptIssuedPassword(st.issuedPasswordEncrypted),
      linkCode: st.linkCode,
      groupId: st.groupId,
      plan: st.plan,
      parent: st.parent,
      attendance: `${Math.min(100, attendancePct)}%`,
      hwDone: `${doneHw}/${st.homeworks.length}`,
      submittedRatio:
        st.homeworks.length > 0 ? submittedHw / st.homeworks.length : 1,
      xp: st.xp,
      coins: st.coins,
    };
  });

  const avgXp =
    students.length > 0
      ? Math.round(students.reduce((acc, s) => acc + s.xp, 0) / students.length)
      : 0;
  const avgAttendance =
    studentStats.length > 0
      ? Math.round(
          studentStats.reduce(
            (acc, s) => acc + parseInt(s.attendance, 10),
            0
          ) / studentStats.length
        )
      : 100;
  const avgHwRate =
    studentStats.length > 0
      ? Math.round(
          (studentStats.reduce((acc, s) => acc + s.submittedRatio, 0) /
            studentStats.length) *
            100
        )
      : 0;

  return NextResponse.json({
    summary: { avgXp, avgAttendance, avgHwRate },
    groups: groups.map((g) => ({
      id: g.id,
      name: g.name,
      schedule: g.schedule,
      studentsCount: g._count.students,
      inviteCode: g.inviteCode,
    })),
    studentStats,
    parents: parents.map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      issuedPassword: decryptIssuedPassword(p.issuedPasswordEncrypted),
      children: p.children,
    })),
    homeworks,
    lessons,
    leads,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json({ error: "Доступ только для преподавателя" }, { status: 403 });
  }

  const body = await req.json();
  const action = String(body?.action ?? "create_group");

  if (action === "create_news") {
    const text = String(body?.text ?? "").trim();
    if (!text) {
      return NextResponse.json({ error: "Введите текст новости" }, { status: 400 });
    }
    const post = await prisma.newsPost.create({ data: { text } });
    return NextResponse.json({ post });
  }

  const name = String(body?.name ?? "").trim();
  const schedule = String(body?.schedule ?? "По расписанию").trim();
  if (!name) {
    return NextResponse.json(
      { error: "Укажите название группы" },
      { status: 400 }
    );
  }

  const group = await prisma.group.create({
    data: {
      name,
      schedule,
      inviteCode: generateInviteCode(),
      teacherId: user.id,
    },
  });

  return NextResponse.json({
    group: {
      id: group.id,
      name: group.name,
      schedule: group.schedule,
      studentsCount: 0,
      inviteCode: group.inviteCode,
    },
  });
}
