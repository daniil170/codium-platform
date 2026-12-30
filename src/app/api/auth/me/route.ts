import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      xp: user.xp,
      coins: user.coins,
      badges: user.badges,
      linkCode: user.linkCode,
      plan: user.plan,
      aiRequestsToday: user.aiRequestsToday,
      aiDailyLimit: user.aiDailyLimit,
      group: user.group,
      children: user.children,
      ownedTitles: user.purchases.map((p) => p.item.title),
    },
  });
}
