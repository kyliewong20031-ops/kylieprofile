import type { Metadata } from "next";
import { href, type Lang } from "./i18n";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

/** Page title, description and EN/中 alternates for a language-neutral path. */
export function pageMeta(lang: Lang, path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: href(lang, path),
      languages: { en: href("en", path), "zh-CN": href("zh", path) },
    },
    openGraph: { title, description, locale: lang === "zh" ? "zh_CN" : "en_GB", siteName: "KYLIE." },
  };
}
