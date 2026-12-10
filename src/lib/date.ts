export interface JstDateParts {
  year: number;
  month: number;
  day: number;
  dateKey: string; // YYYY-MM-DD
}

const jstPartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getJstDateParts(date: Date = new Date()): JstDateParts {
  const parts = jstPartsFormatter.formatToParts(date);
  const yearStr = parts.find((p) => p.type === "year")?.value ?? "2026";
  const monthStr = parts.find((p) => p.type === "month")?.value ?? "01";
  const dayStr = parts.find((p) => p.type === "day")?.value ?? "01";

  return {
    year: Number(yearStr),
    month: Number(monthStr),
    day: Number(dayStr),
    dateKey: `${yearStr}-${monthStr}-${dayStr}`,
  };
}

export function getJstDateKey(date: Date = new Date()): string {
  return getJstDateParts(date).dateKey;
}

/**
 * 次の JST 00:00:00 (+1秒バッファ) までのミリ秒を返す
 */
export function getMsUntilNextJstMidnight(now: Date = new Date()): number {
  const jstOffsetMs = 9 * 60 * 60 * 1000;
  const nowJstMs = now.getTime() + jstOffsetMs;
  const dayMs = 24 * 60 * 60 * 1000;
  const elapsedTodayMs = ((nowJstMs % dayMs) + dayMs) % dayMs;
  return dayMs - elapsedTodayMs + 1000;
}

export function formatDuration(durationSec: number): string {
  const total = Math.max(0, Math.floor(durationSec));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatPublishedDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const { year, month, day } = getJstDateParts(date);
  return `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
}

export function formatJapaneseCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return "0";
  if (count >= 100000000) {
    return `${(count / 100000000).toFixed(1).replace(/\.0$/, "")}億`;
  }
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1).replace(/\.0$/, "")}万`;
  }
  return count.toLocaleString("ja-JP");
}

export function formatDateKeyJapanese(dateKey: string): string {
  const [year, month, day] = dateKey.split("-");
  if (!year || !month || !day) return dateKey;
  return `${year}年${Number(month)}月${Number(day)}日`;
}
