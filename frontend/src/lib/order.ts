const KEMEROVO_REGION_CITIES = [
  "кемерово",
  "новокузнецк",
  "белово",
  "березовский",
  "анжеро судженск",
  "гурьевск",
  "калтан",
  "киселевск",
  "ленинск кузнецкий",
  "мариинск",
  "междуреченск",
  "мыски",
  "осинники",
  "полысаево",
  "прокопьевск",
  "салаир",
  "тайга",
  "таштагол",
  "топки",
  "юрга",
];

export function normalizeCity(value: string) {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim();
}

export function isKemerovoRegion(city: string) {
  const normalized = normalizeCity(city);
  if (!normalized) return false;
  if (normalized.includes("кемеров") || normalized.includes("кузбасс"))
    return true;
  return KEMEROVO_REGION_CITIES.some(
    (name) =>
      normalized === name ||
      normalized.startsWith(`${name} `) ||
      normalized.endsWith(` ${name}`) ||
      normalized.includes(` ${name} `),
  );
}

export function normalizePhoneDigits(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  return digits.slice(0, 11);
}

export function formatPhoneInput(raw: string) {
  const digits = normalizePhoneDigits(raw);
  if (!digits) return "";

  const subscriber = digits.slice(1);
  let formatted = "+7";
  if (subscriber.length > 0) formatted += ` (${subscriber.slice(0, 3)}`;
  if (subscriber.length >= 3) formatted += ")";
  if (subscriber.length > 3) formatted += ` ${subscriber.slice(3, 6)}`;
  if (subscriber.length > 6) formatted += `-${subscriber.slice(6, 8)}`;
  if (subscriber.length > 8) formatted += `-${subscriber.slice(8, 10)}`;
  return formatted;
}

export function isValidRussianPhone(raw: string) {
  return /^7\d{10}$/.test(normalizePhoneDigits(raw));
}

export function makeRequestId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
