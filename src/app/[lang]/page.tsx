import Link from "next/link";
import { DiaryCard } from "@/components/DiaryCard";
import { FadeIn } from "@/components/FadeIn";
import { Loving } from "@/components/Loving";
import { PhotoBox } from "@/components/PhotoBox";
import { getDiaryEntries, getLoving, getSite } from "@/lib/content";
import { href, lifestyleLabel, t, ui, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { LIFESTYLE_CATEGORIES } from "@/lib/types";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return { ...pageMeta(lang, "/", "KYLIE.", t(ui.tagline, lang)), title: { absolute: "KYLIE." } };
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const [site, entries, loving] = await Promise.all([
    getSite(),
    getDiaryEntries({ limit: 3 }),
    getLoving(),
  ]);

  return (
    <>
      <section className="hero">
        <div className="hero__photo">
          <PhotoBox photo={site.heroPhoto} lang={lang} sizes="(max-width: 800px) 100vw, 50vw" priority />
        </div>
        <div className="hero__text">
          <p className="eyebrow">KYLIE.</p>
          <h1 className="hero__title">Hello, it&apos;s Kylie!</h1>
          <p className="hero__tagline">{t(ui.tagline, lang)}</p>
          <p className="hero__welcome">{t(ui.welcome, lang)}</p>
        </div>
      </section>

      <FadeIn className="section section--narrow intro">
        <p>{t(site.homeIntro, lang)}</p>
        <Link href={href(lang, "/about")} className="more">
          {t(ui.aboutMe, lang)} →
        </Link>
      </FadeIn>

      <FadeIn className="section">
        <div className="section__head">
          <h2 className="section__title">{t(ui.lately, lang)}</h2>
          <Link href={href(lang, "/diary")} className="more">
            {t(ui.seeAll, lang)} →
          </Link>
        </div>
        <div className="cards">
          {entries.map((e) => (
            <DiaryCard key={e.slug} entry={e} lang={lang} />
          ))}
        </div>
      </FadeIn>

      <FadeIn className="section section--tint">
        <h2 className="section__title section__title--center">{t(ui.browse, lang)}</h2>
        <ul className="chips">
          {LIFESTYLE_CATEGORIES.map((c) => (
            <li key={c}>
              <Link href={href(lang, `/lifestyle/${c}`)}>{t(lifestyleLabel[c], lang)}</Link>
            </li>
          ))}
        </ul>
      </FadeIn>

      <FadeIn className="section section--narrow">
        <h2 className="section__title">{t(ui.loving, lang)}</h2>
        <Loving items={loving} lang={lang} />
      </FadeIn>
    </>
  );
}
