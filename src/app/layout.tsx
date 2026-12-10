import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "東海オンエア 日替わり動画ピッカー | TOKAI DAILY PICKER",
  description:
    "東海オンエアの過去動画アーカイブから、毎日0時にランダム選出されるおすすめ動画をアプリ内でそのまま視聴できるWebアプリ。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-[#0b0f19] text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
