"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Heart,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import type { Video } from "@/types/video";
import {
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";
import { getTagColorStyle } from "@/lib/tagColors";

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
        className="pop-card rounded-3xl p-8 text-center text-sm font-bold text-[var(--text-muted)]"
      >
        再生する動画が選択されていません。
      </section>
    );
  }

  return (
    <section
      id="video-player-section"
      className="pop-card scroll-mt-20 overflow-hidden rounded-3xl sm:scroll-mt-24"
    >
      {/* 映像が見やすい落ち着いたシアターフレーム */}
      <div className="bg-[#101218] p-2 sm:p-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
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
      </div>

      {/* 情報 & 操作バー */}
      <div className="space-y-4 p-4 sm:p-6">
        {/* ステータスステッカー */}
        <div className="flex flex-wrap items-center gap-2">
          {isDailyPick && (
            <span
              className="pop-sticker inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-fg)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              今日の1本を再生中
            </span>
          )}
          {isWatched && (
            <span className="pop-sticker inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-3 py-1 text-xs font-black text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              視聴済み
            </span>
          )}
          {isFavorite && (
            <span className="pop-sticker inline-flex items-center gap-1 rounded-full bg-[#EC4899] px-3 py-1 text-xs font-black text-white">
              <Heart className="h-3.5 w-3.5 fill-current" />
              お気に入り
            </span>
          )}
        </div>

        {/* 動画タイトル */}
        <h2 className="text-lg font-black leading-snug text-[var(--text-main)] sm:text-xl">
          {video.title}
        </h2>

        {/* メタデータ */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-[var(--text-muted)] sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#0077FF]" />
            {formatPublishedDate(video.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#FF7A00]" />
            {formatDuration(video.durationSec)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-[#16A34A]" />
            {formatJapaneseCount(video.viewCount)}回再生
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ThumbsUp className="h-4 w-4 text-[#EC4899]" />
            {formatJapaneseCount(video.likeCount)}高評価
          </span>
        </div>

        {/* 企画タグ（色分けピル型バッジ） */}
        {video.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {video.tags.map((tag) => {
              const style = getTagColorStyle(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag?.(tag)}
                  className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border-2 px-3 py-0.5 text-xs font-extrabold transition hover:-translate-y-0.5 ${style.pillClass}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: style.dotColor }}
                  />
                  #{tag}
                </button>
              );
            })}
          </div>
        )}

        {/* 操作バー（375pxスマホでも押しやすく崩れないレスポンシブ配置） */}
        <div className="grid grid-cols-2 gap-2.5 border-t-2 border-dashed border-[var(--border-subtle)] pt-4 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => onToggleWatched(video.videoId)}
            className={`pop-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-black sm:text-sm ${
              isWatched
                ? "bg-[#16A34A] text-white"
                : "bg-[var(--bg-surface-soft)] text-[var(--text-main)]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{isWatched ? "視聴済みを解除" : "視聴済みにする"}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(video.videoId)}
            className={`pop-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-black sm:text-sm ${
              isFavorite
                ? "bg-[#EC4899] text-white"
                : "bg-[var(--bg-surface-soft)] text-[var(--text-main)]"
            }`}
          >
            <Heart
              className={`h-4 w-4 shrink-0 ${isFavorite ? "fill-current" : ""}`}
            />
            <span>{isFavorite ? "お気に入り済" : "お気に入り"}</span>
          </button>

          <a
            href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="pop-btn col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#FF0000] px-4 py-2 text-xs font-black text-white sm:ml-auto sm:col-span-1 sm:text-sm"
          >
            <span>YouTubeで開く</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
}
