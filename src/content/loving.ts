import type { LovingItem } from "@/lib/types";

/** "Currently loving" — a personal list, no shopping links. */
export const loving: LovingItem[] = [
  { kind: "music", name: { en: "[song / artist]", zh: "【歌曲 / 歌手】" } },
  { kind: "cafe", name: { en: "[favourite cafe]", zh: "【喜欢的咖啡馆】" } },
  { kind: "book", name: { en: "[book]", zh: "【书名】" } },
  { kind: "beauty", name: { en: "[beauty item]", zh: "【美妆单品】" } },
  { kind: "fashion", name: { en: "[fashion piece]", zh: "【衣服 / 配饰】" } },
  { kind: "inspo", name: { en: "[a small everyday joy]", zh: "【日常小确幸】" } },
];
