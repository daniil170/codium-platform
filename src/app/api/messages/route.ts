import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { callGemini, checkChildSafety } from "@/lib/ai";
import { publishRealtimeEvent } from "@/lib/realtime";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const threads = await prisma.chatThread.findMany({
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return NextResponse.json({
    threads: threads.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      role: t.role,
      online: t.online,
      unread: 0,
      messages: t.messages.map((m) => ({
        id: m.id,
        sender: m.userId === user.id ? ("me" as const) : ("other" as const),
        author: m.userId === user.id ? "Вы" : m.authorName,
        text: m.text,
        time: new Date(m.createdAt).toLocaleTimeString("ru-RU", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const threadId = String(body?.threadId ?? "");
  const text = String(body?.text ?? "").trim();

  if (!threadId || !text) {
    return NextResponse.json(
      { error: "Выберите чат и введите сообщение" },
      { status: 400 }
    );
  }

  const thread = await prisma.chatThread.findUnique({
    where: { id: threadId },
  });
  if (!thread) {
    return NextResponse.json({ error: "Чат не найден" }, { status: 404 });
  }

  const createdMsg = await prisma.chatMessage.create({
    data: {
      threadId: thread.id,
      userId: user.id,
      senderType: "user",
      authorName: user.name,
      text,
    },
  });

  let botReply = null;
  if (thread.slug === "codibot") {
    const safety = checkChildSafety(text);
    let replyText = safety.safe
      ? null
      : safety.reason ?? "Давай без личных данных!";

    if (!replyText) {
      const gemini = await callGemini({
        systemInstruction:
          "Ты Коди-бот — дружелюбный сократический наставник для детей 8–10 лет. Не давай готовый код, отвечай в 2–3 коротких предложениях и задай наводящий вопрос.",
        prompt: text,
      });
      replyText =
        gemini ??
        "Отличная мысль! Попробуй сформулировать это в 4 блоках: Роль, Задача, Стиль, Формат. С какого блока начнём?";
    }

    botReply = await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        senderType: "bot",
        authorName: "Коди-бот",
        text: replyText,
      },
    });
  }

  publishRealtimeEvent("messages");

  return NextResponse.json({
    message: createdMsg,
    botReply,
  });
}
