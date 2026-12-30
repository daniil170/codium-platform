import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./prisma";
import { ensureSeeded } from "./seed";

export type UserRole = "student" | "teacher" | "parent";

const COOKIE_NAME = "codium_session";

const globalForAuth = globalThis as unknown as {
  codiumEphemeralSecret?: string;
};

function getJwtSecret(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) {
    return new TextEncoder().encode(envSecret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET must be set to a random string of at least 32 characters in production."
    );
  }
  if (!globalForAuth.codiumEphemeralSecret) {
    globalForAuth.codiumEphemeralSecret = crypto.randomBytes(32).toString("hex");
  }
  return new TextEncoder().encode(globalForAuth.codiumEphemeralSecret);
}

export interface SessionPayload {
  userId: string;
  role: UserRole;
  email: string;
  name: string;
  tokenVersion: number;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    if (!payload.userId || !payload.role) return null;
    const role = String(payload.role);
    if (role !== "student" && role !== "teacher" && role !== "parent") {
      return null;
    }
    return {
      userId: String(payload.userId),
      role: role as UserRole,
      email: String(payload.email ?? ""),
      name: String(payload.name ?? ""),
      tokenVersion: Number(payload.tokenVersion ?? 0),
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
    secure:
      process.env.COOKIE_SECURE === "true" ||
      (process.env.NODE_ENV === "production" &&
        process.env.COOKIE_SECURE !== "false"),
    maxAge: 60 * 60 * 24 * 7,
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
  if (user.tokenVersion !== session.tokenVersion) {
    return null;
  }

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
