import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./admin.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "KYLIE. 后台",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F8F7F4" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${display.variable} ${sans.variable}`}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
