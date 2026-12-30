import { NextResponse } from "next/server";
import { getCurrentUser, setSessionCookie, type UserRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resetDatabase } from "@/lib/seed";
import { publishRealtimeEvent } from "@/lib/realtime";

function isLocalEmulatorsEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ENABLE_LOCAL_EMULATORS === "true"
  );
}

export async function GET() {
  if (!isLocalEmulatorsEnabled()) {
    return NextResponse.json(
      { error: "Локальные эмуляторы отключены в production" },
      { status: 403 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const [
    usersCount,
    lessonsCount,
    homeworksCount,
    messagesCount,
    settings,
    threads,
    students,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.lesson.count(),
    prisma.homework.count(),
    prisma.chatMessage.count(),
    prisma.systemSetting.findMany(),
    prisma.chatThread.findMany({ select: { id: true, slug: true, name: true } }),
    prisma.user.findMany({
      where: { role: "student" },
      select: {
        id: true,
        name: true,
        email: true,
        xp: true,
        coins: true,
        plan: true,
        aiRequestsToday: true,
        aiDailyLimit: true,
      },
      orderBy: { xp: "desc" },
    }),
  ]);

  const settingsMap = Object.fromEntries(
    settings.map((s) => [s.key, s.value])
  );

  return NextResponse.json({
    enabled: true,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    aiForceDemo: settingsMap.ai_force_demo === "true",
    callSimSpeaking: settingsMap.call_sim_speaking === "true",
    callSimHand: settingsMap.call_sim_hand === "true",
    counts: {
      users: usersCount,
      lessons: lessonsCount,
      homeworks: homeworksCount,
      messages: messagesCount,
    },
    currentUser: {
      id: user.id,
      name: user.name,
      role: user.role,
      xp: user.xp,
      coins: user.coins,
      plan: user.plan,
      aiRequestsToday: user.aiRequestsToday,
      aiDailyLimit: user.aiDailyLimit,
    },
    threads,
    students,
  });
}

export async function POST(req: Request) {
  if (!isLocalEmulatorsEnabled()) {
    return NextResponse.json(
      { error: "Локальные эмуляторы отключены в production" },
      { status: 403 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const action = String(body?.action ?? "");

  if (action === "reset_db") {
    await resetDatabase();
    const reseeded =
      (await prisma.user.findUnique({ where: { email: user.email } })) ??
      (await prisma.user.findUnique({
        where: { email: "student@codium.school" },
      }));
    if (reseeded) {
      await setSessionCookie({
        userId: reseeded.id,
        role: reseeded.role as UserRole,
        email: reseeded.email,
        name: reseeded.name,
      });
    }
    return NextResponse.json({
      ok: true,
      message: "База данных SQLite сброшена и заполнена стартовыми данными!",
    });
  }

  if (action === "grant_rewards") {
    const targetId =
      String(body?.studentId ?? "") ||
      (user.role === "student"
        ? user.id
        : (
            await prisma.user.findFirst({
              where: { role: "student" },
              select: { id: true },
            })
          )?.id ?? user.id);

    const xp = Number(body?.xp ?? 100);
    const coins = Number(body?.coins ?? 100);

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: {
        xp: { increment: xp },
        coins: { increment: coins },
      },
      select: { name: true, xp: true, coins: true },
    });

    await prisma.activityLog.create({
      data: {
        userId: targetId,
        text: `[Эмулятор] Начислено +${xp} XP и +${coins} CC`,
        xpDelta: xp,
        coinsDelta: coins,
      },
    });

    return NextResponse.json({
      ok: true,
      message: `Начислено +${xp} XP и +${coins} CC для ${updated.name}`,
    });
  }

  if (action === "set_ai_usage") {
    const mode = String(body?.mode ?? "reset"); // "reset" | "exhaust"
    const targetStudent =
      user.role === "student"
        ? user
        : await prisma.user.findFirst({ where: { role: "student" } });
    if (!targetStudent) {
      return NextResponse.json({ error: "Ученик не найден" }, { status: 404 });
    }

    const nextCount = mode === "exhaust" ? targetStudent.aiDailyLimit : 0;
    await prisma.user.update({
      where: { id: targetStudent.id },
      data: { aiRequestsToday: nextCount },
    });

    return NextResponse.json({
      ok: true,
      message:
        mode === "exhaust"
          ? `Лимит AI исчерпан (${nextCount}/${targetStudent.aiDailyLimit}) — можно проверять ошибку 429`
          : `Дневной счётчик AI сброшен в 0/${targetStudent.aiDailyLimit}`,
    });
  }

  if (action === "toggle_ai_demo") {
    const forceDemo = Boolean(body?.forceDemo);
    await prisma.systemSetting.upsert({
      where: { key: "ai_force_demo" },
      update: { value: forceDemo ? "true" : "false" },
      create: { key: "ai_force_demo", value: forceDemo ? "true" : "false" },
    });
    return NextResponse.json({
      ok: true,
      message: forceDemo
        ? "Включён локальный эмулятор ИИ (без обращения к Gemini API)"
        : "Включён живой Gemini API (если задан GEMINI_API_KEY)",
    });
  }

  if (action === "toggle_plan") {
    const targetStudent =
      user.role === "student"
        ? user
        : await prisma.user.findFirst({ where: { role: "student" } });
    if (!targetStudent) {
      return NextResponse.json({ error: "Ученик не найден" }, { status: 404 });
    }

    const nextPlan = targetStudent.plan === "extended" ? "basic" : "extended";
    const nextLimit = nextPlan === "extended" ? 30 : 5;
    await prisma.user.update({
      where: { id: targetStudent.id },
      data: { plan: nextPlan, aiDailyLimit: nextLimit },
    });

    return NextResponse.json({
      ok: true,
      message: `Тариф ${targetStudent.name} переключён на «${
        nextPlan === "extended" ? "Расширенный (30 AI/день)" : "Базовый (5 AI/день)"
      }»`,
    });
  }

  if (action === "simulate_chat") {
    const slug = String(body?.slug ?? "group");
    const authorName = String(body?.authorName ?? "София Р.");
    const text = String(
      body?.text ?? "Привет! Смотрите, какую крутую кнопку я сделала в редакторе!"
    ).trim();

    const thread =
      (await prisma.chatThread.findUnique({ where: { slug } })) ??
      (await prisma.chatThread.findFirst({ where: { kind: slug } }));
    if (!thread) {
      return NextResponse.json(
        { error: "Чат не найден (создайте группу или откройте Мессенджер)" },
        { status: 404 }
      );
    }

    await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        senderType: "user",
        authorName,
        text,
      },
    });

    publishRealtimeEvent("messages");

    return NextResponse.json({
      ok: true,
      message: `Сообщение от ${authorName} отправлено в чат «${thread.name}»`,
    });
  }

  if (action === "simulate_call") {
    const subAction = String(body?.subAction ?? "message"); // "message" | "toggle_speaking" | "toggle_hand"

    if (subAction === "toggle_speaking" || subAction === "toggle_hand") {
      const key =
        subAction === "toggle_speaking" ? "call_sim_speaking" : "call_sim_hand";
      const current = await prisma.systemSetting.findUnique({ where: { key } });
      const next = current?.value === "true" ? "false" : "true";
      await prisma.systemSetting.upsert({
        where: { key },
        update: { value: next },
        create: { key, value: next },
      });
      publishRealtimeEvent("calls");
      return NextResponse.json({
        ok: true,
        message:
          subAction === "toggle_speaking"
            ? `Эмулятор речи участников в звонке: ${next === "true" ? "ВКЛ" : "ВЫКЛ"}`
            : `Эмулятор поднятой руки Софии Р.: ${next === "true" ? "ВКЛ" : "ВЫКЛ"}`,
      });
    }

    const room = await prisma.callRoom.findFirst();
    if (!room) {
      return NextResponse.json({ error: "Комната звонка не найдена" }, { status: 404 });
    }

    const authorName = String(body?.authorName ?? "Даниил Ивакин");
    const text = String(
      body?.text ?? "Ребята, открываем вкладку Редактор кода и проверяем свои кнопки!"
    );
    await prisma.callMessage.create({
      data: { roomId: room.id, authorName, text },
    });

    publishRealtimeEvent("calls");

    return NextResponse.json({
      ok: true,
      message: `Сообщение от ${authorName} добавлено в чат видеокомнаты`,
    });
  }

  if (action === "simulate_homework") {
    const student =
      user.role === "student"
        ? user
        : await prisma.user.findFirst({ where: { role: "student" } });
    if (!student) {
      return NextResponse.json({ error: "Ученик не найден" }, { status: 404 });
    }

    const hw = await prisma.homework.create({
      data: {
        lessonNumber: 2,
        title: "[Эмулятор] Создай интерактивную карточку робота",
        status: "review",
        xp: 100,
        coinsReward: 40,
        submissionText:
          "Роль: разработчик игр. Сделал карточку робота с кнопкой приветствия.",
        submissionCode: `<button onclick="alert('Бип-буп!')">Запустить робота</button>`,
        studentId: student.id,
      },
    });

    return NextResponse.json({
      ok: true,
      message: `Создана сданная домашка (${hw.id}) от ${student.name} — можно проверять в кабинете преподавателя!`,
    });
  }

  return NextResponse.json({ error: "Неизвестное действие" }, { status: 400 });
}
