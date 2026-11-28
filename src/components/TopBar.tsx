"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { href, neutralPath, t, ui, type Lang } from "@/lib/i18n";
import { Badge } from "./Badge";

const items = [
  { key: "home", path: "/" },
  { key: "about", path: "/about" },
  { key: "diary", path: "/diary" },
  { key: "lifestyle", path: "/lifestyle" },
  { key: "gallery", path: "/gallery" },
] as const;

/** Floating round buttons + full-screen slanted menu. */
export function TopBar({ lang, instagramUrl }: { lang: Lang; instagramUrl: string }) {
  const pathname = usePathname();
  const current = neutralPath(pathname);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const other: Lang = lang === "en" ? "zh" : "en";

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (path: string) =>
    path === "/" ? current === "/" : current === path || current.startsWith(`${path}/`);

  const rememberLang = () => {
    document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <>
      <div className="topbar">
        <button
          ref={menuBtn}
          type="button"
          className={`pill ${open ? "pill--wide" : "pill--round"}`}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? t(ui.close, lang) : t(ui.menu, lang)}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <>
              <span aria-hidden="true">✕</span> {t(ui.close, lang)}
            </>
          ) : (
            <span className="burger" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </button>

        <Link href={href(lang, "/")} className="pill pill--round pill--brand" aria-label="KYLIE. home">
          K.
        </Link>

        <div className="topbar__right">
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill pill--round"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <circle cx="17.5" cy="6.5" r="1.3" fill="currentColor" />
              </svg>
            </a>
          )}
          <Link
            href={href(other, current)}
            className="pill pill--wide"
            hrefLang={other === "zh" ? "zh-CN" : "en"}
            aria-label={t(ui.switchLabel, lang)}
            onClick={rememberLang}
          >
            {t(ui.switchTo, lang)}
          </Link>
        </div>
      </div>

      <div id="menu" className={`menu ${open ? "menu--open" : ""}`} aria-hidden={!open} inert={!open}>
        <nav className="menu__panel" aria-label="main">
          <ul>
            {items.map((it, i) => (
              <li key={it.key} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : "0s" }}>
                <Link
                  ref={i === 0 ? firstLink : undefined}
                  href={href(lang, it.path)}
                  aria-current={isActive(it.path) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {t(ui.nav[it.key], lang)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__side" aria-hidden="true">
          <Badge />
          <p className="menu__note">{t(ui.welcome, lang)}</p>
          <p className="display menu__big">
            Hello,
            <br />
            it&apos;s Kylie!
          </p>
        </div>
      </div>
    </>
  );
}
