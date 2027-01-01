import assert from "node:assert/strict";
import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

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
const E2E_DB_REL = "file:./e2e-test.db";
const E2E_DB_PATH = path.join(process.cwd(), "prisma", "e2e-test.db");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CookieClient {
  constructor() {
    this.cookies = new Map();
  }

  async fetch(urlPath, init = {}) {
    const headers = new Headers(init.headers || {});
    if (this.cookies.size > 0) {
      headers.set(
        "cookie",
        Array.from(this.cookies.entries())
          .map(([k, v]) => `${k}=${v}`)
          .join("; ")
      );
    }
    const res = await fetch(`${BASE}${urlPath}`, {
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

  async json(urlPath, body, method = "POST") {
    const res = await this.fetch(urlPath, {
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
  for (let i = 0; i < 40; i += 1) {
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
  for (const ext of ["", "-journal", "-wal", "-shm"]) {
    const p = `${E2E_DB_PATH}${ext}`;
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }

  execSync(
    "npx prisma db push --schema=prisma/schema.local.prisma --skip-generate",
    {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: E2E_DB_REL },
    }
  );

  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "ignore",
    env: {
      ...process.env,
      DATABASE_URL: E2E_DB_REL,
      DATABASE_URL_POOLED: "",
      ENABLE_LOCAL_EMULATORS: "true",
    },
  });

  try {
    await waitForServer();
    console.log(`E2E server ready on ${BASE}`);

    // 1. Health, PWA manifest/SW/offline, Legal pages & Auth Guard
    const health = await fetch(`${BASE}/api/health`).then((r) => r.json());
    assert.equal(health.status, "ok");

    assert.equal((await fetch(`${BASE}/privacy`)).status, 200);
    assert.equal((await fetch(`${BASE}/terms`)).status, 200);

    const manifestRes = await fetch(`${BASE}/manifest.webmanifest`);
    assert.equal(manifestRes.status, 200);
    const manifestJson = await manifestRes.json();
    assert.equal(manifestJson.display, "standalone");
    assert.ok(manifestJson.icons.some((i) => i.sizes === "192x192"));
    assert.ok(manifestJson.icons.some((i) => i.sizes === "512x512"));

    const swRes = await fetch(`${BASE}/sw.js`);
    assert.equal(swRes.status, 200);
    assert.equal(swRes.headers.get("service-worker-allowed"), "/");

    const offlineRes = await fetch(`${BASE}/offline`);
    assert.equal(offlineRes.status, 200);

    const anon = new CookieClient();
    const guardRes = await anon.fetch("/app");
    assert.equal(guardRes.status, 307);
    assert.ok(guardRes.headers.get("location")?.includes("/login"));

    // 2. Public registration is disabled (403)
    const regBlocked = await anon.json("/api/auth/register", {
      name: "Публичный Гость",
      email: "guest@codium.school",
      password: "StrongPass123",
      role: "parent",
    });
    assert.equal(regBlocked.status, 403);

    // 3. Both verified teachers log in
    const daniilPass = readLocalEnvPassword("SEED_TEACHER_DANIIL_PASSWORD");
    const adilPass = readLocalEnvPassword("SEED_TEACHER_ADIL_PASSWORD");
    assert.ok(daniilPass && adilPass, "Teacher seed passwords must be set in .env");

    const adil = new CookieClient();
    assert.equal(
      (
        await adil.json("/api/auth/login", {
          email: "adil@codium.school",
          password: adilPass,
        })
      ).status,
      200
    );

    const teacher = new CookieClient();
    assert.equal(
      (
        await teacher.json("/api/auth/login", {
          email: "daniil@codium.school",
          password: daniilPass,
        })
      ).status,
      200
    );

    // Verify clean initial DB (0 lessons, 0 students, 0 homeworks)
    const initialDash = await teacher
      .fetch("/api/teacher/dashboard")
      .then((r) => r.json());
    assert.equal(initialDash.lessons.length, 0);
    assert.equal(initialDash.studentStats.length, 0);
    assert.equal(initialDash.homeworks.length, 0);

    // 4. Teacher creates Group & Lesson (check validation + authoring)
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
      summary: "Коротко",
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

    // 5. Landing Trial Lead: require full name & surname for parent and child
    const badLead = await anon.json("/api/leads", {
      parentName: "Айгуль",
      childName: "Тимур",
      childAge: "4 класс",
      contact: "@aigul_test",
      acceptedLegal: true,
    });
    assert.equal(badLead.status, 400);

    const noLegalLead = await anon.json("/api/leads", {
      parentFirstName: "Айгуль",
      parentLastName: "Серикова",
      childFirstName: "Тимур",
      childLastName: "Сериков",
      childAge: "5 класс",
      contact: "@aigul_serikova",
      acceptedLegal: false,
    });
    assert.equal(noLegalLead.status, 400);

    const leadRes = await anon.json("/api/leads", {
      parentFirstName: "Айгуль",
      parentLastName: "Серикова",
      childFirstName: "Тимур",
      childLastName: "Сериков",
      childAge: "5 класс",
      contact: "@aigul_serikova",
      plan: "extended",
      acceptedLegal: true,
    });
    assert.equal(leadRes.status, 200);
    assert.equal(leadRes.data.lead.parentName, "Айгуль Серикова");
    assert.equal(leadRes.data.lead.childName, "Тимур Сериков");

    // 6. Teacher issues @codium.school accounts (pair Student + Parent) & validates domain
    const badDomainEnroll = await teacher.json("/api/teacher/students", {
      mode: "student_only",
      name: "Тест Ученик",
      email: "test@gmail.com",
    });
    assert.equal(badDomainEnroll.status, 400);

    const s1Enroll = await teacher.json("/api/teacher/students", {
      mode: "pair",
      name: "Тимур Сериков",
      email: "timur.serikov@codium.school",
      parentName: "Айгуль Серикова",
      parentEmail: "aigul.serikova@codium.school",
      plan: "extended",
      groupId: groupRes.data.group.id,
      leadId: leadRes.data.lead.id,
    });
    assert.equal(s1Enroll.status, 200);
    assert.ok(s1Enroll.data.credentials.password);
    assert.ok(s1Enroll.data.credentials.parentAccount.password);

    const s2Enroll = await teacher.json("/api/teacher/students", {
      mode: "student_only",
      name: "София Романова",
      email: "sofia.romanova@codium.school",
      plan: "extended",
      groupId: groupRes.data.group.id,
    });
    assert.equal(s2Enroll.status, 200);

    // Check teacher dashboard persists & decrypts issuedPassword + ZERO auto-homework on enroll
    const dashAfterEnroll = await teacher
      .fetch("/api/teacher/dashboard")
      .then((r) => r.json());
    const timurStat = dashAfterEnroll.studentStats.find(
      (s) => s.email === "timur.serikov@codium.school"
    );
    const aigulParentStat = dashAfterEnroll.parents.find(
      (p) => p.email === "aigul.serikova@codium.school"
    );
    assert.equal(
      timurStat.issuedPassword,
      s1Enroll.data.credentials.password
    );
    assert.equal(
      aigulParentStat.issuedPassword,
      s1Enroll.data.credentials.parentAccount.password
    );
    assert.equal(dashAfterEnroll.homeworks.length, 0);

    // 7. Teacher manually creates & deletes Homework, Student submits, Teacher approves
    const hwCreate = await teacher.json("/api/homeworks", {
      lessonNumber: 1,
      title: "Сделать визитку Коди-Бота в песочнице",
      xp: 120,
      coinsReward: 50,
      targetType: "student",
      studentId: timurStat.id,
    });
    assert.equal(hwCreate.status, 200);
    assert.equal(hwCreate.data.createdCount, 1);

    const student = new CookieClient();
    assert.equal(
      (
        await student.json("/api/auth/login", {
          email: s1Enroll.data.credentials.email,
          password: s1Enroll.data.credentials.password,
        })
      ).status,
      200
    );

    // Student cannot see teacher or emulator endpoints, and cannot see issuedPassword in /api/auth/me
    assert.equal((await student.fetch("/api/teacher/dashboard")).status, 403);
    assert.equal((await student.fetch("/api/dev/emulator")).status, 403);
    const meJson = await student.fetch("/api/auth/me").then((r) => r.json());
    assert.equal(meJson.user.passwordHash, undefined);
    assert.equal(meJson.user.issuedPasswordEncrypted, undefined);

    const sHws = await student.fetch("/api/homeworks").then((r) => r.json());
    assert.equal(sHws.homeworks.length, 1);
    const hwId = sHws.homeworks[0].id;

    assert.equal(
      (
        await student.json("/api/homeworks", {
          homeworkId: hwId,
          submissionText: "Готова визитка!",
          submissionCode: "<h1>Codi-Bot</h1>",
        })
      ).status,
      200
    );
    assert.equal(
      (
        await teacher.json(
          "/api/homeworks",
          {
            homeworkId: hwId,
            action: "approve",
            teacherComment: "Отличная работа!",
          },
          "PATCH"
        )
      ).status,
      200
    );

    // 8. AI Sandbox, Codi-Bot, PromptBook, Games, Shop, Portfolio & Reactions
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
    assert.equal(
      (
        await student.json("/api/prompts", {
          title: "E2E",
          role: "Робот",
          task: "Игра про космос",
          style: "Весело",
          format: "Список",
        })
      ).status,
      200
    );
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

    const student2 = new CookieClient();
    assert.equal(
      (
        await student2.json("/api/auth/login", {
          email: s2Enroll.data.credentials.email,
          password: s2Enroll.data.credentials.password,
        })
      ).status,
      200
    );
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

    // 9. Messenger DM isolation, Calls token & 3D Codi-Bot Assistant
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
    const s2Msgs = await student2.fetch("/api/messages").then((r) => r.json());
    assert.equal(
      s2Msgs.threads.some((t) => t.id === dmThread.id),
      false
    );
    assert.equal((await student.fetch("/api/calls/token")).status, 200);

    const guestAssist = await anon.json("/api/assistant", {
      question: "Какая программа курса?",
      currentPath: "/",
    });
    assert.equal(guestAssist.status, 200);
    assert.ok(guestAssist.data.answer.length > 5);

    const teacherAssistLesson = await teacher.json("/api/assistant", {
      question: "Какой следующий урок?",
      currentPath: "/app/teacher",
    });
    assert.equal(teacherAssistLesson.status, 200);
    assert.ok(teacherAssistLesson.data.answer.length > 5);

    // 10. Parent logs in with teacher-issued @codium.school creds & already sees auto-linked child
    const parent = new CookieClient();
    assert.equal(
      (
        await parent.json("/api/auth/login", {
          email: s1Enroll.data.credentials.parentAccount.email,
          password: s1Enroll.data.credentials.parentAccount.password,
        })
      ).status,
      200
    );
    const pDash = await parent
      .fetch("/api/parent/dashboard")
      .then((r) => r.json());
    assert.equal(pDash.child?.id, timurStat.id);

    const pPlan = await parent.json(
      "/api/parent/dashboard",
      { plan: "basic" },
      "PATCH"
    );
    assert.equal(pPlan.status, 200);
    assert.equal(pPlan.data.plan, "basic");

    // 11. Course Certificates: Teacher issues -> Student & Parent see it -> Public QR check -> Delete
    const certIssue = await teacher.json("/api/certificates", {
      studentId: timurStat.id,
      courseTitle: "Программирование и ИИ с нуля",
      achievementTitle: "Лучший проект пилота",
    });
    assert.equal(certIssue.status, 200);
    const certNumber = certIssue.data.certificate.certificateNumber;
    assert.ok(certNumber.startsWith("CS-"));

    const sCerts = await student
      .fetch("/api/certificates")
      .then((r) => r.json());
    assert.equal(sCerts.certificates.length, 1);
    assert.equal(sCerts.certificates[0].certificateNumber, certNumber);

    const pCerts = await parent
      .fetch("/api/certificates")
      .then((r) => r.json());
    assert.equal(pCerts.certificates.length, 1);

    const publicVerify = await anon.fetch(
      `/api/certificates?number=${encodeURIComponent(certNumber)}`
    );
    assert.equal(publicVerify.status, 200);
    const publicPage = await anon.fetch(`/cert/${encodeURIComponent(certNumber)}`);
    assert.equal(publicPage.status, 200);

    // 11b. Web Push subscriptions API checks
    assert.equal((await anon.fetch("/api/push")).status, 401);
    const pushKeyRes = await student.fetch("/api/push");
    assert.equal(pushKeyRes.status, 200);
    const pushKeyJson = await pushKeyRes.json();
    assert.ok(pushKeyJson.publicKey && pushKeyJson.publicKey.length > 30);

    const testEndpoint = "https://fcm.googleapis.com/fcm/send/e2e-test-endpoint";
    assert.equal(
      (
        await student.json("/api/push", {
          endpoint: testEndpoint,
          keys: { p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8p8REfXRs", auth: "tBHItJI5svbpez7KI4CCXg" },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await student.json("/api/push", { endpoint: testEndpoint }, "DELETE")
      ).status,
      200
    );

    // 12. Brute-force lockout check: 5 wrong passwords lock account (423)
    const brute = new CookieClient();
    for (let i = 0; i < 4; i += 1) {
      assert.equal(
        (
          await brute.json("/api/auth/login", {
            email: "sofia.romanova@codium.school",
            password: "WrongPassword1",
          })
        ).status,
        401
      );
    }
    assert.equal(
      (
        await brute.json("/api/auth/login", {
          email: "sofia.romanova@codium.school",
          password: "WrongPassword1",
        })
      ).status,
      423
    );

    console.log("ALL E2E CHECKS PASSED!");
  } finally {
    server.kill();
    for (const ext of ["", "-journal", "-wal", "-shm"]) {
      const p = `${E2E_DB_PATH}${ext}`;
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  }
}

runTests().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
