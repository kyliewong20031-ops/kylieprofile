import Link from "next/link";
import { href, t, ui, type Lang } from "@/lib/i18n";

/** Dark closing block with a big call-to-action, on every page. */
export function Footer({ lang, instagramUrl }: { lang: Lang; instagramUrl: string }) {
  return (
    <footer className="footer">
      <p className="display footer__big">
        {t(ui.endLine, lang)}
        <br />
        {instagramUrl ? (
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="footer__cta">
            {t(ui.sayHi, lang)} ↗
          </a>
        ) : (
          <Link href={href(lang, "/diary")} className="footer__cta">
            {t(ui.readDiary, lang)} →
          </Link>
        )}
      </p>
      <p className="footer__small">
        {t(ui.welcome, lang)}
        <br />© {new Date().getFullYear()} KYLIE.
      </p>
    </footer>
  );
}
