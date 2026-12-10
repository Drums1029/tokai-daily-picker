export interface Video {
  videoId: string;
  title: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  durationSec: number;
  isShort?: boolean;
  thumbnailUrl: string;
  tags: string[];
}

export interface VideosDataset {
  updatedAt: string;
  playlistId: string;
  totalCount: number;
  isSampleData?: boolean;
  videos: Video[];
}

export type DurationFilter = "all" | "short" | "medium" | "long";

export interface FilterState {
  duration: DurationFilter;
  year: string;
  tag: string;
  query: string;
  hideWatched: boolean;
  favoritesOnly: boolean;
  excludeShorts: boolean;
}

export interface OnThisDayPick {
  video: Video;
  yearsAgo: number;
  isExactDate: boolean;
}

export interface RerollState {
  dateKey: string;
  count: number;
}
