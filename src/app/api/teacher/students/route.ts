import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  BCRYPT_COST,
  encryptIssuedPassword,
  generateSecureLinkCode,
  generateSecurePassword,
  validatePasswordStrength,
} from "@/lib/security";
import { normalizeCodiumEmail } from "@/lib/codium-email";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Выдавать аккаунты и пароли может только преподаватель" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const mode =
    body?.mode === "parent_only"
      ? "parent_only"
      : body?.mode === "student_only"
        ? "student_only"
        : "pair";

  const today = new Date().toISOString().slice(0, 10);

  // Mode 1: Issue a standalone Parent account (optionally linking to an existing student)
  if (mode === "parent_only") {
    const parentName = String(body?.parentName ?? "").trim();
    const parentEmail = normalizeCodiumEmail(String(body?.parentEmail ?? ""));
    const rawParentPassword = String(body?.parentPassword ?? "").trim();
    const linkStudentId = body?.linkStudentId ? String(body.linkStudentId) : null;

    if (!parentName || parentName.length < 2) {
      return NextResponse.json(
        { error: "Укажите имя и фамилию родителя" },
        { status: 400 }
      );
    }
    if (!parentEmail) {
      return NextResponse.json(
        { error: "Почта родителя должна быть в домене @codium.school" },
        { status: 400 }
      );
    }
    if (rawParentPassword) {
      const passErr = validatePasswordStrength(rawParentPassword);
      if (passErr) {
        return NextResponse.json({ error: passErr }, { status: 400 });
      }
    }

    const existingParent = await prisma.user.findUnique({
      where: { email: parentEmail },
    });
    if (existingParent) {
      return NextResponse.json(
        { error: `Аккаунт ${parentEmail} уже существует` },
        { status: 409 }
      );
    }

    const plainParentPassword =
      rawParentPassword || generateSecurePassword(12);
    const parentHash = await bcrypt.hash(plainParentPassword, BCRYPT_COST);

    const parent = await prisma.user.create({
      data: {
        name: parentName,
        email: parentEmail,
        passwordHash: parentHash,
        issuedPasswordEncrypted: encryptIssuedPassword(plainParentPassword),
        role: "parent",
        xp: 0,
        coins: 0,
        badges: 0,
        aiDailyLimit: 10,
        aiLastResetDate: today,
      },
    });

    let linkedStudentName: string | null = null;
    if (linkStudentId) {
      const st = await prisma.user.findFirst({
        where: { id: linkStudentId, role: "student" },
        select: { id: true, name: true },
      });
      if (st) {
        await prisma.user.update({
          where: { id: st.id },
          data: { parentId: parent.id },
        });
        linkedStudentName = st.name;
      }
    }

    return NextResponse.json({
      parent: { id: parent.id, name: parent.name, email: parent.email },
      credentials: {
        mode: "parent_only",
        name: linkedStudentName ?? "Родительский аккаунт",
        groupName: "Кабинет родителя",
        parentAccount: {
          name: parent.name,
          email: parent.email,
          password: plainParentPassword,
        },
      },
    });
  }

  // Mode 2 & 3: Student (with optional automatic Parent account issuance)
  const name = String(body?.name ?? "").trim();
  const email = normalizeCodiumEmail(String(body?.email ?? ""));
  const rawPassword = String(body?.password ?? "").trim();
  const groupId = body?.groupId ? String(body.groupId) : null;
  const plan = body?.plan === "basic" ? "basic" : "extended";
  const leadId = body?.leadId ? String(body.leadId) : null;

  const createParent =
    mode === "pair" &&
    Boolean(String(body?.parentName ?? "").trim()) &&
    Boolean(String(body?.parentEmail ?? "").trim());
  const parentName = String(body?.parentName ?? "").trim();
  const parentEmail = createParent
    ? normalizeCodiumEmail(String(body?.parentEmail ?? ""))
    : null;
  const rawParentPassword = String(body?.parentPassword ?? "").trim();

  if (!name || name.length < 2) {
    return NextResponse.json(
      { error: "Укажите имя и фамилию ученика" },
      { status: 400 }
    );
  }
  if (!email) {
    return NextResponse.json(
      {
        error:
          "Почта ученика должна быть формата name@codium.school (без сторонних доменов)",
      },
      { status: 400 }
    );
  }
  if (rawPassword) {
    const passErr = validatePasswordStrength(rawPassword);
    if (passErr) {
      return NextResponse.json({ error: passErr }, { status: 400 });
    }
  }

  if (createParent) {
    if (!parentEmail) {
      return NextResponse.json(
        {
          error:
            "Почта родителя должна быть формата name@codium.school (без сторонних доменов)",
        },
        { status: 400 }
      );
    }
    if (parentEmail === email) {
      return NextResponse.json(
        { error: "Логины ученика и родителя должны отличаться" },
        { status: 400 }
      );
    }
    if (rawParentPassword) {
      const pErr = validatePasswordStrength(rawParentPassword);
      if (pErr) {
        return NextResponse.json(
          { error: `Пароль родителя: ${pErr}` },
          { status: 400 }
        );
      }
    }
  }

  const emailsToCheck = parentEmail ? [email, parentEmail] : [email];
  const existingUsers = await prisma.user.findMany({
    where: { email: { in: emailsToCheck } },
    select: { email: true },
  });
  if (existingUsers.length > 0) {
    return NextResponse.json(
      {
        error: `Почта ${existingUsers[0].email} уже занята другим пользователем`,
      },
      { status: 409 }
    );
  }

  const targetGroup = groupId
    ? await prisma.group.findUnique({ where: { id: groupId } })
    : await prisma.group.findFirst();

  const plainPassword = rawPassword || generateSecurePassword(12);
  const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_COST);
  const linkCode = generateSecureLinkCode();

  const plainParentPassword = createParent
    ? rawParentPassword || generateSecurePassword(12)
    : "";
  const parentHash = createParent
    ? await bcrypt.hash(plainParentPassword, BCRYPT_COST)
    : "";

  const result = await prisma.$transaction(async (tx) => {
    let parentRecord: { id: string; name: string; email: string } | null = null;
    if (createParent && parentEmail) {
      parentRecord = await tx.user.create({
        data: {
          name: parentName,
          email: parentEmail,
          passwordHash: parentHash,
          issuedPasswordEncrypted: encryptIssuedPassword(plainParentPassword),
          role: "parent",
          xp: 0,
          coins: 0,
          badges: 0,
          aiDailyLimit: 10,
          aiLastResetDate: today,
        },
        select: { id: true, name: true, email: true },
      });
    }

    const student = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        issuedPasswordEncrypted: encryptIssuedPassword(plainPassword),
        role: "student",
        xp: 50,
        coins: 100,
        badges: 1,
        linkCode,
        plan,
        aiDailyLimit: plan === "extended" ? 30 : 5,
        aiLastResetDate: today,
        groupId: targetGroup?.id ?? null,
        parentId: parentRecord?.id ?? null,
      },
    });

    await tx.homework.create({
      data: {
        lessonNumber: 1,
        title: "Собери промпт из 4 блоков для своей идеи сайта",
        status: "todo",
        xp: 100,
        coinsReward: 40,
        studentId: student.id,
      },
    });

    await tx.activityLog.create({
      data: {
        userId: student.id,
        text: "Преподаватель выдал аккаунт @codium.school и зачислил ученика в группу (+50 XP)",
        xpDelta: 50,
        coinsDelta: 100,
      },
    });

    if (leadId) {
      await tx.trialLead.updateMany({
        where: { id: leadId },
        data: { status: "enrolled" },
      });
    }

    return { student, parentRecord };
  });

  return NextResponse.json({
    student: {
      id: result.student.id,
      name: result.student.name,
      email: result.student.email,
      linkCode: result.student.linkCode,
      groupId: result.student.groupId,
    },
    credentials: {
      mode,
      name: result.student.name,
      email: result.student.email,
      password: plainPassword,
      linkCode,
      groupName: targetGroup?.name ?? "Без группы",
      plan,
      parentAccount: result.parentRecord
        ? {
            name: result.parentRecord.name,
            email: result.parentRecord.email,
            password: plainParentPassword,
          }
        : undefined,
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
  const targetUserId = String(body?.userId ?? body?.studentId ?? "");
  const action = String(body?.action ?? "change_group");

  if (!targetUserId) {
    return NextResponse.json(
      { error: "Укажите userId или studentId" },
      { status: 400 }
    );
  }

  if (action === "reset_password") {
    const targetUser = await prisma.user.findFirst({
      where: { id: targetUserId, role: { in: ["student", "parent"] } },
    });
    if (!targetUser) {
      return NextResponse.json(
        { error: "Аккаунт ученика или родителя не найден" },
        { status: 404 }
      );
    }

    const rawCustomPass = String(body?.password ?? "").trim();
    if (rawCustomPass) {
      const err = validatePasswordStrength(rawCustomPass);
      if (err) return NextResponse.json({ error: err }, { status: 400 });
    }

    const newPassword = rawCustomPass || generateSecurePassword(12);
    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
    await prisma.user.update({
      where: { id: targetUser.id },
      data: {
        passwordHash,
        issuedPasswordEncrypted: encryptIssuedPassword(newPassword),
        tokenVersion: { increment: 1 },
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
    return NextResponse.json({
      ok: true,
      id: targetUser.id,
      role: targetUser.role,
      email: targetUser.email,
      name: targetUser.name,
      password: newPassword,
    });
  }

  const student = await prisma.user.findFirst({
    where: { id: targetUserId, role: "student" },
  });
  if (!student) {
    return NextResponse.json({ error: "Ученик не найден" }, { status: 404 });
  }

  if (action === "unlink_parent") {
    const newLinkCode = generateSecureLinkCode();
    await prisma.user.update({
      where: { id: student.id },
      data: { parentId: null, linkCode: newLinkCode },
    });
    return NextResponse.json({
      ok: true,
      linkCode: newLinkCode,
      message: "Привязка родителя сброшена, выпущен новый код.",
    });
  }

  const groupId = body?.groupId ? String(body.groupId) : null;
  if (groupId) {
    const group = await prisma.group.findUnique({ where: { id: groupId } });
    if (!group) {
      return NextResponse.json({ error: "Группа не найдена" }, { status: 404 });
    }
  }

  const updated = await prisma.user.update({
    where: { id: student.id },
    data: { groupId },
    select: { id: true, groupId: true },
  });

  return NextResponse.json({ student: updated });
}
