import { lovingLabel, t, type Lang } from "@/lib/i18n";
import type { LovingItem } from "@/lib/types";

export function Loving({ items, lang }: { items: LovingItem[]; lang: Lang }) {
  return (
    <ul className="loving">
      {items.map((it, i) => (
        <li key={i}>
          <span className="loving__kind">{t(lovingLabel[it.kind], lang)}</span>
          <span className="loving__name">{t(it.name, lang)}</span>
          {it.note && <span className="loving__note">{t(it.note, lang)}</span>}
        </li>
      ))}
    </ul>
  );
}
