import type { Metadata, Viewport } from "next";
import { Anton, Cormorant_Garamond, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { TopBar } from "@/components/TopBar";
import { getSite } from "@/lib/content";
import { isLang, LANGS, t, ui } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";
import "../globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
/** Chinese font straight from Google Fonts: it is split so only the characters used are downloaded. */
const ZH_FONT_CSS = "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;900&display=swap";

/** Pages refresh at least hourly; saving in /admin refreshes them immediately. */
export const revalidate = 3600;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "en";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: "KYLIE.", template: "%s — KYLIE." },
    description: t(ui.tagline, l),
  };
}

export const viewport: Viewport = { themeColor: "#F8F7F4" };

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const site = await getSite();

  return (
    <html lang={lang === "zh" ? "zh-CN" : "en"} className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={ZH_FONT_CSS} />
      </head>
      <body className={`lang-${lang}`}>
        <a href="#main" className="skip">
          {t(ui.skip, lang)}
        </a>
        <TopBar lang={lang} instagramUrl={site.instagramUrl} />
        <main id="main">{children}</main>
        <Footer lang={lang} instagramUrl={site.instagramUrl} />
      </body>
    </html>
  );
}
