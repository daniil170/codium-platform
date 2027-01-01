import { NextResponse } from "next/server";
import { getCurrentUser, getHomePathForRole, type UserRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getVapidConfig, sendPushToUsers } from "@/lib/push";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Необходима авторизация" },
      { status: 401 }
    );
  }

  const [vapid, subscribedCount] = await Promise.all([
    getVapidConfig(),
    prisma.pushSubscription.count({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({
    publicKey: vapid.publicKey,
    subscribedCount,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Необходима авторизация" },
      { status: 401 }
    );
  }

  const body = await req.json();

  if (body?.action === "test") {
    const result = await sendPushToUsers([user.id], {
      title: "Codium School",
      body: `Привет, ${user.name}! Уведомления на этом устройстве работают отлично.`,
      url: getHomePathForRole(user.role as UserRole),
      tag: "codium-test",
    });
    return NextResponse.json({ ok: true, ...result });
  }

  const endpoint = String(body?.endpoint ?? "").trim();
  const p256dh = String(body?.keys?.p256dh ?? "").trim();
  const auth = String(body?.keys?.auth ?? "").trim();
  const userAgent = req.headers.get("user-agent")?.slice(0, 240) ?? null;

  if (
    !endpoint ||
    !endpoint.startsWith("https://") ||
    !p256dh ||
    !auth ||
    endpoint.length > 1000
  ) {
    return NextResponse.json(
      { error: "Некорректные данные push-подписки" },
      { status: 400 }
    );
  }

  await prisma.pushSubscription.upsert({
    where: { endpoint },
    update: {
      userId: user.id,
      p256dh,
      auth,
      userAgent,
    },
    create: {
      userId: user.id,
      endpoint,
      p256dh,
      auth,
      userAgent,
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Необходима авторизация" },
      { status: 401 }
    );
  }

  let endpoint = "";
  try {
    const body = await req.json();
    endpoint = String(body?.endpoint ?? "").trim();
  } catch {
    endpoint = "";
  }

  if (endpoint) {
    await prisma.pushSubscription.deleteMany({
      where: { endpoint, userId: user.id },
    });
  } else {
    await prisma.pushSubscription.deleteMany({
      where: { userId: user.id },
    });
  }

  return NextResponse.json({ ok: true });
}
