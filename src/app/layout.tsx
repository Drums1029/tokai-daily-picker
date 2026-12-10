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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFBF2" },
    { media: "(prefers-color-scheme: dark)", color: "#13151C" },
  ],
  width: "device-width",
  initialScale: 1,
};

/**
 * 初期描画時のアクセントテーマフラッシュを抑える初期化スクリプト
 * （ライト／ダークは CSS の prefers-color-scheme に自動追従）
 */
const accentInitScript = `
(function(){
  try {
    var valid = { colorful:1, orange:1, yellow:1, blue:1, green:1, pink:1, brown:1 };
    var accent = localStorage.getItem('tokai_picker_accent_v2');
    if (!accent) {
      var legacy = localStorage.getItem('tokai_picker_theme_v1');
      if (legacy) {
        var parsed = JSON.parse(legacy);
        if (parsed && parsed.accent) accent = parsed.accent;
      }
    }
    if (accent && valid[accent]) {
      document.documentElement.setAttribute('data-accent', accent);
    }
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
      suppressHydrationWarning
      className={`${zenMaruGothic.variable} ${delaGothicOne.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: accentInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        {children}
      </body>
    </html>
  );
}
