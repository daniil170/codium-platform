import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { callGemini, checkChildSafety } from "@/lib/ai";

const SOCRATIC_ROLES: Record<string, string> = {
  prompt: "Тренер по промптам",
  code: "Помощник по коду",
  school: "Школьный помощник",
};

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const message = String(body?.message ?? "").trim();
  const modeKey = String(body?.mode ?? "code");
  const modeLabel = SOCRATIC_ROLES[modeKey] ?? SOCRATIC_ROLES.code;

  if (!message) {
    return NextResponse.json({ error: "Введите вопрос" }, { status: 400 });
  }

  const safety = checkChildSafety(message);
  if (!safety.safe) {
    return NextResponse.json({ reply: safety.reason, blocked: true });
  }

  if (user.aiRequestsToday >= user.aiDailyLimit) {
    return NextResponse.json(
      {
        error:
          "Дневной лимит Коди-бота исчерпан. Загляни в Магазин за дополнительными запросами!",
      },
      { status: 429 }
    );
  }

  const systemInstruction = `Ты Коди-бот — дружелюбный AI-наставник для детей 8–10 лет в роли «${modeLabel}».
Правила:
1. Отвечай коротко (2–4 простых предложения), тепло и понятно ребёнку.
2. СТРОГО ЗАПРЕЩЕНО отдавать готовый код или готовый ответ целиком.
3. Вместо готового решения объясни идею простым языком, дай маленькую подсказку и задай один наводящий вопрос.`;

  const geminiReply = await callGemini({
    systemInstruction,
    prompt: message,
  });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { aiRequestsToday: { increment: 1 } },
    select: { aiRequestsToday: true, aiDailyLimit: true },
  });

  let fallbackReply =
    "Отличный вопрос! Я не отдаю готовый ответ, чтобы ты сам стал автором. Какой первый маленький шаг можно сделать прямо сейчас?";
  const lower = message.toLowerCase();
  if (lower.includes("кноп") || lower.includes("button") || lower.includes("клик")) {
    fallbackReply =
      "Чтобы кнопка реагировала на нажатие, в HTML ей добавляют событие onclick. Как думаешь, что должно произойти на экране сразу после клика?";
  } else if (lower.includes("промпт") || lower.includes("идея")) {
    fallbackReply =
      "Попробуй разбить идею на 4 блока: кто отвечает (Роль), что сделать (Задача), как объяснить (Стиль) и в каком виде показать (Формат). Какую Роль выберешь первой?";
  } else if (lower.includes("цвет") || lower.includes("фон") || lower.includes("css")) {
    fallbackReply =
      "За цвета в веб-страницах отвечает CSS-свойство color (для текста) или background (для фона). Какой цвет подойдёт твоему проекту лучше всего?";
  }

  return NextResponse.json({
    reply: geminiReply ?? fallbackReply,
    mode: geminiReply ? "gemini" : "demo",
    used: updated.aiRequestsToday,
    limit: updated.aiDailyLimit,
  });
}
