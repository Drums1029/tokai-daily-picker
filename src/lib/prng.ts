import type { OnThisDayPick, Video } from "@/types/video";
import { getJstDateParts } from "@/lib/date";

/**
 * FNV-1a 32-bit ハッシュ
 */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Mulberry32 擬似乱数生成器（0以上1未満）
 */
export function createSeededRandom(seed: string): () => number {
  let state = hashString(seed) || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * シード付き Fisher-Yates シャッフル（元配列は変更しない）
 */
export function shuffleWithSeed<T>(items: readonly T[], seed: string): T[] {
  const copy = [...items];
  const rand = createSeededRandom(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * 「端末固有ID + JST日付 + リロール回数」をシードに「今日の1本」を選出する。
 * 同じ端末では当日中ずっと同じ動画が表示されつつ、別端末では異なる動画が選ばれる。
 * 視聴済み動画を除外した候補から、1周するまで重複しない決定論的順で選出する。
 */
export function pickDailyVideo(
  allVideos: readonly Video[],
  watchedIds: ReadonlySet<string>,
  dateKey: string,
  rerollCount: number,
  deviceId: string
): {
  video: Video | null;
  remainingUnwatched: number;
  allWatchedFallback: boolean;
} {
  if (allVideos.length === 0) {
    return { video: null, remainingUnwatched: 0, allWatchedFallback: false };
  }

  const unwatched = allVideos.filter((v) => !watchedIds.has(v.videoId));
  const allWatchedFallback = unwatched.length === 0;
  const pool = allWatchedFallback ? allVideos : unwatched;

  // videoId 昇順で正規化してからシャッフルし、入力順に依存しない再現性を担保
  const normalized = [...pool].sort((a, b) =>
    a.videoId.localeCompare(b.videoId)
  );
  const safeReroll = Math.max(0, Math.floor(rerollCount));
  const cycle = Math.floor(safeReroll / normalized.length);
  const shuffled = shuffleWithSeed(
    normalized,
    `tokai-daily:${deviceId}:${dateKey}:${cycle}`
  );
  const index = safeReroll % shuffled.length;

  return {
    video: shuffled[index] ?? null,
    remainingUnwatched: unwatched.length,
    allWatchedFallback,
  };
}

function dayOfYearApprox(month: number, day: number): number {
  const monthOffsets = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return (monthOffsets[month - 1] ?? 0) + day;
}

/**
 * 「◯年前の今日枠」を選出。
 * 同月日の過去年動画を優先し、複数候補がある場合は端末固有ID＋JST日付で端末ごとに日替わり選出する。
 * 該当がない日は月日が最も近い過去年動画プールから端末ごとに日替わり選出する。
 */
export function pickOnThisDayVideos(
  videos: readonly Video[],
  dateKey: string,
  deviceId: string,
  limit = 3
): OnThisDayPick[] {
  const [todayYearStr, todayMonthStr, todayDayStr] = dateKey.split("-");
  const todayYear = Number(todayYearStr);
  const todayMonth = Number(todayMonthStr);
  const todayDay = Number(todayDayStr);
  const todayDoy = dayOfYearApprox(todayMonth, todayDay);

  const exactMatches: OnThisDayPick[] = [];
  const nearCandidates: Array<OnThisDayPick & { distance: number }> = [];

  for (const video of videos) {
    const published = new Date(video.publishedAt);
    if (Number.isNaN(published.getTime())) continue;
    const parts = getJstDateParts(published);
    const yearsAgo = todayYear - parts.year;
    if (yearsAgo <= 0) continue;

    if (parts.month === todayMonth && parts.day === todayDay) {
      exactMatches.push({ video, yearsAgo, isExactDate: true });
    } else {
      const doy = dayOfYearApprox(parts.month, parts.day);
      const rawDiff = Math.abs(todayDoy - doy);
      const distance = Math.min(rawDiff, 365 - rawDiff);
      nearCandidates.push({ video, yearsAgo, isExactDate: false, distance });
    }
  }

  if (exactMatches.length > 0) {
    const normalized = [...exactMatches].sort((a, b) =>
      a.video.videoId.localeCompare(b.video.videoId)
    );
    const picked = shuffleWithSeed(
      normalized,
      `tokai-onthisday:${deviceId}:${dateKey}`
    ).slice(0, limit);
    return picked.sort((a, b) => a.yearsAgo - b.yearsAgo);
  }

  if (nearCandidates.length === 0) return [];

  const sortedNear = [...nearCandidates].sort(
    (a, b) => a.distance - b.distance || b.video.likeCount - a.video.likeCount
  );
  const nearPool = sortedNear
    .slice(0, Math.min(sortedNear.length, Math.max(limit * 3, 9)))
    .sort((a, b) => a.video.videoId.localeCompare(b.video.videoId));

  return shuffleWithSeed(
    nearPool,
    `tokai-onthisday-near:${deviceId}:${dateKey}`
  )
    .slice(0, limit)
    .sort((a, b) => a.distance - b.distance || a.yearsAgo - b.yearsAgo)
    .map(({ video, yearsAgo, isExactDate }) => ({
      video,
      yearsAgo,
      isExactDate,
    }));
}

/**
 * 「高評価・殿堂入り枠」を選出。
 * 高評価数・再生数の総合スコア上位プールから「端末固有ID + JST日付 + リロール回数」で選出する。
 */
export function pickHallOfFameVideos(
  videos: readonly Video[],
  watchedIds: ReadonlySet<string>,
  dateKey: string,
  rerollCount: number,
  deviceId: string,
  limit = 3
): Video[] {
  if (videos.length === 0) return [];

  const ranked = [...videos].sort((a, b) => {
    const scoreA = a.likeCount * 25 + a.viewCount;
    const scoreB = b.likeCount * 25 + b.viewCount;
    return scoreB - scoreA;
  });

  const poolSize = Math.min(
    ranked.length,
    Math.max(limit * 3, Math.ceil(ranked.length * 0.25))
  );
  const hallPool = ranked.slice(0, poolSize);
  const unwatchedPool = hallPool.filter((v) => !watchedIds.has(v.videoId));
  const targetPool = (
    unwatchedPool.length >= limit ? unwatchedPool : hallPool
  ).sort((a, b) => a.videoId.localeCompare(b.videoId));

  const safeReroll = Math.max(0, Math.floor(rerollCount));
  return shuffleWithSeed(
    targetPool,
    `tokai-hall:${deviceId}:${dateKey}:${safeReroll}`
  ).slice(0, limit);
}
