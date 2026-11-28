import Link from "next/link";
import { ui } from "@/lib/i18n";

// not-found can't read params, so it shows both languages.
export default function NotFound() {
  return (
    <section className="section section--narrow notfound">
      <p className="eyebrow">404</p>
      <h1 className="page-title">{ui.notFound.en}</h1>
      <p className="page-sub">{ui.notFound.zh}</p>
      <Link href="/" className="more">
        {ui.goHome.en} · {ui.goHome.zh} →
      </Link>
    </section>
  );
}
