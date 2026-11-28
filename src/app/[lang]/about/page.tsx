import { FadeIn } from "@/components/FadeIn";
import { Loving } from "@/components/Loving";
import { PhotoBox } from "@/components/PhotoBox";
import { getLoving, getSite } from "@/lib/content";
import { t, ui, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return pageMeta(lang, "/about", t(ui.aboutMe, lang), t(ui.welcome, lang));
}

export default async function About({ params }: Props) {
  const { lang } = await params;
  const [site, loving] = await Promise.all([getSite(), getLoving()]);

  return (
    <>
      <section className="about">
        <div className="polaroid">
          <PhotoBox photo={site.portrait} lang={lang} sizes="(max-width: 800px) 80vw, 380px" priority />
          <p className="polaroid__note">hi ♡</p>
        </div>
        <div className="about__text">
          <p className="eyebrow">{t(ui.nav.about, lang)}</p>
          <h1 className="page-title">{t(ui.aboutMe, lang)}</h1>
          {site.aboutIntro.map((p, i) => (
            <p key={i}>{t(p, lang)}</p>
          ))}

          <h2 className="small-title">{t(ui.thingsILike, lang)}</h2>
          <ul className="dots">
            {site.interests.map((it, i) => (
              <li key={i}>{t(it, lang)}</li>
            ))}
          </ul>
        </div>
      </section>

      <FadeIn className="section section--tint">
        <div className="section--narrow">
          <h2 className="display section__title">{t(ui.currently, lang)}</h2>
          <Loving items={loving} lang={lang} />
          <h2 className="small-title">{t(ui.placesList, lang)}</h2>
          <ul className="dots">
            {site.placesOnMyList.map((it, i) => (
              <li key={i}>{t(it, lang)}</li>
            ))}
          </ul>
        </div>
      </FadeIn>
    </>
  );
}
