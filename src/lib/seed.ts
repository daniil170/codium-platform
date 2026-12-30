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

  // Clean starter teacher account (no mock students, lessons, homeworks, or leads)
  await prisma.user.create({
    data: {
      email: "teacher@codium.school",
      passwordHash,
      name: "Даниил Ивакин",
      role: "teacher",
      xp: 0,
      coins: 0,
      badges: 0,
      plan: "extended",
      aiDailyLimit: 100,
      aiLastResetDate: today,
    },
  });

  // Base virtual shop catalog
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

  // Default call room container
  await prisma.callRoom.create({
    data: {
      title: "Видеокомната урока",
      lessonNumber: 1,
      scheduledTime: "По расписанию",
      isLive: true,
    },
  });
}
