import type { DurationFilter, FilterState, Video } from "@/types/video";
import { getJstDateParts } from "@/lib/date";

export const SHORT_VIDEO_FALLBACK_MAX_SEC = 65;

const SHORT_TITLE_PATTERN = /[#＃](?:shorts|ショート)/i;

/**
 * Shorts動画かどうかを判定する。
 * 1. video.isShort === true
 * 2. タイトルに #shorts または #ショート（大文字小文字不問）を含む
 * 3. video.isShort が未設定（undefined）かつ durationSec <= 65
 */
export function isShortVideo(
  video: Pick<Video, "durationSec" | "title" | "isShort">
): boolean {
  if (video.isShort === true) {
    return true;
  }
  if (SHORT_TITLE_PATTERN.test(video.title)) {
    return true;
  }
  if (
    video.isShort === undefined &&
    video.durationSec <= SHORT_VIDEO_FALLBACK_MAX_SEC
  ) {
    return true;
  }
  return false;
}

export const DEFAULT_FILTERS: FilterState = {
  duration: "all",
  year: "all",
  tag: "all",
  query: "",
  hideWatched: false,
  favoritesOnly: false,
  excludeShorts: true,
};

export const DURATION_OPTIONS: Array<{ value: DurationFilter; label: string }> = [
  { value: "all", label: "すべての尺" },
  { value: "short", label: "〜15分" },
  { value: "medium", label: "15〜30分" },
  { value: "long", label: "30分〜" },
];

export function matchesDuration(
  durationSec: number,
  filter: DurationFilter
): boolean {
  switch (filter) {
    case "short":
      return durationSec < 15 * 60;
    case "medium":
      return durationSec >= 15 * 60 && durationSec < 30 * 60;
    case "long":
      return durationSec >= 30 * 60;
    case "all":
    default:
      return true;
  }
}

export function getVideoYearJst(publishedAt: string): string {
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return "";
  return String(getJstDateParts(date).year);
}

export function filterVideos(
  videos: readonly Video[],
  filters: FilterState,
  watchedIds: ReadonlySet<string>,
  favoriteIds: ReadonlySet<string>
): Video[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return videos.filter((video) => {
    if (filters.excludeShorts && isShortVideo(video)) {
      return false;
    }

    if (!matchesDuration(video.durationSec, filters.duration)) {
      return false;
    }

    if (
      filters.year !== "all" &&
      getVideoYearJst(video.publishedAt) !== filters.year
    ) {
      return false;
    }

    if (filters.tag !== "all" && !video.tags.includes(filters.tag)) {
      return false;
    }

    if (filters.hideWatched && watchedIds.has(video.videoId)) {
      return false;
    }

    if (filters.favoritesOnly && !favoriteIds.has(video.videoId)) {
      return false;
    }

    if (normalizedQuery) {
      const hay = `${video.title} ${video.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function extractAvailableYears(videos: readonly Video[]): string[] {
  const years = new Set<string>();
  for (const video of videos) {
    const year = getVideoYearJst(video.publishedAt);
    if (year) years.add(year);
  }
  return Array.from(years).sort((a, b) => Number(b) - Number(a));
}

export function extractAvailableTags(
  videos: readonly Video[]
): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const video of videos) {
    for (const tag of video.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "ja"));
}
