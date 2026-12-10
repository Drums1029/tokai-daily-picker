"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Eye, Heart, Play, ThumbsUp } from "lucide-react";
import type { ActiveVideoSource, Video } from "@/types/video";
import {
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";
import { getVideoYearJst } from "@/lib/filters";
import { getTagColorStyle } from "@/lib/tagColors";

interface VideoGridProps {
  videos: Video[];
  activeVideoId: string | null;
  watchedIds: ReadonlySet<string>;
  favoriteIds: ReadonlySet<string>;
  onSelectVideo: (videoId: string, source: ActiveVideoSource) => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onSelectTag: (tag: string) => void;
}

const MOBILE_PAGE_SIZE = 8;
const DESKTOP_PAGE_SIZE = 12;

function getPageSizeForViewport(): number {
  if (typeof window === "undefined") return MOBILE_PAGE_SIZE;
  return window.matchMedia("(min-width: 768px)").matches
    ? DESKTOP_PAGE_SIZE
    : MOBILE_PAGE_SIZE;
}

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
  const [pageSize, setPageSize] = useState<number>(MOBILE_PAGE_SIZE);
  const [visibleCount, setVisibleCount] = useState<number>(MOBILE_PAGE_SIZE);

  // 画面幅に応じて初期件数（スマホ 8件 / PC 12件）を同期
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      const nextSize = mq.matches ? DESKTOP_PAGE_SIZE : MOBILE_PAGE_SIZE;
      setPageSize(nextSize);
      setVisibleCount((prev) => (prev < nextSize ? nextSize : prev));
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // フィルター条件（videos）変更時は現在の画面幅の初期件数にリセット
  useEffect(() => {
    setVisibleCount(getPageSizeForViewport());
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
    <div className="space-y-5">
      {/* スマホ（md未満）はコンパクトな横並びリスト、PC（md以上）は2〜3カラムグリッド */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {displayed.map((video) => {
          const isActive = activeVideoId === video.videoId;
          const isWatched = watchedIds.has(video.videoId);
          const isFavorite = favoriteIds.has(video.videoId);
          const year = getVideoYearJst(video.publishedAt);

          return (
            <article
              key={video.videoId}
              className={`pop-card-sm group flex flex-row overflow-hidden rounded-2xl transition hover:-translate-y-0.5 md:flex-col md:rounded-3xl ${
                isActive ? "ring-4 ring-[var(--accent)]/45" : ""
              }`}
            >
              {/* サムネイル：スマホは左に小さめ16:9、PCは上部にフル幅16:9 */}
              <button
                type="button"
                onClick={() => onSelectVideo(video.videoId, "archive")}
                className="relative my-2.5 ml-2.5 aspect-video w-32 shrink-0 self-start overflow-hidden rounded-xl border-2 border-[var(--card-border)] bg-black text-left sm:w-36 md:m-0 md:w-full md:rounded-none md:border-0 md:border-b-2"
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                    isWatched ? "opacity-75" : ""
                  }`}
                />
                <span className="absolute right-1 bottom-1 rounded-md border border-white/20 bg-black/85 px-1.5 py-0.5 text-[10px] font-black text-white md:right-2 md:bottom-2 md:text-xs">
                  {formatDuration(video.durationSec)}
                </span>

                {isActive && (
                  <span
                    className="pop-sticker absolute top-1 left-1 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-black md:top-2 md:left-2 md:gap-1 md:rounded-lg md:px-2.5 md:text-xs"
                    style={{
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-fg)",
                    }}
                  >
                    <Play className="h-2.5 w-2.5 fill-current md:h-3 md:w-3" />
                    再生中
                  </span>
                )}

                {!isActive && isWatched && (
                  <span className="pop-sticker absolute top-1 left-1 hidden items-center gap-1 rounded-lg bg-[#16A34A] px-2 py-0.5 text-xs font-black text-white md:inline-flex md:top-2 md:left-2">
                    <CheckCircle2 className="h-3 w-3" />
                    視聴済み
                  </span>
                )}
              </button>

              {/* 情報＋操作エリア */}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3 md:space-y-3 md:p-4">
                <div className="space-y-1.5 md:space-y-2">
                  {/* スマホ用：コンパクトな上段メタ（投稿年・尺・視聴済みバッジ） */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold text-[var(--text-muted)] md:hidden">
                    {year && (
                      <span className="rounded-md bg-[var(--bg-surface-soft)] px-1.5 py-0.5 text-[10px] font-black text-[var(--text-main)]">
                        {year}年
                      </span>
                    )}
                    <span>{formatDuration(video.durationSec)}</span>
                    {isWatched && (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-[#16A34A] px-1.5 py-0.5 text-[10px] font-black text-white">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        視聴済
                      </span>
                    )}
                  </div>

                  {/* タイトル */}
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video.videoId, "archive")}
                    className="line-clamp-2 text-left text-xs font-black leading-snug text-[var(--text-main)] transition hover:text-[var(--accent)] sm:text-sm"
                  >
                    {video.title}
                  </button>

                  {/* PC用メタ情報 */}
                  <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[var(--text-muted)] md:flex">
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

                  {/* タグ（スマホは最大2個までコンパクト表示、PCは全表示） */}
                  {video.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {video.tags.map((tag, index) => {
                        const style = getTagColorStyle(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag(tag)}
                            className={`inline-flex items-center gap-1 rounded-full border-[1.5px] px-2 py-0.5 text-[10px] font-extrabold transition hover:-translate-y-0.5 md:px-2.5 md:text-[11px] ${
                              index >= 2 ? "hidden md:inline-flex" : ""
                            } ${style.pillClass}`}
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

                {/* 下段操作バー */}
                <div className="flex items-center justify-between gap-1.5 md:border-t-2 md:border-dashed md:border-[var(--border-subtle)] md:pt-3">
                  {/* スマホ用：再生数表示 */}
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-faint)] md:hidden">
                    <Eye className="h-3 w-3 text-[#16A34A]" />
                    {formatJapaneseCount(video.viewCount)}
                  </span>

                  {/* PC用：再生ボタン */}
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video.videoId, "archive")}
                    style={
                      isActive
                        ? {
                            backgroundColor: "var(--accent)",
                            color: "var(--accent-fg)",
                          }
                        : undefined
                    }
                    className={`pop-btn hidden min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black md:inline-flex ${
                      isActive
                        ? ""
                        : "bg-[var(--bg-surface-soft)] text-[var(--text-main)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                    }`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {isActive ? "再生中" : "再生する"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleWatched(video.videoId)}
                      title={isWatched ? "視聴済みを解除" : "視聴済みにする"}
                      aria-label={
                        isWatched ? "視聴済みを解除" : "視聴済みにする"
                      }
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-[1.5px] transition md:h-[40px] md:w-[40px] md:rounded-xl md:border-2 md:shadow-[3px_3px_0_var(--shadow-ink)] md:hover:-translate-x-0.5 md:hover:-translate-y-0.5 ${
                        isWatched
                          ? "border-[#1C1917] bg-[#16A34A] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)] md:border-[var(--border-ink)]"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(video.videoId)}
                      title={
                        isFavorite ? "お気に入りを解除" : "お気に入りに追加"
                      }
                      aria-label={
                        isFavorite ? "お気に入りを解除" : "お気に入りに追加"
                      }
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-[1.5px] transition md:h-[40px] md:w-[40px] md:rounded-xl md:border-2 md:shadow-[3px_3px_0_var(--shadow-ink)] md:hover:-translate-x-0.5 md:hover:-translate-y-0.5 ${
                        isFavorite
                          ? "border-[#1C1917] bg-[#EC4899] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--card-border)] hover:text-[var(--text-main)] md:border-[var(--border-ink)]"
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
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
            onClick={() => setVisibleCount((prev) => prev + pageSize)}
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
