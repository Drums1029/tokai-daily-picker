import type { RerollState } from "@/types/video";

const WATCHED_KEY = "tokai_picker_watched_v1";
const FAVORITES_KEY = "tokai_picker_favorites_v1";
const REROLL_KEY = "tokai_picker_reroll_v1";
const DEVICE_ID_KEY = "tokai_picker_device_id_v1";
const EXCLUDE_SHORTS_KEY = "tokai_picker_exclude_shorts_v1";

function canUseStorage(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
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

/**
 * 端末固有のランダムIDを生成する（crypto.randomUUID 優先・フォールバックあり）
 */
function generateDeviceId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  const timePart = Date.now().toString(36);
  const randA = Math.random().toString(36).slice(2, 10);
  const randB = Math.random().toString(36).slice(2, 10);
  return `dev-${timePart}-${randA}${randB}`;
}

/**
 * 端末固有IDを localStorage から取得し、未生成なら新規作成して保存する
 */
export function getOrCreateDeviceId(): string {
  if (!canUseStorage()) return "ssr-default";
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY)?.trim();
    if (existing) return existing;
    const created = generateDeviceId();
    window.localStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return generateDeviceId();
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
  const payload: RerollState = {
    dateKey,
    count: Math.max(0, Math.floor(count)),
  };
  writeJson(REROLL_KEY, payload);
}

/**
 * ショート動画除外設定の読み書き（初期値 true）
 */
export function loadExcludeShorts(): boolean {
  if (!canUseStorage()) return true;
  try {
    const raw = window.localStorage.getItem(EXCLUDE_SHORTS_KEY);
    if (raw === null) return true;
    return raw !== "false";
  } catch {
    return true;
  }
}

export function saveExcludeShorts(excludeShorts: boolean): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(EXCLUDE_SHORTS_KEY, String(excludeShorts));
  } catch {
    // 無視
  }
}
