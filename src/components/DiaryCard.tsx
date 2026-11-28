import Link from "next/link";
import { diaryTypeLabel, formatDate, href, t, ui, type Lang } from "@/lib/i18n";
import type { DiaryEntry } from "@/lib/types";
import { PhotoBox } from "./PhotoBox";

export function DiaryCard({ entry, lang }: { entry: DiaryEntry; lang: Lang }) {
  return (
    <article className="card">
      <Link href={href(lang, `/diary/${entry.slug}`)} className="card__link">
        <PhotoBox
          photo={{ ...entry.cover, ratio: 4 / 5 }}
          lang={lang}
          sizes="(max-width: 700px) 90vw, 30vw"
          className="card__photo"
        />
        <p className="meta">
          <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
          <span aria-hidden="true"> · </span>
          {t(diaryTypeLabel[entry.type], lang)}
          {entry.placeholder && <span className="badge">{t(ui.sample, lang)}</span>}
        </p>
        <h3 className="card__title">{t(entry.title, lang)}</h3>
      </Link>
    </article>
  );
}

export function DiaryRow({ entry, lang }: { entry: DiaryEntry; lang: Lang }) {
  return (
    <article className="row">
      <Link href={href(lang, `/diary/${entry.slug}`)} className="row__link">
        <PhotoBox
          photo={{ ...entry.cover, ratio: 4 / 5 }}
          lang={lang}
          sizes="(max-width: 700px) 36vw, 220px"
          className="row__photo"
        />
        <div className="row__text">
          <p className="meta">
            <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
            <span aria-hidden="true"> · </span>
            {t(diaryTypeLabel[entry.type], lang)}
            {entry.placeholder && <span className="badge">{t(ui.sample, lang)}</span>}
          </p>
          <h2 className="row__title">{t(entry.title, lang)}</h2>
          <p className="row__excerpt">{t(entry.excerpt, lang)}</p>
          <span className="more">{t(ui.readMore, lang)} →</span>
        </div>
      </Link>
    </article>
  );
}
