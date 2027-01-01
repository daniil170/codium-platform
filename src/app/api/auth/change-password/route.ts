import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  getCurrentUser,
  setSessionCookie,
  type UserRole,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  BCRYPT_COST,
  checkRateLimit,
  encryptIssuedPassword,
  validatePasswordStrength,
} from "@/lib/security";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const rate = checkRateLimit(`chpass:${user.id}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Слишком много попыток смены пароля. Подождите 15 минут." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const currentPassword = String(body?.currentPassword ?? "");
  const newPassword = String(body?.newPassword ?? "");

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { error: "Укажите текущий и новый пароль" },
      { status: 400 }
    );
  }

  const currentValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!currentValid) {
    return NextResponse.json(
      { error: "Текущий пароль указан неверно" },
      { status: 401 }
    );
  }

  if (currentPassword === newPassword) {
    return NextResponse.json(
      { error: "Новый пароль должен отличаться от текущего" },
      { status: 400 }
    );
  }

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    return NextResponse.json({ error: strengthError }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      issuedPasswordEncrypted:
        user.role === "teacher" ? null : encryptIssuedPassword(newPassword),
      tokenVersion: { increment: 1 },
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      tokenVersion: true,
    },
  });

  await setSessionCookie({
    userId: updated.id,
    role: updated.role as UserRole,
    email: updated.email,
    name: updated.name,
    tokenVersion: updated.tokenVersion,
  });

  return NextResponse.json({
    ok: true,
    message: "Пароль успешно обновлён, все старые сессии завершены.",
  });
}
