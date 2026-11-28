/** A piece of text in both site languages. */
export type Localized = { en: string; zh: string };

export type Tone = "blush" | "ivory" | "grey";

/**
 * A photo. Leave `src` empty to show a soft placeholder block.
 * To use your own photo, put the file in /public/images and set
 * `src: "/images/your-photo.jpg"`.
 */
export type Photo = {
  src?: string;
  alt: Localized;
  /** width ÷ height, e.g. 4/5 for portrait, 3/2 for landscape */
  ratio: number;
  tone?: Tone;
};

export const DIARY_TYPES = [
  "daily",
  "weekend",
  "photo-dump",
  "cafe-food",
  "travel",
  "reflections",
] as const;
export type DiaryType = (typeof DIARY_TYPES)[number];

export const LIFESTYLE_CATEGORIES = [
  "beauty",
  "fashion",
  "places",
  "food",
  "everyday",
  "loves",
] as const;
export type LifestyleCategory = (typeof LIFESTYLE_CATEGORIES)[number];

export type DiaryEntry = {
  id?: string;
  slug: string;
  /** YYYY-MM-DD */
  date: string;
  type: DiaryType;
  lifestyle: LifestyleCategory[];
  title: Localized;
  excerpt: Localized;
  /** Full text; separate paragraphs with a blank line */
  body: Localized;
  cover: Photo;
  photos: Photo[];
  /** true = sample content, shows a "sample" badge */
  placeholder?: boolean;
  published?: boolean;
};

export type GalleryItem = Photo & {
  id: string;
  position?: number;
  caption?: Localized;
  date?: string;
};

export type LovingKind = "music" | "cafe" | "book" | "beauty" | "fashion" | "inspo";

export type LovingItem = {
  id?: string;
  kind: LovingKind;
  name: Localized;
  note?: Localized;
};

export type SiteSettings = {
  heroPhoto: Photo;
  portrait: Photo;
  homeIntro: Localized;
  aboutIntro: Localized[];
  interests: Localized[];
  placesOnMyList: Localized[];
  /** Leave empty to hide the Instagram link */
  instagramUrl: string;
};
