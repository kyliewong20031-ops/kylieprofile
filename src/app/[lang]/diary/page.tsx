import Link from "next/link";
import { DiaryRow } from "@/components/DiaryCard";
import { getDiaryEntries } from "@/lib/content";
import { diaryTypeLabel, href, t, ui, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { DIARY_TYPES, type DiaryType } from "@/lib/types";

type Props = {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ type?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return pageMeta(lang, "/diary", t(ui.diaryTitle, lang), t(ui.diarySub, lang));
}

export default async function Diary({ params, searchParams }: Props) {
  const { lang } = await params;
  const { type: rawType } = await searchParams;
  const type = DIARY_TYPES.includes(rawType as DiaryType) ? (rawType as DiaryType) : undefined;
  const entries = await getDiaryEntries({ type });

  return (
    <section className="section">
      <header className="page-head">
        <p className="eyebrow">{t(ui.nav.diary, lang)}</p>
        <h1 className="page-title">{t(ui.diaryTitle, lang)}</h1>
        <p className="page-sub">{t(ui.diarySub, lang)}</p>
      </header>

      <nav aria-label={t(ui.diaryTitle, lang)}>
        <ul className="filters">
          <li>
            <Link href={href(lang, "/diary")} aria-current={!type ? "page" : undefined}>
              {t(ui.all, lang)}
            </Link>
          </li>
          {DIARY_TYPES.map((d) => (
            <li key={d}>
              <Link href={`${href(lang, "/diary")}?type=${d}`} aria-current={type === d ? "page" : undefined}>
                {t(diaryTypeLabel[d], lang)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="rows">
        {entries.length ? (
          entries.map((e) => <DiaryRow key={e.slug} entry={e} lang={lang} />)
        ) : (
          <p className="empty">{t(ui.noEntries, lang)}</p>
        )}
      </div>
    </section>
  );
}
