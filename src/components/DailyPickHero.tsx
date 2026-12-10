"use client";

import {
  CheckCircle2,
  Clock,
  Dices,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import type { Video } from "@/types/video";
import {
  formatDateKeyJapanese,
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";

interface DailyPickHeroProps {
  dateKey: string;
  dailyVideo: Video | null;
  activeVideoId: string | null;
  rerollCount: number;
  remainingUnwatched: number;
  totalCount: number;
  allWatchedFallback: boolean;
  isWatched: boolean;
  isFavorite: boolean;
  onPlay: (videoId: string) => void;
  onReroll: () => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onClearWatched: () => void;
}

export function DailyPickHero({
  dateKey,
  dailyVideo,
  activeVideoId,
  rerollCount,
  remainingUnwatched,
  totalCount,
  allWatchedFallback,
  isWatched,
  isFavorite,
  onPlay,
  onReroll,
  onToggleWatched,
  onToggleFavorite,
  onClearWatched,
}: DailyPickHeroProps) {
  const isPlayingDaily = Boolean(
    dailyVideo && activeVideoId === dailyVideo.videoId
  );

  return (
    <aside className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/15 via-slate-900/90 to-slate-900/95 p-5 shadow-xl shadow-black/30">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              今日の1本
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {formatDateKeyJapanese(dateKey)}（毎日0:00 JST自動切替）
            </p>
          </div>
          {rerollCount > 0 && (
            <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-amber-300">
              引き直し {rerollCount}回
            </span>
          )}
        </div>

        {allWatchedFallback && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <p className="font-semibold">全動画を視聴済みです！</p>
            <p className="mt-1 text-emerald-300/80">
              現在は全動画から再選出しています。
            </p>
            <button
              type="button"
              onClick={onClearWatched}
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-100 hover:bg-emerald-500/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              視聴済みをリセット
            </button>
          </div>
        )}

        {dailyVideo ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onPlay(dailyVideo.videoId)}
              className="group relative block w-full overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950 text-left"
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={dailyVideo.thumbnailUrl}
                  alt={dailyVideo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {formatDuration(dailyVideo.durationSec)}
                </span>
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-950">
                  <Play className="h-3 w-3 fill-current" />
                  {isPlayingDaily ? "再生中" : "プレイヤーで再生"}
                </span>
              </div>
            </button>

            <h3 className="line-clamp-3 text-sm font-bold leading-snug text-white sm:text-base">
              {dailyVideo.title}
            </h3>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>{formatPublishedDate(dailyVideo.publishedAt)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(dailyVideo.durationSec)}
              </span>
              <span className="inline-flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5" />
                {formatJapaneseCount(dailyVideo.likeCount)}
              </span>
            </div>

            {dailyVideo.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {dailyVideo.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[11px] font-medium text-amber-200"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-400">動画データがありません。</p>
        )}
      </div>

      <div className="mt-5 space-y-2.5 border-t border-slate-800 pt-4">
        <button
          type="button"
          onClick={onReroll}
          disabled={!dailyVideo}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Dices className="h-4 w-4" />
          リロール（別の1本を引く）
        </button>

        {dailyVideo && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleWatched(dailyVideo.videoId)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                isWatched
                  ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isWatched ? "視聴済み" : "見た！"}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(dailyVideo.videoId)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                isFavorite
                  ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? "fill-current" : ""}`} />
              {isFavorite ? "お気に入り" : "保存"}
            </button>
          </div>
        )}

        <p className="text-center text-[11px] text-slate-500">
          未視聴候補: {remainingUnwatched.toLocaleString("ja-JP")} /{" "}
          {totalCount.toLocaleString("ja-JP")} 本（視聴済みは候補から自動除外）
        </p>
      </div>
    </aside>
  );
}
