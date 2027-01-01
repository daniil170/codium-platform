export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  trackBadge: string;
  skills: string[];
  projectsCount: number;
  projectsSummary: string;
  lessonsSummary: string;
  lessonsSub: string;
  achievementTitle: string;
  xpSnapshot: number;
  issuedDateLabel: string;
  issuedByName: string;
  issuedByRole: string;
  issuedAt: string;
  studentId: string;
}

const RU_MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

export function formatRuCertificateDate(date = new Date()): string {
  const day = date.getDate();
  const month = RU_MONTHS[date.getMonth()] ?? "января";
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatProjectsCountLabel(count: number): string {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} проект в портфолио`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} проекта в портфолио`;
  }
  return `${count} проектов в портфолио`;
}

export function parseSkillsJson(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((s) => String(s)).slice(0, 6);
    }
  } catch {
    // ignore invalid json
  }
  return [
    "Промпт-инжиниринг",
    "Безопасность с ИИ",
    "HTML / CSS / JS",
    "Презентация проектов",
  ];
}
