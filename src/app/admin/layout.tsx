import type { Metadata, Viewport } from "next";
import { Anton, Inter, Noto_Sans_SC } from "next/font/google";
import "./admin.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const zh = Noto_Sans_SC({ weight: ["400", "500", "700"], variable: "--font-zh", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "KYLIE. 后台",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F8F7F4" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${display.variable} ${sans.variable} ${zh.variable}`}>
      <body>{children}</body>
    </html>
  );
}
