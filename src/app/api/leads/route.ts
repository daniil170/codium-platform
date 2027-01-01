import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { checkRateLimit, getClientIp } from "@/lib/security";

const ALLOWED_LEAD_STATUSES = new Set([
  "new",
  "contacted",
  "enrolled",
  "rejected",
]);

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const ip = getClientIp(req);
    const rate = checkRateLimit(`leads:ip:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Заявка уже отправлена. Подождите немного перед новой." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const pFirst = String(body?.parentFirstName ?? "").trim();
    const pLast = String(body?.parentLastName ?? "").trim();
    const cFirst = String(body?.childFirstName ?? "").trim();
    const cLast = String(body?.childLastName ?? "").trim();

    const parentName = (
      pFirst && pLast
        ? `${pFirst} ${pLast}`
        : String(body?.parentName ?? "").trim()
    ).slice(0, 80);
    const childName = (
      cFirst && cLast
        ? `${cFirst} ${cLast}`
        : String(body?.childName ?? "").trim()
    ).slice(0, 80);

    const childAge = String(body?.childAge ?? "4–6 класс")
      .trim()
      .slice(0, 40);
    const contact = String(body?.contact ?? "").trim().slice(0, 120);
    const plan = body?.plan === "basic" ? "basic" : "extended";

    if (body?.acceptedLegal !== true) {
      return NextResponse.json(
        {
          error:
            "Необходимо принять Условия пользования и Политику конфиденциальности",
        },
        { status: 400 }
      );
    }

    const parentParts = parentName.split(/\s+/).filter((p) => p.length >= 2);
    const childParts = childName.split(/\s+/).filter((p) => p.length >= 2);

    if (parentParts.length < 2 || childParts.length < 2 || contact.length < 4) {
      return NextResponse.json(
        {
          error:
            "Укажите имя и фамилию родителя, имя и фамилию ученика и контакт для связи",
        },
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

  if (!leadId || !ALLOWED_LEAD_STATUSES.has(status)) {
    return NextResponse.json(
      { error: "Некорректный статус заявки" },
      { status: 400 }
    );
  }

  const lead = await prisma.trialLead.update({
    where: { id: leadId },
    data: { status },
  });

  return NextResponse.json({ lead });
}
