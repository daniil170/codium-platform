import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const parentName = String(body?.parentName ?? "").trim();
    const childName = String(body?.childName ?? "").trim();
    const childAge = String(body?.childAge ?? "3–4 класс").trim();
    const contact = String(body?.contact ?? "").trim();
    const plan = body?.plan === "basic" ? "basic" : "extended";

    if (!parentName || !childName || !contact) {
      return NextResponse.json(
        { error: "Заполните имя родителя, имя ребёнка и контакт для связи" },
        { status: 400 }
      );
    }

    const lead = await prisma.trialLead.create({
      data: {
        parentName,
        childName,
        childAge,
        contact,
        plan,
        status: "new",
      },
    });

    return NextResponse.json({ ok: true, lead });
  } catch (err) {
    console.error("Lead create error:", err);
    return NextResponse.json(
      { error: "Не удалось отправить заявку" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Доступ только для преподавателя" },
      { status: 403 }
    );
  }

  const leads = await prisma.trialLead.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ leads });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") {
    return NextResponse.json(
      { error: "Доступ только для преподавателя" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const leadId = String(body?.leadId ?? "");
  const status = String(body?.status ?? "contacted");

  const lead = await prisma.trialLead.update({
    where: { id: leadId },
    data: { status },
  });

  return NextResponse.json({ lead });
}
