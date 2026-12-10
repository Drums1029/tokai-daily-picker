"use client";

import {
  CheckCircle2,
  Filter,
  Heart,
  RotateCcw,
  Search,
  Tag,
} from "lucide-react";
import type { FilterState } from "@/types/video";
import { DURATION_OPTIONS } from "@/lib/filters";

interface FilterBarProps {
  filters: FilterState;
  availableYears: string[];
  availableTags: Array<{ tag: string; count: number }>;
  resultCount: number;
  totalCount: number;
  watchedCount: number;
  favoriteCount: number;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

export function FilterBar({
  filters,
  availableYears,
  availableTags,
  resultCount,
  totalCount,
  watchedCount,
  favoriteCount,
  onUpdateFilters,
  onResetFilters,
}: FilterBarProps) {
  const hasActiveFilter =
    filters.duration !== "all" ||
    filters.year !== "all" ||
    filters.tag !== "all" ||
    filters.query.trim() !== "" ||
    filters.hideWatched ||
    filters.favoritesOnly;

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-bold text-white">アーカイブ絞り込み</h2>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
            {resultCount.toLocaleString("ja-JP")} /{" "}
            {totalCount.toLocaleString("ja-JP")} 件
          </span>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            絞り込みをリセット
          </button>
        )}
      </div>

      {/* 検索 + 尺 + 年代 + ステータス */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onUpdateFilters({ query: e.target.value })}
            placeholder="タイトルやキーワードで検索..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        {/* 動画の尺フィルター */}
        <div className="flex flex-wrap items-center gap-1.5 md:col-span-5">
          {DURATION_OPTIONS.map((option) => {
            const selected = filters.duration === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdateFilters({ duration: option.value })}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  selected
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500 hover:text-white"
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
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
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

      {/* 視聴済み / お気に入り トグル */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onUpdateFilters({ hideWatched: !filters.hideWatched })}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            filters.hideWatched
              ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40"
              : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          未視聴のみ表示（視聴済み {watchedCount}件を除外）
        </button>

        <button
          type="button"
          onClick={() =>
            onUpdateFilters({ favoritesOnly: !filters.favoritesOnly })
          }
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            filters.favoritesOnly
              ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40"
              : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
          }`}
        >
          <Heart
            className={`h-3.5 w-3.5 ${filters.favoritesOnly ? "fill-current" : ""}`}
          />
          お気に入りのみ（{favoriteCount}件）
        </button>
      </div>

      {/* 自動タグ絞り込み */}
      {availableTags.length > 0 && (
        <div className="space-y-2 border-t border-slate-800 pt-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            <Tag className="h-3.5 w-3.5 text-amber-400" />
            自動タグで絞り込み
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateFilters({ tag: "all" })}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                filters.tag === "all"
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              すべて
            </button>
            {availableTags.map(({ tag, count }) => {
              const selected = filters.tag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    onUpdateFilters({ tag: selected ? "all" : tag })
                  }
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    selected
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  #{tag}
                  <span
                    className={`ml-1 text-[10px] ${
                      selected ? "text-slate-900/80" : "text-slate-400"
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
