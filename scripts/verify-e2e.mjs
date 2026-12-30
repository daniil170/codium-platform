import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";

function readLocalEnvPassword(key) {
  if (process.env[key]) return process.env[key];
  try {
    const raw = fs.readFileSync(".env", "utf8");
    const match = raw.match(new RegExp(`^${key}="?([^"\\n]+)"?`, "m"));
    return match ? match[1] : "";
  } catch {
    return "";
  }
}

const PORT = Number(process.env.E2E_PORT || 3112);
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

    // 2. Both real teachers log in & reset DB to clean mock-free state
    const daniilPass = readLocalEnvPassword("SEED_TEACHER_DANIIL_PASSWORD");
    const adilPass = readLocalEnvPassword("SEED_TEACHER_ADIL_PASSWORD");
    assert.ok(daniilPass && adilPass, "Teacher seed passwords must be set in .env");

    const adil = new CookieClient();
    const adilLogin = await adil.json("/api/auth/login", {
      email: "adil@codium.school",
      password: adilPass,
    });
    assert.equal(adilLogin.status, 200);

    const teacher = new CookieClient();
    const tLogin = await teacher.json("/api/auth/login", {
      email: "daniil@codium.school",
      password: daniilPass,
    });
    assert.equal(tLogin.status, 200);

    // Security checks: block public teacher registration & weak passwords
    const regTeacherRes = await anon.json("/api/auth/register", {
      name: "Хакер",
      email: "hacker.teacher@codium.school",
      password: "StrongPass123",
      role: "teacher",
    });
    assert.equal(regTeacherRes.status, 403);

    const regWeakRes = await anon.json("/api/auth/register", {
      name: "Родитель",
      email: "weak.parent@codium.school",
      password: "codium123",
      role: "parent",
    });
    assert.equal(regWeakRes.status, 400);

    const regStudentNoInvite = await anon.json("/api/auth/register", {
      name: "Ученик без кода",
      email: "noinvite@codium.school",
      password: "StrongPass123",
      role: "student",
    });
    assert.equal(regStudentNoInvite.status, 400);

    const resetRes = await teacher.json("/api/dev/emulator", {
      action: "reset_db",
    });
    assert.equal(resetRes.status, 200);

    // Verify zero mock lessons & zero mock students
    const initialDash = await teacher
      .fetch("/api/teacher/dashboard")
      .then((r) => r.json());
    assert.equal(initialDash.lessons.length, 0);
    assert.equal(initialDash.studentStats.length, 0);

    // 3. Teacher creates Group & Lesson (verifying validation + authoring)
    const groupRes = await teacher.json("/api/teacher/dashboard", {
      action: "create_group",
      name: "Группа Пилот-1",
      schedule: "Пн / Чт · 18:00",
    });
    assert.equal(groupRes.status, 200);

    const badLesson = await teacher.json("/api/lessons", {
      number: 1,
      module: "М1",
      title: "Кр",
      date: "Пн",
      summary: "Слишком коротко",
    });
    assert.equal(badLesson.status, 400);

    const lesson1 = await teacher.json("/api/lessons", {
      number: 1,
      module: "Модуль 1 · ИИ и старт",
      title: "Знакомство с нейросетями",
      date: "Пн, 18:00",
      summary:
        "Изучаем основы безопасной работы с ИИ и формулу промпта из 4 блоков для школьников.",
      promptExample:
        "Ты добрый учитель. Объясни промпт в 3 коротких предложениях.",
      codeExample: "<button>Старт</button>",
    });
    assert.equal(lesson1.status, 200);

    // 4. Parent submits Trial Lead -> Teacher enrolls Student 1 & Student 2
    const leadRes = await anon.json("/api/leads", {
      parentName: "Елена К.",
      childName: "Артём К.",
      childAge: "3 класс",
      contact: "@elena_k",
      plan: "extended",
    });
    assert.equal(leadRes.status, 200);

    const s1Enroll = await teacher.json("/api/teacher/students", {
      name: "Артём К.",
      email: "artem@codium.school",
      plan: "extended",
      groupId: groupRes.data.group.id,
      leadId: leadRes.data.lead.id,
    });
    assert.equal(s1Enroll.status, 200);

    const s2Enroll = await teacher.json("/api/teacher/students", {
      name: "София Р.",
      email: "sofia@codium.school",
      plan: "extended",
      groupId: groupRes.data.group.id,
    });
    assert.equal(s2Enroll.status, 200);

    // 5. Student 1 logs in with issued credentials & tests role isolation
    const student = new CookieClient();
    const sLogin = await student.json("/api/auth/login", {
      email: s1Enroll.data.credentials.email,
      password: s1Enroll.data.credentials.password,
    });
    assert.equal(sLogin.status, 200);
    assert.equal((await student.fetch("/api/teacher/dashboard")).status, 403);
    assert.equal((await student.fetch("/api/dev/emulator")).status, 403);
    assert.equal(
      (await student.json("/api/dev/emulator", { action: "reset_db" })).status,
      403
    );

    // 6. AI Sandbox PII block & run, Codi-bot, PromptBook
    const piiRes = await student.json("/api/ai/sandbox", {
      role: "Учитель",
      task: "Мой телефон +79991234567",
      style: "Просто",
      format: "Список",
    });
    assert.equal(piiRes.status, 400);
    assert.equal(piiRes.data.blocked, true);

    assert.equal(
      (
        await student.json("/api/ai/sandbox", {
          role: "Учитель",
          task: "Придумай квест про роботов",
          style: "Просто",
          format: "3 шага",
        })
      ).status,
      200
    );
    assert.equal(
      (
        await student.json("/api/ai/codibot", {
          message: "Как сделать кнопку?",
          mode: "code",
        })
      ).status,
      200
    );
    const promptSave = await student.json("/api/prompts", {
      title: "E2E",
      role: "Робот",
      task: "Игра про космос",
      style: "Весело",
      format: "Список",
    });
    assert.equal(promptSave.status, 200);

    // 7. Daily Prompt, Games, Shop, Portfolio & Showcase Reaction
    assert.equal(
      (
        await student.json("/api/daily-prompt", {
          answer: "Роль: дизайнер. Задача: Коди помогает планете.",
        })
      ).status,
      200
    );
    assert.equal(
      (
        await student.json("/api/games/reward", {
          xp: 25,
          coins: 10,
          game: "AI-Детектив",
        })
      ).status,
      200
    );
    const shopGet = await student.fetch("/api/shop").then((r) => r.json());
    const neonItem = shopGet.items.find((i) => i.title.includes("Неоновая"));
    assert.equal(
      (await student.json("/api/shop", { itemId: neonItem.id })).status,
      200
    );

    // Student 2 publishes project, Student 1 reacts
    const student2 = new CookieClient();
    await student2.json("/api/auth/login", {
      email: s2Enroll.data.credentials.email,
      password: s2Enroll.data.credentials.password,
    });
    const projRes = await student2.json("/api/portfolio", {
      title: "Сайт Софии",
      type: "HTML / CSS",
      lesson: "Урок 1",
      description: "Первый проект",
      code: "<h1>Привет</h1>",
    });
    assert.equal(projRes.status, 200);

    assert.equal(
      (
        await student.json("/api/portfolio/react", {
          projectId: projRes.data.project.id,
          type: "design",
        })
      ).status,
      200
    );

    // 8. Private 1-on-1 DM isolation & Group chat + LiveKit token check
    const s1Msgs = await student.fetch("/api/messages").then((r) => r.json());
    const dmThread = s1Msgs.threads.find((t) => t.kind === "dm");
    assert.ok(dmThread);
    assert.equal(
      (
        await student.json("/api/messages", {
          threadId: dmThread.id,
          text: "Личный вопрос учителю",
        })
      ).status,
      200
    );

    // Student 2 must NOT see Student 1's private DM thread
    const s2Msgs = await student2.fetch("/api/messages").then((r) => r.json());
    assert.equal(
      s2Msgs.threads.some((t) => t.id === dmThread.id),
      false
    );

    const lkToken = await student.fetch("/api/calls/token");
    assert.equal(lkToken.status, 200);

    // 8b. 3D Codi-Bot Assistant & Teacher Manager checks
    const guestAssist = await anon.json("/api/assistant", {
      question: "Какая программа курса?",
      currentPath: "/",
    });
    assert.equal(guestAssist.status, 200);
    assert.ok(guestAssist.data.answer.length > 5);

    const teacherAssistLesson = await teacher.json("/api/assistant", {
      question: "Какой следующий урок, во сколько и что там будет?",
      currentPath: "/app/teacher",
    });
    assert.equal(teacherAssistLesson.status, 200);
    assert.ok(
      teacherAssistLesson.data.answer.includes("Знакомство") ||
        teacherAssistLesson.data.answer.includes("Урок 1")
    );

    const teacherAssistStudents = await teacher.json("/api/assistant", {
      question: "Сводка по ученикам",
      currentPath: "/app/teacher",
    });
    assert.equal(teacherAssistStudents.status, 200);
    assert.ok(
      teacherAssistStudents.data.answer.includes("Артём К.") ||
        teacherAssistStudents.data.answer.includes("2")
    );

    const studentAssist = await student.json("/api/assistant", {
      question: "Сколько у меня XP?",
      currentPath: "/app",
    });
    assert.equal(studentAssist.status, 200);
    assert.ok(studentAssist.data.answer.includes("XP"));

    // 9. Parent registers, links Student 1 by linkCode, switches plan
    const parent = new CookieClient();
    const pReg = await parent.json("/api/auth/register", {
      name: "Елена К.",
      email: "elena.parent@codium.school",
      password: "ParentPass123",
      role: "parent",
    });
    assert.equal(pReg.status, 200);
    assert.equal(
      (
        await parent.json("/api/parent/dashboard", {
          linkCode: s1Enroll.data.credentials.linkCode,
        })
      ).status,
      200
    );

    // Second parent must NOT be able to hijack an already-linked student
    const parent2 = new CookieClient();
    assert.equal(
      (
        await parent2.json("/api/auth/register", {
          name: "Злоумышленник",
          email: "hijack.parent@codium.school",
          password: "ParentPass123",
          role: "parent",
        })
      ).status,
      200
    );
    assert.equal(
      (
        await parent2.json("/api/parent/dashboard", {
          linkCode: s1Enroll.data.credentials.linkCode,
        })
      ).status,
      409
    );

    // Brute-force lockout check: 5 wrong passwords lock account (423)
    const brute = new CookieClient();
    for (let i = 0; i < 4; i += 1) {
      assert.equal(
        (
          await brute.json("/api/auth/login", {
            email: "hijack.parent@codium.school",
            password: "WrongPassword1",
          })
        ).status,
        401
      );
    }
    assert.equal(
      (
        await brute.json("/api/auth/login", {
          email: "hijack.parent@codium.school",
          password: "WrongPassword1",
        })
      ).status,
      423
    );
    const pPlan = await parent.json(
      "/api/parent/dashboard",
      { plan: "basic" },
      "PATCH"
    );
    assert.equal(pPlan.status, 200);
    assert.equal(pPlan.data.plan, "basic");

    // 10. Reset DB back to completely clean mock-free state
    assert.equal(
      (await teacher.json("/api/dev/emulator", { action: "reset_db" })).status,
      200
    );

    console.log("ALL E2E CHECKS PASSED!");
  } finally {
    server.kill();
  }
}

runTests().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
