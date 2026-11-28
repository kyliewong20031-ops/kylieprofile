/**
 * Single place the pages read content from.
 * Phase 1: local files in /src/content.
 * Phase 2: these functions will read from Supabase instead, so pages don't change.
 */
import { diary } from "@/content/diary";
import { gallery } from "@/content/gallery";
import { loving } from "@/content/loving";
import { site } from "@/content/site";
import type { DiaryEntry, DiaryType, LifestyleCategory } from "./types";

const byDateDesc = (a: DiaryEntry, b: DiaryEntry) => b.date.localeCompare(a.date);

export async function getSite() {
  return site;
}

export async function getDiaryEntries(filter?: {
  type?: DiaryType;
  lifestyle?: LifestyleCategory;
  limit?: number;
}) {
  let list = [...diary].sort(byDateDesc);
  if (filter?.type) list = list.filter((e) => e.type === filter.type);
  if (filter?.lifestyle) list = list.filter((e) => e.lifestyle.includes(filter.lifestyle!));
  if (filter?.limit) list = list.slice(0, filter.limit);
  return list;
}

export async function getDiaryEntry(slug: string) {
  const list = [...diary].sort(byDateDesc);
  const i = list.findIndex((e) => e.slug === slug);
  if (i === -1) return null;
  return { entry: list[i], newer: list[i - 1] ?? null, older: list[i + 1] ?? null };
}

export async function getGallery() {
  return gallery;
}

export async function getLoving() {
  return loving;
}
