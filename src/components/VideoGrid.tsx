"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Heart, Play, ThumbsUp } from "lucide-react";
import type { Video } from "@/types/video";
import {
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";

interface VideoGridProps {
  videos: Video[];
  activeVideoId: string | null;
  watchedIds: ReadonlySet<string>;
  favoriteIds: ReadonlySet<string>;
  onSelectVideo: (videoId: string) => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onSelectTag: (tag: string) => void;
}

const PAGE_SIZE = 24;

export function VideoGrid({
  videos,
  activeVideoId,
  watchedIds,
  favoriteIds,
  onSelectVideo,
  onToggleWatched,
  onToggleFavorite,
  onSelectTag,
}: VideoGridProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [videos]);

  if (videos.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
        条件に一致する動画がありません。フィルター条件を変更してお試しください。
      </div>
    );
  }

  const displayed = videos.slice(0, visibleCount);
  const remaining = videos.length - displayed.length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((video) => {
          const isActive = activeVideoId === video.videoId;
          const isWatched = watchedIds.has(video.videoId);
          const isFavorite = favoriteIds.has(video.videoId);

          return (
            <article
              key={video.videoId}
              className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
                isActive
                  ? "border-amber-500/70 bg-amber-500/10 shadow-lg shadow-amber-500/10"
                  : "border-slate-800 bg-slate-900/75 hover:border-slate-700"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectVideo(video.videoId)}
                className="relative aspect-video w-full overflow-hidden bg-slate-950 text-left"
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                    isWatched ? "opacity-75" : ""
                  }`}
                />
                <span className="absolute right-2 bottom-2 rounded bg-black/85 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {formatDuration(video.durationSec)}
                </span>

                {isActive && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-950">
                    <Play className="h-3 w-3 fill-current" />
                    再生中
                  </span>
                )}

                {!isActive && isWatched && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-emerald-600/90 px-2 py-0.5 text-xs font-semibold text-white">
                    <CheckCircle2 className="h-3 w-3" />
                    視聴済み
                  </span>
                )}
              </button>

              <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video.videoId)}
                    className="line-clamp-2 text-left text-sm font-bold leading-snug text-slate-100 transition hover:text-amber-300"
                  >
                    {video.title}
                  </button>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    <span>{formatPublishedDate(video.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5 text-slate-500" />
                      {formatJapaneseCount(video.viewCount)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="h-3.5 w-3.5 text-slate-500" />
                      {formatJapaneseCount(video.likeCount)}
                    </span>
                  </div>

                  {video.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {video.tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onSelectTag(tag)}
                          className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300 hover:bg-amber-500/20 hover:text-amber-200"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video.videoId)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-500 hover:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    再生
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWatched(video.videoId)}
                    title={isWatched ? "視聴済みを解除" : "視聴済みにする"}
                    className={`rounded-xl p-2 transition ${
                      isWatched
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                        : "bg-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(video.videoId)}
                    title={isFavorite ? "お気に入りを解除" : "お気に入りに追加"}
                    className={`rounded-xl p-2 transition ${
                      isFavorite
                        ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40"
                        : "bg-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
                    />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {remaining > 0 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-amber-500 hover:text-amber-300"
          >
            もっと表示する（残り {remaining.toLocaleString("ja-JP")} 件）
          </button>
        </div>
      )}
    </div>
  );
}
