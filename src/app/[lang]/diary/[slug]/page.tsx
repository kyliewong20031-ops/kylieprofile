import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoBox } from "@/components/PhotoBox";
import { PhotoGrid } from "@/components/PhotoGrid";
import { getDiaryEntries, getDiaryEntry } from "@/lib/content";
import { diaryTypeLabel, formatDate, href, lifestyleLabel, t, ui, type Lang, LANGS } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: Lang; slug: string }> };

export async function generateStaticParams() {
  const entries = await getDiaryEntries();
  return LANGS.flatMap((lang) => entries.map((e) => ({ lang, slug: e.slug })));
}

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  const found = await getDiaryEntry(slug);
  if (!found) return {};
  return pageMeta(lang, `/diary/${slug}`, t(found.entry.title, lang), t(found.entry.excerpt, lang));
}

export default async function Entry({ params }: Props) {
  const { lang, slug } = await params;
  const found = await getDiaryEntry(slug);
  if (!found) notFound();
  const { entry, newer, older } = found;

  return (
    <article className="entry">
      <header className="entry__head">
        <p className="meta">
          <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
          <span aria-hidden="true"> · </span>
          <Link href={`${href(lang, "/diary")}?type=${entry.type}`}>{t(diaryTypeLabel[entry.type], lang)}</Link>
          {entry.placeholder && <span className="badge">{t(ui.sample, lang)}</span>}
        </p>
        <h1 className="page-title">{t(entry.title, lang)}</h1>
        <p className="page-sub">{t(entry.excerpt, lang)}</p>
      </header>

      <div className="entry__cover">
        <PhotoBox photo={entry.cover} lang={lang} sizes="(max-width: 800px) 100vw, 720px" priority />
      </div>

      <div className="entry__body">
        {t(entry.body, lang)
          .split(/\n\s*\n/)
          .filter((p) => p.trim())
          .map((p, i) => (
            <p key={i}>{p}</p>
          ))}
      </div>

      {entry.photos.length > 0 && (
        <div className="entry__photos">
          <PhotoGrid photos={entry.photos} lang={lang} variant="story" />
        </div>
      )}

      {entry.lifestyle.length > 0 && (
        <ul className="chips chips--small">
          {entry.lifestyle.map((c) => (
            <li key={c}>
              <Link href={href(lang, `/lifestyle/${c}`)}>{t(lifestyleLabel[c], lang)}</Link>
            </li>
          ))}
        </ul>
      )}

      <nav className="pager" aria-label="diary">
        {older ? (
          <Link href={href(lang, `/diary/${older.slug}`)}>
            <span className="meta">← {t(ui.prev, lang)}</span>
            {t(older.title, lang)}
          </Link>
        ) : (
          <span />
        )}
        <Link href={href(lang, "/diary")} className="pager__mid">
          {t(ui.backToDiary, lang)}
        </Link>
        {newer ? (
          <Link href={href(lang, `/diary/${newer.slug}`)} className="pager__next">
            <span className="meta">{t(ui.next, lang)} →</span>
            {t(newer.title, lang)}
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
