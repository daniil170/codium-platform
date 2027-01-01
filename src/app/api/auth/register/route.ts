import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Свободная регистрация отключена. Почту @codium.school и пароль ученику и родителю выдаёт преподаватель после заявки.",
    },
    { status: 403 }
  );
}
