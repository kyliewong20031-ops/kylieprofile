import type { DiaryType, LifestyleCategory, Localized, LovingKind } from "./types";

export const LANGS = ["en", "zh"] as const;
export type Lang = (typeof LANGS)[number];

export function isLang(v: string): v is Lang {
  return (LANGS as readonly string[]).includes(v);
}

/** Pick the right language, falling back to the other one if empty. */
export function t(text: Localized | undefined, lang: Lang): string {
  if (!text) return "";
  const other: Lang = lang === "en" ? "zh" : "en";
  return text[lang]?.trim() ? text[lang] : text[other];
}

/** Build a link for the given language. English lives at "/", Chinese at "/zh". */
export function href(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === "en") return clean;
  return clean === "/" ? "/zh" : `/zh${clean}`;
}

/** Strip the /zh prefix to get the language-neutral path. */
export function neutralPath(pathname: string): string {
  if (pathname === "/zh") return "/";
  if (pathname.startsWith("/zh/")) return pathname.slice(3);
  return pathname || "/";
}

export function formatDate(date: string, lang: Lang, style: "long" | "short" = "long") {
  const [y, m, d] = date.split("-");
  if (style === "short") return `${m}.${d}`;
  return lang === "zh" ? `${y}年${Number(m)}月${Number(d)}日` : `${y}.${m}.${d}`;
}

export const ui = {
  nav: {
    home: { en: "home", zh: "首页" },
    about: { en: "about", zh: "关于我" },
    diary: { en: "my diary", zh: "日记" },
    lifestyle: { en: "lifestyle", zh: "生活" },
    gallery: { en: "gallery", zh: "相册" },
  },
  menu: { en: "menu", zh: "菜单" },
  close: { en: "close", zh: "关闭" },
  switchTo: { en: "中文", zh: "EN" },
  switchLabel: { en: "切换到中文", zh: "Switch to English" },
  skip: { en: "skip to content", zh: "跳到正文" },
  tagline: {
    en: "little moments, everyday stories & everything I love.",
    zh: "记录小日常、生活故事和我喜欢的一切。",
  },
  welcome: {
    en: "welcome to my little corner of the internet ♡",
    zh: "欢迎来到我在网络上的小角落 ♡",
  },
  lately: { en: "little moments, lately", zh: "最近的小日常" },
  seeAll: { en: "see all", zh: "查看全部" },
  readMore: { en: "read", zh: "阅读" },
  browse: { en: "a little bit of everything", zh: "生活的各个角落" },
  loving: { en: "things i've been loving", zh: "最近喜欢的东西" },
  aboutMe: { en: "about me", zh: "关于我" },
  thingsILike: { en: "things i like", zh: "我喜欢的事" },
  currently: { en: "currently…", zh: "最近…" },
  placesList: { en: "places i want to visit", zh: "想去的地方" },
  diaryTitle: { en: "my diary", zh: "我的日记" },
  diarySub: { en: "ordinary days, favourite memories", zh: "平凡的日子，喜欢的回忆" },
  all: { en: "all", zh: "全部" },
  noEntries: { en: "nothing here yet — soon ♡", zh: "这里还没有内容，敬请期待 ♡" },
  prev: { en: "previous", zh: "上一篇" },
  next: { en: "next", zh: "下一篇" },
  backToDiary: { en: "back to diary", zh: "返回日记" },
  lifestyleTitle: { en: "lifestyle", zh: "生活" },
  lifestyleSub: { en: "the things that make up my days", zh: "组成我日常的那些事" },
  entries: { en: "entries", zh: "篇" },
  galleryTitle: { en: "gallery", zh: "相册" },
  gallerySub: { en: "somewhere in my camera roll", zh: "相册里的某个角落" },
  sample: { en: "sample", zh: "示例" },
  photoPlaceholder: { en: "photo placeholder", zh: "照片占位" },
  openPhoto: { en: "open photo", zh: "查看照片" },
  prevPhoto: { en: "previous photo", zh: "上一张" },
  nextPhoto: { en: "next photo", zh: "下一张" },
  notFound: { en: "this page wandered off.", zh: "这个页面走丢了。" },
  goHome: { en: "back home", zh: "回到首页" },
  photos: { en: "photos", zh: "照片" },
  scroll: { en: "scroll", zh: "向下滑" },
  endLine: { en: "that's all, for now.", zh: "今天就先到这里。" },
  sayHi: { en: "say hi", zh: "来打个招呼" },
  readDiary: { en: "read my diary", zh: "去看日记" },
  featured: { en: "lately", zh: "最近" },
  view: { en: "view all", zh: "看全部" },
} satisfies Record<string, Localized | Record<string, Localized>>;

export const diaryTypeLabel: Record<DiaryType, Localized> = {
  daily: { en: "daily life", zh: "日常" },
  weekend: { en: "weekend diary", zh: "周末日记" },
  "photo-dump": { en: "photo dump", zh: "照片合集" },
  "cafe-food": { en: "cafes & food", zh: "咖啡馆与美食" },
  travel: { en: "travel memories", zh: "旅行回忆" },
  reflections: { en: "little reflections", zh: "小心得" },
};

export const lifestyleLabel: Record<LifestyleCategory, Localized> = {
  beauty: { en: "Beauty & Skincare", zh: "美妆护肤" },
  fashion: { en: "Fashion & OOTD", zh: "穿搭" },
  places: { en: "Places, Travel & Cafes", zh: "旅行与咖啡馆" },
  food: { en: "Food", zh: "美食" },
  everyday: { en: "Everyday Life", zh: "日常生活" },
  loves: { en: "Things I Love", zh: "我喜欢的东西" },
};

export const lovingLabel: Record<LovingKind, Localized> = {
  music: { en: "listening to", zh: "在听" },
  cafe: { en: "cafe", zh: "咖啡馆" },
  book: { en: "reading", zh: "在读" },
  beauty: { en: "beauty", zh: "美妆" },
  fashion: { en: "wearing", zh: "在穿" },
  inspo: { en: "little inspiration", zh: "小灵感" },
};
