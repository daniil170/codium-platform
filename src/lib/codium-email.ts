const TRANSLIT_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
  ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
  я: "ya",
  // Kazakh letters
  ә: "a", ғ: "gh", қ: "q", ң: "ng", ө: "o", ұ: "u", ү: "u", һ: "h", і: "i",
};

export function transliterateToSlug(name: string): string {
  const lowered = name.trim().toLowerCase();
  let transliterated = "";
  for (const ch of lowered) {
    if (TRANSLIT_MAP[ch] !== undefined) {
      transliterated += TRANSLIT_MAP[ch];
    } else if (/[a-z0-9\s._-]/.test(ch)) {
      transliterated += ch;
    }
  }
  return transliterated
    .trim()
    .replace(/[\s_]+/g, ".")
    .replace(/[^a-z0-9.-]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 32);
}

export function suggestCodiumEmail(name: string, fallback = "user"): string {
  const slug = transliterateToSlug(name) || fallback;
  return `${slug}@codium.school`;
}

/**
 * Ensures email uses @codium.school domain. If no '@' is present, appends @codium.school.
 * Returns null if the local part is invalid or another domain was explicitly provided.
 */
export function normalizeCodiumEmail(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;

  let local = cleaned;
  if (cleaned.includes("@")) {
    const parts = cleaned.split("@");
    if (parts.length !== 2 || parts[1] !== "codium.school") {
      return null;
    }
    local = parts[0];
  }

  local = local.replace(/[^a-z0-9._-]/g, "").replace(/^\.+|\.+$/g, "");
  if (local.length < 2 || local.length > 64) {
    return null;
  }
  return `${local}@codium.school`;
}

export function generateClientPassword(length = 12): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#_-";
  const all = upper + lower + digits + symbols;

  const pick = (chars: string) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return chars[arr[0] % chars.length];
  };

  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const j = arr[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
