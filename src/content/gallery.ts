import type { GalleryItem, Tone } from "@/lib/types";

/**
 * Gallery photos, shown in this order.
 * Placeholder blocks for now — add `src: "/images/your-photo.jpg"` to each.
 */
const ratios = [4 / 5, 3 / 2, 2 / 3, 1, 4 / 5, 3 / 2, 2 / 3, 4 / 5, 1, 3 / 2, 4 / 5, 2 / 3];
const tones: Tone[] = ["blush", "ivory", "grey"];

export const gallery: GalleryItem[] = ratios.map((ratio, i) => ({
  id: `photo-${i + 1}`,
  alt: { en: `gallery photo ${i + 1}`, zh: `相册照片 ${i + 1}` },
  ratio,
  tone: tones[i % tones.length],
  caption: { en: "[caption]", zh: "【说明】" },
}));
