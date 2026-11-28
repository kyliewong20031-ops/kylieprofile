import Link from "next/link";
import { notFound } from "next/navigation";
import { DiaryRow } from "@/components/DiaryCard";
import { getDiaryEntries } from "@/lib/content";
import { href, lifestyleLabel, t, ui, type Lang, LANGS } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { LIFESTYLE_CATEGORIES, type LifestyleCategory } from "@/lib/types";

type Props = { params: Promise<{ lang: Lang; category: string }> };

const isCategory = (c: string): c is LifestyleCategory =>
  (LIFESTYLE_CATEGORIES as readonly string[]).includes(c);

export function generateStaticParams() {
  return LANGS.flatMap((lang) => LIFESTYLE_CATEGORIES.map((category) => ({ lang, category })));
}

export async function generateMetadata({ params }: Props) {
  const { lang, category } = await params;
  if (!isCategory(category)) return {};
  return pageMeta(lang, `/lifestyle/${category}`, t(lifestyleLabel[category], lang), t(ui.lifestyleSub, lang));
}

export default async function Category({ params }: Props) {
  const { lang, category } = await params;
  if (!isCategory(category)) notFound();
  const entries = await getDiaryEntries({ lifestyle: category });

  return (
    <section className="section">
      <header className="page-head">
        <p className="eyebrow">
          <Link href={href(lang, "/lifestyle")}>{t(ui.nav.lifestyle, lang)}</Link>
        </p>
        <h1 className="page-title">{t(lifestyleLabel[category], lang)}</h1>
      </header>

      <ul className="filters">
        {LIFESTYLE_CATEGORIES.map((c) => (
          <li key={c}>
            <Link href={href(lang, `/lifestyle/${c}`)} aria-current={c === category ? "page" : undefined}>
              {t(lifestyleLabel[c], lang)}
            </Link>
          </li>
        ))}
      </ul>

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
