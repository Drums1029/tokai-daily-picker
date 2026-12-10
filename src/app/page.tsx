"use client";

import { CheckCircle2, Film, Heart, Info, Loader2 } from "lucide-react";
import { useVideoPicker } from "@/hooks/useVideoPicker";
import { useTheme } from "@/hooks/useTheme";
import { MEMBER_COLORS } from "@/lib/theme";
import { BrandLogoMark } from "@/components/BrandLogoMark";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { VideoPlayer } from "@/components/VideoPlayer";
import { DailyPickHero } from "@/components/DailyPickHero";
import { SpecialPicks } from "@/components/SpecialPicks";
import { FilterBar } from "@/components/FilterBar";
import { VideoGrid } from "@/components/VideoGrid";
import { formatPublishedDate } from "@/lib/date";

export default function HomePage() {
  const { theme, setAccent, toggleMode } = useTheme();
  const {
    dataset,
    allVideos,
    baseVideos,
    shortsCount,
    loading,
    error,
    dateKey,
    dailyVideo,
    remainingUnwatched,
    allWatchedFallback,
    onThisDayPicks,
    hallOfFameVideos,
    activeVideo,
    watchedIds,
    favoriteIds,
    rerollCount,
    filters,
    availableYears,
    availableTags,
    filteredVideos,
    toggleWatched,
    toggleFavorite,
    rerollDailyPick,
    clearWatched,
    updateFilters,
    resetFilters,
    selectVideo,
    pickRandomFromFiltered,
  } = useVideoPicker();

  return (
    <div className="min-h-screen">
      {/* ヘッダー（最上部に6色均等のトップアクセントバー） */}
      <header className="sticky top-0 z-30 border-b-[2.5px] border-[var(--border-ink)] bg-[var(--bg-header)] backdrop-blur-md">
        <div
          className="grid h-2 w-full grid-cols-6"
          aria-hidden="true"
        >
          {MEMBER_COLORS.map((color) => (
            <span
              key={color.id}
              style={{ backgroundColor: color.hex }}
              className="block h-full w-full"
            />
          ))}
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* 6色ブロックオリジナルロゴ + タイトル */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandLogoMark className="h-10 w-10 shrink-0 drop-shadow-[2px_2px_0_var(--shadow-ink)] sm:h-11 sm:w-11" />
            <div className="min-w-0">
              <h1 className="font-display truncate text-sm leading-tight text-[var(--text-main)] sm:text-lg md:text-xl">
                東海オンエア 日替わり動画ピッカー
              </h1>
              <p className="truncate text-[10px] font-bold text-[var(--text-muted)] sm:text-xs">
                TOKAI DAILY PICKER — 毎日0時に今日の1本を自動選出
              </p>
            </div>
          </div>

          {/* カラーモード切替UI（カラフル標準 + 6色推しカラー + ダーク視聴モード） */}
          <div className="shrink-0">
            <ThemeSwitcher
              accent={theme.accent}
              mode={theme.mode}
              onSelectAccent={setAccent}
              onToggleMode={toggleMode}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-7">
        {/* 視聴ステータスバー（スマホ375pxでも横スクロール不要の3均等バッジ） */}
        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <div className="pop-card-sm flex items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-black text-[var(--text-main)] sm:px-3.5">
            <Film className="h-4 w-4 shrink-0 text-[#FF7A00]" />
            <span className="truncate">
              全 {allVideos.length.toLocaleString("ja-JP")} 本
            </span>
          </div>
          <div className="pop-card-sm flex items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-black text-[var(--text-main)] sm:px-3.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
            <span className="truncate">視聴済 {watchedIds.size}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              updateFilters({ favoritesOnly: !filters.favoritesOnly });
              const el = document.getElementById("archive-filter-section");
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`pop-btn flex items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-black sm:px-3.5 ${
              filters.favoritesOnly
                ? "bg-[#EC4899] text-white"
                : "bg-[var(--bg-surface)] text-[var(--text-main)]"
            }`}
          >
            <Heart
              className={`h-4 w-4 shrink-0 ${
                filters.favoritesOnly
                  ? "fill-current text-white"
                  : "fill-[#EC4899] text-[#EC4899]"
              }`}
            />
            <span className="truncate">推し {favoriteIds.size}</span>
          </button>
        </div>

        {/* サンプルデータ通知バナー */}
        {dataset?.isSampleData && (
          <div className="pop-card-sm flex items-start gap-3 rounded-2xl bg-[var(--accent-soft)] p-3.5 text-xs font-bold text-[var(--text-main)] sm:p-4 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <p className="font-black">
                テスト用サンプルデータ（{allVideos.length}件）で動作中です
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)]">
                <code className="rounded bg-black/10 px-1.5 py-0.5 font-mono">
                  .env
                </code>{" "}
                に{" "}
                <code className="rounded bg-black/10 px-1.5 py-0.5 font-mono">
                  YOUTUBE_API_KEY
                </code>{" "}
                を設定して{" "}
                <code className="rounded bg-black/10 px-1.5 py-0.5 font-mono">
                  npm run fetch-videos
                </code>{" "}
                を実行すると、全アーカイブデータに更新されます。
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
            <Loader2 className="h-9 w-9 animate-spin text-[var(--accent)]" />
            <p className="text-sm font-black">動画アーカイブを読み込み中...</p>
          </div>
        ) : error ? (
          <div className="pop-card rounded-3xl border-[#EC4899] bg-[#EC4899]/10 p-6 text-center text-sm font-black text-[#EC4899]">
            {error}
          </div>
        ) : (
          <>
            {/* メインプレイヤー & 今日の1本（ガチャ） */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <VideoPlayer
                  video={activeVideo}
                  isWatched={Boolean(
                    activeVideo && watchedIds.has(activeVideo.videoId)
                  )}
                  isFavorite={Boolean(
                    activeVideo && favoriteIds.has(activeVideo.videoId)
                  )}
                  isDailyPick={Boolean(
                    activeVideo &&
                      dailyVideo &&
                      activeVideo.videoId === dailyVideo.videoId
                  )}
                  onToggleWatched={toggleWatched}
                  onToggleFavorite={toggleFavorite}
                  onSelectTag={(tag) => {
                    updateFilters({ tag });
                    const el = document.getElementById("archive-filter-section");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                />
              </div>

              <div className="lg:col-span-4">
                <DailyPickHero
                  dateKey={dateKey}
                  dailyVideo={dailyVideo}
                  activeVideoId={activeVideo?.videoId ?? null}
                  rerollCount={rerollCount}
                  remainingUnwatched={remainingUnwatched}
                  totalCount={baseVideos.length}
                  allWatchedFallback={allWatchedFallback}
                  excludeShorts={filters.excludeShorts}
                  shortsCount={shortsCount}
                  isWatched={Boolean(
                    dailyVideo && watchedIds.has(dailyVideo.videoId)
                  )}
                  isFavorite={Boolean(
                    dailyVideo && favoriteIds.has(dailyVideo.videoId)
                  )}
                  onPlay={selectVideo}
                  onReroll={rerollDailyPick}
                  onToggleWatched={toggleWatched}
                  onToggleFavorite={toggleFavorite}
                  onToggleExcludeShorts={() =>
                    updateFilters({ excludeShorts: !filters.excludeShorts })
                  }
                  onClearWatched={clearWatched}
                />
              </div>
            </div>

            {/* ◯年前の今日枠 & 高評価・殿堂入り枠 */}
            <SpecialPicks
              onThisDayPicks={onThisDayPicks}
              hallOfFameVideos={hallOfFameVideos}
              activeVideoId={activeVideo?.videoId ?? null}
              watchedIds={watchedIds}
              favoriteIds={favoriteIds}
              onSelectVideo={selectVideo}
              onToggleWatched={toggleWatched}
              onToggleFavorite={toggleFavorite}
            />

            {/* 絞り込み & アーカイブ一覧 */}
            <div id="archive-filter-section" className="scroll-mt-24 space-y-5">
              <FilterBar
                filters={filters}
                availableYears={availableYears}
                availableTags={availableTags}
                resultCount={filteredVideos.length}
                totalCount={allVideos.length}
                watchedCount={watchedIds.size}
                favoriteCount={favoriteIds.size}
                shortsCount={shortsCount}
                onUpdateFilters={updateFilters}
                onResetFilters={resetFilters}
                onPickRandomFromFiltered={pickRandomFromFiltered}
              />

              <VideoGrid
                videos={filteredVideos}
                activeVideoId={activeVideo?.videoId ?? null}
                watchedIds={watchedIds}
                favoriteIds={favoriteIds}
                onSelectVideo={selectVideo}
                onToggleWatched={toggleWatched}
                onToggleFavorite={toggleFavorite}
                onSelectTag={(tag) => updateFilters({ tag })}
              />
            </div>
          </>
        )}
      </main>

      <footer className="mt-12 border-t-[2.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] py-6 text-center text-xs font-bold text-[var(--text-muted)]">
        <div className="mx-auto max-w-7xl space-y-2.5 px-4">
          <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
            {MEMBER_COLORS.map((color) => (
              <span
                key={color.id}
                style={{ backgroundColor: color.hex }}
                className="h-3 w-3 rounded-full border-[1.5px] border-[#1C1917]"
              />
            ))}
          </div>
          <p>
            視聴済み・お気に入り・カラーテーマ・当日の引き直し状態はお使いのブラウザ（localStorage）に保存されます。
          </p>
          {dataset?.updatedAt && (
            <p className="text-[var(--text-faint)]">
              データ最終更新日: {formatPublishedDate(dataset.updatedAt)}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
