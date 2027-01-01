import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { callGemini, checkChildSafety } from "@/lib/ai";
import { publishRealtimeEvent } from "@/lib/realtime";
import { sendPushToUsers } from "@/lib/push";
import { checkRateLimit } from "@/lib/security";

async function ensureThread({
  slug,
  kind,
  name,
  role,
  groupId,
  participantAId,
  participantBId,
}: {
  slug: string;
  kind: "group" | "dm" | "bot";
  name: string;
  role: string;
  groupId?: string | null;
  participantAId?: string | null;
  participantBId?: string | null;
}) {
  return prisma.chatThread.upsert({
    where: { slug },
    update: {},
    create: {
      slug,
      kind,
      name,
      role,
      online: true,
      groupId: groupId ?? null,
      participantAId: participantAId ?? null,
      participantBId: participantBId ?? null,
    },
  });
}

function dmSlug(a: string, b: string): [string, string, string] {
  const [first, second] = [a, b].sort();
  return [`dm:${first}:${second}`, first, second];
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  // Ensure appropriate private, group, and bot threads exist for the current user
  if (user.role === "student") {
    if (user.group) {
      await ensureThread({
        slug: `group:${user.group.id}`,
        kind: "group",
        name: user.group.name,
        role: "Чат группы",
        groupId: user.group.id,
      });
    }

    const teachers = await prisma.user.findMany({
      where: { role: "teacher" },
      select: { id: true, name: true },
      orderBy: { createdAt: "asc" },
    });
    for (const teacher of teachers) {
      const [slug, a, b] = dmSlug(user.id, teacher.id);
      await ensureThread({
        slug,
        kind: "dm",
        name: `${teacher.name} (Преподаватель)`,
        role: "Личный чат 1-на-1",
        participantAId: a,
        participantBId: b,
      });
    }

    await ensureThread({
      slug: `bot:${user.id}`,
      kind: "bot",
      name: "Коди-бот",
      role: "Личный AI-наставник",
      participantAId: user.id,
    });
  } else if (user.role === "parent") {
    const teachers = await prisma.user.findMany({
      where: { role: "teacher" },
      select: { id: true, name: true },
      orderBy: { createdAt: "asc" },
    });
    for (const teacher of teachers) {
      const [slug, a, b] = dmSlug(user.id, teacher.id);
      await ensureThread({
        slug,
        kind: "dm",
        name: `${teacher.name} (Преподаватель)`,
        role: "Личный чат родителя и учителя",
        participantAId: a,
        participantBId: b,
      });
    }
  } else if (user.role === "teacher") {
    const [groups, peers] = await Promise.all([
      prisma.group.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.user.findMany({
        where: { role: { in: ["student", "parent"] } },
        select: { id: true, name: true, role: true },
      }),
    ]);

    for (const g of groups) {
      await ensureThread({
        slug: `group:${g.id}`,
        kind: "group",
        name: g.name,
        role: "Чат группы",
        groupId: g.id,
      });
    }

    for (const p of peers) {
      const [slug, a, b] = dmSlug(user.id, p.id);
      await ensureThread({
        slug,
        kind: "dm",
        name: p.name,
        role: p.role === "parent" ? "Родитель · 1-на-1" : "Ученик · 1-на-1",
        participantAId: a,
        participantBId: b,
      });
    }

    await ensureThread({
      slug: `bot:${user.id}`,
      kind: "bot",
      name: "Коди-бот",
      role: "Личный AI-ассистент",
      participantAId: user.id,
    });
  }

  // Query only threads the user is authorized to view
  const threads = await prisma.chatThread.findMany({
    where:
      user.role === "teacher"
        ? {
            OR: [
              { kind: "group" },
              { participantAId: user.id },
              { participantBId: user.id },
            ],
          }
        : {
            OR: [
              ...(user.groupId
                ? [{ kind: "group", groupId: user.groupId }]
                : []),
              { participantAId: user.id },
              { participantBId: user.id },
            ],
          },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ kind: "asc" }, { name: "asc" }],
  });

  // Format DM display name from the viewer's perspective
  const peerIds = new Set<string>();
  for (const t of threads) {
    if (t.kind === "dm") {
      if (t.participantAId && t.participantAId !== user.id)
        peerIds.add(t.participantAId);
      if (t.participantBId && t.participantBId !== user.id)
        peerIds.add(t.participantBId);
    }
  }
  const peers = peerIds.size
    ? await prisma.user.findMany({
        where: { id: { in: Array.from(peerIds) } },
        select: { id: true, name: true, role: true },
      })
    : [];
  const peerMap = new Map(peers.map((p) => [p.id, p]));

  return NextResponse.json({
    threads: threads.map((t) => {
      let displayName = t.name;
      let displayRole = t.role;
      if (t.kind === "dm") {
        const otherId =
          t.participantAId === user.id ? t.participantBId : t.participantAId;
        const other = otherId ? peerMap.get(otherId) : null;
        if (other) {
          displayName = other.name;
          displayRole =
            other.role === "teacher"
              ? "Преподаватель · 1-на-1"
              : other.role === "parent"
              ? "Родитель · 1-на-1"
              : "Ученик · 1-на-1";
        }
      }
      return {
        id: t.id,
        slug: t.slug,
        kind: t.kind,
        name: displayName,
        role: displayRole,
        online: t.online,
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
      };
    }),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const rate = checkRateLimit(`msg:${user.id}`, 30, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Слишком частая отправка сообщений. Подождите минуту." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const threadId = String(body?.threadId ?? "");
  const text = String(body?.text ?? "").trim().slice(0, 2000);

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

  const allowed =
    (thread.kind === "group" &&
      (user.role === "teacher" || thread.groupId === user.groupId)) ||
    thread.participantAId === user.id ||
    thread.participantBId === user.id;

  if (!allowed) {
    return NextResponse.json({ error: "Нет доступа к чату" }, { status: 403 });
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
  if (thread.kind === "bot") {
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

  publishRealtimeEvent("messages", thread.id);

  // Send Web Push notification to recipient(s)
  if (thread.kind === "dm") {
    const recipientId =
      thread.participantAId === user.id
        ? thread.participantBId
        : thread.participantAId;
    if (recipientId) {
      await sendPushToUsers([recipientId], {
        title: `Сообщение от ${user.name}`,
        body: text.slice(0, 120),
        url: "/app/messages",
        tag: `msg-${thread.id}`,
      });
    }
  } else if (thread.kind === "group" && thread.groupId) {
    const groupRecipients = await prisma.user.findMany({
      where: {
        id: { not: user.id },
        OR: [{ groupId: thread.groupId }, { role: "teacher" }],
      },
      select: { id: true },
    });
    await sendPushToUsers(
      groupRecipients.map((u) => u.id),
      {
        title: `${thread.name}: ${user.name}`,
        body: text.slice(0, 120),
        url: "/app/messages",
        tag: `msg-${thread.id}`,
      }
    );
  }

  return NextResponse.json({
    message: createdMsg,
    botReply,
  });
}
