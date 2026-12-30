import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const [items, purchases] = await Promise.all([
    prisma.shopItem.findMany(),
    prisma.userPurchase.findMany({
      where: { userId: user.id },
      select: { itemId: true },
    }),
  ]);

  return NextResponse.json({
    coins: user.coins,
    items,
    ownedIds: purchases.map((p) => p.itemId),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "student") {
    return NextResponse.json(
      { error: "Покупки доступны ученикам" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const itemId = String(body?.itemId ?? "");
  const item = await prisma.shopItem.findUnique({ where: { id: itemId } });
  if (!item) {
    return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
  }

  if (!item.isConsumable) {
    const alreadyOwned = await prisma.userPurchase.findFirst({
      where: { userId: user.id, itemId: item.id },
    });
    if (alreadyOwned) {
      return NextResponse.json(
        { error: "Этот предмет уже куплен" },
        { status: 409 }
      );
    }
  }

  if (user.coins < item.price) {
    return NextResponse.json(
      {
        error:
          "Недостаточно Кодикоинов (CC). Заработай их в играх и за домашки!",
      },
      { status: 400 }
    );
  }

  const [updatedUser] = await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        coins: { decrement: item.price },
        badges: item.category === "Ачивка" ? { increment: 1 } : undefined,
        aiDailyLimit:
          item.bonusAiLimit > 0 ? { increment: item.bonusAiLimit } : undefined,
      },
      select: { coins: true, aiDailyLimit: true, badges: true },
    }),
    prisma.userPurchase.create({
      data: { userId: user.id, itemId: item.id },
    }),
    prisma.activityLog.create({
      data: {
        userId: user.id,
        text: `Покупка в магазине: «${item.title}» (-${item.price} CC)`,
        coinsDelta: -item.price,
      },
    }),
  ]);

  return NextResponse.json({
    coins: updatedUser.coins,
    aiDailyLimit: updatedUser.aiDailyLimit,
    itemId: item.id,
    isConsumable: item.isConsumable,
  });
}
