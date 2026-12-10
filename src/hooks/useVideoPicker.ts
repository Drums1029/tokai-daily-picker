"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FilterState, Video, VideosDataset } from "@/types/video";
import { getJstDateKey, getMsUntilNextJstMidnight } from "@/lib/date";
import {
  DEFAULT_FILTERS,
  extractAvailableTags,
  extractAvailableYears,
  filterVideos,
} from "@/lib/filters";
import {
  pickDailyVideo,
  pickHallOfFameVideos,
  pickOnThisDayVideos,
} from "@/lib/prng";
import {
  loadFavoriteIds,
  loadRerollCount,
  loadWatchedIds,
  saveFavoriteIds,
  saveRerollCount,
  saveWatchedIds,
} from "@/lib/storage";

export function useVideoPicker() {
  const [dataset, setDataset] = useState<VideosDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dateKey, setDateKey] = useState<string>(() => getJstDateKey());
  const [watchedIds, setWatchedIds] = useState<Set<string>>(() => new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
  const [rerollCount, setRerollCount] = useState<number>(0);
  const [storageReady, setStorageReady] = useState(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  // 動画データ読み込み
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/videos.json", { cache: "no-store" });
        if (!res.ok) {
          throw new Error(`動画データの読み込みに失敗しました (HTTP ${res.status})`);
        }
        const json = await res.json();
        const normalized: VideosDataset = Array.isArray(json)
          ? {
              updatedAt: "",
              playlistId: "",
              totalCount: json.length,
              videos: json,
            }
          : {
              updatedAt: typeof json.updatedAt === "string" ? json.updatedAt : "",
              playlistId: typeof json.playlistId === "string" ? json.playlistId : "",
              totalCount: Array.isArray(json.videos) ? json.videos.length : 0,
              isSampleData: Boolean(json.isSampleData),
              videos: Array.isArray(json.videos) ? json.videos : [],
            };

        if (active) {
          setDataset(normalized);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "動画データの読み込みに失敗しました"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // localStorage 初期復元
  useEffect(() => {
    const today = getJstDateKey();
    setDateKey(today);
    setWatchedIds(loadWatchedIds());
    setFavoriteIds(loadFavoriteIds());
    setRerollCount(loadRerollCount(today));
    setStorageReady(true);
  }, []);

  // JST 0時に自動切替（タイマー＋タブ復帰時チェック）
  useEffect(() => {
    const syncDate = () => {
      const nextDateKey = getJstDateKey();
      setDateKey((prev) => {
        if (prev !== nextDateKey) {
          setRerollCount(0);
          saveRerollCount(nextDateKey, 0);
          setSelectedVideoId(null);
          return nextDateKey;
        }
        return prev;
      });
    };

    const timeoutId = window.setTimeout(syncDate, getMsUntilNextJstMidnight());
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncDate();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [dateKey]);

  const allVideos = useMemo(() => dataset?.videos ?? [], [dataset]);

  const dailyPickResult = useMemo(
    () => pickDailyVideo(allVideos, watchedIds, dateKey, rerollCount),
    [allVideos, watchedIds, dateKey, rerollCount]
  );

  const dailyVideo = dailyPickResult.video;

  const onThisDayPicks = useMemo(
    () => pickOnThisDayVideos(allVideos, dateKey, 3),
    [allVideos, dateKey]
  );

  const hallOfFameVideos = useMemo(
    () => pickHallOfFameVideos(allVideos, watchedIds, dateKey, 3),
    [allVideos, watchedIds, dateKey]
  );

  const availableYears = useMemo(
    () => extractAvailableYears(allVideos),
    [allVideos]
  );

  const availableTags = useMemo(
    () => extractAvailableTags(allVideos),
    [allVideos]
  );

  const filteredVideos = useMemo(
    () => filterVideos(allVideos, filters, watchedIds, favoriteIds),
    [allVideos, filters, watchedIds, favoriteIds]
  );

  const activeVideo: Video | null = useMemo(() => {
    if (selectedVideoId) {
      const found = allVideos.find((v) => v.videoId === selectedVideoId);
      if (found) return found;
    }
    return dailyVideo ?? allVideos[0] ?? null;
  }, [selectedVideoId, allVideos, dailyVideo]);

  const toggleWatched = useCallback((videoId: string) => {
    setWatchedIds((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) {
        next.delete(videoId);
      } else {
        next.add(videoId);
      }
      saveWatchedIds(next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((videoId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) {
        next.delete(videoId);
      } else {
        next.add(videoId);
      }
      saveFavoriteIds(next);
      return next;
    });
  }, []);

  const rerollDailyPick = useCallback(() => {
    setRerollCount((prev) => {
      const next = prev + 1;
      saveRerollCount(dateKey, next);
      return next;
    });
    // リロールした新しい「今日の1本」をプレイヤーにも即反映
    setSelectedVideoId(null);
  }, [dateKey]);

  const clearWatched = useCallback(() => {
    const empty = new Set<string>();
    setWatchedIds(empty);
    saveWatchedIds(empty);
  }, []);

  const updateFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const selectVideo = useCallback((videoId: string) => {
    setSelectedVideoId(videoId);
    if (typeof window !== "undefined") {
      const el = document.getElementById("video-player-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, []);

  return {
    dataset,
    allVideos,
    loading,
    error,
    storageReady,
    dateKey,
    dailyVideo,
    remainingUnwatched: dailyPickResult.remainingUnwatched,
    allWatchedFallback: dailyPickResult.allWatchedFallback,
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
  };
}
