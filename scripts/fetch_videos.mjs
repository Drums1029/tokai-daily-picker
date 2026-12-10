#!/usr/bin/env node
/**
 * YouTube Data API v3 を使用して東海オンエアのアップロード済み動画を取得し、
 * public/videos.json を生成するスクリプト（Node.js 18+ 標準 fetch 使用）。
 *
 * - search.list は使用せず、playlistItems.list と videos.list のみを使用します。
 * - APIキーは環境変数 YOUTUBE_API_KEY（またはプロジェクトルートの .env）から読み込みます。
 * - 各動画に厳密な isShort (boolean) 判定を付与します。
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT_DIR, ".env");
const OUTPUT_PATH = path.join(ROOT_DIR, "public", "videos.json");

// デフォルト: 東海オンエア メインチャンネルのアップロード済みプレイリスト (UU始まり)
const DEFAULT_PLAYLIST_ID = "UUutJqz56653xV2wwSvut_hQ";
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

const SHORTS_CHECK_MAX_SEC = 185;
const SHORTS_FALLBACK_MAX_SEC = 65;
const SHORTS_CHECK_CONCURRENCY = 5;
const SHORTS_HEAD_TIMEOUT_MS = 8000;
const SHORTS_TITLE_PATTERN = /[#＃](?:shorts|ショート)/i;

/**
 * タイトルから自動タグを付与するための正規表現ルール
 */
const AUTO_TAG_RULES = [
  { tag: "文理", pattern: /文理|文系|理系/i },
  { tag: "寝たら", pattern: /寝たら|即帰宅/i },
  { tag: "十字架", pattern: /十字架/i },
  { tag: "旅行", pattern: /旅行|旅|温泉|海外|合宿/i },
  { tag: "クイズ", pattern: /クイズ|テスト|検定|王決定戦/i },
  { tag: "料理", pattern: /料理|クッキング|ご飯|飯|ラーメン|カレー|鍋|弁当|食/i },
  { tag: "検証", pattern: /検証|実験|やってみた|試してみた/i },
  { tag: "1週間", pattern: /[1１一]週間|[7７七]日間/i },
  { tag: "選手権", pattern: /選手権|対決|バトル|勝負|ダービー/i },
  { tag: "ドッキリ", pattern: /ドッキリ|仕掛|騙/i },
];

/**
 * ローカル開発用の .env ファイルを読み込む（既存の環境変数は上書きしない）
 */
async function loadDotEnv(envFilePath) {
  try {
    const raw = await fs.readFile(envFilePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      let value = trimmed.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return;
    }
    throw error;
  }
}

/**
 * ISO 8601 duration (例: PT1H23M45S, PT15M2S, P1DT2H) を秒数に変換
 */
export function parseIso8601Duration(isoDuration) {
  if (!isoDuration || typeof isoDuration !== "string") return 0;
  const match = isoDuration.match(
    /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/
  );
  if (!match) return 0;
  const days = Number(match[1] ?? 0);
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);
  const seconds = Number(match[4] ?? 0);
  return days * 86400 + hours * 3600 + minutes * 60 + seconds;
}

/**
 * タイトルから自動タグを抽出
 */
export function extractAutoTags(title) {
  if (!title) return [];
  const tags = [];
  for (const rule of AUTO_TAG_RULES) {
    if (rule.pattern.test(title)) {
      tags.push(rule.tag);
    }
  }
  return tags;
}

/**
 * タイトルに #shorts / #ショート が含まれるか判定（大文字小文字不問）
 */
export function hasShortsTitleTag(title) {
  return Boolean(title && SHORTS_TITLE_PATTERN.test(title));
}

/**
 * 既存の public/videos.json から videoId -> isShort(boolean) キャッシュを読み込む
 */
async function loadExistingShortsCache(filePath) {
  const cache = new Map();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.videos)
        ? parsed.videos
        : [];
    for (const item of list) {
      if (
        item &&
        typeof item.videoId === "string" &&
        typeof item.isShort === "boolean"
      ) {
        cache.set(item.videoId, item.isShort);
      }
    }
  } catch {
    // 既存ファイルが存在しない、または破損している場合は空キャッシュで続行
  }
  return cache;
}

/**
 * https://www.youtube.com/shorts/{videoId} への HEAD リクエストで Shorts か判定
 * - 200: Shorts (true)
 * - 3xx (303等リダイレクト): 通常動画 (false)
 * - 失敗・想定外ステータス: durationSec <= 65 でフォールバック
 */
export async function checkIsShortViaHead(videoId, durationSec) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SHORTS_HEAD_TIMEOUT_MS);

  try {
    const url = `https://www.youtube.com/shorts/${encodeURIComponent(videoId)}`;
    const response = await fetch(url, {
      method: "HEAD",
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; TokaiDailyPickerBot/1.0; +https://github.com/)",
      },
    });

    if (response.status === 200) {
      return { isShort: true, fallback: false };
    }
    if (response.status >= 300 && response.status < 400) {
      return { isShort: false, fallback: false };
    }
    return {
      isShort: durationSec <= SHORTS_FALLBACK_MAX_SEC,
      fallback: true,
    };
  } catch {
    return {
      isShort: durationSec <= SHORTS_FALLBACK_MAX_SEC,
      fallback: true,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * 全動画に isShort (boolean) を付与する。
 * - durationSec > 185: false
 * - タイトルに #shorts / #ショート: true
 * - 既存キャッシュに同じ videoId の isShort がある場合: 再リクエストせず引き継ぎ
 * - 上記以外: 同時実行数 5 件制限で HEAD 判定（失敗時 durationSec <= 65 フォールバック）
 */
export async function resolveShortsFlags(
  videos,
  existingCache = new Map(),
  headChecker = checkIsShortViaHead
) {
  const pendingIndices = [];
  let cachedCount = 0;
  let titleTagCount = 0;
  let longVideoCount = 0;
  let fallbackCount = 0;

  for (let i = 0; i < videos.length; i += 1) {
    const video = videos[i];
    if (video.durationSec > SHORTS_CHECK_MAX_SEC) {
      video.isShort = false;
      longVideoCount += 1;
    } else if (hasShortsTitleTag(video.title)) {
      video.isShort = true;
      titleTagCount += 1;
    } else if (existingCache.has(video.videoId)) {
      video.isShort = existingCache.get(video.videoId);
      cachedCount += 1;
    } else {
      pendingIndices.push(i);
    }
  }

  if (pendingIndices.length > 0) {
    console.log(
      `Shorts 厳密判定を開始します: 新規HEAD判定 ${pendingIndices.length} 件` +
        `（キャッシュ流用 ${cachedCount} 件 / タイトル判定 ${titleTagCount} 件 / 185秒超 ${longVideoCount} 件）`
    );

    let cursor = 0;
    let completed = 0;
    const workerCount = Math.min(SHORTS_CHECK_CONCURRENCY, pendingIndices.length);

    const workers = Array.from({ length: workerCount }, async () => {
      while (true) {
        const current = cursor;
        cursor += 1;
        if (current >= pendingIndices.length) break;

        const videoIndex = pendingIndices[current];
        const video = videos[videoIndex];
        const result = await headChecker(video.videoId, video.durationSec);
        video.isShort = Boolean(result.isShort);
        if (result.fallback) {
          fallbackCount += 1;
        }

        completed += 1;
        if (completed % 50 === 0 || completed === pendingIndices.length) {
          console.log(
            `  Shorts HEAD 判定進捗... (${completed} / ${pendingIndices.length} 件)`
          );
        }
      }
    });

    await Promise.all(workers);
  } else {
    console.log(
      `Shorts 判定完了（新規HEADリクエスト 0 件 / キャッシュ流用 ${cachedCount} 件 / タイトル判定 ${titleTagCount} 件 / 185秒超 ${longVideoCount} 件）`
    );
  }

  const totalShorts = videos.filter((v) => v.isShort === true).length;
  console.log(
    `Shorts 判定サマリー: Shorts ${totalShorts} 件 / 通常動画 ${videos.length - totalShorts} 件` +
      (fallbackCount > 0 ? `（フォールバック判定 ${fallbackCount} 件）` : "")
  );

  return videos;
}

/**
 * サムネイルURLを優先度順に選択
 */
function pickThumbnailUrl(thumbnails, videoId) {
  if (thumbnails) {
    for (const key of ["maxres", "standard", "high", "medium", "default"]) {
      if (thumbnails[key]?.url) {
        return thumbnails[key].url;
      }
    }
  }
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * YouTube Data API GET ヘルパー
 */
async function fetchYouTubeJson(endpoint, params) {
  const url = new URL(`${YOUTUBE_API_BASE}/${endpoint}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url);
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `YouTube API エラー (${endpoint} HTTP ${response.status}): ${errorText}`
    );
  }
  return response.json();
}

/**
 * playlistItems.list を使ってアップロード済みプレイリストの全 videoId を取得
 */
async function fetchAllPlaylistVideoIds(apiKey, playlistId) {
  const videoIds = [];
  let pageToken = "";
  let pageCount = 0;

  do {
    const data = await fetchYouTubeJson("playlistItems", {
      part: "contentDetails",
      playlistId,
      maxResults: 50,
      pageToken,
      key: apiKey,
    });

    const items = Array.isArray(data.items) ? data.items : [];
    for (const item of items) {
      const videoId = item?.contentDetails?.videoId;
      if (videoId) {
        videoIds.push(videoId);
      }
    }

    pageCount += 1;
    if (pageCount % 10 === 0) {
      console.log(`  playlistItems 取得中... (${videoIds.length} 件)`);
    }
    pageToken = data.nextPageToken ?? "";
  } while (pageToken);

  return videoIds;
}

/**
 * videos.list を使って 50 件ずつ詳細メタデータを取得
 */
async function fetchVideoDetails(apiKey, videoIds) {
  const videos = [];
  const batchSize = 50;

  for (let i = 0; i < videoIds.length; i += batchSize) {
    const chunk = videoIds.slice(i, i + batchSize);
    const data = await fetchYouTubeJson("videos", {
      part: "snippet,contentDetails,statistics",
      id: chunk.join(","),
      key: apiKey,
    });

    const items = Array.isArray(data.items) ? data.items : [];
    for (const item of items) {
      const videoId = item?.id;
      const snippet = item?.snippet;
      const contentDetails = item?.contentDetails;
      const statistics = item?.statistics;

      if (!videoId || !snippet?.title || !snippet?.publishedAt) {
        continue;
      }

      const durationSec = parseIso8601Duration(contentDetails?.duration);
      // ライブ待機枠や0秒の無効データを除外
      if (durationSec <= 0) continue;

      videos.push({
        videoId,
        title: snippet.title,
        publishedAt: snippet.publishedAt,
        viewCount: Number(statistics?.viewCount ?? 0),
        likeCount: Number(statistics?.likeCount ?? 0),
        durationSec,
        isShort: false,
        thumbnailUrl: pickThumbnailUrl(snippet.thumbnails, videoId),
        tags: extractAutoTags(snippet.title),
      });
    }

    if ((i + batchSize) % 500 === 0 || i + batchSize >= videoIds.length) {
      console.log(
        `  videos 詳細取得中... (${Math.min(i + batchSize, videoIds.length)} / ${videoIds.length} 件)`
      );
    }
  }

  // 新しい投稿順にソート
  videos.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return videos;
}

async function main() {
  await loadDotEnv(ENV_PATH);

  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey || apiKey === "your_youtube_api_key_here") {
    console.error(
      "エラー: 環境変数 YOUTUBE_API_KEY が設定されていません。\n" +
        ".env.example を参考に .env ファイルを作成するか、環境変数 YOUTUBE_API_KEY を指定してください。"
    );
    process.exit(1);
  }

  const rawPlaylistId =
    process.env.YOUTUBE_UPLOAD_PLAYLIST_ID?.trim() || DEFAULT_PLAYLIST_ID;
  if (!rawPlaylistId.startsWith("UU")) {
    console.error(
      `エラー: YOUTUBE_UPLOAD_PLAYLIST_ID は "UU" で始まるアップロード済みプレイリストIDを指定してください (現在値: ${rawPlaylistId})`
    );
    process.exit(1);
  }

  const existingShortsCache = await loadExistingShortsCache(OUTPUT_PATH);
  if (existingShortsCache.size > 0) {
    console.log(
      `既存の public/videos.json から ${existingShortsCache.size} 件の Shorts 判定キャッシュを読み込みました。`
    );
  }

  console.log(`プレイリスト ${rawPlaylistId} から動画一覧を取得します...`);
  const videoIds = await fetchAllPlaylistVideoIds(apiKey, rawPlaylistId);
  console.log(
    `合計 ${videoIds.length} 件の動画IDを取得しました。詳細情報を取得します...`
  );

  const videos = await fetchVideoDetails(apiKey, videoIds);
  await resolveShortsFlags(videos, existingShortsCache);

  const dataset = {
    updatedAt: new Date().toISOString(),
    playlistId: rawPlaylistId,
    totalCount: videos.length,
    isSampleData: false,
    videos,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(
    OUTPUT_PATH,
    `${JSON.stringify(dataset, null, 2)}\n`,
    "utf8"
  );

  console.log(
    `完了: ${videos.length} 件の動画データを ${OUTPUT_PATH} に保存しました。`
  );
}

// 直接実行された場合のみ main() を実行
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  main().catch((error) => {
    console.error("データ取得中にエラーが発生しました:", error);
    process.exit(1);
  });
}
