"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Dices,
  Heart,
  Play,
  RotateCcw,
  Scissors,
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
import { getTagColorStyle } from "@/lib/tagColors";

interface DailyPickHeroProps {
  dateKey: string;
  dailyVideo: Video | null;
  activeVideoId: string | null;
  rerollCount: number;
  remainingUnwatched: number;
  totalCount: number;
  allWatchedFallback: boolean;
  excludeShorts: boolean;
  shortsCount: number;
  isWatched: boolean;
  isFavorite: boolean;
  onPlay: (videoId: string) => void;
  onReroll: () => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onToggleExcludeShorts: () => void;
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
  excludeShorts,
  shortsCount,
  isWatched,
  isFavorite,
  onPlay,
  onReroll,
  onToggleWatched,
  onToggleFavorite,
  onToggleExcludeShorts,
  onClearWatched,
}: DailyPickHeroProps) {
  const [isBouncing, setIsBouncing] = useState(false);

  const isPlayingDaily = Boolean(
    dailyVideo && activeVideoId === dailyVideo.videoId
  );

  useEffect(() => {
    if (!isBouncing) return;
    const timer = window.setTimeout(() => setIsBouncing(false), 480);
    return () => window.clearTimeout(timer);
  }, [isBouncing]);

  const handleGachaReroll = () => {
    setIsBouncing(false);
    // 連続タップでも確実にアニメーションを再発火させる
    window.requestAnimationFrame(() => {
      setIsBouncing(true);
    });
    onReroll();
  };

  return (
    <aside
      className={`pop-card relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-4 sm:p-5 ${
        isBouncing ? "animate-gacha-bounce" : ""
      }`}
    >
      {/* 上部アクセントライン */}
      <div
        className="absolute inset-x-0 top-0 h-2"
        style={{ background: "var(--gacha-bg)" }}
      />

      <div className="mt-1 space-y-4">
        {/* テロップ・ステッカー風ヘッダー */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="pop-sticker font-display inline-flex -rotate-1 items-center gap-1.5 rounded-xl px-3.5 py-1 text-base tracking-wide"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-fg)",
                }}
              >
                <Sparkles className="h-4 w-4" />
                今日の1本
              </span>
              {rerollCount > 0 && (
                <span className="pop-sticker inline-flex rotate-1 items-center rounded-lg bg-[#F5C518] px-2.5 py-0.5 text-xs font-black text-[#1C1917]">
                  ガチャ {rerollCount}回目
                </span>
              )}
            </div>
            <p className="mt-2 text-xs font-bold text-[var(--text-muted)]">
              {formatDateKeyJapanese(dateKey)} ・ 毎日0:00 JST自動切替
            </p>
          </div>
        </div>

        {allWatchedFallback && (
          <div className="rounded-2xl border-2 border-[#16A34A] bg-[#16A34A]/12 p-3 text-xs font-bold text-[var(--text-main)]">
            <p className="font-black text-[#16A34A]">全動画を視聴コンプリート！</p>
            <p className="mt-0.5 text-[var(--text-muted)]">
              現在は全アーカイブから再選出しています。
            </p>
            <button
              type="button"
              onClick={onClearWatched}
              className="pop-btn mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-1 text-xs font-black text-white"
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
              className="group relative block w-full overflow-hidden rounded-2xl border-2 border-[var(--border-ink)] bg-black text-left shadow-[3px_3px_0_var(--shadow-ink)]"
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={dailyVideo.thumbnailUrl}
                  alt={dailyVideo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute right-2 bottom-2 rounded-lg border border-white/25 bg-black/85 px-2 py-0.5 text-xs font-black text-white">
                  {formatDuration(dailyVideo.durationSec)}
                </span>
                <span
                  className="pop-sticker absolute top-2 left-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black"
                  style={{
                    backgroundColor: isPlayingDaily
                      ? "#F5C518"
                      : "var(--accent)",
                    color: isPlayingDaily ? "#1C1917" : "var(--accent-fg)",
                  }}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {isPlayingDaily ? "再生中！" : "今すぐ再生"}
                </span>
              </div>
            </button>

            <h3 className="line-clamp-3 text-sm font-black leading-snug text-[var(--text-main)] sm:text-base">
              {dailyVideo.title}
            </h3>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[var(--text-muted)]">
              <span>{formatPublishedDate(dailyVideo.publishedAt)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#FF7A00]" />
                {formatDuration(dailyVideo.durationSec)}
              </span>
              <span className="inline-flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5 text-[#EC4899]" />
                {formatJapaneseCount(dailyVideo.likeCount)}
              </span>
            </div>

            {dailyVideo.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {dailyVideo.tags.map((tag) => {
                  const style = getTagColorStyle(tag);
                  return (
                    <span
                      key={tag}
                      className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-extrabold ${style.pillClass}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: style.dotColor }}
                      />
                      #{tag}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm font-bold text-[var(--text-muted)]">
            動画データがありません。
          </p>
        )}
      </div>

      {/* ガチャ風リロールボタン & クイックアクション */}
      <div className="mt-5 space-y-3 border-t-2 border-dashed border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={handleGachaReroll}
          disabled={!dailyVideo}
          style={{
            background: "var(--gacha-bg)",
            color: "var(--gacha-fg)",
          }}
          className="pop-btn group relative flex min-h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-4 py-3 text-center disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#1C1917] bg-white text-[#1C1917] shadow-[1.5px_1.5px_0_#1C1917]">
            <Dices
              className={`h-5 w-5 transition-transform group-hover:rotate-12 ${
                isBouncing ? "animate-dice-tumble" : ""
              }`}
            />
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span className="font-display text-base tracking-wide drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]">
              もう1本ガチャを引く！
            </span>
            <span className="text-[11px] font-black opacity-90">
              リロールで別の未視聴動画をランダム選出
            </span>
          </span>
        </button>

        {dailyVideo && (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onToggleWatched(dailyVideo.videoId)}
              className={`pop-btn inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black ${
                isWatched
                  ? "bg-[#16A34A] text-white"
                  : "bg-[var(--bg-surface-soft)] text-[var(--text-main)]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {isWatched ? "視聴済み" : "見た！"}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(dailyVideo.videoId)}
              className={`pop-btn inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black ${
                isFavorite
                  ? "bg-[#EC4899] text-white"
                  : "bg-[var(--bg-surface-soft)] text-[var(--text-main)]"
              }`}
            >
              <Heart
                className={`h-4 w-4 shrink-0 ${isFavorite ? "fill-current" : ""}`}
              />
              {isFavorite ? "お気に入り" : "保存"}
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] font-bold text-[var(--text-faint)]">
          <span>
            未視聴候補: {remainingUnwatched.toLocaleString("ja-JP")} /{" "}
            {totalCount.toLocaleString("ja-JP")} 本
          </span>
          <button
            type="button"
            onClick={onToggleExcludeShorts}
            aria-pressed={excludeShorts}
            className={`inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-black transition ${
              excludeShorts
                ? "border-[#1C1917] bg-[#0077FF] text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--border-ink)]"
            }`}
          >
            <Scissors className="h-3 w-3" />
            ショート除外: {excludeShorts ? "ON" : "OFF"}
            {shortsCount > 0 && ` (${shortsCount})`}
          </button>
        </div>
      </div>
    </aside>
  );
}
