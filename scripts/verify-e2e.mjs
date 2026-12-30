import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const PORT = Number(process.env.E2E_PORT || 3110);
const BASE = `http://localhost:${PORT}`;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CookieClient {
  constructor() {
    this.cookies = new Map();
  }

  async fetch(path, init = {}) {
    const headers = new Headers(init.headers || {});
    if (this.cookies.size > 0) {
      headers.set(
        "cookie",
        Array.from(this.cookies.entries())
          .map(([k, v]) => `${k}=${v}`)
          .join("; ")
      );
    }
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      headers,
      redirect: init.redirect || "manual",
    });
    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const raw of setCookies) {
      const pair = raw.split(";")[0];
      const eq = pair.indexOf("=");
      if (eq > 0) {
        this.cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
      }
    }
    return res;
  }

  async json(path, body, method = "POST") {
    const res = await this.fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: res.status, data };
  }
}

async function waitForServer() {
  for (let i = 0; i < 30; i += 1) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await sleep(400);
  }
  throw new Error("Server did not start in time");
}

async function runTests() {
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "ignore",
    env: { ...process.env, ENABLE_LOCAL_EMULATORS: "true" },
  });

  try {
    await waitForServer();
    console.log(`E2E server ready on ${BASE}`);

    // 1. Health & Proxy guard
    const health = await fetch(`${BASE}/api/health`).then((r) => r.json());
    assert.equal(health.status, "ok");

    const anon = new CookieClient();
    const guardRes = await anon.fetch("/app");
    assert.equal(guardRes.status, 307);
    assert.ok(guardRes.headers.get("location")?.includes("/login"));

    // 2. Public trial lead
    const leadRes = await anon.json("/api/leads", {
      parentName: "Тест Родитель",
      childName: "Егор, 9 лет",
      childAge: "3 класс",
      contact: "@test_parent",
      plan: "extended",
    });
    assert.equal(leadRes.status, 200);
    assert.ok(leadRes.data.lead?.id);

    // 3. Student login & clean reset
    const student = new CookieClient();
    const sLogin = await student.json("/api/auth/login", {
      email: "student@codium.school",
      password: "codium123",
    });
    assert.equal(sLogin.status, 200);

    const resetRes = await student.json("/api/dev/emulator", {
      action: "reset_db",
    });
    assert.equal(resetRes.status, 200);

    // 4. Role isolation check
    const forbiddenTeacher = await student.fetch("/api/teacher/dashboard");
    assert.equal(forbiddenTeacher.status, 403);

    // 5. AI Sandbox PII block + normal + Codi-bot + PromptBook
    const piiRes = await student.json("/api/ai/sandbox", {
      role: "Учитель",
      task: "Мой телефон +79991234567",
      style: "Просто",
      format: "Список",
    });
    assert.equal(piiRes.status, 400);
    assert.equal(piiRes.data.blocked, true);

    const sbRes = await student.json("/api/ai/sandbox", {
      role: "Учитель",
      task: "Придумай квест про роботов",
      style: "Просто",
      format: "3 шага",
    });
    assert.equal(sbRes.status, 200);
    assert.ok(sbRes.data.output.length > 10);

    const botRes = await student.json("/api/ai/codibot", {
      message: "Как сделать кнопку?",
      mode: "code",
    });
    assert.equal(botRes.status, 200);
    assert.ok(botRes.data.reply.length > 10);

    const promptSave = await student.json("/api/prompts", {
      title: "E2E Prompt",
      role: "Робот",
      task: "Игра про космос",
      style: "Весело",
      format: "Список",
    });
    assert.equal(promptSave.status, 200);
    const promptDel = await student.json(
      `/api/prompts?id=${encodeURIComponent(promptSave.data.prompt.id)}`,
      undefined,
      "DELETE"
    );
    assert.equal(promptDel.status, 200);

    // 6. Daily prompt + Games + Shop + League Showcase reaction
    const dailyRes = await student.json("/api/daily-prompt", {
      answer: "Роль: дизайнер. Задача: Коди помогает планете.",
    });
    assert.equal(dailyRes.status, 200);

    const gameRes = await student.json("/api/games/reward", {
      xp: 25,
      coins: 10,
      game: "AI-Детектив",
    });
    assert.equal(gameRes.status, 200);

    const shopGet = await student.fetch("/api/shop").then((r) => r.json());
    const neonItem = shopGet.items.find((i) => i.title.includes("Неоновая"));
    assert.ok(neonItem);
    const buyRes = await student.json("/api/shop", { itemId: neonItem.id });
    assert.equal(buyRes.status, 200);

    const leagueGet = await student.fetch("/api/league").then((r) => r.json());
    assert.equal(leagueGet.showcase.length >= 3, true);
    const otherProj = leagueGet.showcase.find((p) => !p.isMine);
    const reactRes = await student.json("/api/portfolio/react", {
      projectId: otherProj.id,
      type: "design",
    });
    assert.equal(reactRes.status, 200);

    // 7. SSE realtime connection check
    const ac = new AbortController();
    const sseRes = await student.fetch("/api/realtime", { signal: ac.signal });
    assert.equal(sseRes.status, 200);
    assert.ok(
      sseRes.headers.get("content-type")?.includes("text/event-stream")
    );
    ac.abort();

    // 8. Teacher Lesson CRUD + Homework approval + Attendance
    const teacher = new CookieClient();
    const tLogin = await teacher.json("/api/auth/login", {
      email: "teacher@codium.school",
      password: "codium123",
    });
    assert.equal(tLogin.status, 200);

    const newLesson = await teacher.json("/api/lessons", {
      number: 99,
      title: "E2E Test Lesson",
      date: "Пт, 18:00",
      summary: "Проверка CRUD",
    });
    assert.equal(newLesson.status, 200);

    const patchLesson = await teacher.json(
      "/api/lessons",
      {
        lessonId: newLesson.data.lesson.id,
        title: "E2E Updated Lesson",
        status: "completed",
      },
      "PATCH"
    );
    assert.equal(patchLesson.status, 200);
    assert.equal(patchLesson.data.lesson.title, "E2E Updated Lesson");

    const delLesson = await teacher.json(
      `/api/lessons?lessonId=${encodeURIComponent(newLesson.data.lesson.id)}`,
      undefined,
      "DELETE"
    );
    assert.equal(delLesson.status, 200);

    // 8b. Public lead created & teacher enrolls student from that lead
    const freshLead = await anon.json("/api/leads", {
      parentName: "Мария E2E",
      childName: "Егор E2E",
      childAge: "3 класс",
      contact: "@maria_e2e",
      plan: "extended",
    });
    assert.equal(freshLead.status, 200);

    const enrollRes = await teacher.json("/api/teacher/students", {
      name: "Егор E2E",
      email: "egor.e2e@codium.school",
      plan: "extended",
      leadId: freshLead.data.lead.id,
    });
    assert.equal(enrollRes.status, 200);
    assert.ok(enrollRes.data.credentials.password);

    const enrolledClient = new CookieClient();
    const enrolledLogin = await enrolledClient.json("/api/auth/login", {
      email: enrollRes.data.credentials.email,
      password: enrollRes.data.credentials.password,
    });
    assert.equal(enrolledLogin.status, 200);
    assert.equal(enrolledLogin.data.user.role, "student");

    // 9. Parent dashboard & plan toggle
    const parent = new CookieClient();
    const pLogin = await parent.json("/api/auth/login", {
      email: "parent@codium.school",
      password: "codium123",
    });
    assert.equal(pLogin.status, 200);
    const pDash = await parent
      .fetch("/api/parent/dashboard")
      .then((r) => r.json());
    assert.ok(pDash.child);
    const pPlan = await parent.json(
      "/api/parent/dashboard",
      { plan: "basic", childId: pDash.child.id },
      "PATCH"
    );
    assert.equal(pPlan.status, 200);
    assert.equal(pPlan.data.plan, "basic");

    // 10. Clean up DB back to initial seed
    const finalReset = await student.json("/api/dev/emulator", {
      action: "reset_db",
    });
    assert.equal(finalReset.status, 200);

    console.log("ALL E2E CHECKS PASSED!");
  } finally {
    server.kill();
  }
}

runTests().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
