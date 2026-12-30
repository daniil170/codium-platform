import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import {
  getHomePathForRole,
  setSessionCookie,
  type UserRole,
} from "@/lib/auth";
import {
  BCRYPT_COST,
  checkRateLimit,
  generateSecureLinkCode,
  getClientIp,
  validatePasswordStrength,
} from "@/lib/security";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const ip = getClientIp(req);
    const rate = checkRateLimit(`register:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Слишком много регистраций. Попробуйте позже." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    const rawRole = String(body?.role ?? "parent");
    const inviteCode = String(body?.inviteCode ?? "").trim().toUpperCase();

    if (rawRole === "teacher") {
      return NextResponse.json(
        { error: "Регистрация преподавателей недоступна публично" },
        { status: 403 }
      );
    }

    const role: UserRole = rawRole === "student" ? "student" : "parent";

    if (name.length < 2 || name.length > 80 || !email.includes("@") || email.length > 200) {
      return NextResponse.json(
        { error: "Укажите корректные имя и email" },
        { status: 400 }
      );
    }

    const passError = validatePasswordStrength(password);
    if (passError) {
      return NextResponse.json({ error: passError }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Пользователь с таким email уже зарегистрирован" },
        { status: 409 }
      );
    }

    let groupId: string | null = null;
    if (role === "student") {
      if (!inviteCode) {
        return NextResponse.json(
          {
            error:
              "Для самостоятельной регистрации ученика нужен код группы от преподавателя.",
          },
          { status: 400 }
        );
      }
      const group = await prisma.group.findUnique({
        where: { inviteCode },
      });
      if (!group) {
        return NextResponse.json(
          { error: "Группа с таким кодом приглашения не найдена" },
          { status: 404 }
        );
      }
      groupId = group.id;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    const today = new Date().toISOString().slice(0, 10);
    const linkCode = role === "student" ? generateSecureLinkCode() : null;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        xp: role === "student" ? 50 : 0,
        coins: role === "student" ? 100 : 0,
        badges: role === "student" ? 1 : 0,
        linkCode,
        groupId,
        aiDailyLimit: 30,
        aiLastResetDate: today,
      },
    });

    if (role === "student") {
      await prisma.homework.create({
        data: {
          lessonNumber: 1,
          title: "Собери промпт из 4 блоков для своей идеи сайта",
          status: "todo",
          xp: 100,
          coinsReward: 40,
          studentId: user.id,
        },
      });
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          text: "Добро пожаловать в Codium! Начислен стартовый бонус (+50 XP)",
          xpDelta: 50,
          coinsDelta: 100,
        },
      });
    }

    await setSessionCookie({
      userId: user.id,
      role,
      email: user.email,
      name: user.name,
      tokenVersion: user.tokenVersion,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role,
      },
      redirectTo: getHomePathForRole(role),
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Ошибка сервера при регистрации" },
      { status: 500 }
    );
  }
}
