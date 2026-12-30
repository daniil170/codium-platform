import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { callGemini, checkChildSafety } from "@/lib/ai";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const roleBlock = String(body?.role ?? "").trim();
  const taskBlock = String(body?.task ?? "").trim();
  const styleBlock = String(body?.style ?? "").trim();
  const formatBlock = String(body?.format ?? "").trim();

  const fullPrompt = [
    roleBlock && `Роль: ${roleBlock}`,
    taskBlock && `Задача: ${taskBlock}`,
    styleBlock && `Стиль: ${styleBlock}`,
    formatBlock && `Формат: ${formatBlock}`,
  ]
    .filter(Boolean)
    .join("\n");

  if (!taskBlock) {
    return NextResponse.json(
      { error: "Заполните хотя бы блок «Задача»" },
      { status: 400 }
    );
  }

  const safety = checkChildSafety(fullPrompt);
  if (!safety.safe) {
    return NextResponse.json(
      { error: safety.reason, blocked: true },
      { status: 400 }
    );
  }

  if (user.aiRequestsToday >= user.aiDailyLimit) {
    return NextResponse.json(
      {
        error:
          "Дневной лимит AI-запросов исчерпан. Дополнительные запросы можно купить в магазине за Codium Coins!",
      },
      { status: 429 }
    );
  }

  const systemInstruction =
    "Ты дружелюбная нейросеть на детской образовательной платформе Codium (8–10 лет). Отвечай безопасно, понятно, позитивно и строго следуй 4 блокам промпта ученика (Роль, Задача, Стиль, Формат). Никакого взрослого контента, насилия и сбора личных данных.";

  const geminiText = await callGemini({
    systemInstruction,
    prompt: fullPrompt,
  });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { aiRequestsToday: { increment: 1 } },
    select: { aiRequestsToday: true, aiDailyLimit: true },
  });

  const fallbackText = [
    `[Демо-режим ИИ · Роль: ${roleBlock || "Наставник"}]`,
    `Выполняю задачу: «${taskBlock}»`,
    `Стиль: ${styleBlock || "простой и понятный"} | Формат: ${formatBlock || "короткий список"}`,
    "",
    "1. Идея: главный герой — любознательный робот Коди, который решает загадки кода.",
    "2. Механика: игрок собирает 4 блока промпта и запускает волшебную кнопку.",
    "3. Финал: за каждое задание открывается новый уровень и бейдж!",
    "",
    "(Подсказка: добавьте GEMINI_API_KEY в .env, чтобы получать живые ответы Gemini 2.5 Flash.)",
  ].join("\n");

  return NextResponse.json({
    output: geminiText ?? fallbackText,
    mode: geminiText ? "gemini" : "demo",
    used: updated.aiRequestsToday,
    limit: updated.aiDailyLimit,
  });
}
