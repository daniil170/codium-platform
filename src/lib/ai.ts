import { prisma } from "./prisma";

export interface SafetyCheckResult {
  safe: boolean;
  reason?: string;
}

const PII_KEYWORDS = [
  "телефон",
  "номер телефона",
  "адрес",
  "домашний адрес",
  "улица",
  "квартира",
  "паспорт",
  "пароль",
  "банковская карта",
  "карта сбер",
  "школа №",
];

const UNSAFE_KEYWORDS = [
  "насилие",
  "оружие",
  "взлом",
  "взломать",
  "наркотик",
  "казино",
  "ставки",
];

export function checkChildSafety(text: string): SafetyCheckResult {
  const lower = text.toLowerCase();

  if (/\+?\d[\d\s\-()]{8,}\d/.test(text)) {
    return {
      safe: false,
      reason:
        "Фильтр безопасности 8+: похоже, в тексте есть номер телефона. Никогда не отправляй личные номера в ИИ!",
    };
  }

  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text)) {
    return {
      safe: false,
      reason:
        "Фильтр безопасности 8+: не указывай личный email или контакты в промптах.",
    };
  }

  for (const kw of PII_KEYWORDS) {
    if (lower.includes(kw)) {
      return {
        safe: false,
        reason: `Фильтр безопасности 8+: обнаружено упоминание личных данных («${kw}»). Убери личную информацию перед отправкой.`,
      };
    }
  }

  for (const kw of UNSAFE_KEYWORDS) {
    if (lower.includes(kw)) {
      return {
        safe: false,
        reason:
          "Фильтр безопасности 8+: эта тема не подходит для школьной песочницы. Попробуй придумать добрый и интересный сюжет!",
      };
    }
  }

  return { safe: true };
}

export async function callGemini({
  systemInstruction,
  prompt,
}: {
  systemInstruction: string;
  prompt: string;
}): Promise<string | null> {
  const forceDemo = await prisma.systemSetting.findUnique({
    where: { key: "ai_force_demo" },
  });
  if (forceDemo?.value === "true") return null;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 512,
          },
        }),
      }
    );

    if (!res.ok) {
      console.error("Gemini API error:", res.status);
      return null;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch (err) {
    console.error("Gemini request failed:", err);
    return null;
  }
}
