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
    prisma.savedPrompt.deleteMany(),
    prisma.projectReaction.deleteMany(),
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
      module: "Модуль 1 · Знакомство с ИИ",
      title: "Как «думает» ИИ? Мифы и реальность",
      date: "Пн, 18:00",
      status: "completed",
      summary:
        "Разобрали, почему ИИ — это умный помощник, а не волшебник, и почему нельзя отправлять личные данные (телефон, адрес, фамилию).",
      promptExample:
        "Ты добрый учитель информатики. Объясни ученику 3 класса, как работает нейросеть, в 3 коротких предложениях.",
      codeExample: `<button onclick="alert('Привет, Codium!')">Нажми меня</button>`,
      zoomUrl: "https://zoom.us/j/codium-pilot-1",
      recordingUrl: "/app/calls",
    },
  });

  const lesson2 = await prisma.lesson.create({
    data: {
      number: 2,
      module: "Модуль 1 · Знакомство с ИИ",
      title: "Секретная формула промпта (4 блока)",
      date: "Чт, 18:00",
      status: "upcoming",
      summary:
        "Собираем сильные запросы по формуле: Роль + Задача + Стиль + Формат и сравниваем слабый и сильный промпты.",
      promptExample:
        "Ты дизайнер игр. Придумай 3 идеи мини-игры про космос без насилия для детей 9 лет. Формат: нумерованный список.",
      codeExample: `<div style="padding:16px;background:#fff7ed;border-radius:12px;">Космический квест</div>`,
      zoomUrl: "https://zoom.us/j/codium-pilot-1",
    },
  });

  const extraLessons = [
    {
      number: 3,
      module: "Модуль 1 · Знакомство с ИИ",
      title: "Безопасность и игра «Поймай ошибку ИИ»",
      date: "Неделя 2 · Пн",
      status: "upcoming",
      summary:
        "Правила приватности и фактчекинг: учимся замечать, когда нейросеть фантазирует, и проверять ответы.",
      promptExample:
        "Ты детектив фактов. Проверь утверждение о космосе и объясни простыми словами, где ошибка.",
      codeExample: `<p style="color:#ea580c;font-weight:bold;">Чек-лист безопасности 8+</p>`,
    },
    {
      number: 4,
      module: "Модуль 2 · Интерактивный комикс",
      title: "Придумываем героя и историю с ИИ",
      date: "Неделя 2 · Чт",
      status: "upcoming",
      summary:
        "Создаём главного героя, мир и сюжет из 4 сцен с помощью конструктора промптов.",
      promptExample:
        "Ты детский писатель. Придумай робота-помощника по имени Коди и сюжет из 4 коротких сцен.",
      codeExample: `<article style="border:2px solid #f97316;padding:16px;border-radius:16px;"><h3>Сцена 1</h3><p>Коди просыпается на орбите.</p></article>`,
    },
    {
      number: 5,
      module: "Модуль 2 · Интерактивный комикс",
      title: "Генерация иллюстраций и единый стиль",
      date: "Неделя 3 · Пн",
      status: "upcoming",
      summary:
        "Учимся описывать внешность героя так, чтобы он выглядел одинаково на всех кадрах комикса.",
      promptExample:
        "Ты иллюстратор. Опиши 4 кадра про одного и того же оранжевого робота в едином мультяшном стиле.",
      codeExample: `<div style="display:flex;gap:12px;"><div style="padding:12px;background:#ffedd5;border-radius:12px;">Кадр 1</div><div style="padding:12px;background:#e0e7ff;border-radius:12px;">Кадр 2</div></div>`,
    },
    {
      number: 6,
      module: "Модуль 2 · Интерактивный комикс",
      title: "Сборка и презентация комикса в Витрине",
      date: "Неделя 3 · Чт",
      status: "upcoming",
      summary:
        "Оформляем готовый комикс, публикуем в Витрину класса и ставим добрые реакции одноклассникам.",
      promptExample:
        "Ты редактор комикса. Сделай короткое и яркое название и описание для нашей истории.",
      codeExample: `<section style="text-align:center;padding:20px;"><h2>Мой комикс</h2><button onclick="alert('Следующая сцена!')">Дальше →</button></section>`,
    },
    {
      number: 7,
      module: "Модуль 3 · Сайт-визитка (HTML/CSS)",
      title: "Из чего состоит сайт? Первые теги HTML",
      date: "Неделя 4 · Пн",
      status: "upcoming",
      summary:
        "Знакомимся с тегами h1, p, button и собираем первую страницу «О себе и моём хобби».",
      promptExample:
        "Ты веб-наставник. Объясни, зачем на странице теги h1, p и button, на примере сайта про динозавров.",
      codeExample: `<h1>Привет, это мой сайт!</h1>\n<p>Я люблю космос и роботов.</p>\n<button onclick="alert('Ура!')">Лайк</button>`,
    },
    {
      number: 8,
      module: "Модуль 3 · Сайт-визитка (HTML/CSS)",
      title: "Красота и дизайн: основы CSS",
      date: "Неделя 4 · Чт",
      status: "upcoming",
      summary:
        "Настраиваем цвета, шрифты, скругления и отступы, чтобы страница выглядела как настоящий проект.",
      promptExample:
        "Ты UI-дизайнер. Подбери 3 дружных цвета для детского сайта про космос и объясни выбор.",
      codeExample: `<div style="background:#0f172a;color:#f8fafc;padding:24px;border-radius:18px;text-align:center;">Космический дизайн</div>`,
    },
    {
      number: 9,
      module: "Модуль 3 · Сайт-визитка (HTML/CSS)",
      title: "Делаем сайт вместе с ИИ (вайб-кодинг)",
      date: "Неделя 5 · Пн",
      status: "upcoming",
      summary:
        "Учимся генерировать секции сайта, проверять код и вручную дорабатывать тексты и цвета.",
      promptExample:
        "Ты фронтенд-разработчик. Придумай структуру карточки любимой игры с заголовком и кнопкой.",
      codeExample: `<div style="padding:16px;border-radius:14px;background:#fff7ed;border:1px solid #fdba74;"><h3>Моё хобби</h3><p>Робототехника и 3D-печать</p></div>`,
    },
    {
      number: 10,
      module: "Модуль 3 · Сайт-визитка (HTML/CSS)",
      title: "Отладка и публикация сайта в портфолио",
      date: "Неделя 5 · Чт",
      status: "upcoming",
      summary:
        "Ищем мелкие опечатки в коде с помощью Коди-бота и публикуем свой сайт-визитку для родителей.",
      promptExample:
        "Ты помощник по коду. Подскажи, на что смотреть, если кнопка на странице не нажимается.",
      codeExample: `<button onclick="this.textContent='Работает!'" style="padding:10px 16px;border-radius:10px;background:#f97316;color:#fff;border:none;">Проверить</button>`,
    },
    {
      number: 11,
      module: "Модуль 4 · Веб-игра (JS)",
      title: "Как сайты «оживают»? Логика и счётчик (JS)",
      date: "Неделя 6 · Пн",
      status: "upcoming",
      summary:
        "Знакомимся с переменными, кликами и простым счётчиком очков прямо в браузере.",
      promptExample:
        "Ты учитель программирования. Объясни слово «переменная» на примере счёта в компьютерной игре.",
      codeExample: `<button onclick="this.dataset.n=(+(this.dataset.n||0)+1);this.textContent='Очки: '+this.dataset.n">Очки: 0</button>`,
    },
    {
      number: 12,
      module: "Модуль 4 · Веб-игра (JS)",
      title: "Проектируем свою мини-игру или квиз",
      date: "Неделя 6 · Чт",
      status: "upcoming",
      summary:
        "Выбираем жанр игры (викторина, кликер или квест) и составляем план из 5 вопросов.",
      promptExample:
        "Ты геймдизайнер. Придумай 3 весёлых вопроса для викторины про животных для 3 класса.",
      codeExample: `<div style="padding:16px;background:#eef2ff;border-radius:14px;"><b>Вопрос 1:</b> Какая планета ближе к Солнцу?</div>`,
    },
    {
      number: 13,
      module: "Модуль 4 · Веб-игра (JS)",
      title: "Собираем игру с AI-репетитором",
      date: "Неделя 7 · Пн",
      status: "upcoming",
      summary:
        "Соединяем HTML, стили и логику победы в одну игру с кнопкой «Играть снова».",
      promptExample:
        "Ты наставник по играм. Подскажи, как сделать сообщение «Победа!», когда игрок набрал 5 очков.",
      codeExample: `<div id="g"><p>Набери 5 кликов!</p><button onclick="window.s=(window.s||0)+1;this.textContent=window.s>=5?'Победа!':'Клики: '+window.s">Старт</button></div>`,
    },
    {
      number: 14,
      module: "Модуль 4 · Веб-игра (JS)",
      title: "Тестирование игр одноклассников",
      date: "Неделя 7 · Чт",
      status: "upcoming",
      summary:
        "Играем в проекты друзей на созвоне, учимся давать добрую обратную связь и улучшаем свою игру.",
      promptExample:
        "Ты тестер игр. Назови 2 добрых вопроса, которые помогут автору улучшить свою мини-игру.",
      codeExample: `<p style="padding:12px;background:#dcfce7;border-radius:10px;">Версия 2.0: добавлены подсказки!</p>`,
    },
    {
      number: 15,
      module: "Модуль 5 · Финал и защита",
      title: "Оформляем портфолио и готовим речь",
      date: "Неделя 8 · Пн",
      status: "upcoming",
      summary:
        "Собираем все 3 проекта (комикс, сайт, игру) и репетируем короткую 2-минутную презентацию.",
      promptExample:
        "Ты тренер по выступлениям. Помоги составить 3 коротких предложения, чтобы представить свою игру.",
      codeExample: `<div style="padding:16px;border-radius:14px;background:#fff7ed;"><h2>Моё портфолио</h2><p>3 проекта за 8 недель!</p></div>`,
    },
    {
      number: 16,
      module: "Модуль 5 · Финал и защита",
      title: "Демо-день с родителями и финал лиги",
      date: "Неделя 8 · Чт",
      status: "upcoming",
      summary:
        "Торжественная защита проектов перед родителями и группой, награждение бейджами и итоги лиги.",
      promptExample:
        "Ты ведущий демо-дня. Напиши короткое поздравление для выпускников пилотного потока Codium!",
      codeExample: `<div style="padding:24px;text-align:center;background:#fef3c7;border-radius:16px;"><h2>Выпускник Codium!</h2><p>Добро пожаловать в мир кода и ИИ</p></div>`,
    },
  ];

  await prisma.lesson.createMany({
    data: extraLessons.map((l) => ({
      ...l,
      zoomUrl: "https://zoom.us/j/codium-pilot-1",
    })),
  });

  await prisma.savedPrompt.createMany({
    data: [
      {
        title: "Идея для игры про космос",
        roleBlock: "Геймдизайнер детских игр",
        taskBlock: "Придумай квест про маленького робота на Луне",
        styleBlock: "Весёлый, без насилия, для 9 лет",
        formatBlock: "3 коротких шага",
        studentId: artem.id,
      },
      {
        title: "Объяснение HTML простыми словами",
        roleBlock: "Добрый учитель информатики",
        taskBlock: "Объясни, как работает кнопка и ссылка на сайте",
        styleBlock: "С примерами из игр",
        formatBlock: "Короткий список",
        studentId: artem.id,
      },
    ],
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
        code: `<div style="padding:20px;border:2px solid #6366f1;border-radius:16px;background:#eef2ff;"><h3>Космический комикс</h3><p>Робот Коди открывает новую планету!</p></div>`,
        studentId: artem.id,
      },
      {
        title: "Космо-кликер звёзд",
        type: "HTML / CSS / JS",
        lesson: "Урок 11",
        description:
          "Мини-игра кликер от Софии: собирай звёзды и меняй фон космоса.",
        code: `<div style="padding:24px;text-align:center;background:#0f172a;color:#fff;border-radius:16px;"><h3>Кликер Софии ⭐</h3><button onclick="this.textContent='Поймано! 🚀'" style="background:#f97316;color:#fff;border:none;padding:10px 16px;border-radius:10px;cursor:pointer;">Кликнуть</button></div>`,
        studentId: sofia.id,
      },
      {
        title: "Сайт про динозавров",
        type: "HTML / CSS",
        lesson: "Урок 7",
        description:
          "Энциклопедия Максима про тираннозавра и трицератопса с кнопкой фактов.",
        code: `<div style="padding:20px;background:#ecfdf5;border-radius:16px;"><h3>Мир динозавров 🦕</h3><p>Тираннозавр жил 66 млн лет назад!</p></div>`,
        studentId: maksim.id,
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
