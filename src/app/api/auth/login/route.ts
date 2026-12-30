import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import {
  getHomePathForRole,
  setSessionCookie,
  type UserRole,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

// Precomputed valid bcrypt hash used to equalize response timing when email is not found
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO9c1V7g3B2Z9f8Z0l6pP2Q8uC2X6y5iW";
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 25, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Слишком много попыток входа. Попробуйте через ${Math.ceil(
            ipLimit.retryAfterSec / 60
          )} мин.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || !password || email.length > 200 || password.length > 128) {
      return NextResponse.json(
        { error: "Введите корректный email и пароль" },
        { status: 400 }
      );
    }

    const emailLimit = checkRateLimit(
      `login:email:${email}`,
      12,
      15 * 60 * 1000
    );
    if (!emailLimit.allowed) {
      return NextResponse.json(
        {
          error: `Слишком много запросов для этого аккаунта. Подождите ${Math.ceil(
            emailLimit.retryAfterSec / 60
          )} мин.`,
        },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
      return NextResponse.json(
        { error: "Неверный email или пароль" },
        { status: 401 }
      );
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      const minsLeft = Math.max(
        1,
        Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60000)
      );
      return NextResponse.json(
        {
          error: `Аккаунт временно заблокирован после неудачных попыток входа. Попробуйте через ${minsLeft} мин.`,
        },
        { status: 423 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      const nextFailures = user.failedLoginAttempts + 1;
      const shouldLock = nextFailures >= MAX_FAILED_ATTEMPTS;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : nextFailures,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_MS) : null,
        },
      });
      return NextResponse.json(
        {
          error: shouldLock
            ? "Слишком много неверных паролей. Вход в аккаунт заблокирован на 15 минут."
            : "Неверный email или пароль",
        },
        { status: shouldLock ? 423 : 401 }
      );
    }

    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
    }

    const role = user.role as UserRole;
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
        xp: user.xp,
        coins: user.coins,
      },
      redirectTo: getHomePathForRole(role),
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Ошибка сервера при входе" },
      { status: 500 }
    );
  }
}
