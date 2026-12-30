import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runSeed().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

export async function resetDatabase(): Promise<void> {
  seedPromise = null;
  await prisma.$transaction([
    prisma.attendance.deleteMany(),
    prisma.activityLog.deleteMany(),
    prisma.callMessage.deleteMany(),
    prisma.callRoom.deleteMany(),
    prisma.chatMessage.deleteMany(),
    prisma.chatThread.deleteMany(),
    prisma.userPurchase.deleteMany(),
    prisma.shopItem.deleteMany(),
    prisma.portfolioProject.deleteMany(),
    prisma.homework.deleteMany(),
    prisma.lesson.deleteMany(),
    prisma.newsPost.deleteMany(),
    prisma.group.deleteMany(),
    prisma.user.deleteMany(),
    prisma.systemSetting.deleteMany(),
    prisma.trialLead.deleteMany(),
  ]);
  await runSeed();
}

async function runSeed() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) return;

  const passwordHash = await bcrypt.hash("codium123", 10);
  const today = new Date().toISOString().slice(0, 10);

  const teacher = await prisma.user.create({
    data: {
      email: "teacher@codium.school",
      passwordHash,
      name: "Даниил Ивакин",
      role: "teacher",
      xp: 0,
      coins: 0,
      badges: 5,
      plan: "extended",
      aiDailyLimit: 100,
      aiLastResetDate: today,
    },
  });

  const group = await prisma.group.create({
    data: {
      name: "Пилот-1 (3–4 класс)",
      schedule: "Пн / Чт · 18:00",
      inviteCode: "PILOT-101",
      teacherId: teacher.id,
    },
  });

  const parent = await prisma.user.create({
    data: {
      email: "parent@codium.school",
      passwordHash,
      name: "Елена К. (Родитель)",
      role: "parent",
      xp: 0,
      coins: 0,
      badges: 0,
      plan: "extended",
    },
  });

  const artem = await prisma.user.create({
    data: {
      email: "student@codium.school",
      passwordHash,
      name: "Артём К.",
      role: "student",
      xp: 340,
      coins: 150,
      badges: 3,
      linkCode: "CODIUM-4821",
      plan: "extended",
      aiRequestsToday: 6,
      aiDailyLimit: 30,
      aiLastResetDate: today,
      groupId: group.id,
      parentId: parent.id,
    },
  });

  const sofia = await prisma.user.create({
    data: {
      email: "sofia@codium.school",
      passwordHash,
      name: "София Р.",
      role: "student",
      xp: 490,
      coins: 220,
      badges: 4,
      linkCode: "CODIUM-1002",
      groupId: group.id,
    },
  });

  const maksim = await prisma.user.create({
    data: {
      email: "maksim@codium.school",
      passwordHash,
      name: "Максим В.",
      role: "student",
      xp: 420,
      coins: 190,
      badges: 3,
      linkCode: "CODIUM-1003",
      groupId: group.id,
    },
  });

  const milana = await prisma.user.create({
    data: {
      email: "milana@codium.school",
      passwordHash,
      name: "Милана С.",
      role: "student",
      xp: 310,
      coins: 110,
      badges: 2,
      linkCode: "CODIUM-1004",
      groupId: group.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "timur@codium.school",
      passwordHash,
      name: "Тимур Д.",
      role: "student",
      xp: 260,
      coins: 90,
      badges: 2,
      linkCode: "CODIUM-1005",
      groupId: group.id,
    },
  });

  const lesson1 = await prisma.lesson.create({
    data: {
      number: 1,
      module: "Модуль 1 · ИИ и безопасность",
      title: "Как работают нейросети и что такое промпт",
      date: "Пн, 18:00",
      status: "completed",
      summary:
        "Разобрали, как ИИ понимает текст, почему нельзя отправлять личные данные (телефон, адрес, фамилию) и как собирать промпт из 4 блоков: Роль, Задача, Стиль, Формат.",
      promptExample:
        "Ты добрый учитель информатики. Объясни ученику 3 класса, как работает HTML-кнопка, в 3 коротких предложениях.",
      codeExample: `<button onclick="alert('Привет, Codium!')">Нажми меня</button>`,
      zoomUrl: "https://zoom.us/j/codium-pilot-1",
      recordingUrl: "/app/calls",
    },
  });

  const lesson2 = await prisma.lesson.create({
    data: {
      number: 2,
      module: "Модуль 1 · ИИ и безопасность",
      title: "Цифровая безопасность и точные запросы",
      date: "Чт, 18:00",
      status: "upcoming",
      summary:
        "Учимся проверять ответы нейросети, отличать факты от выдумки и улучшать результат через уточняющие вопросы.",
      promptExample:
        "Ты дизайнер игр. Придумай 3 идеи мини-игры про космос без насилия для детей 9 лет. Формат: нумерованный список.",
      codeExample: `<div style="padding:16px;background:#fff7ed;border-radius:12px;">Космический квест</div>`,
      zoomUrl: "https://zoom.us/j/codium-pilot-1",
    },
  });

  await prisma.attendance.createMany({
    data: [
      { lessonId: lesson1.id, studentId: artem.id, present: true },
      { lessonId: lesson1.id, studentId: sofia.id, present: true },
      { lessonId: lesson1.id, studentId: maksim.id, present: true },
      { lessonId: lesson1.id, studentId: milana.id, present: true },
      { lessonId: lesson2.id, studentId: artem.id, present: true },
      { lessonId: lesson2.id, studentId: sofia.id, present: true },
      { lessonId: lesson2.id, studentId: maksim.id, present: true },
      { lessonId: lesson2.id, studentId: milana.id, present: false },
    ],
  });

  await prisma.homework.createMany({
    data: [
      {
        lessonNumber: 1,
        title: "Собери промпт из 4 блоков для своей идеи сайта",
        status: "review",
        xp: 100,
        coinsReward: 40,
        submissionText:
          "Роль: веб-дизайнер. Задача: придумать главную страницу сайта про динозавров. Стиль: яркий. Формат: 3 блока.",
        submissionCode: `<div style="padding:20px;background:#fff7ed;border-radius:14px;"><h2>Мир динозавров</h2><button onclick="alert('Ррр!')">Покормить тирекса</button></div>`,
        studentId: artem.id,
      },
      {
        lessonNumber: 2,
        title: "Создай первую интерактивную кнопку в редакторе",
        status: "todo",
        xp: 100,
        coinsReward: 40,
        submissionText: "",
        studentId: artem.id,
      },
      {
        lessonNumber: 2,
        title: "Создай первую интерактивную кнопку в редакторе",
        status: "review",
        xp: 100,
        coinsReward: 40,
        submissionText: "Сделала кнопку смены цвета фона и заголовок космос.",
        submissionCode: `<button onclick="document.body.style.background='#dbeafe'">Космос</button>`,
        studentId: milana.id,
      },
    ],
  });

  await prisma.portfolioProject.createMany({
    data: [
      {
        title: "Сайт-визитка про роботов",
        type: "HTML / CSS",
        lesson: "Урок 1",
        description:
          "Первая страница с кнопкой смены цвета и описанием любимого хобби.",
        code: `<div style="padding:24px;text-align:center;"><h2>Роботы будущего</h2><button onclick="alert('Привет от робота!')">Сказать привет</button></div>`,
        studentId: artem.id,
      },
      {
        title: "Космический комикс",
        type: "ИИ + Сторителлинг",
        lesson: "Урок 4",
        description:
          "Интерактивная история из 4 сцен с персонажами, созданными по промптам.",
        code: "",
        studentId: artem.id,
      },
    ],
  });

  await prisma.shopItem.createMany({
    data: [
      {
        category: "Ачивка",
        title: "Бейдж «Охотник за багами»",
        desc: "Редкий значок в профиль и таблицу лиги.",
        price: 50,
        isConsumable: false,
      },
      {
        category: "Кастомизация",
        title: "Неоновая рамка аватара",
        desc: "Светящаяся оранжево-индиго рамка вокруг вашего робота.",
        price: 80,
        isConsumable: false,
      },
      {
        category: "Кастомизация",
        title: "Тема «Кибер-ночь»",
        desc: "Эксклюзивный акцентный стиль для рабочего пространства.",
        price: 120,
        isConsumable: false,
      },
      {
        category: "Бонус",
        title: "+10 запросов к Коди-боту",
        desc: "Дополнительный дневной лимит на подсказки AI-репетитора.",
        price: 40,
        isConsumable: true,
        bonusAiLimit: 10,
      },
    ],
  });

  const groupChat = await prisma.chatThread.create({
    data: {
      slug: "group",
      name: "Группа Пилот-1 (3–4 класс)",
      role: "Общий чат группы",
      online: true,
    },
  });

  const teacherChat = await prisma.chatThread.create({
    data: {
      slug: "teacher",
      name: "Даниил Ивакин",
      role: "Преподаватель",
      online: true,
    },
  });

  const botChat = await prisma.chatThread.create({
    data: {
      slug: "codibot",
      name: "Коди-бот",
      role: "AI-наставник (сократический режим)",
      online: true,
    },
  });

  await prisma.chatMessage.createMany({
    data: [
      {
        threadId: groupChat.id,
        senderType: "user",
        authorName: "Даниил Ивакин",
        userId: teacher.id,
        text: "Ребята, сегодня в 18:00 встречаемся в видеокомнате! Подготовьте свои промпты.",
      },
      {
        threadId: groupChat.id,
        senderType: "user",
        authorName: "София Р.",
        userId: sofia.id,
        text: "Я уже сделала кнопку с изменением цвета!",
      },
      {
        threadId: teacherChat.id,
        senderType: "user",
        authorName: "Даниил Ивакин",
        userId: teacher.id,
        text: "Привет! Если будут вопросы по домашке — пиши сюда.",
      },
      {
        threadId: botChat.id,
        senderType: "bot",
        authorName: "Коди-бот",
        text: "Привет! Готовый код не отдам, но помогу разобраться шаг за шагом. Что делаем сегодня?",
      },
    ],
  });

  const callRoom = await prisma.callRoom.create({
    data: {
      title: "Урок 2: Цифровая безопасность и точные запросы",
      lessonNumber: 2,
      scheduledTime: "Чт, 18:00",
      zoomUrl: "https://zoom.us/j/codium-pilot-1",
      isLive: true,
    },
  });

  await prisma.callMessage.create({
    data: {
      roomId: callRoom.id,
      authorName: "Даниил Ивакин",
      text: "Всем привет! Открывайте песочницу.",
    },
  });

  await prisma.activityLog.createMany({
    data: [
      {
        userId: artem.id,
        text: "Запланирован живой созвон: Урок 2",
        xpDelta: 0,
        coinsDelta: 0,
      },
      {
        userId: artem.id,
        text: "Сдана домашка по Уроку 1 (на проверке)",
        xpDelta: 0,
        coinsDelta: 0,
      },
      {
        userId: artem.id,
        text: "Пройден конспект Урока 1 (+20 XP)",
        xpDelta: 20,
        coinsDelta: 10,
      },
    ],
  });

  await prisma.newsPost.createMany({
    data: [
      {
        text: "Запущена встроенная видеосвязь и мессенджер внутри платформы.",
      },
      {
        text: "Промпт дня: придумай квест про роботов за +15 XP.",
      },
    ],
  });

  await prisma.trialLead.create({
    data: {
      parentName: "Марина С.",
      childName: "Егор, 9 лет",
      childAge: "3 класс",
      contact: "@marina_parent",
      plan: "extended",
      status: "new",
    },
  });
}
