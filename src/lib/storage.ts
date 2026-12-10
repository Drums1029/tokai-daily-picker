import type { RerollState } from "@/types/video";

const WATCHED_KEY = "tokai_picker_watched_v1";
const FAVORITES_KEY = "tokai_picker_favorites_v1";
const REROLL_KEY = "tokai_picker_reroll_v1";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStringArray(key: string): string[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function writeJson(key: string, value: unknown): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ストレージ容量超過やプライベートモード制限時は無視
  }
}

export function loadWatchedIds(): Set<string> {
  return new Set(readStringArray(WATCHED_KEY));
}

export function saveWatchedIds(ids: ReadonlySet<string>): void {
  writeJson(WATCHED_KEY, Array.from(ids));
}

export function loadFavoriteIds(): Set<string> {
  return new Set(readStringArray(FAVORITES_KEY));
}

export function saveFavoriteIds(ids: ReadonlySet<string>): void {
  writeJson(FAVORITES_KEY, Array.from(ids));
}

export function loadRerollCount(todayDateKey: string): number {
  if (!canUseStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(REROLL_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<RerollState>;
    if (parsed.dateKey === todayDateKey && typeof parsed.count === "number") {
      return Math.max(0, Math.floor(parsed.count));
    }
    return 0;
  } catch {
    return 0;
  }
}

export function saveRerollCount(dateKey: string, count: number): void {
  const payload: RerollState = { dateKey, count: Math.max(0, Math.floor(count)) };
  writeJson(REROLL_KEY, payload);
}
