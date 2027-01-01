import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { callGemini, checkChildSafety } from "@/lib/ai";
import { checkRateLimit, getClientIp } from "@/lib/security";
import type { RobotAction } from "@/lib/robot/animations";

interface AssistantPayload {
  answer: string;
  action: RobotAction;
  navigateTo?: string;
  navLabel?: string;
}

function parseGeminiJson(raw: string): AssistantPayload | null {
  try {
    const trimmed = raw.trim();
    const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    const validActions = new Set<RobotAction>([
      "wave",
      "talk",
      "point",
      "celebrate",
      "think",
      "idle",
    ]);
    const action: RobotAction = validActions.has(parsed.action)
      ? parsed.action
      : "talk";
    const answer = String(parsed.answer ?? "").trim();
    if (!answer) return null;
    const navigateTo =
      typeof parsed.navigateTo === "string" && parsed.navigateTo.startsWith("/")
        ? parsed.navigateTo
        : undefined;
    const navLabel =
      typeof parsed.navLabel === "string" ? parsed.navLabel : undefined;
    return { answer, action, navigateTo, navLabel };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const user = await getCurrentUser().catch(() => null);
  const rateKey = user ? `assistant:u:${user.id}` : `assistant:ip:${ip}`;
  const rate = checkRateLimit(rateKey, 25, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        answer: "Слишком много вопросов подряд — давай сделаем паузу на 10 секунд!",
        action: "think",
      },
      { status: 429 }
    );
  }

  const body = await req.json();
  const question = String(body?.question ?? "").trim().slice(0, 600);
  const currentPath = String(body?.currentPath ?? "/").slice(0, 120);

  if (!question) {
    return NextResponse.json(
      { answer: "Напиши вопрос — я всё подскажу!", action: "wave" },
      { status: 400 }
    );
  }

  const lower = question.toLowerCase();

  // Safety check for non-teacher users (students, parents, guests)
  if (!user || user.role !== "teacher") {
    const safety = checkChildSafety(question);
    if (!safety.safe) {
      return NextResponse.json({
        answer: safety.reason ?? "Давай общаться без личных данных!",
        action: "think",
      });
    }
  }

  // 1. GUEST / PUBLIC VISITOR MODE
  if (!user) {
    const geminiRaw = await callGemini({
      systemInstruction: `Ты Коди-Бот — 3D-помощник онлайн-школы ИИ и программирования Codium School для учеников 4–6 классов.
Сейчас запускается полностью бесплатный пробный курс (0 ₸, расчёты школы ведутся в тенге): в конце обучения мы берём только честный фидбек от родителей и учеников, которые там учились.
Отбор на пробный курс проходит по короткому тестированию — в него входит только базовая математика и всё (опыт в коде не нужен).
Требования к участнику: ученик 4–6 класса, его личное согласие, согласие родителей, прохождение базового математического теста и готовность оставить фидбек в конце курса.
Преподаватели: Даниил Ивакин и Адиль.
Отвечай доброжелательно в 2–3 коротких предложениях. Верни JSON вида {"answer":"...","action":"wave|talk|point|celebrate","navigateTo":"/login или /#programs или /#signup (если уместно)","navLabel":"подпись кнопки"}.`,
      prompt: `Страница: ${currentPath}\nВопрос посетителя: ${question}`,
    });

    const parsed = geminiRaw ? parseGeminiJson(geminiRaw) : null;
    if (parsed) return NextResponse.json(parsed);
    if (geminiRaw) {
      return NextResponse.json({ answer: geminiRaw, action: "talk" });
    }

    if (lower.includes("вход") || lower.includes("войти") || lower.includes("логин")) {
      return NextResponse.json({
        answer:
          "Войти в личный кабинет ученика, родителя или преподавателя можно на странице входа.",
        action: "point",
        navigateTo: "/login",
        navLabel: "Открыть вход →",
      });
    }
    if (lower.includes("запис") || lower.includes("пробн") || lower.includes("заяв") || lower.includes("тест") || lower.includes("требов")) {
      return NextResponse.json({
        answer:
          "Пробный курс полностью бесплатный! Нужен ученик 4–6 класса, его согласие, согласие родителей и прохождение теста по базовой математике, а в конце курса — ваш фидбек.",
        action: "point",
        navigateTo: "/#signup",
        navLabel: "К заявке и требованиям →",
      });
    }
    return NextResponse.json({
      answer:
        "Привет! Сейчас у нас открыт полностью бесплатный пробный курс для учеников 4–6 классов: отбор по базовой математике, своя платформа с ИИ и редактором кода, а в конце — только фидбек от родителей и учеников!",
      action: "wave",
      navigateTo: "/#programs",
      navLabel: "Смотреть программу →",
    });
  }

  // 2. TEACHER FULL MANAGER MODE
  if (user.role === "teacher") {
    const [groups, students, lessons, homeworks, leads, callRoom, certificates] =
      await Promise.all([
        prisma.group.findMany({
          include: { _count: { select: { students: true } } },
          orderBy: { createdAt: "asc" },
        }),
        prisma.user.findMany({
          where: { role: "student" },
          include: {
            group: { select: { name: true, schedule: true } },
            homeworks: { select: { lessonNumber: true, title: true, status: true } },
            attendances: { select: { present: true } },
            projects: { select: { title: true } },
          },
          orderBy: { xp: "desc" },
        }),
        prisma.lesson.findMany({ orderBy: { number: "asc" } }),
        prisma.homework.findMany({
          include: { student: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        }),
        prisma.trialLead.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
        prisma.callRoom.findFirst(),
        prisma.certificate.findMany({
          orderBy: { issuedAt: "desc" },
          select: {
            certificateNumber: true,
            studentName: true,
            courseTitle: true,
            issuedDateLabel: true,
          },
        }),
      ]);

    const nextLesson =
      lessons.find((l) => l.status === "upcoming") ?? lessons[0] ?? null;
    const pendingHws = homeworks.filter((h) => h.status === "review");
    const newLeads = leads.filter((l) => l.status === "new");

    const schoolSnapshot = {
      teacher: user.name,
      currentPath,
      groups: groups.map((g) => ({
        name: g.name,
        schedule: g.schedule,
        inviteCode: g.inviteCode,
        studentsCount: g._count.students,
      })),
      nextLesson: nextLesson
        ? {
            number: nextLesson.number,
            module: nextLesson.module,
            title: nextLesson.title,
            date: nextLesson.date,
            summary: nextLesson.summary,
            zoomUrl: nextLesson.zoomUrl,
          }
        : null,
      lessons: lessons.map((l) => ({
        number: l.number,
        module: l.module,
        title: l.title,
        date: l.date,
        status: l.status,
        summary: l.summary,
      })),
      students: students.map((s) => ({
        name: s.name,
        email: s.email,
        group: s.group?.name ?? "Без группы",
        plan: s.plan,
        xp: s.xp,
        coins: s.coins,
        attendancePresent: s.attendances.filter((a) => a.present).length,
        homeworksDone: s.homeworks.filter((h) => h.status === "approved").length,
        homeworksPendingReview: s.homeworks.filter((h) => h.status === "review")
          .length,
        homeworksTodo: s.homeworks.filter((h) => h.status === "todo").length,
        projectsCount: s.projects.length,
        linkCode: s.linkCode,
      })),
      pendingHomeworkReview: pendingHws.map((h) => ({
        student: h.student.name,
        lessonNumber: h.lessonNumber,
        title: h.title,
      })),
      leadsCount: { total: leads.length, newCount: newLeads.length },
      recentLeads: leads.slice(0, 8).map((l) => ({
        parent: l.parentName,
        child: l.childName,
        contact: l.contact,
        plan: l.plan,
        status: l.status,
      })),
      callRoom: callRoom
        ? { title: callRoom.title, zoomUrl: callRoom.zoomUrl }
        : null,
      certificatesIssuedCount: certificates.length,
      certificates: certificates.slice(0, 15),
    };

    const geminiRaw = await callGemini({
      systemInstruction: `Ты Коди-Бот — личный AI-менеджер преподавателя школы Codium School (${user.name}).
У тебя есть полный актуальный срез данных школы: все ученики, группы, расписание, уроки, ДЗ на проверке и заявки.
Отвечай чётко, по делу, на русском языке, опираясь ТОЛЬКО на факты из SCHOOL_DATA. Не выдумывай учеников или уроки, которых нет в данных.
Верни строго JSON без markdown-обёртки:
{"answer":"...","action":"wave|talk|point|celebrate","navigateTo":"/app/lessons или /app/teacher или /app/calls или /app/messages (если уместно)","navLabel":"короткая подпись кнопки"}`,
      prompt: `SCHOOL_DATA:\n${JSON.stringify(schoolSnapshot)}\n\nВопрос преподавателя: ${question}`,
    });

    const parsed = geminiRaw ? parseGeminiJson(geminiRaw) : null;
    if (parsed) return NextResponse.json(parsed);
    if (geminiRaw) {
      return NextResponse.json({ answer: geminiRaw, action: "talk" });
    }

    // Deterministic data-backed fallback for Teacher Manager
    if (
      lower.includes("след") ||
      lower.includes("урок") ||
      lower.includes("во сколько") ||
      lower.includes("расписан") ||
      lower.includes("будет")
    ) {
      if (!nextLesson) {
        return NextResponse.json({
          answer:
            "В программе пока нет ни одного урока. Откройте «Уроки и конспекты», чтобы добавить первый урок!",
          action: "point",
          navigateTo: "/app/lessons",
          navLabel: "Открыть уроки →",
        });
      }
      return NextResponse.json({
        answer: `Следующий урок — Урок ${nextLesson.number}: «${nextLesson.title}» (${nextLesson.module}). Время: ${nextLesson.date}. План: ${nextLesson.summary}`,
        action: "point",
        navigateTo: "/app/lessons",
        navLabel: "К карте уроков →",
      });
    }

    if (lower.includes("дз") || lower.includes("домаш") || lower.includes("провер")) {
      if (pendingHws.length === 0) {
        return NextResponse.json({
          answer: `Сейчас нет домашек на проверке (всего ДЗ в системе: ${homeworks.length}).`,
          action: "celebrate",
          navigateTo: "/app/teacher",
          navLabel: "Открыть дашборд →",
        });
      }
      const preview = pendingHws
        .slice(0, 4)
        .map((h) => `${h.student.name} (Урок ${h.lessonNumber})`)
        .join(", ");
      return NextResponse.json({
        answer: `Ждут проверки ${pendingHws.length} работ: ${preview}. Откройте вкладку «Проверка ДЗ» в дашборде!`,
        action: "point",
        navigateTo: "/app/teacher",
        navLabel: "Проверить ДЗ →",
      });
    }

    if (lower.includes("заяв") || lower.includes("лид")) {
      return NextResponse.json({
        answer: `Всего заявок с лендинга: ${leads.length}, из них новых: ${newLeads.length}.${
          newLeads[0]
            ? ` Последняя: ${newLeads[0].parentName} (ребёнок ${newLeads[0].childName}, ${newLeads[0].contact}).`
            : ""
        }`,
        action: "point",
        navigateTo: "/app/teacher",
        navLabel: "Открыть заявки →",
      });
    }

    if (
      lower.includes("ученик") ||
      lower.includes("студ") ||
      lower.includes("групп") ||
      lower.includes("xp") ||
      lower.includes("кто")
    ) {
      if (students.length === 0) {
        return NextResponse.json({
          answer: `Групп: ${groups.length}, учеников пока 0. Зачислить учеников можно во вкладке «Группы, заявки и ученики».`,
          action: "point",
          navigateTo: "/app/teacher",
          navLabel: "Зачислить ученика →",
        });
      }
      const summaryLines = students
        .slice(0, 6)
        .map(
          (s) =>
            `${s.name} (${s.group?.name ?? "без группы"}: ${s.xp} XP, ДЗ принято ${
              s.homeworks.filter((h) => h.status === "approved").length
            }/${s.homeworks.length})`
        )
        .join("; ");
      return NextResponse.json({
        answer: `Всего учеников: ${students.length}, групп: ${groups.length}. Сводка: ${summaryLines}.`,
        action: "talk",
        navigateTo: "/app/teacher",
        navLabel: "Таблица учеников →",
      });
    }

    return NextResponse.json({
      answer: `Я менеджер школы! Сейчас в базе: групп — ${groups.length}, учеников — ${students.length}, уроков — ${lessons.length}, ДЗ на проверке — ${pendingHws.length}, новых заявок — ${newLeads.length}, выданных сертификатов — ${certificates.length}. Спросите меня про любой урок, ученика, ДЗ или заявку!`,
      action: "wave",
    });
  }

  // 3. STUDENT OR PARENT MODE
  const targetStudentId =
    user.role === "parent" && user.children && user.children.length > 0
      ? user.children[0].id
      : user.id;

  const [lessons, homeworks, allStudents, myCertificates] = await Promise.all([
    prisma.lesson.findMany({ orderBy: { number: "asc" } }),
    prisma.homework.findMany({
      where: {
        studentId: targetStudentId,
      },
      orderBy: { lessonNumber: "asc" },
    }),
    prisma.user.findMany({
      where: { role: "student" },
      orderBy: [{ xp: "desc" }, { createdAt: "asc" }],
      select: { id: true },
    }),
    prisma.certificate.findMany({
      where: { studentId: targetStudentId },
      orderBy: { issuedAt: "desc" },
      select: {
        certificateNumber: true,
        courseTitle: true,
        issuedDateLabel: true,
      },
    }),
  ]);

  const nextLesson =
    lessons.find((l) => l.status === "upcoming") ?? lessons[0] ?? null;
  const openHw = homeworks.filter((h) => h.status !== "approved");
  const rank = allStudents.findIndex((s) => s.id === user.id) + 1;

  const personalContext = {
    role: user.role,
    name: user.name,
    xp: user.xp,
    coins: user.coins,
    leagueRank: rank > 0 ? rank : null,
    totalStudents: allStudents.length,
    group: user.group ? `${user.group.name} (${user.group.schedule})` : "Без группы",
    nextLesson: nextLesson
      ? {
          number: nextLesson.number,
          title: nextLesson.title,
          date: nextLesson.date,
          summary: nextLesson.summary,
        }
      : null,
    openHomeworks: openHw.map((h) => ({
      lessonNumber: h.lessonNumber,
      title: h.title,
      status: h.status,
    })),
    children: user.children?.map((c) => ({
      name: c.name,
      xp: c.xp,
      coins: c.coins,
      plan: c.plan,
    })),
    certificates: myCertificates,
  };

  const geminiRaw = await callGemini({
    systemInstruction: `Ты Коди-Бот — добрый 3D-робот-наставник платформы Codium School для ребёнка (8–11 лет) или родителя.
Отвечай тепло, понятно, в 2–3 предложениях, опираясь на личные данные USER_DATA.
Никогда не выдавай данные других учеников.
Верни строго JSON без markdown-обёртки:
{"answer":"...","action":"wave|talk|point|celebrate","navigateTo":"/app/lessons или /app/workspace или /app/calls или /app/games или /app/shop (если уместно)","navLabel":"короткая подпись кнопки"}`,
    prompt: `USER_DATA:\n${JSON.stringify(personalContext)}\n\nСтраница: ${currentPath}\nВопрос: ${question}`,
  });

  const parsed = geminiRaw ? parseGeminiJson(geminiRaw) : null;
  if (parsed) return NextResponse.json(parsed);
  if (geminiRaw) {
    return NextResponse.json({ answer: geminiRaw, action: "talk" });
  }

  if (
    lower.includes("урок") ||
    lower.includes("когда") ||
    lower.includes("во сколько") ||
    lower.includes("будет")
  ) {
    if (!nextLesson) {
      return NextResponse.json({
        answer:
          "Преподаватель скоро добавит расписание и первый урок! А пока можно поэкспериментировать в Песочнице или сыграть в мини-игры.",
        action: "point",
        navigateTo: "/app/workspace",
        navLabel: "В песочницу →",
      });
    }
    return NextResponse.json({
      answer: `Следующий урок — Урок ${nextLesson.number}: «${nextLesson.title}» (${nextLesson.date}). Там будет: ${nextLesson.summary}`,
      action: "point",
      navigateTo: "/app/lessons",
      navLabel: "Открыть конспекты →",
    });
  }

  if (lower.includes("дз") || lower.includes("домаш") || lower.includes("задан")) {
    if (openHw.length === 0) {
      return NextResponse.json({
        answer: "Ура! Все доступные домашние задания уже выполнены!",
        action: "celebrate",
      });
    }
    return NextResponse.json({
      answer: `Сейчас открыто заданий: ${openHw.length}. Первое: «${openHw[0].title}» (Урок ${openHw[0].lessonNumber}). Сдать можно в Песочнице & Код!`,
      action: "point",
      navigateTo: "/app/workspace",
      navLabel: "Открыть редактор →",
    });
  }

  if (lower.includes("xp") || lower.includes("лиг") || lower.includes("монет") || lower.includes("мест")) {
    return NextResponse.json({
      answer: `У тебя сейчас ${user.xp} XP и ${user.coins} Кодикоинов! В лиге ты на ${
        rank > 0 ? rank : 1
      } месте из ${Math.max(1, allStudents.length)}.`,
      action: "celebrate",
      navigateTo: "/app/league",
      navLabel: "Смотреть лигу →",
    });
  }

  return NextResponse.json({
    answer:
      "Я всегда рядом! Спроси меня, во сколько следующий урок, какое ДЗ нужно сделать или как работает код в песочнице.",
    action: "wave",
  });
}
