"use client";

import { CheckCircle2, Film, Heart, Info, Loader2 } from "lucide-react";
import { useVideoPicker } from "@/hooks/useVideoPicker";
import { useTheme } from "@/hooks/useTheme";
import { ACCENT_THEME_OPTIONS, MEMBER_COLORS } from "@/lib/theme";
import { BrandLogoMark } from "@/components/BrandLogoMark";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { MainPlayerHero } from "@/components/MainPlayerHero";
import { SpecialPicks } from "@/components/SpecialPicks";
import { FilterBar } from "@/components/FilterBar";
import { VideoGrid } from "@/components/VideoGrid";
import { formatPublishedDate } from "@/lib/date";

export default function HomePage() {
  const { accent, setAccent } = useTheme();
  const {
    dataset,
    allVideos,
    baseVideos,
    shortsCount,
    loading,
    error,
    dateKey,
    remainingUnwatched,
    allWatchedFallback,
    onThisDayPicks,
    hallOfFameVideos,
    activeVideo,
    activeSource,
    activeSourceDetail,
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
    returnToDailyPick,
    clearWatched,
    updateFilters,
    resetFilters,
    selectVideo,
    pickRandomFromFiltered,
  } = useVideoPicker();

  const currentAccentOption =
    ACCENT_THEME_OPTIONS.find((opt) => opt.id === accent) ??
    ACCENT_THEME_OPTIONS[0];

  return (
    <div className="min-h-screen">
      {/* ヘッダー（最上部にトップアクセントバー：6色ミックス時は6色均等、単色時はその色に統一） */}
      <header className="sticky top-0 z-30 border-b-[2.5px] border-[var(--card-border)] bg-[var(--bg-header)] backdrop-blur-md">
        {accent === "colorful" ? (
          <div className="grid h-2 w-full grid-cols-6" aria-hidden="true">
            {MEMBER_COLORS.map((color) => (
              <span
                key={color.id}
                style={{ backgroundColor: color.hex }}
                className="block h-full w-full"
              />
            ))}
          </div>
        ) : (
          <div
            className="h-2 w-full transition-colors duration-200"
            style={{ backgroundColor: currentAccentOption.hex }}
            aria-hidden="true"
          />
        )}

        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* 6色ブロックオリジナルロゴ + タイトル */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandLogoMark className="h-9 w-9 shrink-0 drop-shadow-[2px_2px_0_var(--shadow-ink)] sm:h-11 sm:w-11" />
            <div className="min-w-0">
              <h1 className="font-display truncate text-sm leading-tight text-[var(--text-main)] sm:text-lg md:text-xl">
                東海オンエア Daily Picker
              </h1>
              <p className="truncate text-[10px] font-bold text-[var(--text-muted)] sm:text-xs">
                毎日0時に今日の1本を自動選出
              </p>
            </div>
          </div>

          {/* カラーテーマ切替UI（6色ミックス + 6色単色） */}
          <div className="shrink-0">
            <ThemeSwitcher accent={accent} onSelectAccent={setAccent} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-3 py-4 sm:space-y-8 sm:px-6 sm:py-7">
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
            {/* 統合メインカード：再生中プレイヤー＆今日の1本 */}
            <MainPlayerHero
              video={activeVideo}
              activeSource={activeSource}
              activeSourceDetail={activeSourceDetail}
              dateKey={dateKey}
              rerollCount={rerollCount}
              remainingUnwatched={remainingUnwatched}
              totalCount={baseVideos.length}
              allWatchedFallback={allWatchedFallback}
              excludeShorts={filters.excludeShorts}
              shortsCount={shortsCount}
              isWatched={Boolean(
                activeVideo && watchedIds.has(activeVideo.videoId)
              )}
              isFavorite={Boolean(
                activeVideo && favoriteIds.has(activeVideo.videoId)
              )}
              onReroll={rerollDailyPick}
              onReturnToDaily={returnToDailyPick}
              onToggleWatched={toggleWatched}
              onToggleFavorite={toggleFavorite}
              onToggleExcludeShorts={() =>
                updateFilters({ excludeShorts: !filters.excludeShorts })
              }
              onClearWatched={clearWatched}
              onSelectTag={(tag) => {
                updateFilters({ tag });
                const el = document.getElementById("archive-filter-section");
                el?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />

            {/* 視聴ステータスサマリー */}
            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              <div className="pop-card-sm flex items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-black text-[var(--text-main)] sm:px-3.5">
                <Film className="h-4 w-4 shrink-0 text-[var(--accent)]" />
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
            <div id="archive-filter-section" className="scroll-mt-24 space-y-4 sm:space-y-5">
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

      <footer className="mt-12 border-t-[2.5px] border-[var(--card-border)] bg-[var(--bg-surface)] py-6 text-center text-xs font-bold text-[var(--text-muted)]">
        <div className="mx-auto max-w-6xl space-y-2.5 px-4">
          <div
            className="flex items-center justify-center gap-1.5"
            aria-hidden="true"
          >
            {MEMBER_COLORS.map((color) => (
              <span
                key={color.id}
                style={{
                  backgroundColor:
                    accent === "colorful" ? color.hex : currentAccentOption.hex,
                }}
                className="h-3 w-3 rounded-full border-[1.5px] border-[#1C1917] transition-colors"
              />
            ))}
          </div>
          <p>
            視聴済み・お気に入り・カラーテーマ・当日の引き直し状態はお使いのブラウザ（localStorage）に保存されます。ライト／ダーク表示は端末の設定に自動追従します。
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
