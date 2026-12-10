"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  ActiveVideoSource,
  FilterState,
  Video,
  VideosDataset,
} from "@/types/video";
import { getJstDateKey, getMsUntilNextJstMidnight } from "@/lib/date";
import {
  DEFAULT_FILTERS,
  extractAvailableTags,
  extractAvailableYears,
  filterVideos,
  isShortVideo,
} from "@/lib/filters";
import {
  pickDailyVideo,
  pickHallOfFameVideos,
  pickOnThisDayVideos,
} from "@/lib/prng";
import {
  getOrCreateDeviceId,
  loadExcludeShorts,
  loadFavoriteIds,
  loadRerollCount,
  loadWatchedIds,
  saveExcludeShorts,
  saveFavoriteIds,
  saveRerollCount,
  saveWatchedIds,
} from "@/lib/storage";

interface SelectedVideoEntry {
  videoId: string;
  source: ActiveVideoSource;
  detail?: string;
}

export function useVideoPicker() {
  const [dataset, setDataset] = useState<VideosDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dateKey, setDateKey] = useState<string>(() => getJstDateKey());
  const [deviceId, setDeviceId] = useState<string>("ssr-default");
  const [watchedIds, setWatchedIds] = useState<Set<string>>(() => new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
  const [rerollCount, setRerollCount] = useState<number>(0);
  const [storageReady, setStorageReady] = useState(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedVideo, setSelectedVideo] = useState<SelectedVideoEntry | null>(
    null
  );

  // 動画データ読み込み
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/videos.json", { cache: "no-store" });
        if (!res.ok) {
          throw new Error(
            `動画データの読み込みに失敗しました (HTTP ${res.status})`
          );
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
              updatedAt:
                typeof json.updatedAt === "string" ? json.updatedAt : "",
              playlistId:
                typeof json.playlistId === "string" ? json.playlistId : "",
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
            err instanceof Error
              ? err.message
              : "動画データの読み込みに失敗しました"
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

  // localStorage 初期復元（端末固有ID・視聴済み・お気に入り・リロール・ショート除外）
  useEffect(() => {
    const today = getJstDateKey();
    setDateKey(today);
    setDeviceId(getOrCreateDeviceId());
    setWatchedIds(loadWatchedIds());
    setFavoriteIds(loadFavoriteIds());
    setRerollCount(loadRerollCount(today));
    const storedExcludeShorts = loadExcludeShorts();
    setFilters((prev) => ({ ...prev, excludeShorts: storedExcludeShorts }));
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
          setSelectedVideo(null);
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

  const shortsCount = useMemo(
    () => allVideos.filter((v) => isShortVideo(v)).length,
    [allVideos]
  );

  // 「今日の1本」・リロール・特別枠に共通適用するベース動画リスト（Shorts除外反映）
  const baseVideos = useMemo(() => {
    if (!filters.excludeShorts) return allVideos;
    const nonShorts = allVideos.filter((v) => !isShortVideo(v));
    return nonShorts.length > 0 ? nonShorts : allVideos;
  }, [allVideos, filters.excludeShorts]);

  const dailyPickResult = useMemo(
    () =>
      pickDailyVideo(baseVideos, watchedIds, dateKey, rerollCount, deviceId),
    [baseVideos, watchedIds, dateKey, rerollCount, deviceId]
  );

  const dailyVideo = dailyPickResult.video;

  const onThisDayPicks = useMemo(
    () => pickOnThisDayVideos(baseVideos, dateKey, deviceId, 3),
    [baseVideos, dateKey, deviceId]
  );

  const hallOfFameVideos = useMemo(
    () =>
      pickHallOfFameVideos(
        baseVideos,
        watchedIds,
        dateKey,
        rerollCount,
        deviceId,
        3
      ),
    [baseVideos, watchedIds, dateKey, rerollCount, deviceId]
  );

  const availableYears = useMemo(
    () => extractAvailableYears(baseVideos),
    [baseVideos]
  );

  const availableTags = useMemo(
    () => extractAvailableTags(baseVideos),
    [baseVideos]
  );

  const filteredVideos = useMemo(
    () => filterVideos(allVideos, filters, watchedIds, favoriteIds),
    [allVideos, filters, watchedIds, favoriteIds]
  );

  const activeResolution = useMemo<{
    video: Video | null;
    source: ActiveVideoSource;
    detail?: string;
  }>(() => {
    if (selectedVideo) {
      const found = allVideos.find((v) => v.videoId === selectedVideo.videoId);
      if (found && (!filters.excludeShorts || !isShortVideo(found))) {
        return {
          video: found,
          source: selectedVideo.source,
          detail: selectedVideo.detail,
        };
      }
    }
    return {
      video: dailyVideo ?? baseVideos[0] ?? allVideos[0] ?? null,
      source: "daily",
    };
  }, [
    selectedVideo,
    allVideos,
    filters.excludeShorts,
    dailyVideo,
    baseVideos,
  ]);

  const activeVideo = activeResolution.video;
  const activeSource = activeResolution.source;
  const activeSourceDetail = activeResolution.detail;

  const scrollToPlayer = useCallback(() => {
    if (typeof window === "undefined") return;
    const el = document.getElementById("video-player-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const selectVideo = useCallback(
    (
      videoId: string,
      source: ActiveVideoSource = "archive",
      detail?: string
    ) => {
      setSelectedVideo({ videoId, source, detail });
      scrollToPlayer();
    },
    [scrollToPlayer]
  );

  const returnToDailyPick = useCallback(() => {
    setSelectedVideo(null);
    scrollToPlayer();
  }, [scrollToPlayer]);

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
    // リロール時は統合メインカードのプレイヤーごと即座に「今日の1本」へ切替
    setSelectedVideo(null);
  }, [dateKey]);

  const clearWatched = useCallback(() => {
    const empty = new Set<string>();
    setWatchedIds(empty);
    saveWatchedIds(empty);
  }, []);

  const updateFilters = useCallback(
    (patch: Partial<FilterState>) => {
      if (typeof patch.excludeShorts === "boolean") {
        saveExcludeShorts(patch.excludeShorts);
        if (patch.excludeShorts) {
          setSelectedVideo((prevSelected) => {
            if (!prevSelected) return prevSelected;
            const current = allVideos.find(
              (v) => v.videoId === prevSelected.videoId
            );
            return current && isShortVideo(current) ? null : prevSelected;
          });
        }
      }
      setFilters((prev) => ({ ...prev, ...patch }));
    },
    [allVideos]
  );

  const resetFilters = useCallback(() => {
    saveExcludeShorts(DEFAULT_FILTERS.excludeShorts);
    setFilters(DEFAULT_FILTERS);
  }, []);

  /**
   * 現在の絞り込み条件に一致する動画からランダムに1本選んで再生し、プレイヤーへスムーズスクロール
   */
  const pickRandomFromFiltered = useCallback(() => {
    if (filteredVideos.length === 0) return null;
    const currentId = activeVideo?.videoId ?? null;
    const pool =
      filteredVideos.length > 1 && currentId
        ? filteredVideos.filter((v) => v.videoId !== currentId)
        : filteredVideos;
    const targetPool = pool.length > 0 ? pool : filteredVideos;
    const picked = targetPool[Math.floor(Math.random() * targetPool.length)];
    if (!picked) return null;
    selectVideo(picked.videoId, "filtered-random");
    return picked;
  }, [filteredVideos, activeVideo, selectVideo]);

  return {
    dataset,
    allVideos,
    baseVideos,
    shortsCount,
    loading,
    error,
    storageReady,
    dateKey,
    deviceId,
    dailyVideo,
    remainingUnwatched: dailyPickResult.remainingUnwatched,
    allWatchedFallback: dailyPickResult.allWatchedFallback,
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
  };
}
