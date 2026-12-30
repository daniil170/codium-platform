import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getHomePathForRole, verifySessionToken } from "@/lib/auth";

const STUDENT_ONLY_PATHS = ["/app/games", "/app/shop", "/app/league"];
const TEACHER_ONLY_PATHS = ["/app/teacher", "/app/emulator"];
const PARENT_ONLY_PATHS = ["/app/parent"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Cross-site request forgery protection for mutating API routes
  if (
    pathname.startsWith("/api/") &&
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    request.method !== "OPTIONS"
  ) {
    const origin = request.headers.get("origin");
    const host =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return NextResponse.json(
            { error: "Запрос отклонён (CSRF Origin mismatch)" },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: "Некорректный Origin заголовок" },
          { status: 403 }
        );
      }
    }
    return NextResponse.next();
  }

  if (!pathname.startsWith("/app")) {
    return NextResponse.next();
  }

  const token = request.cookies.get("codium_session")?.value;
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySessionToken(token);
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { role } = session;

  if (pathname === "/app" && role !== "student") {
    return NextResponse.redirect(new URL(getHomePathForRole(role), request.url));
  }

  if (
    TEACHER_ONLY_PATHS.some((p) => pathname.startsWith(p)) &&
    role !== "teacher"
  ) {
    return NextResponse.redirect(new URL(getHomePathForRole(role), request.url));
  }

  if (
    PARENT_ONLY_PATHS.some((p) => pathname.startsWith(p)) &&
    role !== "parent"
  ) {
    return NextResponse.redirect(new URL(getHomePathForRole(role), request.url));
  }

  if (
    STUDENT_ONLY_PATHS.some((p) => pathname.startsWith(p)) &&
    role !== "student"
  ) {
    return NextResponse.redirect(new URL(getHomePathForRole(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/api/:path*"],
};
