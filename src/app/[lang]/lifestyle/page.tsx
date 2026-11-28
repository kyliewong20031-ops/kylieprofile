import Link from "next/link";
import { FadeIn } from "@/components/FadeIn";
import { PhotoBox } from "@/components/PhotoBox";
import { getDiaryEntries } from "@/lib/content";
import { href, lifestyleLabel, t, ui, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { LIFESTYLE_CATEGORIES, type Tone } from "@/lib/types";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return pageMeta(lang, "/lifestyle", t(ui.lifestyleTitle, lang), t(ui.lifestyleSub, lang));
}

const tones: Tone[] = ["blush", "ivory", "grey"];

export default async function Lifestyle({ params }: Props) {
  const { lang } = await params;
  const entries = await getDiaryEntries();

  return (
    <section className="section">
      <header className="page-head">
        <p className="eyebrow">{t(ui.nav.lifestyle, lang)}</p>
        <h1 className="page-title">{t(ui.lifestyleTitle, lang)}</h1>
        <p className="page-sub">{t(ui.lifestyleSub, lang)}</p>
      </header>

      <FadeIn>
        <ul className="tiles">
          {LIFESTYLE_CATEGORIES.map((c, i) => {
            const inCat = entries.filter((e) => e.lifestyle.includes(c));
            const cover = inCat[0]?.cover ?? { alt: lifestyleLabel[c], ratio: 1, tone: tones[i % 3] };
            return (
              <li key={c}>
                <Link href={href(lang, `/lifestyle/${c}`)} className="tile">
                  <PhotoBox
                    photo={{ ...cover, ratio: 1, tone: cover.src ? cover.tone : tones[i % 3] }}
                    lang={lang}
                    sizes="(max-width: 700px) 45vw, 30vw"
                  />
                  <span className="tile__label">
                    <span className="tile__name">{t(lifestyleLabel[c], lang)}</span>
                    <span className="meta">
                      {inCat.length} {t(ui.entries, lang)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </FadeIn>
    </section>
  );
}
