"use client";

import {
  CheckCircle2,
  Film,
  Heart,
  Info,
  Loader2,
  Tv,
} from "lucide-react";
import { useVideoPicker } from "@/hooks/useVideoPicker";
import { VideoPlayer } from "@/components/VideoPlayer";
import { DailyPickHero } from "@/components/DailyPickHero";
import { SpecialPicks } from "@/components/SpecialPicks";
import { FilterBar } from "@/components/FilterBar";
import { VideoGrid } from "@/components/VideoGrid";
import { formatPublishedDate } from "@/lib/date";

export default function HomePage() {
  const {
    dataset,
    allVideos,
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
  } = useVideoPicker();

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.12),_transparent_55%)]">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b0f19]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20">
              <Tv className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                東海オンエア 日替わり動画ピッカー
              </h1>
              <p className="text-[11px] text-slate-400">
                TOKAI DAILY PICKER — 毎日0時に今日の1本を自動選出
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-300">
              <Film className="h-3.5 w-3.5 text-amber-400" />
              全 {allVideos.length.toLocaleString("ja-JP")} 本
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              視聴済 {watchedIds.size}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-rose-300">
              <Heart className="h-3.5 w-3.5 fill-current" />
              お気に入り {favoriteIds.size}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* サンプルデータ通知バナー */}
        {dataset?.isSampleData && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100 sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">
                テスト用サンプルデータ（{allVideos.length}件）で動作中です
              </p>
              <p className="mt-0.5 text-xs text-amber-200/80">
                <code className="rounded bg-black/30 px-1.5 py-0.5">.env</code>{" "}
                に <code className="rounded bg-black/30 px-1.5 py-0.5">YOUTUBE_API_KEY</code>{" "}
                を設定して{" "}
                <code className="rounded bg-black/30 px-1.5 py-0.5">
                  npm run fetch-videos
                </code>{" "}
                を実行すると、東海オンエア全アーカイブデータに更新されます。
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
            <p className="text-sm">動画アーカイブを読み込み中...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
            {error}
          </div>
        ) : (
          <>
            {/* メインプレイヤー & 今日の1本 */}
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
                  onSelectTag={(tag) => updateFilters({ tag })}
                />
              </div>

              <div className="lg:col-span-4">
                <DailyPickHero
                  dateKey={dateKey}
                  dailyVideo={dailyVideo}
                  activeVideoId={activeVideo?.videoId ?? null}
                  rerollCount={rerollCount}
                  remainingUnwatched={remainingUnwatched}
                  totalCount={allVideos.length}
                  allWatchedFallback={allWatchedFallback}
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
            <div className="space-y-5">
              <FilterBar
                filters={filters}
                availableYears={availableYears}
                availableTags={availableTags}
                resultCount={filteredVideos.length}
                totalCount={allVideos.length}
                watchedCount={watchedIds.size}
                favoriteCount={favoriteIds.size}
                onUpdateFilters={updateFilters}
                onResetFilters={resetFilters}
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

      <footer className="mt-12 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl space-y-1 px-4">
          <p>
            視聴済み・お気に入り・当日の引き直し状態はお使いのブラウザ（localStorage）に保存されます。
          </p>
          {dataset?.updatedAt && (
            <p>データ最終更新日: {formatPublishedDate(dataset.updatedAt)}</p>
          )}
        </div>
      </footer>
    </div>
  );
}
