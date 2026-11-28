import { t, ui, type Lang } from "@/lib/i18n";

export function Footer({ lang, instagramUrl }: { lang: Lang; instagramUrl: string }) {
  return (
    <footer className="footer">
      <p className="footer__note">{t(ui.welcome, lang)}</p>
      <div className="footer__row">
        {instagramUrl ? (
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
            instagram ↗
          </a>
        ) : (
          <span />
        )}
        <span>© {new Date().getFullYear()} KYLIE.</span>
      </div>
    </footer>
  );
}
