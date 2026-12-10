"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Heart, Play, ThumbsUp } from "lucide-react";
import type { Video } from "@/types/video";
import {
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";
import { getTagColorStyle } from "@/lib/tagColors";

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
      <div className="pop-card rounded-3xl border-dashed p-10 text-center text-sm font-bold text-[var(--text-muted)]">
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
              className={`pop-card-sm group flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-0.5 ${
                isActive ? "ring-4 ring-[var(--accent)]/40" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectVideo(video.videoId)}
                className="relative aspect-video w-full overflow-hidden border-b-2 border-[var(--border-ink)] bg-black text-left"
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                    isWatched ? "opacity-80" : ""
                  }`}
                />
                <span className="absolute right-2 bottom-2 rounded-lg border border-white/25 bg-black/85 px-2 py-0.5 text-xs font-black text-white">
                  {formatDuration(video.durationSec)}
                </span>

                {isActive && (
                  <span
                    className="pop-sticker absolute top-2 left-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-black"
                    style={{
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-fg)",
                    }}
                  >
                    <Play className="h-3 w-3 fill-current" />
                    再生中
                  </span>
                )}

                {!isActive && isWatched && (
                  <span className="pop-sticker absolute top-2 left-2 inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-0.5 text-xs font-black text-white">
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
                    className="line-clamp-2 text-left text-sm font-black leading-snug text-[var(--text-main)] transition hover:text-[var(--accent)]"
                  >
                    {video.title}
                  </button>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[var(--text-muted)]">
                    <span>{formatPublishedDate(video.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5 text-[#16A34A]" />
                      {formatJapaneseCount(video.viewCount)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="h-3.5 w-3.5 text-[#EC4899]" />
                      {formatJapaneseCount(video.likeCount)}
                    </span>
                  </div>

                  {video.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {video.tags.map((tag) => {
                        const style = getTagColorStyle(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag(tag)}
                            className={`inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-extrabold transition hover:-translate-y-0.5 ${style.pillClass}`}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: style.dotColor }}
                            />
                            #{tag}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t-2 border-dashed border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video.videoId)}
                    style={
                      isActive
                        ? {
                            backgroundColor: "var(--accent)",
                            color: "var(--accent-fg)",
                          }
                        : undefined
                    }
                    className={`pop-btn inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black ${
                      isActive
                        ? ""
                        : "bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                    }`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {isActive ? "再生中" : "再生する"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWatched(video.videoId)}
                    title={isWatched ? "視聴済みを解除" : "視聴済みにする"}
                    aria-label={isWatched ? "視聴済みを解除" : "視聴済みにする"}
                    className={`pop-btn flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl ${
                      isWatched
                        ? "bg-[#16A34A] text-white"
                        : "bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(video.videoId)}
                    title={isFavorite ? "お気に入りを解除" : "お気に入りに追加"}
                    aria-label={
                      isFavorite ? "お気に入りを解除" : "お気に入りに追加"
                    }
                    className={`pop-btn flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl ${
                      isFavorite
                        ? "bg-[#EC4899] text-white"
                        : "bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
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
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="pop-btn min-h-[48px] rounded-2xl bg-[var(--bg-surface)] px-8 py-2.5 text-sm font-black text-[var(--text-main)]"
          >
            もっと見る（残り {remaining.toLocaleString("ja-JP")} 件）
          </button>
          <p className="text-xs font-bold text-[var(--text-faint)]">
            現在 {displayed.length.toLocaleString("ja-JP")} /{" "}
            {videos.length.toLocaleString("ja-JP")} 件を表示中
          </p>
        </div>
      )}
    </div>
  );
}
