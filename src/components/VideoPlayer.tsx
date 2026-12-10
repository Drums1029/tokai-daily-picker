"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Heart,
  ThumbsUp,
} from "lucide-react";
import type { Video } from "@/types/video";
import {
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";

interface VideoPlayerProps {
  video: Video | null;
  isWatched: boolean;
  isFavorite: boolean;
  isDailyPick: boolean;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onSelectTag?: (tag: string) => void;
}

export function VideoPlayer({
  video,
  isWatched,
  isFavorite,
  isDailyPick,
  onToggleWatched,
  onToggleFavorite,
  onSelectTag,
}: VideoPlayerProps) {
  if (!video) {
    return (
      <section
        id="video-player-section"
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-slate-400"
      >
        再生する動画が選択されていません。
      </section>
    );
  }

  return (
    <section
      id="video-player-section"
      className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl shadow-black/30"
    >
      <div className="relative aspect-video w-full bg-black">
        <iframe
          key={video.videoId}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}?rel=0`}
          title={video.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {isDailyPick && (
            <span className="inline-flex items-center rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
              今日の1本を再生中
            </span>
          )}
          {isWatched && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <CheckCircle2 className="h-3.5 w-3.5" />
              視聴済み
            </span>
          )}
          {isFavorite && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/30">
              <Heart className="h-3.5 w-3.5 fill-current" />
              お気に入り
            </span>
          )}
        </div>

        <h2 className="text-lg font-bold leading-snug text-white sm:text-xl">
          {video.title}
        </h2>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-500" />
            {formatPublishedDate(video.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-slate-500" />
            {formatDuration(video.durationSec)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-slate-500" />
            {formatJapaneseCount(video.viewCount)}回再生
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ThumbsUp className="h-4 w-4 text-slate-500" />
            {formatJapaneseCount(video.likeCount)}高評価
          </span>
        </div>

        {video.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {video.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag?.(tag)}
                className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-amber-500/20 hover:text-amber-200"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => onToggleWatched(video.videoId)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isWatched
                ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isWatched ? "視聴済みを解除" : "視聴済みにする"}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(video.videoId)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              isFavorite
                ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40 hover:bg-rose-500/30"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
            {isFavorite ? "お気に入り登録済み" : "お気に入りに追加"}
          </button>

          <a
            href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/60 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            YouTubeで開く
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
