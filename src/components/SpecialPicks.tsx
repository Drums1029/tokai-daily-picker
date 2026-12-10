"use client";

import {
  CalendarClock,
  CheckCircle2,
  Heart,
  Play,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import type { OnThisDayPick, Video } from "@/types/video";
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
  onSelectVideo: (videoId: string) => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
}

interface CompactVideoRowProps {
  video: Video;
  badgeText: string;
  badgeClass: string;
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
  badgeClass,
  isActive,
  isWatched,
  isFavorite,
  onSelect,
  onToggleWatched,
  onToggleFavorite,
}: CompactVideoRowProps) {
  return (
    <div
      className={`group flex gap-3 rounded-xl border p-2.5 transition ${
        isActive
          ? "border-amber-500/60 bg-amber-500/10"
          : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="relative h-20 w-36 shrink-0 overflow-hidden rounded-lg bg-slate-900"
      >
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-semibold text-white">
          {formatDuration(video.durationSec)}
        </span>
        {isActive && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-amber-300">
            <Play className="h-5 w-5 fill-current" />
          </span>
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}
            >
              {badgeText}
            </span>
            <span className="text-[11px] text-slate-400">
              {formatPublishedDate(video.publishedAt)}
            </span>
          </div>
          <button
            type="button"
            onClick={onSelect}
            className="line-clamp-2 text-left text-xs font-semibold leading-snug text-slate-100 hover:text-amber-300 sm:text-sm"
          >
            {video.title}
          </button>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3 w-3 text-slate-500" />
            {formatJapaneseCount(video.likeCount)} /{" "}
            {formatJapaneseCount(video.viewCount)}再生
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleWatched}
              title={isWatched ? "視聴済みを解除" : "視聴済みにする"}
              className={`rounded-md p-1 transition ${
                isWatched
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-slate-500 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleFavorite}
              title={isFavorite ? "お気に入りを解除" : "お気に入りに追加"}
              className={`rounded-md p-1 transition ${
                isFavorite
                  ? "bg-rose-500/20 text-rose-300"
                  : "text-slate-500 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? "fill-current" : ""}`} />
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
    <section className="grid gap-6 lg:grid-cols-2">
      {/* ◯年前の今日枠 */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">◯年前の今日枠</h2>
              <p className="text-xs text-slate-400">
                {hasExactOnThisDay
                  ? "同じ月日に投稿された懐かしのアーカイブ"
                  : "同日投稿なしのため、最も日付が近い過去動画をピックアップ"}
              </p>
            </div>
          </div>
        </div>

        {onThisDayPicks.length > 0 ? (
          <div className="space-y-2.5">
            {onThisDayPicks.map(({ video, yearsAgo, isExactDate }) => (
              <CompactVideoRow
                key={video.videoId}
                video={video}
                badgeText={
                  isExactDate
                    ? `${yearsAgo}年前の今日`
                    : `${yearsAgo}年前のこの時期`
                }
                badgeClass="bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/30"
                isActive={activeVideoId === video.videoId}
                isWatched={watchedIds.has(video.videoId)}
                isFavorite={favoriteIds.has(video.videoId)}
                onSelect={() => onSelectVideo(video.videoId)}
                onToggleWatched={() => onToggleWatched(video.videoId)}
                onToggleFavorite={() => onToggleFavorite(video.videoId)}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
            過去年の動画データが見つかりませんでした。
          </p>
        )}
      </div>

      {/* 高評価・殿堂入り枠 */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                高評価・殿堂入り枠
              </h2>
              <p className="text-xs text-slate-400">
                高評価数・再生数の上位名作から日替わりセレクト
              </p>
            </div>
          </div>
        </div>

        {hallOfFameVideos.length > 0 ? (
          <div className="space-y-2.5">
            {hallOfFameVideos.map((video) => (
              <CompactVideoRow
                key={video.videoId}
                video={video}
                badgeText="殿堂入り"
                badgeClass="bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30"
                isActive={activeVideoId === video.videoId}
                isWatched={watchedIds.has(video.videoId)}
                isFavorite={favoriteIds.has(video.videoId)}
                onSelect={() => onSelectVideo(video.videoId)}
                onToggleWatched={() => onToggleWatched(video.videoId)}
                onToggleFavorite={() => onToggleFavorite(video.videoId)}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
            殿堂入り動画が見つかりませんでした。
          </p>
        )}
      </div>
    </section>
  );
}
