"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Dices,
  Filter,
  Heart,
  RotateCcw,
  Scissors,
  Search,
  Tag,
} from "lucide-react";
import type { FilterState } from "@/types/video";
import { DURATION_OPTIONS } from "@/lib/filters";
import { getTagColorStyle } from "@/lib/tagColors";

interface FilterBarProps {
  filters: FilterState;
  availableYears: string[];
  availableTags: Array<{ tag: string; count: number }>;
  resultCount: number;
  totalCount: number;
  watchedCount: number;
  favoriteCount: number;
  shortsCount: number;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onPickRandomFromFiltered: () => void;
}

export function FilterBar({
  filters,
  availableYears,
  availableTags,
  resultCount,
  totalCount,
  watchedCount,
  favoriteCount,
  shortsCount,
  onUpdateFilters,
  onResetFilters,
  onPickRandomFromFiltered,
}: FilterBarProps) {
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    if (!rolling) return;
    const timer = window.setTimeout(() => setRolling(false), 460);
    return () => window.clearTimeout(timer);
  }, [rolling]);

  const handleRandomPick = () => {
    setRolling(false);
    window.requestAnimationFrame(() => setRolling(true));
    onPickRandomFromFiltered();
  };

  const hasActiveFilter =
    filters.duration !== "all" ||
    filters.year !== "all" ||
    filters.tag !== "all" ||
    filters.query.trim() !== "" ||
    filters.hideWatched ||
    filters.favoritesOnly ||
    !filters.excludeShorts;

  return (
    <section className="pop-card relative space-y-4 overflow-hidden rounded-3xl p-4 sm:p-5">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-[#16A34A]" />

      {/* 見出し行 + フィルター連動ランダム選出ボタン */}
      <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="pop-sticker font-display inline-flex -rotate-1 items-center gap-1.5 rounded-xl bg-[#16A34A] px-3.5 py-1 text-sm text-white sm:text-base">
            <Filter className="h-4 w-4" />
            アーカイブ絞り込み
          </span>
          <span className="rounded-full border-2 border-[var(--border-ink)] bg-[var(--bg-surface-soft)] px-3 py-0.5 text-xs font-black text-[var(--text-main)]">
            {resultCount.toLocaleString("ja-JP")} /{" "}
            {totalCount.toLocaleString("ja-JP")} 件
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRandomPick}
            disabled={resultCount === 0}
            style={{
              background: "var(--gacha-bg)",
              color: "var(--gacha-fg)",
            }}
            className="pop-btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-black disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial sm:text-sm"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-[#1C1917] bg-white text-[#1C1917]">
              <Dices
                className={`h-4 w-4 ${rolling ? "animate-dice-tumble" : ""}`}
              />
            </span>
            <span>
              この条件からランダムに1本引く
              {resultCount > 0 && ` (${resultCount.toLocaleString("ja-JP")}件)`}
            </span>
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="pop-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface-soft)] px-3.5 py-2 text-xs font-black text-[var(--text-main)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              リセット
            </button>
          )}
        </div>
      </div>

      {/* 検索 + 尺 + 年代 */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-faint)]" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onUpdateFilters({ query: e.target.value })}
            placeholder="タイトル・企画名で検索..."
            className="min-h-[44px] w-full rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-surface-soft)]/70 py-2 pr-3 pl-10 text-sm font-bold text-[var(--text-main)] placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />
        </div>

        {/* 動画の尺フィルター（スマホでは2x2で片手押ししやすく） */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center md:col-span-5">
          {DURATION_OPTIONS.map((option) => {
            const selected = filters.duration === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdateFilters({ duration: option.value })}
                style={
                  selected
                    ? {
                        backgroundColor: "var(--accent)",
                        color: "var(--accent-fg)",
                      }
                    : undefined
                }
                className={`min-h-[42px] rounded-xl border-2 px-3 py-1.5 text-xs font-black transition ${
                  selected
                    ? "border-[#1C1917] shadow-[2.5px_2.5px_0_var(--shadow-ink)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/70 text-[var(--text-muted)] hover:border-[var(--border-ink)] hover:text-[var(--text-main)]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* 投稿年代フィルター */}
        <div className="md:col-span-3">
          <select
            aria-label="投稿年代フィルター"
            value={filters.year}
            onChange={(e) => onUpdateFilters({ year: e.target.value })}
            className="min-h-[44px] w-full rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-surface-soft)]/70 px-3.5 py-2 text-sm font-bold text-[var(--text-main)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
          >
            <option value="all">すべての投稿年</option>
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}年
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ショート除外 / 未視聴 / お気に入り トグル */}
      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={() =>
            onUpdateFilters({ excludeShorts: !filters.excludeShorts })
          }
          aria-pressed={filters.excludeShorts}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-black transition sm:justify-start ${
            filters.excludeShorts
              ? "border-[#1C1917] bg-[#0077FF] text-white shadow-[2.5px_2.5px_0_var(--shadow-ink)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/70 text-[var(--text-muted)] hover:border-[var(--border-ink)] hover:text-[var(--text-main)]"
          }`}
        >
          <Scissors className="h-4 w-4 shrink-0" />
          ショート動画を除外（Shorts・{shortsCount.toLocaleString("ja-JP")}件）
        </button>

        <button
          type="button"
          onClick={() => onUpdateFilters({ hideWatched: !filters.hideWatched })}
          aria-pressed={filters.hideWatched}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-black transition sm:justify-start ${
            filters.hideWatched
              ? "border-[#1C1917] bg-[#16A34A] text-white shadow-[2.5px_2.5px_0_var(--shadow-ink)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/70 text-[var(--text-muted)] hover:border-[var(--border-ink)] hover:text-[var(--text-main)]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          未視聴のみ表示（視聴済み {watchedCount}件を除外）
        </button>

        <button
          type="button"
          onClick={() =>
            onUpdateFilters({ favoritesOnly: !filters.favoritesOnly })
          }
          aria-pressed={filters.favoritesOnly}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-black transition sm:justify-start ${
            filters.favoritesOnly
              ? "border-[#1C1917] bg-[#EC4899] text-white shadow-[2.5px_2.5px_0_var(--shadow-ink)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/70 text-[var(--text-muted)] hover:border-[var(--border-ink)] hover:text-[var(--text-main)]"
          }`}
        >
          <Heart
            className={`h-4 w-4 shrink-0 ${filters.favoritesOnly ? "fill-current" : ""}`}
          />
          お気に入りのみ（{favoriteCount}件）
        </button>
      </div>

      {/* 自動企画タグ絞り込み（タグ別カラーピル） */}
      {availableTags.length > 0 && (
        <div className="space-y-2.5 border-t-2 border-dashed border-[var(--border-subtle)] pt-3.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-[var(--text-muted)]">
            <Tag className="h-3.5 w-3.5 text-[var(--accent)]" />
            企画タグで絞り込み
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onUpdateFilters({ tag: "all" })}
              style={
                filters.tag === "all"
                  ? {
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-fg)",
                    }
                  : undefined
              }
              className={`min-h-[36px] rounded-full border-2 px-3.5 py-1 text-xs font-black transition ${
                filters.tag === "all"
                  ? "border-[#1C1917] shadow-[2px_2px_0_var(--shadow-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[var(--text-muted)] hover:border-[var(--border-ink)]"
              }`}
            >
              すべて
            </button>
            {availableTags.map(({ tag, count }) => {
              const selected = filters.tag === tag;
              const style = getTagColorStyle(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    onUpdateFilters({ tag: selected ? "all" : tag })
                  }
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 px-3.5 py-1 text-xs font-extrabold transition hover:-translate-y-0.5 ${
                    selected
                      ? `${style.activeClass} shadow-[2px_2px_0_var(--shadow-ink)]`
                      : style.pillClass
                  }`}
                >
                  {!selected && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: style.dotColor }}
                    />
                  )}
                  <span>#{tag}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                      selected ? "bg-black/20" : "bg-black/8"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
