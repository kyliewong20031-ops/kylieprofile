import type { DiaryEntry } from "@/lib/types";

/**
 * Diary entries, newest first is not required — they are sorted by date.
 * The entries below are SAMPLES so the layout can be reviewed.
 * Replace them with Kylie's real entries (phase 2: write them in /admin).
 */
export const diary: DiaryEntry[] = [
  {
    slug: "a-weekend-worth-remembering",
    date: "2026-11-22",
    type: "weekend",
    lifestyle: ["places", "food"],
    title: { en: "a weekend worth remembering", zh: "值得记住的周末" },
    excerpt: {
      en: "[sample] A short two-line intro for this entry goes here.",
      zh: "【示例】这里放这篇日记的两行简介。",
    },
    body: [
      {
        en: "[sample] This is placeholder text for a weekend diary. Kylie's own words will replace it.",
        zh: "【示例】这是周末日记的占位文字，之后会换成 Kylie 自己写的内容。",
      },
      {
        en: "[sample] Each paragraph sits on its own line, with photos below.",
        zh: "【示例】每一段文字单独一行，照片放在下面。",
      },
    ],
    cover: { alt: { en: "weekend cover photo", zh: "周末封面照片" }, ratio: 4 / 5, tone: "blush" },
    photos: [
      { alt: { en: "weekend photo 1", zh: "周末照片 1" }, ratio: 4 / 5, tone: "ivory" },
      { alt: { en: "weekend photo 2", zh: "周末照片 2" }, ratio: 3 / 2, tone: "grey" },
      { alt: { en: "weekend photo 3", zh: "周末照片 3" }, ratio: 4 / 5, tone: "blush" },
    ],
    placeholder: true,
  },
  {
    slug: "somewhere-in-my-camera-roll",
    date: "2026-11-15",
    type: "photo-dump",
    lifestyle: ["everyday"],
    title: { en: "somewhere in my camera roll", zh: "相册里的某个角落" },
    excerpt: {
      en: "[sample] A photo dump of little things from the past few weeks.",
      zh: "【示例】最近几周的小事照片合集。",
    },
    body: [
      {
        en: "[sample] Photo dumps can be mostly pictures with just a line or two.",
        zh: "【示例】照片合集可以以照片为主，只写一两句话。",
      },
    ],
    cover: { alt: { en: "photo dump cover", zh: "照片合集封面" }, ratio: 3 / 2, tone: "ivory" },
    photos: [
      { alt: { en: "photo 1", zh: "照片 1" }, ratio: 1, tone: "blush" },
      { alt: { en: "photo 2", zh: "照片 2" }, ratio: 4 / 5, tone: "grey" },
      { alt: { en: "photo 3", zh: "照片 3" }, ratio: 1, tone: "ivory" },
      { alt: { en: "photo 4", zh: "照片 4" }, ratio: 4 / 5, tone: "blush" },
    ],
    placeholder: true,
  },
  {
    slug: "a-little-life-update",
    date: "2026-11-08",
    type: "reflections",
    lifestyle: ["everyday", "loves"],
    title: { en: "a little life update", zh: "最近的小近况" },
    excerpt: {
      en: "[sample] A short reflection or a little milestone.",
      zh: "【示例】一点小感想或者小小的里程碑。",
    },
    body: [
      {
        en: "[sample] A reflective entry, written in Kylie's own voice.",
        zh: "【示例】一篇用 Kylie 自己的语气写的小心得。",
      },
    ],
    cover: { alt: { en: "life update cover", zh: "近况封面" }, ratio: 4 / 5, tone: "grey" },
    photos: [{ alt: { en: "life update photo", zh: "近况照片" }, ratio: 3 / 2, tone: "blush" }],
    placeholder: true,
  },
  {
    slug: "cafe-notes",
    date: "2026-10-30",
    type: "cafe-food",
    lifestyle: ["places", "food"],
    title: { en: "cafe notes", zh: "咖啡馆小记" },
    excerpt: {
      en: "[sample] A cafe visit or a new food discovery.",
      zh: "【示例】一次咖啡馆探店，或者新发现的美食。",
    },
    body: [
      {
        en: "[sample] What the place felt like, what was ordered, whether it's worth going back.",
        zh: "【示例】店里的感觉、点了什么、值不值得再去。",
      },
    ],
    cover: { alt: { en: "cafe cover", zh: "咖啡馆封面" }, ratio: 1, tone: "ivory" },
    photos: [
      { alt: { en: "cafe photo 1", zh: "咖啡馆照片 1" }, ratio: 4 / 5, tone: "ivory" },
      { alt: { en: "cafe photo 2", zh: "咖啡馆照片 2" }, ratio: 4 / 5, tone: "blush" },
    ],
    placeholder: true,
  },
];
