"use client";

import { browserClient, PHOTO_BUCKET } from "@/lib/supabase";
import type { Localized, Photo } from "@/lib/types";

export const emptyL = (): Localized => ({ en: "", zh: "" });

const MAX_EDGE = 2000;

/** Shrinks a photo in the browser (max 2000px, WebP) so pages stay fast. */
async function compress(file: File): Promise<{ blob: Blob; ratio: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("could not process image"))), "image/webp", 0.85),
  );
  return { blob, ratio: Math.round((w / h) * 1000) / 1000 };
}

/** Compresses and uploads one photo; returns a Photo ready to save. */
export async function uploadPhoto(file: File, folder: string, alt: Localized = emptyL()): Promise<Photo> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} 不是图片`);
  const { blob, ratio } = await compress(file);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const sb = browserClient();
  const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
  });
  if (error) throw new Error(`上传失败：${error.message}`);
  const { data } = sb.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return { src: data.publicUrl, ratio, alt, tone: "ivory" };
}

/** Asks the server to refresh the public pages right away. */
export async function refreshSite(): Promise<boolean> {
  const { data } = await browserClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) return false;
  const res = await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  return res.ok;
}

/** Turns an English title into a URL name like "a-weekend-in-seoul". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function errorText(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return "出了点问题，请再试一次";
}
