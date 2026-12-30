import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publishRealtimeEvent } from "@/lib/realtime";
import { checkRateLimit, isSafeHttpUrl } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const [room, completedLessons, settings] = await Promise.all([
    prisma.callRoom.findFirst({
      include: {
        messages: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.lesson.findMany({
      where: { status: "completed" },
      orderBy: { number: "asc" },
    }),
    prisma.systemSetting.findMany({
      where: { key: { in: ["call_sim_speaking", "call_sim_hand"] } },
    }),
  ]);

  const settingsMap = Object.fromEntries(
    settings.map((s) => [s.key, s.value])
  );

  return NextResponse.json({
    room,
    recordings: completedLessons,
    simSpeaking: settingsMap.call_sim_speaking === "true",
    simHand: settingsMap.call_sim_hand === "true",
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const rate = checkRateLimit(`callmsg:${user.id}`, 25, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Слишком частые сообщения в чате урока." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const roomId = String(body?.roomId ?? "");
  const text = String(body?.text ?? "").trim().slice(0, 1000);

  if (!roomId || !text) {
    return NextResponse.json({ error: "Введите сообщение" }, { status: 400 });
  }

  const existingRoom = await prisma.callRoom.findUnique({
    where: { id: roomId },
    select: { id: true },
  });
  if (!existingRoom) {
    return NextResponse.json({ error: "Комната не найдена" }, { status: 404 });
  }

  const msg = await prisma.callMessage.create({
    data: {
      roomId: existingRoom.id,
      authorName: user.name,
      text,
    },
  });

  publishRealtimeEvent("calls");

  return NextResponse.json({ message: msg });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Обновлять ссылку может только преподаватель" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const roomId = String(body?.roomId ?? "");
  const zoomUrl = String(body?.zoomUrl ?? "").trim();

  if (!roomId) {
    return NextResponse.json({ error: "Укажите roomId" }, { status: 400 });
  }
  if (zoomUrl && !isSafeHttpUrl(zoomUrl)) {
    return NextResponse.json(
      { error: "Ссылка должна начинаться с https:// или http://" },
      { status: 400 }
    );
  }

  const room = await prisma.callRoom.update({
    where: { id: roomId },
    data: { zoomUrl: zoomUrl || null },
  });

  publishRealtimeEvent("calls");

  return NextResponse.json({ room });
}
