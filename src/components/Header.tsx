"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { href, neutralPath, t, ui, type Lang } from "@/lib/i18n";

const items = [
  { key: "home", path: "/" },
  { key: "about", path: "/about" },
  { key: "diary", path: "/diary" },
  { key: "lifestyle", path: "/lifestyle" },
  { key: "gallery", path: "/gallery" },
] as const;

export function Header({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const current = neutralPath(pathname);
  const [open, setOpen] = useState(false);
  const other: Lang = lang === "en" ? "zh" : "en";

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (path: string) =>
    path === "/" ? current === "/" : current === path || current.startsWith(`${path}/`);

  const rememberLang = () => {
    document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <header className="header">
      <div className="header__inner">
        <Link href={href(lang, "/")} className="logo">
          KYLIE.
        </Link>

        <button
          type="button"
          className="header__toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? t(ui.close, lang) : t(ui.menu, lang)}
        </button>

        <nav id="site-nav" className={`nav ${open ? "nav--open" : ""}`} aria-label="main">
          <ul>
            {items.map((it) => (
              <li key={it.key}>
                <Link
                  href={href(lang, it.path)}
                  aria-current={isActive(it.path) ? "page" : undefined}
                >
                  {t(ui.nav[it.key], lang)}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={href(other, current)}
            className="lang-switch"
            hrefLang={other === "zh" ? "zh-CN" : "en"}
            aria-label={t(ui.switchLabel, lang)}
            onClick={rememberLang}
          >
            <span className={lang === "en" ? "is-on" : ""}>EN</span>
            <span aria-hidden="true"> / </span>
            <span className={lang === "zh" ? "is-on" : ""}>中</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
