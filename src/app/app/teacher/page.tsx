"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CertificateCard } from "@/components/CertificateCard";
import type { CertificateRecord } from "@/lib/certificate";
import {
  generateClientPassword,
  suggestCodiumEmail,
} from "@/lib/codium-email";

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
  issuedPassword: string | null;
  linkCode: string | null;
  groupId: string | null;
  plan: string;
  parent?: { id: string; name: string; email: string } | null;
  attendance: string;
  hwDone: string;
  xp: number;
  coins: number;
}

interface ParentStat {
  id: string;
  name: string;
  email: string;
  issuedPassword: string | null;
  children: Array<{ id: string; name: string; email: string }>;
}

interface EnrolledCredentials {
  mode?: "pair" | "student_only" | "parent_only";
  name: string;
  email?: string;
  password?: string;
  linkCode?: string;
  groupName: string;
  plan?: string;
  parentAccount?: {
    name: string;
    email: string;
    password: string;
  };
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
  const [parents, setParents] = useState<ParentStat[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [lessons, setLessons] = useState<LessonOption[]>([]);
  const [leads, setLeads] = useState<TrialLeadItem[]>([]);

  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupSchedule, setNewGroupSchedule] = useState("Вт / Пт · 17:00");
  const [comments, setComments] = useState<Record<string, string>>({});
  const [newsText, setNewsText] = useState("");

  // Attendance quick mark
  const [attLessonId, setAttLessonId] = useState("");
  const [attStudentId, setAttStudentId] = useState("");

  // Homework manual creation state
  const [hwLessonNumber, setHwLessonNumber] = useState("1");
  const [hwTitle, setHwTitle] = useState("");
  const [hwXp, setHwXp] = useState("100");
  const [hwCoins, setHwCoins] = useState("40");
  const [hwTargetType, setHwTargetType] = useState<"all" | "group" | "student">(
    "all"
  );
  const [hwTargetGroupId, setHwTargetGroupId] = useState("");
  const [hwTargetStudentId, setHwTargetStudentId] = useState("");
  const [creatingHw, setCreatingHw] = useState(false);

  // Student & Parent enrollment from lead or manual
  const [enrollMode, setEnrollMode] = useState<
    "pair" | "student_only" | "parent_only"
  >("pair");
  const [enrollName, setEnrollName] = useState("");
  const [enrollEmail, setEnrollEmail] = useState("");
  const [enrollPassword, setEnrollPassword] = useState("");
  const [enrollParentName, setEnrollParentName] = useState("");
  const [enrollParentEmail, setEnrollParentEmail] = useState("");
  const [enrollParentPassword, setEnrollParentPassword] = useState("");
  const [enrollParentLinkStudentId, setEnrollParentLinkStudentId] =
    useState("");
  const [enrollGroupId, setEnrollGroupId] = useState("");
  const [enrollPlan, setEnrollPlan] = useState<"basic" | "extended">("extended");
  const [enrollLeadId, setEnrollLeadId] = useState<string | null>(null);
  const [issuedCredentials, setIssuedCredentials] =
    useState<EnrolledCredentials | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [revealedPasswords, setRevealedPasswords] = useState<
    Record<string, boolean>
  >({});
  const [copiedAccountId, setCopiedAccountId] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passNotice, setPassNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    "overview" | "homeworks" | "students" | "certificates" | "security"
  >("overview");
  const [notice, setNotice] = useState<string | null>(null);

  // Certificates management
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [certStudentId, setCertStudentId] = useState("");
  const [certCourseTitle, setCertCourseTitle] = useState(
    "Программирование и ИИ с нуля"
  );
  const [certAchievement, setCertAchievement] = useState(
    "Выполнены и защищены все учебные проекты"
  );
  const [certIssuerName, setCertIssuerName] = useState("Ivakin Daniil");
  const [issuingCert, setIssuingCert] = useState(false);
  const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(
    null
  );

  const loadDashboard = useCallback(async () => {
    const [res, certRes] = await Promise.all([
      fetch("/api/teacher/dashboard", { cache: "no-store" }),
      fetch("/api/certificates", { cache: "no-store" }),
    ]);
    if (res.ok) {
      const data = await res.json();
      setSummary(data.summary);
      setGroups(data.groups ?? []);
      setStudentStats(data.studentStats ?? []);
      setParents(data.parents ?? []);
      setHomeworks(data.homeworks ?? []);
      setLessons(data.lessons ?? []);
      setLeads(data.leads ?? []);
      setAttLessonId((prev) => prev || data.lessons?.[0]?.id || "");
      setAttStudentId((prev) => prev || data.studentStats?.[0]?.id || "");
      setCertStudentId((prev) => prev || data.studentStats?.[0]?.id || "");
      setEnrollGroupId((prev) => prev || data.groups?.[0]?.id || "");
      setEnrollParentLinkStudentId(
        (prev) => prev || data.studentStats?.[0]?.id || ""
      );
      setHwTargetGroupId((prev) => prev || data.groups?.[0]?.id || "");
      setHwTargetStudentId((prev) => prev || data.studentStats?.[0]?.id || "");
    }
    if (certRes.ok) {
      const certData = await certRes.json();
      setCertificates(certData.certificates ?? []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/teacher/dashboard", { cache: "no-store" }).then((res) =>
        res.ok ? res.json() : null
      ),
      fetch("/api/certificates", { cache: "no-store" }).then((res) =>
        res.ok ? res.json() : null
      ),
    ])
      .then(([data, certData]) => {
        if (!active) return;
        if (data) {
          setSummary(data.summary);
          setGroups(data.groups ?? []);
          setStudentStats(data.studentStats ?? []);
          setParents(data.parents ?? []);
          setHomeworks(data.homeworks ?? []);
          setLessons(data.lessons ?? []);
          setLeads(data.leads ?? []);
          setAttLessonId(data.lessons?.[0]?.id || "");
          setAttStudentId(data.studentStats?.[0]?.id || "");
          setCertStudentId(data.studentStats?.[0]?.id || "");
          setEnrollGroupId(data.groups?.[0]?.id || "");
          setEnrollParentLinkStudentId(data.studentStats?.[0]?.id || "");
          setHwTargetGroupId(data.groups?.[0]?.id || "");
          setHwTargetStudentId(data.studentStats?.[0]?.id || "");
        }
        if (certData) {
          setCertificates(certData.certificates ?? []);
        }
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

  const startEnrollFromLead = (lead: TrialLeadItem) => {
    setEnrollMode("pair");
    setEnrollName(lead.childName);
    setEnrollEmail(suggestCodiumEmail(lead.childName, `student.${lead.id.slice(-4).toLowerCase()}`));
    setEnrollPassword(generateClientPassword(12));
    setEnrollParentName(lead.parentName);
    setEnrollParentEmail(suggestCodiumEmail(lead.parentName, `parent.${lead.id.slice(-4).toLowerCase()}`));
    setEnrollParentPassword(generateClientPassword(12));
    setEnrollPlan(lead.plan === "basic" ? "basic" : "extended");
    setEnrollLeadId(lead.id);
    setIssuedCredentials(null);
    setActiveTab("students");
    requestAnimationFrame(() => {
      document
        .getElementById("enroll-student-card")
        ?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const enrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setCopiedCreds(false);
    const res = await fetch("/api/teacher/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: enrollMode,
        name: enrollName,
        email: enrollEmail,
        password: enrollPassword,
        parentName: enrollParentName,
        parentEmail: enrollParentEmail,
        parentPassword: enrollParentPassword,
        linkStudentId: enrollParentLinkStudentId || undefined,
        groupId: enrollGroupId || undefined,
        plan: enrollPlan,
        leadId: enrollLeadId,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Не удалось выдать доступы");
      return;
    }
    setIssuedCredentials(data.credentials);
    setEnrollName("");
    setEnrollEmail("");
    setEnrollPassword("");
    setEnrollParentName("");
    setEnrollParentEmail("");
    setEnrollParentPassword("");
    setEnrollLeadId(null);
    setNotice(
      enrollMode === "parent_only"
        ? `Аккаунт родителя ${data.credentials.parentAccount?.name ?? ""} создан!`
        : `Доступы @codium.school для ${data.credentials.name} созданы!`
    );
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
    setCopiedCreds(false);
    const res = await fetch("/api/teacher/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: st.id, action: "reset_password" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Не удалось сгенерировать пароль ученика");
      return;
    }
    setIssuedCredentials({
      mode: "student_only",
      name: st.name,
      email: st.email,
      password: data.password,
      linkCode: st.linkCode ?? "—",
      groupName:
        groups.find((g) => g.id === st.groupId)?.name ?? "Без группы",
      plan: st.plan,
    });
    setNotice(`Новый пароль для ученика ${st.name} сгенерирован!`);
    await loadDashboard();
  };

  const resetParentPassword = async (parent: ParentStat) => {
    setNotice(null);
    setCopiedCreds(false);
    const res = await fetch("/api/teacher/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: parent.id, action: "reset_password" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Не удалось сгенерировать пароль родителя");
      return;
    }
    setIssuedCredentials({
      mode: "parent_only",
      name: parent.children[0]?.name ?? "Кабинет родителя",
      groupName: "Кабинет родителя",
      parentAccount: {
        name: parent.name,
        email: parent.email,
        password: data.password,
      },
    });
    setNotice(`Новый пароль для родителя ${parent.name} сгенерирован!`);
    await loadDashboard();
  };

  const toggleRevealPassword = (id: string) => {
    setRevealedPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copySingleAccount = async (
    id: string,
    title: string,
    email: string,
    password: string
  ) => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://codium-platform.vercel.app";
    const text = [
      `${title} — Codium School`,
      `Вход: ${origin}/login`,
      `Логин: ${email}`,
      `Пароль: ${password}`,
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedAccountId(id);
    setTimeout(() => {
      setCopiedAccountId((prev) => (prev === id ? null : prev));
    }, 2000);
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
      typeof window !== "undefined" ? window.location.origin : "https://codium-platform.vercel.app";
    const lines = [
      `Добро пожаловать в Codium School!`,
      `Вход на платформу: ${origin}/login`,
    ];
    if (issuedCredentials.email && issuedCredentials.password) {
      lines.push(
        ``,
        `Аккаунт ученика (${issuedCredentials.name}):`,
        `Группа: ${issuedCredentials.groupName}`,
        `Логин: ${issuedCredentials.email}`,
        `Пароль: ${issuedCredentials.password}`
      );
      if (issuedCredentials.linkCode) {
        lines.push(`Код привязки: ${issuedCredentials.linkCode}`);
      }
    }
    if (issuedCredentials.parentAccount) {
      lines.push(
        ``,
        `Аккаунт родителя (${issuedCredentials.parentAccount.name}):`,
        `Логин: ${issuedCredentials.parentAccount.email}`,
        `Пароль: ${issuedCredentials.parentAccount.password}`
      );
    }
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopiedCreds(true);
  };

  const createHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim() || creatingHw) return;
    setCreatingHw(true);
    setNotice(null);
    try {
      const res = await fetch("/api/homeworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonNumber: Number(hwLessonNumber) || 1,
          title: hwTitle.trim(),
          xp: Number(hwXp) || 100,
          coinsReward: Number(hwCoins) || 40,
          targetType: hwTargetType,
          groupId: hwTargetGroupId || undefined,
          studentId: hwTargetStudentId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Не удалось добавить домашнее задание");
        return;
      }
      setHwTitle("");
      setNotice(
        `Домашнее задание выдано (учеников: ${data.createdCount ?? 1})!`
      );
      await loadDashboard();
    } finally {
      setCreatingHw(false);
    }
  };

  const deleteHomework = async (id: string) => {
    const res = await fetch(`/api/homeworks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotice("Домашнее задание удалено.");
      await loadDashboard();
    }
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

  const pendingHwCount = homeworks.filter((h) => h.status === "review").length;
  const newLeadsCount = leads.filter((l) => l.status === "new").length;

  const issueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certStudentId || issuingCert) return;
    setIssuingCert(true);
    setNotice(null);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: certStudentId,
          courseTitle: certCourseTitle.trim(),
          achievementTitle: certAchievement.trim(),
          issuedByName: certIssuerName.trim() || "Ivakin Daniil",
          issuedByRole: "Преподаватель курса",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Не удалось выдать сертификат");
        return;
      }
      setNotice(
        `Сертификат ${data.certificate.certificateNumber} выдан ученику ${data.certificate.studentName} и сохранён в его профиле!`
      );
      setPreviewCert(data.certificate);
      await loadDashboard();
    } finally {
      setIssuingCert(false);
    }
  };

  const revokeCertificate = async (id: string, number: string) => {
    const res = await fetch(
      `/api/certificates?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (previewCert?.id === id) setPreviewCert(null);
      setNotice(`Сертификат ${number} отозван.`);
      await loadDashboard();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Кабинет преподавателя
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Быстрый обзор школы, проверка домашек, заявки, ученики и безопасность.
          </p>
        </div>
        <Link
          href="/app/lessons"
          className="rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-600"
        >
          Уроки и конспекты ({lessons.length}) →
        </Link>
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

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-orange-200 bg-white p-1.5 dark:border-zinc-800 dark:bg-zinc-900">
        {(
          [
            { id: "overview", label: "Обзор и посещаемость" },
            {
              id: "homeworks",
              label:
                pendingHwCount > 0
                  ? `Проверка ДЗ (${pendingHwCount})`
                  : `Проверка ДЗ (${homeworks.length})`,
              highlight: pendingHwCount > 0,
            },
            {
              id: "students",
              label:
                newLeadsCount > 0
                  ? `Группы, заявки и ученики (+${newLeadsCount})`
                  : `Группы, заявки и ученики (${studentStats.length})`,
              highlight: newLeadsCount > 0,
            },
            {
              id: "certificates",
              label: `Сертификаты (${certificates.length})`,
            },
            { id: "security", label: "Безопасность" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? "bg-orange-500 text-white shadow-sm"
                : "text-zinc-600 hover:bg-orange-50 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW (Attendance + News + Quick Actions) */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="font-bold">Отметка посещаемости созвона (+50 XP)</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={attLessonId}
                  onChange={(e) => setAttLessonId(e.target.value)}
                  className="rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {lessons.length === 0 && <option value="">Нет уроков</option>}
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
                  {studentStats.length === 0 && (
                    <option value="">Нет учеников</option>
                  )}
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

          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href="/app/lessons"
              className="rounded-2xl border border-orange-100 bg-white p-4 transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="text-xs font-bold text-indigo-500">Программа</div>
              <div className="mt-1 font-bold">Уроки и конспекты ({lessons.length})</div>
              <div className="mt-0.5 text-xs text-zinc-500">
                Добавить урок или открыть карту курса
              </div>
            </Link>
            <Link
              href="/app/calls"
              className="rounded-2xl border border-orange-100 bg-white p-4 transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="text-xs font-bold text-orange-500">Эфир</div>
              <div className="mt-1 font-bold">Видеозвонок LiveKit</div>
              <div className="mt-0.5 text-xs text-zinc-500">
                Запустить занятие с группой
              </div>
            </Link>
            <Link
              href="/app/messages"
              className="rounded-2xl border border-orange-100 bg-white p-4 transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Связь
              </div>
              <div className="mt-1 font-bold">Мессенджер</div>
              <div className="mt-0.5 text-xs text-zinc-500">
                Чаты групп и личные сообщения 1-на-1
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* TAB 3: GROUPS, LEADS & STUDENTS */}
      {activeTab === "students" && (
        <div className="space-y-6">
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
                {groups.length === 0 && (
                  <p className="text-xs text-zinc-500">Группы ещё не созданы.</p>
                )}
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

          {/* Trial Leads from Landing Page */}
          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-bold">Заявки на бесплатный пробный курс с лендинга ({leads.length})</h2>
            <div className="mt-4 space-y-2.5">
              {leads.length === 0 && (
                <p className="text-xs text-zinc-500">Новых заявок пока нет.</p>
              )}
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

          {/* Enroll Student & Issue Credentials (@codium.school) */}
          <div
            id="enroll-student-card"
            className="space-y-4 rounded-2xl border border-orange-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">
                  Выдача почт @codium.school и паролей
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Свободной регистрации на сайте нет: преподаватель сам создаёт аккаунты с почтой [name]@codium.school и пароли ученикам и родителям.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-orange-200 bg-[#FFFBF7] p-1 dark:border-zinc-800 dark:bg-zinc-950">
                {(
                  [
                    { id: "pair", label: "Ученик + Родитель" },
                    { id: "student_only", label: "Только ученик" },
                    { id: "parent_only", label: "Только родитель" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setEnrollMode(m.id)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      enrollMode === m.id
                        ? "bg-orange-500 text-white"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {enrollLeadId && (
              <div className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs text-orange-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-orange-300">
                <span>
                  Данные подставлены из заявки. Проверьте почты @codium.school и сгенерированные пароли.
                </span>
                <button
                  type="button"
                  onClick={() => setEnrollLeadId(null)}
                  className="cursor-pointer font-bold underline"
                >
                  Отвязать заявку
                </button>
              </div>
            )}

            <form onSubmit={enrollStudent} className="space-y-4">
              {enrollMode !== "parent_only" && (
                <div className="space-y-3 rounded-2xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="text-xs font-bold text-orange-600 dark:text-orange-400">
                    Аккаунт ученика
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                        Имя и фамилия ученика
                      </span>
                      <input
                        type="text"
                        required
                        value={enrollName}
                        onChange={(e) => setEnrollName(e.target.value)}
                        placeholder="Например: Тимур Сериков"
                        className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                        Почта (@codium.school)
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={enrollEmail}
                          onChange={(e) => setEnrollEmail(e.target.value)}
                          placeholder="name@codium.school"
                          className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-3.5 py-2 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEnrollEmail(
                              suggestCodiumEmail(enrollName || "student", "student")
                            )
                          }
                          className="shrink-0 cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-2 text-[11px] font-bold text-orange-600 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-orange-400"
                          title="Создать почту @codium.school из имени"
                        >
                          Авто
                        </button>
                      </div>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                        Пароль ученика (сохраняется для просмотра)
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={enrollPassword}
                          onChange={(e) => setEnrollPassword(e.target.value)}
                          placeholder="Пароль ученика"
                          className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-3.5 py-2 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEnrollPassword(generateClientPassword(12))
                          }
                          className="shrink-0 cursor-pointer rounded-xl bg-zinc-900 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-zinc-700 dark:bg-orange-500 dark:hover:bg-orange-600"
                        >
                          Сгенерировать
                        </button>
                      </div>
                    </label>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                          Группа
                        </span>
                        <select
                          value={enrollGroupId}
                          onChange={(e) => setEnrollGroupId(e.target.value)}
                          className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        >
                          <option value="">Без группы</option>
                          {groups.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                          Доступ
                        </span>
                        <select
                          value={enrollPlan}
                          onChange={(e) =>
                            setEnrollPlan(
                              e.target.value === "basic" ? "basic" : "extended"
                            )
                          }
                          className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        >
                          <option value="extended">С Коди-ботом</option>
                          <option value="basic">Базовый</option>
                        </select>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {enrollMode !== "student_only" && (
                <div className="space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    Аккаунт родителя (автоматически привязывается к ученику)
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                        Имя и фамилия родителя
                      </span>
                      <input
                        type="text"
                        required
                        value={enrollParentName}
                        onChange={(e) => setEnrollParentName(e.target.value)}
                        placeholder="Например: Айгуль Серикова"
                        className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                        Почта родителя (@codium.school)
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={enrollParentEmail}
                          onChange={(e) => setEnrollParentEmail(e.target.value)}
                          placeholder="parent@codium.school"
                          className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-3.5 py-2 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEnrollParentEmail(
                              suggestCodiumEmail(
                                enrollParentName || "parent",
                                "parent"
                              )
                            )
                          }
                          className="shrink-0 cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-2 text-[11px] font-bold text-orange-600 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-orange-400"
                        >
                          Авто
                        </button>
                      </div>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                        Пароль родителя (сохраняется для просмотра)
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={enrollParentPassword}
                          onChange={(e) =>
                            setEnrollParentPassword(e.target.value)
                          }
                          placeholder="Пароль родителя"
                          className="min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-3.5 py-2 font-mono text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEnrollParentPassword(generateClientPassword(12))
                          }
                          className="shrink-0 cursor-pointer rounded-xl bg-zinc-900 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-zinc-700 dark:bg-orange-500 dark:hover:bg-orange-600"
                        >
                          Сгенерировать
                        </button>
                      </div>
                    </label>

                    {enrollMode === "parent_only" && (
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                          Привязать к ученику
                        </span>
                        <select
                          value={enrollParentLinkStudentId}
                          onChange={(e) =>
                            setEnrollParentLinkStudentId(e.target.value)
                          }
                          className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        >
                          <option value="">Без привязки к ученику</option>
                          {studentStats.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.name} ({st.email})
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-600"
                >
                  {enrollMode === "pair"
                    ? "Создать аккаунты ученика и родителя (@codium.school)"
                    : enrollMode === "parent_only"
                      ? "Создать аккаунт родителя (@codium.school)"
                      : "Создать аккаунт ученика (@codium.school)"}
                </button>
              </div>
            </form>

            {issuedCredentials && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    Готово! Выданные доступы (@codium.school):
                  </span>
                  <button
                    type="button"
                    onClick={copyCredentials}
                    className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    {copiedCreds ? "Скопировано!" : "Скопировать всё для отправки"}
                  </button>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {issuedCredentials.email && issuedCredentials.password && (
                    <div className="rounded-xl border border-emerald-200/80 bg-white/80 p-3 font-mono text-[11px] dark:border-zinc-700 dark:bg-zinc-900">
                      <div className="font-sans text-xs font-bold text-zinc-900 dark:text-white">
                        Ученик: {issuedCredentials.name}
                      </div>
                      <div className="mt-1">Логин: {issuedCredentials.email}</div>
                      <div>Пароль: {issuedCredentials.password}</div>
                      <div>Группа: {issuedCredentials.groupName}</div>
                      {issuedCredentials.linkCode && (
                        <div>Код привязки: {issuedCredentials.linkCode}</div>
                      )}
                    </div>
                  )}
                  {issuedCredentials.parentAccount && (
                    <div className="rounded-xl border border-emerald-200/80 bg-white/80 p-3 font-mono text-[11px] dark:border-zinc-700 dark:bg-zinc-900">
                      <div className="font-sans text-xs font-bold text-zinc-900 dark:text-white">
                        Родитель: {issuedCredentials.parentAccount.name}
                      </div>
                      <div className="mt-1">
                        Логин: {issuedCredentials.parentAccount.email}
                      </div>
                      <div>
                        Пароль: {issuedCredentials.parentAccount.password}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Student Stats Table */}
          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-bold">Ученики и группы ({studentStats.length})</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-orange-100 text-xs text-zinc-500 dark:border-zinc-800">
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Ученик</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Группа</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Родитель</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Активность</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Выданный пароль</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-100/60 dark:divide-zinc-800">
                  {studentStats.map((st) => {
                    const shown = Boolean(revealedPasswords[st.id]);
                    return (
                      <tr key={st.id} className="align-middle">
                        <td className="px-3 py-3.5">
                          <div className="font-semibold text-zinc-900 dark:text-white">
                            {st.name}
                          </div>
                          <div className="font-mono text-[11px] text-zinc-400">
                            {st.email}
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <select
                            value={st.groupId ?? ""}
                            onChange={(e) =>
                              changeStudentGroup(st.id, e.target.value)
                            }
                            className="min-w-[140px] rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-1.5 text-xs font-semibold outline-none dark:border-zinc-700 dark:bg-zinc-950"
                          >
                            <option value="">Без группы</option>
                            {groups.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3.5">
                          {st.parent ? (
                            <div>
                              <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                                {st.parent.name}
                              </div>
                              <div className="font-mono text-[11px] text-zinc-400">
                                {st.parent.email}
                              </div>
                            </div>
                          ) : (
                            <span className="font-mono text-[11px] text-zinc-400">
                              Код: {st.linkCode ?? "—"}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-xs whitespace-nowrap">
                          <div className="font-semibold text-zinc-700 dark:text-zinc-300">
                            Посещ.: {st.attendance} · ДЗ: {st.hwDone}
                          </div>
                          <div className="mt-0.5">
                            <span className="font-bold text-orange-500">
                              {st.xp} XP
                            </span>{" "}
                            ·{" "}
                            <span className="font-semibold text-indigo-500">
                              {st.coins} CC
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {st.issuedPassword ? (
                              <>
                                <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200">
                                  {shown ? st.issuedPassword : "••••••••••••"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleRevealPassword(st.id)}
                                  className="cursor-pointer rounded-lg border border-zinc-200 px-2 py-1 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                  {shown ? "Скрыть" : "Показать"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    copySingleAccount(
                                      st.id,
                                      `Ученик ${st.name}`,
                                      st.email,
                                      st.issuedPassword!
                                    )
                                  }
                                  className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                >
                                  {copiedAccountId === st.id
                                    ? "Скопировано!"
                                    : "Копировать"}
                                </button>
                              </>
                            ) : (
                              <span className="text-[11px] text-zinc-400">
                                Создан до обновления
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => resetStudentPassword(st)}
                              className="cursor-pointer rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 hover:bg-orange-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-orange-300"
                              title="Сбросить старый и сгенерировать новый пароль"
                            >
                              {st.issuedPassword
                                ? "Сбросить"
                                : "Сгенерировать пароль"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Parents Table */}
          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-bold">
              Аккаунты родителей @codium.school ({parents.length})
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-orange-100 text-xs text-zinc-500 dark:border-zinc-800">
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Родитель</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Логин (@codium.school)</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Ученик</th>
                    <th className="px-3 pb-3 font-semibold whitespace-nowrap">Выданный пароль</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-100/60 dark:divide-zinc-800">
                  {parents.map((p) => {
                    const shown = Boolean(revealedPasswords[p.id]);
                    return (
                      <tr key={p.id} className="align-middle">
                        <td className="px-3 py-3.5 font-semibold text-zinc-900 dark:text-white">
                          {p.name}
                        </td>
                        <td className="px-3 py-3.5 font-mono text-xs text-zinc-500">
                          {p.email}
                        </td>
                        <td className="px-3 py-3.5 text-xs text-zinc-600 dark:text-zinc-300">
                          {p.children.length > 0
                            ? p.children.map((c) => c.name).join(", ")
                            : "Не привязан"}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {p.issuedPassword ? (
                              <>
                                <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200">
                                  {shown ? p.issuedPassword : "••••••••••••"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleRevealPassword(p.id)}
                                  className="cursor-pointer rounded-lg border border-zinc-200 px-2 py-1 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                  {shown ? "Скрыть" : "Показать"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    copySingleAccount(
                                      p.id,
                                      `Родитель ${p.name}`,
                                      p.email,
                                      p.issuedPassword!
                                    )
                                  }
                                  className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                >
                                  {copiedAccountId === p.id
                                    ? "Скопировано!"
                                    : "Копировать"}
                                </button>
                              </>
                            ) : (
                              <span className="text-[11px] text-zinc-400">
                                Создан до обновления
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => resetParentPassword(p)}
                              className="cursor-pointer rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-indigo-300"
                              title="Сбросить старый и сгенерировать новый пароль"
                            >
                              {p.issuedPassword
                                ? "Сбросить"
                                : "Сгенерировать пароль"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {parents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-4 text-xs text-zinc-500">
                        Аккаунты родителей появятся здесь после выдачи доступов выше.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HOMEWORK QUEUE */}
      {activeTab === "homeworks" && (
        <div className="space-y-5">
          {/* Create Homework Form */}
          <form
            onSubmit={createHomework}
            className="space-y-3 rounded-2xl border border-orange-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div>
              <h2 className="font-bold">Добавить домашнее задание</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Выдайте задание по нужному уроку всем ученикам, конкретной группе или одному ученику.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                  Кому выдать
                </span>
                <select
                  value={hwTargetType}
                  onChange={(e) =>
                    setHwTargetType(
                      e.target.value === "group"
                        ? "group"
                        : e.target.value === "student"
                          ? "student"
                          : "all"
                    )
                  }
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value="all">Всем ученикам</option>
                  <option value="group">Выбранной группе</option>
                  <option value="student">Конкретному ученику</option>
                </select>
              </label>

              {hwTargetType === "group" && (
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Группа
                  </span>
                  <select
                    value={hwTargetGroupId}
                    onChange={(e) => setHwTargetGroupId(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {hwTargetType === "student" && (
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Ученик
                  </span>
                  <select
                    value={hwTargetStudentId}
                    onChange={(e) => setHwTargetStudentId(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    {studentStats.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                  Номер урока
                </span>
                <input
                  type="number"
                  min={1}
                  max={64}
                  required
                  value={hwLessonNumber}
                  onChange={(e) => setHwLessonNumber(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Награда XP
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={hwXp}
                    onChange={(e) => setHwXp(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Монеты CC
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={hwCoins}
                    onChange={(e) => setHwCoins(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                placeholder="Что нужно сделать (например: Собрать страницу-визитку в HTML/CSS)"
                className="min-w-[240px] flex-1 rounded-xl border border-orange-200 bg-[#FFFBF7] px-3.5 py-2 text-xs outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950"
              />
              <button
                type="submit"
                disabled={creatingHw || studentStats.length === 0}
                className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {creatingHw ? "Добавляем..." : "Выдать домашнее задание"}
              </button>
            </div>
          </form>

          {/* Homework List */}
          <div className="rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-bold">
              Домашние задания и очередь проверки ({homeworks.length})
            </h2>
            <div className="mt-4 space-y-3">
              {homeworks.length === 0 && (
                <p className="text-xs text-zinc-500">
                  Домашних заданий пока нет — добавьте первое в форме выше.
                </p>
              )}
              {homeworks.map((hw) => (
                <div
                  key={hw.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-orange-100 bg-[#FFFBF7] p-4 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-orange-500">
                        {hw.student?.name ?? "Ученик"} · Урок {hw.lessonNumber}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-zinc-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {hw.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteHomework(hw.id)}
                          className="cursor-pointer rounded-lg border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        >
                          Удалить
                        </button>
                      </div>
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
        </div>
      )}

      {/* TAB 4: CERTIFICATES ISSUANCE */}
      {activeTab === "certificates" && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-12">
            <form
              onSubmit={issueCertificate}
              className="space-y-3 rounded-2xl border border-orange-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div>
                <h2 className="font-bold">Выдать сертификат об окончании</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Сертификат получит уникальный номер, QR-код проверки на платформе и автоматически появится в профиле ученика и кабинете родителя.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Ученик
                </label>
                <select
                  value={certStudentId}
                  onChange={(e) => setCertStudentId(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs font-semibold outline-none dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {studentStats.length === 0 && (
                    <option value="">Нет учеников</option>
                  )}
                  {studentStats.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.xp} XP · ДЗ: {st.hwDone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Название курса на сертификате
                </label>
                <input
                  type="text"
                  required
                  value={certCourseTitle}
                  onChange={(e) => setCertCourseTitle(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Итоговое достижение
                </label>
                <input
                  type="text"
                  required
                  value={certAchievement}
                  onChange={(e) => setCertAchievement(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Подпись преподавателя
                </label>
                <input
                  type="text"
                  required
                  value={certIssuerName}
                  onChange={(e) => setCertIssuerName(e.target.value)}
                  placeholder="Ivakin Daniil"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFBF7] px-3 py-2 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <button
                type="submit"
                disabled={!certStudentId || issuingCert}
                className="w-full cursor-pointer rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {issuingCert
                  ? "Выпускаем сертификат..."
                  : "Выдать сертификат ученику"}
              </button>
            </form>

            <div className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold">
                  Выданные сертификаты ({certificates.length})
                </h2>
                <span className="text-xs text-zinc-400">
                  QR ведёт на /cert/№
                </span>
              </div>

              {certificates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-orange-200 bg-[#FFFBF7] p-6 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
                  Пока не выдано ни одного сертификата. Выберите выпускника слева и нажмите «Выдать сертификат ученику».
                </div>
              ) : (
                <div className="space-y-2.5">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 bg-[#FFFBF7] p-3.5 dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-zinc-900 dark:text-white">
                            {cert.studentName}
                          </span>
                          <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-orange-600 dark:text-orange-400">
                            {cert.certificateNumber}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-zinc-500">
                          {cert.courseTitle} · {cert.issuedDateLabel} ·{" "}
                          {cert.xpSnapshot} XP · Преподаватель:{" "}
                          {cert.issuedByName}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          className="cursor-pointer rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                        >
                          Предпросмотр
                        </button>
                        <Link
                          href={`/cert/${cert.certificateNumber}`}
                          target="_blank"
                          className="rounded-xl bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-orange-500 dark:hover:bg-orange-600"
                        >
                          PDF / Печать ↗
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            revokeCertificate(cert.id, cert.certificateNumber)
                          }
                          className="cursor-pointer rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        >
                          Отозвать
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {previewCert && (
            <div className="space-y-3 rounded-2xl border border-orange-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">
                    Предпросмотр сертификата {previewCert.certificateNumber}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Ученик: {previewCert.studentName} · Готов к печати в формате A4 (альбомный)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/cert/${previewCert.certificateNumber}`}
                    target="_blank"
                    className="rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600"
                  >
                    Открыть и распечатать / PDF →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    className="cursor-pointer rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Скрыть
                  </button>
                </div>
              </div>
              <CertificateCard certificate={previewCert} />
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TEACHER ACCOUNT SECURITY */}
      {activeTab === "security" && (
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
      )}
    </div>
  );
}
