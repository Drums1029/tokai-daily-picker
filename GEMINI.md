# プロジェクト概要
東海オンエアの過去動画アーカイブから、毎日おすすめ動画をピックアップして視聴できるWebアプリ。

# 技術スタック
- データ取得: Python 3 + YouTube Data API v3 (`scripts/fetch_videos.py`)
- データ保存: `public/videos.json`
- フロントエンド: Next.js (App Router) + TypeScript + Tailwind CSS（静的エクスポート対応）
- 自動更新: GitHub Actions（毎日1回 `fetch_videos.py` を実行して `public/videos.json` を更新・コミット）

# 要件
1. データ取得スクリプト
   - `search.list` は使わず、アップロード済みプレイリスト (`UU` 始まり) に対して `playlistItems.list` と `videos.list` を使用する。
   - 取得項目: `videoId`, `title`, `publishedAt`, `viewCount`, `likeCount`, `durationSec`, `thumbnailUrl`, `tags`（タイトルから「文理」「寝たら」「十字架」「旅行」「クイズ」「料理」「検証」「1週間」等を正規表現で自動付与）。
   - APIキーは環境変数 `YOUTUBE_API_KEY`（ローカルは `.env`）から読み込む。
2. フロントエンド機能
   - 今日の日付をシードにした擬似乱数で「今日の1本」を選出（毎日0時に自動切替）。
   - 「◯年前の今日枠」「高評価・殿堂入り枠」も併せて表示。
   - YouTube 埋め込みプレイヤー（iframe）でアプリ内再生。
   - 動画の尺フィルター（〜15分 / 15〜30分 / 30分〜）、投稿年代フィルター、自動タグ絞り込み。
   - `localStorage` を使った「視聴済みチェック（次回候補から除外）」「お気に入り」「リロール（引き直し）」。
3. セキュリティ・運用ルール
   - `.env` は必ず `.gitignore` に追加し、APIキーをコードに直書きしない。
   - APIキー未設定時でも動作確認できるよう、テスト用のダミーデータ（10件程度）を初期配置する。
