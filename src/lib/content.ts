/**
 * Single place the pages read content from.
 * Reads from Supabase (edited in /admin). Set CONTENT_SOURCE=local to use
 * the sample files in /src/content instead.
 */
import { cache } from "react";
import { diary as localDiary } from "@/content/diary";
import { gallery as localGallery } from "@/content/gallery";
import { loving as localLoving } from "@/content/loving";
import { site as localSite } from "@/content/site";
import { publicClient, useDatabase } from "./supabase";
import type { DiaryEntry, DiaryType, GalleryItem, LifestyleCategory, LovingItem, SiteSettings } from "./types";

const byDateDesc = (a: DiaryEntry, b: DiaryEntry) => b.date.localeCompare(a.date);

type DiaryRow = Omit<DiaryEntry, "photos"> & { id: string; photos: DiaryEntry["photos"] | null };

function fail(what: string, error: { message: string }): never {
  // Throwing keeps the last good version of the page online instead of showing an empty one.
  throw new Error(`Could not load ${what}: ${error.message}`);
}

const loadDiary = cache(async (): Promise<DiaryEntry[]> => {
  if (!useDatabase) return [...localDiary].sort(byDateDesc);
  const { data, error } = await publicClient()
    .from("diary_entries")
    .select("id, slug, date, type, lifestyle, title, excerpt, body, cover, photos, placeholder, published")
    .eq("published", true)
    .order("date", { ascending: false });
  if (error) fail("diary", error);
  return (data as DiaryRow[]).map((r) => ({ ...r, photos: r.photos ?? [] }));
});

export const getSite = cache(async (): Promise<SiteSettings> => {
  if (!useDatabase) return localSite;
  const { data, error } = await publicClient().from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) fail("site settings", error);
  return { ...localSite, ...((data?.data as Partial<SiteSettings>) ?? {}) };
});

export async function getDiaryEntries(filter?: {
  type?: DiaryType;
  lifestyle?: LifestyleCategory;
  limit?: number;
}) {
  let list = await loadDiary();
  if (filter?.type) list = list.filter((e) => e.type === filter.type);
  if (filter?.lifestyle) list = list.filter((e) => e.lifestyle.includes(filter.lifestyle!));
  if (filter?.limit) list = list.slice(0, filter.limit);
  return list;
}

export async function getDiaryEntry(slug: string) {
  const list = await loadDiary();
  const i = list.findIndex((e) => e.slug === slug);
  if (i === -1) return null;
  return { entry: list[i], newer: list[i - 1] ?? null, older: list[i + 1] ?? null };
}

export const getGallery = cache(async (): Promise<GalleryItem[]> => {
  if (!useDatabase) return localGallery;
  const { data, error } = await publicClient()
    .from("gallery_items")
    .select("id, photo, caption, date, position")
    .order("position");
  if (error) fail("gallery", error);
  return data.map((r) => ({ ...r.photo, id: r.id, caption: r.caption, date: r.date ?? undefined, position: r.position }));
});

export const getLoving = cache(async (): Promise<LovingItem[]> => {
  if (!useDatabase) return localLoving;
  const { data, error } = await publicClient().from("loving_items").select("id, kind, name, note").order("position");
  if (error) fail("currently loving", error);
  return data.map((r) => ({ id: r.id, kind: r.kind, name: r.name, note: r.note ?? undefined }));
});
