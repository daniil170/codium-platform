"use client";

import { useCallback, useEffect, useState } from "react";

interface GroupItem {
  id: string;
  name: string;
  schedule: string;
  studentsCount: number;
  inviteCode: string;
}

interface StudentStat {
  id: string;
  name: string;
  email: string;
  linkCode: string | null;
  groupId: string | null;
  plan: string;
  attendance: string;
  hwDone: string;
  xp: number;
  coins: number;
}

interface EnrolledCredentials {
  name: string;
  email: string;
  password: string;
  linkCode: string;
  groupName: string;
  plan: string;
}

interface HomeworkItem {
  id: string;
  lessonNumber: number;
  title: string;
  status: string;
  xp: number;
  submissionText: string;
  submissionCode: string;
  teacherComment: string;
  student: { id: string; name: string };
}

interface LessonOption {
  id: string;
  number: number;
  module: string;
  title: string;
  date: string;
  status: string;
  summary: string;
  zoomUrl: string | null;
}

interface TrialLeadItem {
  id: string;
  parentName: string;
  childName: string;
  childAge: string;
  contact: string;
  plan: string;
  status: string;
}

export default function TeacherPage() {
  const [summary, setSummary] = useState({
    avgXp: 0,
    avgAttendance: 100,
    avgHwRate: 0,
  });
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [studentStats, setStudentStats] = useState<StudentStat[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [lessons, setLessons] = useState<LessonOption[]>([]);
  const [leads, setLeads] = useState<TrialLeadItem[]>([]);

  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupSchedule, setNewGroupSchedule] = useState("Вт / Пт · 17:00");
  const [comments, setComments] = useState<Record<string, string>>({});

  // Lesson & News creation state
  const [lessonNumber, setLessonNumber] = useState("1");
  const [lessonModule, setLessonModule] = useState("Модуль 1 · Знакомство с ИИ");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDate, setLessonDate] = useState("Пн, 18:00");
  const [lessonSummary, setLessonSummary] = useState("");
  const [lessonPrompt, setLessonPrompt] = useState("");
  const [lessonCode, setLessonCode] = useState("");
  const [lessonZoomUrl, setLessonZoomUrl] = useState("");
  const [lessonHwTitle, setLessonHwTitle] = useState("");
  const [lessonHwXp, setLessonHwXp] = useState("100");
  const [newsText, setNewsText] = useState("");

  // Attendance quick mark
  const [attLessonId, setAttLessonId] = useState("");
  const [attStudentId, setAttStudentId] = useState("");
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editZoomUrl, setEditZoomUrl] = useState("");

  // Student enrollment from lead or manual
  const [enrollName, setEnrollName] = useState("");
  const [enrollEmail, setEnrollEmail] = useState("");
  const [enrollPassword, setEnrollPassword] = useState("");
  const [enrollGroupId, setEnrollGroupId] = useState("");
  const [enrollPlan, setEnrollPlan] = useState<"basic" | "extended">("extended");
  const [enrollLeadId, setEnrollLeadId] = useState<string | null>(null);
  const [issuedCredentials, setIssuedCredentials] =
    useState<EnrolledCredentials | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passNotice, setPassNotice] = useState<string | null>(null);

  const [notice, setNotice] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/teacher/dashboard", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setSummary(data.summary);
    setGroups(data.groups ?? []);
    setStudentStats(data.studentStats ?? []);
    setHomeworks(data.homeworks ?? []);
    setLessons(data.lessons ?? []);
    setLeads(data.leads ?? []);
    setAttLessonId((prev) => prev || data.lessons?.[0]?.id || "");
    setAttStudentId((prev) => prev || data.studentStats?.[0]?.id || "");
    setEnrollGroupId((prev) => prev || data.groups?.[0]?.id || "");
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/teacher/dashboard", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setSummary(data.summary);
        setGroups(data.groups ?? []);
        setStudentStats(data.studentStats ?? []);
        setHomeworks(data.homeworks ?? []);
        setLessons(data.lessons ?? []);
        setLeads(data.leads ?? []);
        setAttLessonId(data.lessons?.[0]?.id || "");
        setAttStudentId(data.studentStats?.[0]?.id || "");
        setEnrollGroupId(data.groups?.[0]?.id || "");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const res = await fetch("/api/teacher/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_group",
        name: newGroupName.trim(),
        schedule: newGroupSchedule.trim(),
      }),
    });
    if (res.ok) {
      setNewGroupName("");
      setNotice("Новая группа создана!");
      await loadDashboard();
    }
  };

  const publishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsText.trim()) return;
    const res = await fetch("/api/teacher/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_news", text: newsText.trim() }),
    });
    if (res.ok) {
      setNewsText("");
      setNotice("Новость опубликована в ленте учеников!");
    }
  };

  const markAttendance = async (present: boolean) => {
    if (!attLessonId || !attStudentId) return;
    const res = await fetch("/api/teacher/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: attLessonId,
        studentId: attStudentId,
        present,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(data.message || "Посещаемость обновлена!");
      await loadDashboard();
    }
  };

  const updateLeadStatus = async (leadId: string, status: string) => {
    const res = await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, status }),
    });
    if (res.ok) {
      setNotice("Статус заявки обновлён!");
      await loadDashboard();
    }
  };

  const createLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        number: Number(lessonNumber) || 1,
        module: lessonModule.trim(),
        title: lessonTitle.trim(),
        date: lessonDate.trim(),
        summary: lessonSummary.trim(),
        promptExample: lessonPrompt.trim(),
        codeExample: lessonCode,
        zoomUrl: lessonZoomUrl.trim(),
        homeworkTitle: lessonHwTitle.trim(),
        homeworkXp: Number(lessonHwXp) || 100,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Проверьте формат полей урока");
      return;
    }
    setLessonNumber(String((Number(lessonNumber) || 1) + 1));
    setLessonTitle("");
    setLessonSummary("");
    setLessonPrompt("");
    setLessonCode("");
    setLessonHwTitle("");
    setNotice("Урок, конспект и домашнее задание добавлены!");
    await loadDashboard();
  };

  const startEditLesson = (l: LessonOption) => {
    setEditingLessonId(l.id);
    setEditTitle(l.title);
    setEditDate(l.date);
    setEditSummary(l.summary);
    setEditZoomUrl(l.zoomUrl ?? "");
  };

  const saveEditLesson = async (lessonId: string) => {
    const res = await fetch("/api/lessons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId,
        title: editTitle,
        date: editDate,
        summary: editSummary,
        zoomUrl: editZoomUrl,
      }),
    });
    if (res.ok) {
      setEditingLessonId(null);
      setNotice("Урок обновлён!");
      await loadDashboard();
    }
  };

  const toggleLessonStatus = async (l: LessonOption) => {
    const nextStatus = l.status === "completed" ? "upcoming" : "completed";
    const res = await fetch("/api/lessons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: l.id, status: nextStatus }),
    });
    if (res.ok) {
      setNotice(`Статус Урока ${l.number} обновлён.`);
      await loadDashboard();
    }
  };

  const deleteLesson = async (lessonId: string) => {
    const res = await fetch(
      `/api/lessons?lessonId=${encodeURIComponent(lessonId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setNotice("Урок удалён.");
      await loadDashboard();
    }
  };

  const startEnrollFromLead = (lead: TrialLeadItem) => {
    const slug = lead.childName
      .toLowerCase()
      .replace(/[^a-z0-9]/gi, "")
      .slice(0, 10);
    setEnrollName(lead.childName);
    setEnrollEmail(
      `${slug || "student"}.${lead.id.slice(-4).toLowerCase()}@codium.school`
    );
    setEnrollPassword("");
    setEnrollPlan(lead.plan === "basic" ? "basic" : "extended");
    setEnrollLeadId(lead.id);
    setIssuedCredentials(null);
    document
      .getElementById("enroll-student-card")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const enrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setCopiedCreds(false);
    const res = await fetch("/api/teacher/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: enrollName,
        email: enrollEmail,
        password: enrollPassword,
        groupId: enrollGroupId || undefined,
        plan: enrollPlan,
        leadId: enrollLeadId,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Не удалось зачислить ученика");
      return;
    }
    setIssuedCredentials(data.credentials);
    setEnrollName("");
    setEnrollEmail("");
    setEnrollPassword("");
    setEnrollLeadId(null);
    setNotice(`Ученик ${data.credentials.name} зачислен и добавлен в группу!`);
    await loadDashboard();
  };

  const changeStudentGroup = async (studentId: string, groupId: string) => {
    const res = await fetch("/api/teacher/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, groupId: groupId || null }),
    });
    if (res.ok) {
      setNotice("Группа ученика обновлена.");
      await loadDashboard();
    }
  };

  const resetStudentPassword = async (st: StudentStat) => {
    setNotice(null);
    const res = await fetch("/api/teacher/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: st.id, action: "reset_password" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Не удалось сбросить пароль ученика");
      return;
    }
    setIssuedCredentials({
      name: st.name,
      email: st.email,
      password: data.password,
      linkCode: st.linkCode ?? "—",
      groupName:
        groups.find((g) => g.id === st.groupId)?.name ?? "Без группы",
      plan: st.plan,
    });
    setNotice(`Новый пароль для ${st.name} создан — отправьте его родителю.`);
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassNotice(null);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPassNotice(data.error || "Не удалось обновить пароль");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPassNotice(data.message || "Пароль обновлён!");
  };

  const copyCredentials = async () => {
    if (!issuedCredentials) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://codium.school";
    const text = [
      `Добро пожаловать в Codium School!`,
      `Ученик: ${issuedCredentials.name}`,
      `Группа: ${issuedCredentials.groupName}`,
      `Вход на платформу: ${origin}/login`,
      `Email (логин): ${issuedCredentials.email}`,
      `Пароль: ${issuedCredentials.password}`,
      `Код для привязки кабинета родителя: ${issuedCredentials.linkCode}`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedCreds(true);
  };

  const reviewHomework = async (
    id: string,
    action: "approve" | "revision",
    bonusXp = 0
  ) => {
    const res = await fetch("/api/homeworks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        homeworkId: id,
        action,
        teacherComment: comments[id] ?? "",
        bonusXp,
      }),
    });
    if (res.ok) {
      setNotice(
        action === "approve"
          ? "Домашка принята, XP и Кодикоины начислены!"
          : "Задание возвращено на доработку."
      );
      await loadDashboard();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Кабинет преподавателя
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Статистика, посещаемость, заявки с лендинга, уроки и проверка домашних заданий.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Средний XP</div>
          <div className="mt-2 text-2xl font-extrabold">{summary.avgXp} XP</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Посещаемость</div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {summary.avgAttendance}%
          </div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold text-zinc-500">Сдача домашек</div>
          <div className="mt-2 text-2xl font-extrabold text-orange-500">
            {summary.avgHwRate}%
          </div>
        </div>
      </div>

      {/* Attendance + News Feed Post */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Отметка посещаемости созвона (+50 XP)</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={attLessonId}
              onChange={(e) => setAttLessonId(e.target.value)}
              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  Урок {l.number}: {l.title}
                </option>
              ))}
            </select>
            <select
              value={attStudentId}
              onChange={(e) => setAttStudentId(e.target.value)}
              className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
            >
              {studentStats.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => markAttendance(true)}
              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Был на уроке (+50 XP)
            </button>
            <button
              type="button"
              onClick={() => markAttendance(false)}
              className="cursor-pointer rounded-xl border border-orange-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:border-rose-400 dark:border-zinc-700 dark:text-zinc-300"
            >
              Отсутствовал
            </button>
          </div>
        </div>

        <form
          onSubmit={publishNews}
          className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="font-bold">Опубликовать новость в ленту школы</h2>
          <input
            type="text"
            value={newsText}
            onChange={(e) => setNewsText(e.target.value)}
            placeholder="Например: Завтра в 18:00 защита проектов!"
            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
          >
            Опубликовать новость
          </button>
        </form>
      </div>

      {/* Create Group + Active Groups */}
      <div className="grid gap-5 lg:grid-cols-12">
        <form
          onSubmit={createGroup}
          className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="font-bold">Создать новую группу</h2>
          <input
            type="text"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Название (например, Пилот-2)"
            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <input
            type="text"
            value={newGroupSchedule}
            onChange={(e) => setNewGroupSchedule(e.target.value)}
            placeholder="Расписание (например, Вт / Пт · 17:00)"
            className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Создать группу
          </button>
        </form>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-bold">Мои группы ({groups.length})</h2>
          <div className="mt-4 space-y-3">
            {groups.map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div>
                  <div className="font-bold">{g.name}</div>
                  <div className="text-xs text-zinc-500">
                    {g.schedule} · Учеников: {g.studentsCount}
                  </div>
                </div>
                <span className="rounded-lg bg-orange-500/10 px-3 py-1 font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                  Код: {g.inviteCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add New Lesson with Format Guide */}
      <form
        onSubmit={createLesson}
        className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Добавить урок, конспект и домашку</h2>
          <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
            Сразу появится у всех учеников
          </span>
        </div>

        {/* Instruction Cheat Sheet */}
        <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
          <div className="font-bold text-orange-600 dark:text-orange-400">
            Инструкция по формату и количеству символов:
          </div>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            <li>• <b>Номер урока:</b> целое число от <code>1</code> до <code>99</code>.</li>
            <li>• <b>Модуль (3–60 симв.):</b> формат <code>Модуль 1 · Название</code>.</li>
            <li>• <b>Название темы (5–100 симв.):</b> короткий понятный заголовок.</li>
            <li>• <b>Дата и время (2–40 симв.):</b> напр. <code>Пн, 18:00</code> или <code>12 янв, 18:00</code>.</li>
            <li>• <b>Краткий конспект (20–600 симв.):</b> 2–4 простых предложения для 8–10 лет.</li>
            <li>• <b>Пример промпта (до 400 симв.):</b> в 4 блоках: <i>Роль, Задача, Стиль, Формат</i>.</li>
            <li>• <b>Пример кода (до 2000 симв.):</b> рабочий HTML-фрагмент для песочницы.</li>
            <li>• <b>Ссылка на созвон:</b> URL с <code>https://...</code> (необязательно).</li>
          </ul>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-500">
              Номер (1–99)
            </span>
            <input
              type="number"
              min={1}
              max={99}
              required
              value={lessonNumber}
              onChange={(e) => setLessonNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
              <span>Модуль</span>
              <span>{lessonModule.length}/60</span>
            </span>
            <input
              type="text"
              required
              maxLength={60}
              value={lessonModule}
              onChange={(e) => setLessonModule(e.target.value)}
              placeholder="Модуль 1 · Знакомство с ИИ"
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
              <span>Дата / время</span>
              <span>{lessonDate.length}/40</span>
            </span>
            <input
              type="text"
              required
              maxLength={40}
              value={lessonDate}
              onChange={(e) => setLessonDate(e.target.value)}
              placeholder="Пн, 18:00"
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>

        <label className="block">
          <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
            <span>Название темы урока (5–100 символов)</span>
            <span>{lessonTitle.length}/100</span>
          </span>
          <input
            type="text"
            required
            minLength={5}
            maxLength={100}
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="Как работают нейросети и что такое промпт"
            className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
        </label>

        <label className="block">
          <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
            <span>Краткий электронный конспект (20–600 символов)</span>
            <span>{lessonSummary.length}/600</span>
          </span>
          <textarea
            required
            minLength={20}
            maxLength={600}
            value={lessonSummary}
            onChange={(e) => setLessonSummary(e.target.value)}
            rows={3}
            placeholder="Объясните главную мысль урока простым языком..."
            className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-sm outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="block">
            <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
              <span>Пример промпта (для кнопки «Попробовать»)</span>
              <span>{lessonPrompt.length}/400</span>
            </span>
            <textarea
              maxLength={400}
              value={lessonPrompt}
              onChange={(e) => setLessonPrompt(e.target.value)}
              rows={2}
              placeholder="Ты добрый учитель. Объясни тему простыми словами..."
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="flex justify-between text-[11px] font-semibold text-zinc-500">
              <span>Пример HTML/CSS/JS кода (до 2000 симв.)</span>
              <span>{lessonCode.length}/2000</span>
            </span>
            <textarea
              maxLength={2000}
              value={lessonCode}
              onChange={(e) => setLessonCode(e.target.value)}
              rows={2}
              placeholder='<button onclick="alert(1)">Нажми</button>'
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <label className="block sm:col-span-2">
            <span className="text-[11px] font-semibold text-zinc-500">
              Домашнее задание к уроку (необязательно)
            </span>
            <input
              type="text"
              value={lessonHwTitle}
              onChange={(e) => setLessonHwTitle(e.target.value)}
              placeholder="По умолчанию: Практика к уроку №..."
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-500">
              Награда XP
            </span>
            <input
              type="number"
              min={10}
              max={500}
              value={lessonHwXp}
              onChange={(e) => setLessonHwXp(e.target.value)}
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-500">
              Ссылка Zoom/Meet
            </span>
            <input
              type="url"
              value={lessonZoomUrl}
              onChange={(e) => setLessonZoomUrl(e.target.value)}
              placeholder="https://zoom.us/j/..."
              className="mt-1 w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600"
        >
          Добавить урок и создать ДЗ ученикам
        </button>
      </form>

      {/* Lessons CRUD Manager */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Управление уроками и расписанием ({lessons.length})</h2>
        <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {lessons.map((l) => (
            <div
              key={l.id}
              className="rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            >
              {editingLessonId === l.id ? (
                <div className="space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Название"
                      className="rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 outline-none dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <input
                      type="text"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      placeholder="Дата / время"
                      className="rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 outline-none dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </div>
                  <input
                    type="text"
                    value={editZoomUrl}
                    onChange={(e) => setEditZoomUrl(e.target.value)}
                    placeholder="Ссылка Zoom / Meet"
                    className="w-full rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <textarea
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => saveEditLesson(l.id)}
                      className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      Сохранить
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLessonId(null)}
                      className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-1.5 font-semibold dark:border-zinc-700"
                    >
                      Отмена
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">
                      Урок {l.number}: {l.title}{" "}
                      <span className="font-normal text-zinc-400">
                        · {l.date}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-zinc-500">
                      {l.summary}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleLessonStatus(l)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 font-semibold ${
                        l.status === "completed"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                      }`}
                    >
                      {l.status === "completed" ? "Проведён" : "Предстоит"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditLesson(l)}
                      className="cursor-pointer rounded-lg border border-orange-200 bg-white px-2.5 py-1 font-semibold hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900"
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLesson(l.id)}
                      className="cursor-pointer rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Trial Leads from Landing Page */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Заявки на пробный урок с лендинга ({leads.length})</h2>
        <div className="mt-4 space-y-2.5">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <span className="font-bold">{lead.parentName}</span> · Ребёнок:{" "}
                {lead.childName} ({lead.childAge}) · Контакт:{" "}
                <span className="font-mono text-orange-600 dark:text-orange-400">
                  {lead.contact}
                </span>{" "}
                · Тариф: {lead.plan === "extended" ? "С Коди-ботом" : "Базовый"}
              </div>
              <div className="flex items-center gap-2">
                {lead.status !== "enrolled" && (
                  <button
                    type="button"
                    onClick={() => startEnrollFromLead(lead)}
                    className="cursor-pointer rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600"
                  >
                    Зачислить ученика
                  </button>
                )}
                <select
                  value={lead.status}
                  onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                  className="rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="new">Новая</option>
                  <option value="contacted">Связались</option>
                  <option value="enrolled">Зачислен</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enroll Student & Issue Credentials */}
      <div
        id="enroll-student-card"
        className="space-y-4 rounded-2xl border border-orange-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold">
              Зачислить ученика и выдать доступы родителю
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              После созвона с родителем создайте аккаунт ученика, добавьте его в группу и отправьте логин/пароль.
            </p>
          </div>
          {enrollLeadId && (
            <button
              type="button"
              onClick={() => setEnrollLeadId(null)}
              className="cursor-pointer text-xs font-semibold text-orange-500 hover:underline"
            >
              Отвязать заявку
            </button>
          )}
        </div>

        <form onSubmit={enrollStudent} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            required
            value={enrollName}
            onChange={(e) => setEnrollName(e.target.value)}
            placeholder="Имя ученика (напр. Егор С.)"
            className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <input
            type="email"
            required
            value={enrollEmail}
            onChange={(e) => setEnrollEmail(e.target.value)}
            placeholder="Email для входа"
            className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <input
            type="text"
            value={enrollPassword}
            onChange={(e) => setEnrollPassword(e.target.value)}
            placeholder="Пароль (авто, если пусто)"
            className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <select
            value={enrollGroupId}
            onChange={(e) => setEnrollGroupId(e.target.value)}
            className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={enrollPlan}
              onChange={(e) =>
                setEnrollPlan(e.target.value === "basic" ? "basic" : "extended")
              }
              className="flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-2.5 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
            >
              <option value="extended">С Коди-ботом</option>
              <option value="basic">Базовый</option>
            </select>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
            >
              Создать
            </button>
          </div>
        </form>

        {issuedCredentials && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">
                Готово! Данные для входа ученика ({issuedCredentials.name}):
              </span>
              <button
                type="button"
                onClick={copyCredentials}
                className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                {copiedCreds ? "Скопировано!" : "Скопировать для родителя"}
              </button>
            </div>
            <div className="mt-2 grid gap-1 font-mono text-[11px] sm:grid-cols-2">
              <div>Логин: {issuedCredentials.email}</div>
              <div>Пароль: {issuedCredentials.password}</div>
              <div>Группа: {issuedCredentials.groupName}</div>
              <div>Код родителя: {issuedCredentials.linkCode}</div>
            </div>
          </div>
        )}
      </div>

      {/* Student Stats Table */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Ученики и группы ({studentStats.length})</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 text-xs text-zinc-500 dark:border-zinc-800">
                <th className="pb-2">Ученик</th>
                <th className="pb-2">Группа</th>
                <th className="pb-2">Код родителя</th>
                <th className="pb-2">Посещаемость</th>
                <th className="pb-2">Принято ДЗ</th>
                <th className="pb-2">Монеты</th>
                <th className="pb-2">Опыт</th>
                <th className="pb-2">Безопасность</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100/60 dark:divide-zinc-800">
              {studentStats.map((st) => (
                <tr key={st.id}>
                  <td className="py-3">
                    <div className="font-semibold">{st.name}</div>
                    <div className="font-mono text-[11px] text-zinc-400">
                      {st.email}
                    </div>
                  </td>
                  <td className="py-3">
                    <select
                      value={st.groupId ?? ""}
                      onChange={(e) => changeStudentGroup(st.id, e.target.value)}
                      className="rounded-lg border border-orange-200 bg-[#FFFBF7] px-2 py-1 text-xs font-semibold outline-none dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="">Без группы</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 font-mono text-xs text-zinc-500">
                    {st.linkCode ?? "—"}
                  </td>
                  <td className="py-3">{st.attendance}</td>
                  <td className="py-3">{st.hwDone}</td>
                  <td className="py-3 font-semibold text-indigo-500">
                    {st.coins} CC
                  </td>
                  <td className="py-3 font-bold text-orange-500">{st.xp} XP</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => resetStudentPassword(st)}
                      className="cursor-pointer rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 hover:bg-orange-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-orange-300"
                    >
                      Сбросить пароль
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Homework Queue */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Очередь проверки домашних заданий</h2>
        <div className="mt-4 space-y-3">
          {homeworks.map((hw) => (
            <div
              key={hw.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-orange-500">
                    {hw.student?.name ?? "Ученик"} · Урок {hw.lessonNumber}
                  </span>
                  <span className="rounded-full bg-zinc-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {hw.status}
                  </span>
                </div>
                <div className="mt-1 font-bold">{hw.title}</div>
                {hw.submissionText && (
                  <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    Ответ: {hw.submissionText}
                  </p>
                )}
                {hw.submissionCode && (
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-900 p-2.5 font-mono text-[11px] text-orange-300">
                    {hw.submissionCode}
                  </pre>
                )}
              </div>

              {hw.status === "approved" ? (
                <span className="self-start rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Принято (+{hw.xp} XP)
                  {hw.teacherComment ? ` · «${hw.teacherComment}»` : ""}
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={comments[hw.id] ?? ""}
                    onChange={(e) =>
                      setComments((prev) => ({
                        ...prev,
                        [hw.id]: e.target.value,
                      }))
                    }
                    placeholder="Комментарий ученику..."
                    className="min-w-[200px] flex-1 rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => reviewHomework(hw.id, "approve", 0)}
                    className="cursor-pointer rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                  >
                    Зачесть (+{hw.xp} XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewHomework(hw.id, "approve", 30)}
                    className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Креатив (+{hw.xp + 30} XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewHomework(hw.id, "revision")}
                    className="cursor-pointer rounded-xl border border-orange-200 px-3 py-2 text-xs font-semibold text-zinc-600 hover:border-rose-400 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    На доработку
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Teacher Account Security */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-bold">Безопасность моего аккаунта</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Смена пароля немедленно завершает все старые активные сессии на других устройствах.
        </p>
        {passNotice && (
          <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-orange-300">
            {passNotice}
          </div>
        )}
        <form
          onSubmit={handleChangeOwnPassword}
          className="mt-3 grid gap-3 sm:grid-cols-3"
        >
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Текущий пароль"
            className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Новый пароль (от 8 симв., буква+цифра)"
            className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-orange-500 dark:hover:bg-orange-600"
          >
            Обновить пароль
          </button>
        </form>
      </div>
    </div>
  );
}
