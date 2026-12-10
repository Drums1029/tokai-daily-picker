import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";

const zenMaruGothic = Zen_Maru_Gothic({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  variable: "--font-zen-maru",
});

const delaGothicOne = Dela_Gothic_One({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-dela-gothic",
});

export const metadata: Metadata = {
  title: "東海オンエア Daily Picker | 日替わり動画ピッカー",
  applicationName: "東海オンエア Daily Picker",
  description:
    "東海オンエアの過去動画アーカイブから、毎日0時にランダム選出されるおすすめ動画をアプリ内でそのまま視聴できるバラエティ調Webアプリ。",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "東海オンエア Daily Picker",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#FF7A00",
  width: "device-width",
  initialScale: 1,
};

/**
 * 初期描画時のテーマフラッシュを抑えるための小さな初期化スクリプト
 */
const themeInitScript = `
(function(){
  try {
    var raw = localStorage.getItem('tokai_picker_theme_v1');
    if (!raw) return;
    var parsed = JSON.parse(raw);
    if (parsed && parsed.accent) document.documentElement.setAttribute('data-accent', parsed.accent);
    if (parsed && parsed.mode) document.documentElement.setAttribute('data-mode', parsed.mode);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      data-accent="colorful"
      data-mode="light"
      suppressHydrationWarning
      className={`${zenMaruGothic.variable} ${delaGothicOne.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        {children}
      </body>
    </html>
  );
}
