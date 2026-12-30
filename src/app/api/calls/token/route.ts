import { NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  const livekitUrl = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();

  if (!livekitUrl || !apiKey || !apiSecret) {
    return NextResponse.json({
      configured: false,
      message:
        "Добавьте LIVEKIT_URL, LIVEKIT_API_KEY и LIVEKIT_API_SECRET в .env для групповой видеосвязи.",
    });
  }

  const { searchParams } = new URL(req.url);
  const roomName =
    searchParams.get("room")?.trim() ||
    (user.group?.id ? `codium-group-${user.group.id}` : "codium-main-room");

  const token = new AccessToken(apiKey, apiSecret, {
    identity: user.id,
    name: `${user.name} (${user.role === "teacher" ? "Преподаватель" : "Ученик"})`,
    ttl: "4h",
  });

  token.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    roomAdmin: user.role === "teacher",
  });

  const jwt = await token.toJwt();

  return NextResponse.json({
    configured: true,
    url: livekitUrl,
    token: jwt,
    roomName,
  });
}
