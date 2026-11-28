import Image from "next/image";
import { t, ui, type Lang } from "@/lib/i18n";
import type { Photo } from "@/lib/types";

type Props = {
  photo: Photo;
  lang: Lang;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Shows a photo at its aspect ratio, or a soft placeholder block when no src is set. */
export function PhotoBox({ photo, lang, sizes, priority, className = "" }: Props) {
  const tone = photo.tone ?? "ivory";
  return (
    <div
      className={`photo photo--${tone} ${className}`}
      style={{ aspectRatio: String(photo.ratio) }}
    >
      {photo.src ? (
        <Image
          src={photo.src}
          alt={t(photo.alt, lang)}
          fill
          sizes={sizes}
          priority={priority}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <span className="photo__placeholder" role="img" aria-label={t(photo.alt, lang)}>
          {t(ui.photoPlaceholder, lang)}
        </span>
      )}
    </div>
  );
}
