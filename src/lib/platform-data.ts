export type UserRole = "student" | "teacher" | "parent";

export interface LessonItem {
  id: string;
  number: number;
  module: string;
  title: string;
  date: string;
  status: "completed" | "upcoming";
  summary: string;
  promptExample: string;
  codeExample: string;
}

export interface HomeworkItem {
  id: string;
  lessonNumber: number;
  title: string;
  studentName: string;
  status: "todo" | "review" | "approved";
  xp: number;
  submissionText: string;
}

export interface LeagueMember {
  rank: number;
  name: string;
  xp: number;
  badges: number;
  isMe?: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  type: string;
  lesson: string;
  description: string;
}

export interface ChatThread {
  id: string;
  name: string;
  role: string;
  online: boolean;
  unread: number;
  messages: {
    id: string;
    sender: "me" | "other";
    author: string;
    text: string;
    time: string;
  }[];
}

export const LESSONS: LessonItem[] = [
  {
    id: "l1",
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
  },
  {
    id: "l2",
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
  },
];

export const INITIAL_HOMEWORKS: HomeworkItem[] = [
  {
    id: "hw1",
    lessonNumber: 1,
    title: "Собери промпт из 4 блоков для своей идеи сайта",
    studentName: "Артём К.",
    status: "review",
    xp: 100,
    submissionText:
      "Роль: веб-дизайнер. Задача: придумать главную страницу сайта про динозавров. Стиль: яркий. Формат: 3 блока.",
  },
  {
    id: "hw2",
    lessonNumber: 2,
    title: "Создай первую интерактивную кнопку в редакторе",
    studentName: "Милана С.",
    status: "todo",
    xp: 100,
    submissionText: "",
  },
];

export const LEAGUE_MEMBERS: LeagueMember[] = [
  { rank: 1, name: "София Р.", xp: 490, badges: 4 },
  { rank: 2, name: "Максим В.", xp: 420, badges: 3 },
  { rank: 3, name: "Артём К. (Вы)", xp: 340, badges: 3, isMe: true },
  { rank: 4, name: "Милана С.", xp: 310, badges: 2 },
  { rank: 5, name: "Тимур Д.", xp: 260, badges: 2 },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "p1",
    title: "Сайт-визитка про роботов",
    type: "HTML / CSS",
    lesson: "Урок 1",
    description: "Первая страница с кнопкой смены цвета и описанием любимого хобби.",
  },
  {
    id: "p2",
    title: "Космический комикс",
    type: "ИИ + Сторителлинг",
    lesson: "Урок 4",
    description: "Интерактивная история из 4 сцен с персонажами, созданными по промптам.",
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: "group",
    name: "Группа Пилот-1 (3–4 класс)",
    role: "Общий чат группы",
    online: true,
    unread: 2,
    messages: [
      {
        id: "m1",
        sender: "other",
        author: "Даниил (Преподаватель)",
        text: "Ребята, сегодня в 18:00 встречаемся в видеокомнате! Подготовьте свои промпты.",
        time: "16:40",
      },
      {
        id: "m2",
        sender: "other",
        author: "София Р.",
        text: "Я уже сделала кнопку с изменением цвета!",
        time: "16:45",
      },
    ],
  },
  {
    id: "teacher",
    name: "Даниил Ивакин",
    role: "Преподаватель",
    online: true,
    unread: 0,
    messages: [
      {
        id: "m3",
        sender: "other",
        author: "Даниил Ивакин",
        text: "Привет! Если будут вопросы по домашке — пиши сюда.",
        time: "Вчера",
      },
    ],
  },
  {
    id: "codibot",
    name: "Коди-бот",
    role: "AI-наставник (сократический режим)",
    online: true,
    unread: 0,
    messages: [
      {
        id: "m4",
        sender: "other",
        author: "Коди-бот",
        text: "Привет! Готовый код не отдам, но помогу разобраться шаг за шагом. Что делаем сегодня?",
        time: "12:00",
      },
    ],
  },
];
