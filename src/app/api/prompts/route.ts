import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const prompts = await prisma.savedPrompt.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ prompts });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const body = await req.json();
  const title = String(body?.title ?? "").trim();
  const roleBlock = String(body?.role ?? "").trim();
  const taskBlock = String(body?.task ?? "").trim();
  const styleBlock = String(body?.style ?? "").trim();
  const formatBlock = String(body?.format ?? "").trim();

  if (!title || !taskBlock) {
    return NextResponse.json(
      { error: "Укажите название и задачу промпта" },
      { status: 400 }
    );
  }

  const prompt = await prisma.savedPrompt.create({
    data: {
      title,
      roleBlock,
      taskBlock,
      styleBlock,
      formatBlock,
      studentId: user.id,
    },
  });

  return NextResponse.json({ prompt });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await prisma.savedPrompt.deleteMany({
    where: { id, studentId: user.id },
  });

  return NextResponse.json({ ok: true });
}
