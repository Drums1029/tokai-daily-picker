"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Dices,
  ExternalLink,
  Eye,
  Film,
  Heart,
  RotateCcw,
  Scissors,
  Shuffle,
  Sparkles,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import type { ActiveVideoSource, Video } from "@/types/video";
import {
  formatDateKeyJapanese,
  formatDuration,
  formatJapaneseCount,
  formatPublishedDate,
} from "@/lib/date";
import { getTagColorStyle } from "@/lib/tagColors";

interface MainPlayerHeroProps {
  video: Video | null;
  activeSource: ActiveVideoSource;
  activeSourceDetail?: string;
  dateKey: string;
  rerollCount: number;
  remainingUnwatched: number;
  totalCount: number;
  allWatchedFallback: boolean;
  excludeShorts: boolean;
  shortsCount: number;
  isWatched: boolean;
  isFavorite: boolean;
  onReroll: () => void;
  onReturnToDaily: () => void;
  onToggleWatched: (videoId: string) => void;
  onToggleFavorite: (videoId: string) => void;
  onToggleExcludeShorts: () => void;
  onClearWatched: () => void;
  onSelectTag?: (tag: string) => void;
}

function getSourceBadgeConfig(
  source: ActiveVideoSource,
  detail?: string
): {
  label: string;
  bg: string;
  fg: string;
  Icon: typeof Sparkles;
} {
  switch (source) {
    case "on-this-day":
      return {
        label: detail || "◯年前の今日",
        bg: "var(--section-onthisday-bg)",
        fg: "var(--section-onthisday-fg)",
        Icon: CalendarClock,
      };
    case "hall-of-fame":
      return {
        label: "高評価・殿堂入り",
        bg: "var(--section-hall-bg)",
        fg: "var(--section-hall-fg)",
        Icon: Trophy,
      };
    case "filtered-random":
      return {
        label: "条件ランダム",
        bg: "var(--section-filter-bg)",
        fg: "var(--section-filter-fg)",
        Icon: Shuffle,
      };
    case "archive":
      return {
        label: "アーカイブ選択",
        bg: "var(--accent)",
        fg: "var(--accent-fg)",
        Icon: Film,
      };
    case "daily":
    default:
      return {
        label: "今日の1本",
        bg: "var(--accent)",
        fg: "var(--accent-fg)",
        Icon: Sparkles,
      };
  }
}

export function MainPlayerHero({
  video,
  activeSource,
  activeSourceDetail,
  dateKey,
  rerollCount,
  remainingUnwatched,
  totalCount,
  allWatchedFallback,
  excludeShorts,
  shortsCount,
  isWatched,
  isFavorite,
  onReroll,
  onReturnToDaily,
  onToggleWatched,
  onToggleFavorite,
  onToggleExcludeShorts,
  onClearWatched,
  onSelectTag,
}: MainPlayerHeroProps) {
  const [isBouncing, setIsBouncing] = useState(false);

  useEffect(() => {
    if (!isBouncing) return;
    const timer = window.setTimeout(() => setIsBouncing(false), 450);
    return () => window.clearTimeout(timer);
  }, [isBouncing]);

  const handleReroll = () => {
    setIsBouncing(false);
    window.requestAnimationFrame(() => setIsBouncing(true));
    onReroll();
  };

  const badge = getSourceBadgeConfig(activeSource, activeSourceDetail);
  const BadgeIcon = badge.Icon;

  if (!video) {
    return (
      <section
        id="video-player-section"
        className="pop-hero-card scroll-mt-20 rounded-3xl p-8 text-center text-sm font-bold text-[var(--text-muted)] sm:scroll-mt-24"
      >
        再生する動画データがありません。
      </section>
    );
  }

  return (
    <section
      id="video-player-section"
      className={`pop-hero-card relative scroll-mt-20 overflow-hidden rounded-3xl sm:scroll-mt-24 ${
        isBouncing ? "animate-gacha-bounce" : ""
      }`}
    >
      {/* 上部カラーライン（テーマ連動） */}
      <div
        className="h-2 w-full"
        style={{ background: "var(--hero-top-bar)" }}
        aria-hidden="true"
      />

      {/* 1) ステータスヘッダー */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[var(--border-subtle)] bg-[var(--accent-soft)]/55 px-3.5 py-3 sm:px-6 sm:py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="pop-sticker font-display inline-flex -rotate-1 items-center gap-1.5 rounded-xl px-3 py-1 text-sm tracking-wide sm:text-base"
            style={{ backgroundColor: badge.bg, color: badge.fg }}
          >
            <BadgeIcon className="h-4 w-4 shrink-0" />
            {badge.label}
          </span>

          {activeSource === "daily" && (
            <span className="text-xs font-extrabold text-[var(--text-muted)]">
              {formatDateKeyJapanese(dateKey)}
              <span className="hidden sm:inline">（毎日0時自動切替）</span>
            </span>
          )}

          {activeSource === "daily" && rerollCount > 0 && (
            <span className="rounded-lg border-[1.5px] border-[#1C1917] bg-[#F5C518] px-2 py-0.5 text-[11px] font-black text-[#1C1917]">
              引き直し {rerollCount}回
            </span>
          )}
        </div>

        {/* 「今日の1本」以外を再生中のときは右端に「今日の1本に戻る」ボタンを表示 */}
        {activeSource !== "daily" && (
          <button
            type="button"
            onClick={onReturnToDaily}
            className="pop-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3 py-1 text-xs font-black text-[var(--text-main)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            今日の1本に戻る
          </button>
        )}
      </div>

      {/* 全視聴済みコンプリート通知 */}
      {allWatchedFallback && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#16A34A]/40 bg-[#16A34A]/12 px-4 py-2.5 text-xs font-bold text-[var(--text-main)] sm:px-6">
          <span>全動画を視聴済みのため全アーカイブから再選出中です</span>
          <button
            type="button"
            onClick={onClearWatched}
            className="pop-btn inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1 text-[11px] font-black text-white"
          >
            <RotateCcw className="h-3 w-3" />
            視聴済みをリセット
          </button>
        </div>
      )}

      {/* 2) YouTube 埋め込みプレイヤー（16:9 レスポンシブ） */}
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

      {/* 3) 動画メタ情報 + 4) アクションバー */}
      <div className="space-y-4 p-4 sm:p-6">
        {/* タイトル・状態バッジ */}
        <div className="space-y-2.5">
          {(isWatched || isFavorite) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {isWatched && (
                <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#1C1917] bg-[#16A34A] px-2.5 py-0.5 text-[11px] font-black text-white">
                  <CheckCircle2 className="h-3 w-3" />
                  視聴済み
                </span>
              )}
              {isFavorite && (
                <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#1C1917] bg-[#EC4899] px-2.5 py-0.5 text-[11px] font-black text-white">
                  <Heart className="h-3 w-3 fill-current" />
                  お気に入り
                </span>
              )}
            </div>
          )}

          <h2 className="text-base font-black leading-snug text-[var(--text-main)] sm:text-xl">
            {video.title}
          </h2>

          {/* メタデータ */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold text-[var(--text-muted)] sm:text-sm">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#0077FF]" />
              {formatPublishedDate(video.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#FF7A00]" />
              {formatDuration(video.durationSec)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-[#16A34A]" />
              {formatJapaneseCount(video.viewCount)}回再生
            </span>
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5 text-[#EC4899]" />
              {formatJapaneseCount(video.likeCount)}
            </span>
          </div>

          {/* 自動タグ */}
          {video.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {video.tags.map((tag) => {
                const style = getTagColorStyle(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSelectTag?.(tag)}
                    className={`inline-flex min-h-[28px] items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-extrabold transition hover:-translate-y-0.5 ${style.pillClass}`}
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

        {/* 4) 統合アクションバー */}
        <div className="space-y-3 border-t-2 border-dashed border-[var(--border-subtle)] pt-4">
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-12">
            {/* メインCTA：別の今日の1本を引く（リロール） */}
            <button
              type="button"
              onClick={handleReroll}
              style={{
                background: "var(--gacha-bg)",
                color: "var(--gacha-fg)",
              }}
              className="pop-btn group col-span-2 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 lg:col-span-5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#1C1917] bg-white text-[#1C1917]">
                <Dices
                  className={`h-4 w-4 transition-transform group-hover:rotate-12 ${
                    isBouncing ? "animate-dice-tumble" : ""
                  }`}
                />
              </span>
              <span className="font-display text-sm tracking-wide sm:text-base">
                別の今日の1本を引く
              </span>
            </button>

            {/* 視聴済み */}
            <button
              type="button"
              onClick={() => onToggleWatched(video.videoId)}
              className={`pop-btn inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-black sm:text-sm lg:col-span-2 ${
                isWatched
                  ? "bg-[#16A34A] text-white"
                  : "bg-[var(--bg-surface-soft)] text-[var(--text-main)]"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{isWatched ? "視聴済み" : "視聴済みに"}</span>
            </button>

            {/* お気に入り */}
            <button
              type="button"
              onClick={() => onToggleFavorite(video.videoId)}
              className={`pop-btn inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-black sm:text-sm lg:col-span-2 ${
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

            {/* YouTubeで開く */}
            <a
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pop-btn col-span-2 inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-[#FF0000] px-3.5 py-2 text-xs font-black text-white sm:text-sm lg:col-span-3"
            >
              <span>YouTubeで開く</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          </div>

          {/* 補助ステータス（未視聴候補数 + ショート除外クイックトグル） */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[var(--text-faint)]">
            <span>
              未視聴候補: {remainingUnwatched.toLocaleString("ja-JP")} /{" "}
              {totalCount.toLocaleString("ja-JP")} 本（視聴済みは候補から自動除外）
            </span>
            <button
              type="button"
              onClick={onToggleExcludeShorts}
              aria-pressed={excludeShorts}
              style={
                excludeShorts
                  ? {
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-fg)",
                    }
                  : undefined
              }
              className={`inline-flex min-h-[28px] items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-black transition ${
                excludeShorts
                  ? "border-[#1C1917]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--card-border)]"
              }`}
            >
              <Scissors className="h-3 w-3" />
              Shorts除外: {excludeShorts ? "ON" : "OFF"}
              {shortsCount > 0 && ` (${shortsCount})`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
