import { PhotoGrid } from "@/components/PhotoGrid";
import { getGallery } from "@/lib/content";
import { t, ui, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return pageMeta(lang, "/gallery", t(ui.galleryTitle, lang), t(ui.gallerySub, lang));
}

export default async function Gallery({ params }: Props) {
  const { lang } = await params;
  const photos = await getGallery();

  return (
    <section className="section">
      <header className="page-head">
        <p className="eyebrow">{t(ui.nav.gallery, lang)}</p>
        <h1 className="page-title">{t(ui.galleryTitle, lang)}</h1>
        <p className="page-sub">{t(ui.gallerySub, lang)}</p>
      </header>
      <PhotoGrid photos={photos} lang={lang} />
    </section>
  );
}
