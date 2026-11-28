import type { SiteSettings } from "@/lib/types";

/**
 * Site-wide settings. Everything marked [placeholder] is waiting for
 * Kylie's own words and photos. (In phase 2 this moves into the admin page.)
 */
export const site: SiteSettings = {
  heroPhoto: {
    // src: "/images/hero.jpg",
    alt: { en: "Kylie", zh: "Kylie" },
    ratio: 4 / 5,
    tone: "blush",
  },
  portrait: {
    // src: "/images/portrait.jpg",
    alt: { en: "Portrait of Kylie", zh: "Kylie 的照片" },
    ratio: 4 / 5,
    tone: "ivory",
  },
  homeIntro: {
    en: "[placeholder] Two or three lines in Kylie's own words — who she is, what she loves, and what this little space is for.",
    zh: "【占位】这里放两三句 Kylie 自己写的话：我是谁、我喜欢什么、这个小空间是用来做什么的。",
  },
  aboutIntro: [
    {
      en: "[placeholder] A warm, first-person introduction written by Kylie goes here.",
      zh: "【占位】这里放 Kylie 自己写的第一人称介绍。",
    },
    {
      en: "[placeholder] A second short paragraph — what an ordinary day looks like, or why this diary exists.",
      zh: "【占位】第二段：普通的一天是什么样子，或者为什么想写这个日记。",
    },
  ],
  interests: [
    { en: "[interest]", zh: "【兴趣】" },
    { en: "[interest]", zh: "【兴趣】" },
    { en: "[interest]", zh: "【兴趣】" },
    { en: "[interest]", zh: "【兴趣】" },
  ],
  placesOnMyList: [
    { en: "[place]", zh: "【地点】" },
    { en: "[place]", zh: "【地点】" },
    { en: "[place]", zh: "【地点】" },
  ],
  // e.g. "https://www.instagram.com/your-handle/"
  instagramUrl: "",
};
