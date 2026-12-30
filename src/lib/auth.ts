import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./prisma";
import { ensureSeeded } from "./seed";

export type UserRole = "student" | "teacher" | "parent";

const COOKIE_NAME = "codium_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "codium-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  role: UserRole;
  email: string;
  name: string;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.role) return null;
    return {
      userId: String(payload.userId),
      role: payload.role as UserRole,
      email: String(payload.email ?? ""),
      name: String(payload.name ?? ""),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  await ensureSeeded();
  const session = await getSessionPayload();
  if (!session) return null;

  const includeRelations = {
    group: true,
    purchases: {
      include: { item: { select: { title: true } } },
    },
    children: {
      select: {
        id: true,
        name: true,
        email: true,
        xp: true,
        coins: true,
        badges: true,
        plan: true,
        aiRequestsToday: true,
        aiDailyLimit: true,
        linkCode: true,
        group: true,
      },
    },
  };

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: includeRelations,
  });

  if (!user) return null;

  // Reset daily AI counter if date changed
  const today = new Date().toISOString().slice(0, 10);
  if (user.aiLastResetDate !== today) {
    return prisma.user.update({
      where: { id: user.id },
      data: { aiRequestsToday: 0, aiLastResetDate: today },
      include: includeRelations,
    });
  }

  return user;
}

export function getHomePathForRole(role: UserRole): string {
  if (role === "teacher") return "/app/teacher";
  if (role === "parent") return "/app/parent";
  return "/app";
}
