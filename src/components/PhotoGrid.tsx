"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate, t, ui, type Lang } from "@/lib/i18n";
import type { Localized, Photo } from "@/lib/types";
import { PhotoBox } from "./PhotoBox";

export type GridPhoto = Photo & { caption?: Localized; date?: string };

/**
 * A masonry photo grid; clicking a photo opens a lightbox.
 * Keyboard: ← → to move, Esc to close. Touch: swipe left / right.
 */
export function PhotoGrid({
  photos,
  lang,
  variant = "masonry",
}: {
  photos: GridPhoto[];
  lang: Lang;
  variant?: "masonry" | "story";
}) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const touchX = useRef<number | null>(null);

  const open = (i: number, el: HTMLButtonElement) => {
    returnFocus.current = el;
    setIndex(i);
  };
  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (index !== null && !dlg.open) {
      dlg.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (index === null && dlg.open) {
      dlg.close();
    }
  }, [index]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClose = () => {
      setIndex(null);
      document.documentElement.style.overflow = "";
      returnFocus.current?.focus();
    };
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  const current = index === null ? null : photos[index];

  return (
    <>
      <ul className={`grid grid--${variant}`}>
        {photos.map((p, i) => (
          <li key={i}>
            <button
              type="button"
              className="grid__btn"
              onClick={(e) => open(i, e.currentTarget)}
              aria-label={`${t(ui.openPhoto, lang)}: ${t(p.alt, lang)}`}
            >
              <PhotoBox
                photo={p}
                lang={lang}
                sizes={variant === "story" ? "(max-width: 700px) 90vw, 45vw" : "(max-width: 700px) 45vw, 30vw"}
              />
            </button>
            {(p.caption || p.date) && variant === "masonry" && (
              <p className="grid__caption">
                {p.caption && t(p.caption, lang)}
                {p.date && <time dateTime={p.date}> {formatDate(p.date, lang, "short")}</time>}
              </p>
            )}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={t(ui.photos, lang)}
        onClick={(e) => e.target === e.currentTarget && close()}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {current && (
          <figure className="lightbox__figure">
            <div className="lightbox__img" style={{ aspectRatio: String(current.ratio) }}>
              {current.src ? (
                <Image src={current.src} alt={t(current.alt, lang)} fill sizes="90vw" style={{ objectFit: "contain" }} />
              ) : (
                <PhotoBox photo={current} lang={lang} sizes="90vw" />
              )}
            </div>
            <figcaption className="lightbox__caption">
              <span>{current.caption ? t(current.caption, lang) : t(current.alt, lang)}</span>
              <span className="meta">
                {index! + 1} / {photos.length}
              </span>
            </figcaption>
          </figure>
        )}
        <button type="button" className="lightbox__close" onClick={close}>
          {t(ui.close, lang)} ✕
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => step(-1)} aria-label={t(ui.prevPhoto, lang)}>
              ←
            </button>
            <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => step(1)} aria-label={t(ui.nextPhoto, lang)}>
              →
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
