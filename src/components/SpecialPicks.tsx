"use client";

import {
  CalendarClock,
  CheckCircle2,
  Heart,
  Play,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import type { ActiveVideoSource, OnThisDayPick, Video } from "@/types/video";
import {
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";

interface SpecialPicksProps {
  onThisDayPicks: OnThisDayPick[];
  hallOfFameVideos: Video[];
  activeVideoId: string | null;
  watchedIds: ReadonlySet<string>;
  favoriteIds: ReadonlySet<string>;
  onSelectVideo: (
    videoId: string,
    source: ActiveVideoSource,
    detail?: string
  ) => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
}

interface CompactVideoRowProps {
  video: Video;
  badgeText: string;
  badgeBg: string;
  badgeFg: string;
  isActive: boolean;
  isWatched: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleWatched: () => void;
  onToggleFavorite: () => void;
}

function CompactVideoRow({
  video,
  badgeText,
  badgeBg,
  badgeFg,
  isActive,
  isWatched,
  isFavorite,
  onSelect,
  onToggleWatched,
  onToggleFavorite,
}: CompactVideoRowProps) {
  return (
    <div
      className={`group flex gap-3 rounded-2xl border-2 p-2.5 transition ${
        isActive
          ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-[3px_3px_0_var(--card-shadow)]"
          : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/55 hover:border-[var(--card-border)] hover:bg-[var(--bg-surface)]"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl border-2 border-[var(--card-border)] bg-black sm:w-36"
      >
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute right-1 bottom-1 rounded-md bg-black/85 px-1.5 py-0.5 text-[10px] font-black text-white">
          {formatDuration(video.durationSec)}
        </span>
        {isActive && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[#F5C518]">
            <Play className="h-6 w-6 fill-current" />
          </span>
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <span
              className="inline-flex items-center rounded-md border-[1.5px] border-[#1C1917] px-2 py-0.5 text-[10px] font-black shadow-[1.5px_1.5px_0_#1C1917]"
              style={{ backgroundColor: badgeBg, color: badgeFg }}
            >
              {badgeText}
            </span>
            <span className="text-[11px] font-bold text-[var(--text-faint)]">
              {formatPublishedDate(video.publishedAt)}
            </span>
          </div>
          <button
            type="button"
            onClick={onSelect}
            className="line-clamp-2 text-left text-xs font-extrabold leading-snug text-[var(--text-main)] transition hover:text-[var(--accent)] sm:text-sm"
          >
            {video.title}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1 truncate">
            <ThumbsUp className="h-3 w-3 shrink-0 text-[#EC4899]" />
            {formatJapaneseCount(video.likeCount)} /{" "}
            {formatJapaneseCount(video.viewCount)}再生
          </span>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleWatched}
              title={isWatched ? "視聴済みを解除" : "視聴済みにする"}
              aria-label={isWatched ? "視聴済みを解除" : "視聴済みにする"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] transition ${
                isWatched
                  ? "border-[#1C1917] bg-[#16A34A] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleFavorite}
              title={isFavorite ? "お気に入りを解除" : "お気に入りに追加"}
              aria-label={isFavorite ? "お気に入りを解除" : "お気に入りに追加"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] transition ${
                isFavorite
                  ? "border-[#1C1917] bg-[#EC4899] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)]"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SpecialPicks({
  onThisDayPicks,
  hallOfFameVideos,
  activeVideoId,
  watchedIds,
  favoriteIds,
  onSelectVideo,
  onToggleWatched,
  onToggleFavorite,
}: SpecialPicksProps) {
  const hasExactOnThisDay = onThisDayPicks.some((item) => item.isExactDate);

  return (
    <section className="grid gap-5 lg:grid-cols-2 lg:gap-6">
      {/* ◯年前の今日枠 */}
      <div className="pop-card relative overflow-hidden rounded-3xl p-4 sm:p-5">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundColor: "var(--section-onthisday-bg)" }}
        />

        <div className="mt-1 mb-4 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="pop-sticker font-display inline-flex -rotate-1 items-center gap-1.5 rounded-xl px-3.5 py-1 text-sm sm:text-base"
              style={{
                backgroundColor: "var(--section-onthisday-bg)",
                color: "var(--section-onthisday-fg)",
              }}
            >
              <CalendarClock className="h-4 w-4" />
              ◯年前の今日
            </span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-black text-[var(--text-main)]">
              タイムマシン枠
            </span>
          </div>
          <p className="text-xs font-bold text-[var(--text-muted)]">
            {hasExactOnThisDay
              ? "同じ月日に投稿された懐かしのアーカイブ"
              : "同日投稿なしのため、最も日付が近い過去動画をピックアップ"}
          </p>
        </div>

        {onThisDayPicks.length > 0 ? (
          <div className="space-y-2.5">
            {onThisDayPicks.map(({ video, yearsAgo, isExactDate }) => {
              const label = isExactDate
                ? `${yearsAgo}年前の今日`
                : `${yearsAgo}年前のこの時期`;
              return (
                <CompactVideoRow
                  key={video.videoId}
                  video={video}
                  badgeText={label}
                  badgeBg="var(--section-onthisday-bg)"
                  badgeFg="var(--section-onthisday-fg)"
                  isActive={activeVideoId === video.videoId}
                  isWatched={watchedIds.has(video.videoId)}
                  isFavorite={favoriteIds.has(video.videoId)}
                  onSelect={() =>
                    onSelectVideo(video.videoId, "on-this-day", label)
                  }
                  onToggleWatched={() => onToggleWatched(video.videoId)}
                  onToggleFavorite={() => onToggleFavorite(video.videoId)}
                />
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-[var(--border-subtle)] p-6 text-center text-xs font-bold text-[var(--text-muted)]">
            過去年の動画データが見つかりませんでした。
          </p>
        )}
      </div>

      {/* 高評価・殿堂入り枠 */}
      <div className="pop-card relative overflow-hidden rounded-3xl p-4 sm:p-5">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundColor: "var(--section-hall-bg)" }}
        />

        <div className="mt-1 mb-4 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="pop-sticker font-display inline-flex rotate-1 items-center gap-1.5 rounded-xl px-3.5 py-1 text-sm sm:text-base"
              style={{
                backgroundColor: "var(--section-hall-bg)",
                color: "var(--section-hall-fg)",
              }}
            >
              <Trophy className="h-4 w-4" />
              高評価・殿堂入り
            </span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-black text-[var(--text-main)]">
              神回セレクト
            </span>
          </div>
          <p className="text-xs font-bold text-[var(--text-muted)]">
            高評価数・再生数の上位名作から日替わりセレクト
          </p>
        </div>

        {hallOfFameVideos.length > 0 ? (
          <div className="space-y-2.5">
            {hallOfFameVideos.map((video) => (
              <CompactVideoRow
                key={video.videoId}
                video={video}
                badgeText="殿堂入り"
                badgeBg="var(--section-hall-bg)"
                badgeFg="var(--section-hall-fg)"
                isActive={activeVideoId === video.videoId}
                isWatched={watchedIds.has(video.videoId)}
                isFavorite={favoriteIds.has(video.videoId)}
                onSelect={() => onSelectVideo(video.videoId, "hall-of-fame")}
                onToggleWatched={() => onToggleWatched(video.videoId)}
                onToggleFavorite={() => onToggleFavorite(video.videoId)}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-[var(--border-subtle)] p-6 text-center text-xs font-bold text-[var(--text-muted)]">
            殿堂入り動画が見つかりませんでした。
          </p>
        )}
      </div>
    </section>
  );
}
