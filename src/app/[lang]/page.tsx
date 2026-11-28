import Link from "next/link";
import { Fragment } from "react";
import { Badge } from "@/components/Badge";
import { BgShift } from "@/components/BgShift";
import { Doodle, type DoodleName } from "@/components/Doodle";
import { FadeIn } from "@/components/FadeIn";
import { Loving } from "@/components/Loving";
import { PhotoBox } from "@/components/PhotoBox";
import { ScrollScale } from "@/components/ScrollScale";
import { getDiaryEntries, getLoving, getSite } from "@/lib/content";
import { diaryTypeLabel, formatDate, href, lifestyleLabel, t, ui, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { LIFESTYLE_CATEGORIES } from "@/lib/types";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return { ...pageMeta(lang, "/", "KYLIE.", t(ui.tagline, lang)), title: { absolute: "KYLIE." } };
}

type Token = string | { d: DoodleName };
const manifesto: Record<Lang, Token[]> = {
  en: ["little", { d: "heart" }, "moments,", "everyday", { d: "cup" }, "stories", { d: "flower" }, "& everything", { d: "camera" }, "i love", { d: "sparkle" }],
  zh: ["记录", { d: "heart" }, "小日常、", "生活", { d: "cup" }, "故事", { d: "flower" }, "和我喜欢的", { d: "camera" }, "一切", { d: "sparkle" }],
};

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const [site, entries, loving] = await Promise.all([getSite(), getDiaryEntries({ limit: 3 }), getLoving()]);
  let wordIndex = 0;

  return (
    <>
      <BgShift />

      {/* 1 — hero */}
      <section className="hero" data-bg="blush">
        <h1 className="sr-only">Hello, it&apos;s Kylie!</h1>
        <p className="display hero__top" aria-hidden="true">
          Hello,
        </p>
        <div className="hero__corner">
          <Badge />
          <p>{t(ui.welcome, lang)}</p>
        </div>
        <div className="hero__photo">
          <PhotoBox photo={site.heroPhoto} lang={lang} sizes="(max-width: 700px) 60vw, 300px" priority />
        </div>
        <p className="display hero__bottom" aria-hidden="true">
          it&apos;s Kylie!
        </p>
        <a href="#manifesto" className="pill pill--wide hero__scroll">
          <span aria-hidden="true">↓</span> {t(ui.scroll, lang)}
        </a>
      </section>

      {/* 2 — manifesto */}
      <section id="manifesto" className="manifesto" data-bg="ivory">
        <FadeIn>
          <h2 className="display manifesto__text">
            {manifesto[lang].map((tok, i) =>
              typeof tok === "string" ? (
                <Fragment key={i}>
                  <span className="word" style={{ transitionDelay: `${wordIndex++ * 0.06}s` }}>
                    {tok}
                  </span>{" "}
                </Fragment>
              ) : (
                <Fragment key={i}>
                  <span className="word" style={{ transitionDelay: `${wordIndex++ * 0.06}s` }}>
                    <Doodle name={tok.d} />
                  </span>{" "}
                </Fragment>
              ),
            )}
          </h2>
          <p className="manifesto__intro">{t(site.homeIntro, lang)}</p>
          <Link href={href(lang, "/about")} className="pill pill--wide pill--ink">
            {t(ui.aboutMe, lang)} →
          </Link>
        </FadeIn>
      </section>

      {/* 3 — featured diary entries, growing on scroll */}
      <section className="featured" data-bg="grey" aria-labelledby="lately">
        <h2 id="lately" className="sr-only">
          {t(ui.lately, lang)}
        </h2>
        {entries.map((e) => (
          <ScrollScale key={e.slug} className="feature">
            <span className="display feature__side feature__side--l" aria-hidden="true">
              {t(ui.featured, lang)}
            </span>
            <span className="display feature__side feature__side--r" aria-hidden="true">
              {t(ui.featured, lang)}
            </span>
            <Link href={href(lang, `/diary/${e.slug}`)} className="feature__card">
              <PhotoBox photo={{ ...e.cover, ratio: 3 / 2 }} lang={lang} sizes="(max-width: 700px) 92vw, 70vw" />
              <span className="feature__tag">
                <span className="feature__date">
                  {formatDate(e.date, lang)} · {t(diaryTypeLabel[e.type], lang)}
                  {e.placeholder && ` · ${t(ui.sample, lang)}`}
                </span>
                <span className="feature__title">{t(e.title, lang)}</span>
              </span>
            </Link>
          </ScrollScale>
        ))}
        <div className="featured__more">
          <Link href={href(lang, "/diary")} className="pill pill--wide pill--ink">
            {t(ui.view, lang)} →
          </Link>
        </div>
      </section>

      {/* 4 — lifestyle marquee */}
      <section className="marquee" data-bg="blush" aria-label={t(ui.browse, lang)}>
        <div className="marquee__track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="marquee__list" aria-hidden={copy === 1 || undefined}>
              {LIFESTYLE_CATEGORIES.map((c, i) => (
                <li key={c}>
                  <Link href={href(lang, `/lifestyle/${c}`)} tabIndex={copy === 1 ? -1 : undefined} className="display">
                    {t(lifestyleLabel[c], lang)}
                  </Link>
                  <Doodle name={(["heart", "flower", "sparkle", "bow", "cup", "camera"] as const)[i]} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* 5 — currently loving */}
      <section className="section section--narrow" data-bg="white">
        <FadeIn>
          <h2 className="display section__title">{t(ui.loving, lang)}</h2>
          <Loving items={loving} lang={lang} />
        </FadeIn>
      </section>
    </>
  );
}
