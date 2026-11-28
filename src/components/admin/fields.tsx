"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Localized, Photo } from "@/lib/types";
import { emptyL, errorText, move, uploadPhoto } from "./lib";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="f">
      <div className="f__label">
        {label}
        {hint && <span className="f__hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/** One text in English + Chinese, side by side. */
export function LocalizedInput({
  label,
  hint,
  value,
  onChange,
  multiline,
  rows = 6,
}: {
  label: string;
  hint?: string;
  value: Localized | undefined;
  onChange: (v: Localized) => void;
  multiline?: boolean;
  rows?: number;
}) {
  const v = value ?? emptyL();
  const Tag = multiline ? "textarea" : "input";
  return (
    <Field label={label} hint={hint}>
      <div className="pair">
        {(["en", "zh"] as const).map((k) => (
          <label key={k} className="pair__item">
            <span className="pair__lang">{k === "en" ? "EN" : "中文"}</span>
            <Tag
              className="input"
              value={v[k]}
              rows={multiline ? rows : undefined}
              onChange={(e) => onChange({ ...v, [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </Field>
  );
}

function Thumb({ photo }: { photo: Photo }) {
  return photo.src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo.src} alt="" className="thumb__img" style={{ aspectRatio: String(photo.ratio) }} />
  ) : (
    <div className={`thumb__ph thumb__ph--${photo.tone ?? "ivory"}`} style={{ aspectRatio: String(photo.ratio) }}>
      占位
    </div>
  );
}

/** Upload button that accepts one or many images (also drag & drop). */
export function UploadZone({
  folder,
  multiple,
  onUploaded,
  label,
}: {
  folder: string;
  multiple?: boolean;
  onUploaded: (photos: Photo[]) => void;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);

  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    setErr("");
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const done: Photo[] = [];
    try {
      for (const [i, f] of list.entries()) {
        setBusy(`上传中 ${i + 1} / ${list.length}…`);
        done.push(await uploadPhoto(f, folder));
      }
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy("");
      if (done.length) onUploaded(done);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div
      className={`drop ${over ? "drop--over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handle(e.dataTransfer.files);
      }}
    >
      <button type="button" className="btn" disabled={!!busy} onClick={() => input.current?.click()}>
        {busy || label}
      </button>
      <span className="drop__hint">{multiple ? "或者把照片拖到这里（可以一次选多张）" : "或者把照片拖到这里"}</span>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        hidden
        onChange={(e) => handle(e.target.files)}
      />
      {err && <p className="err">{err}</p>}
    </div>
  );
}

/** A single photo with replace button and optional description. */
export function PhotoField({
  label,
  hint,
  folder,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  folder: string;
  value: Photo;
  onChange: (p: Photo) => void;
}) {
  return (
    <Field label={label} hint={hint}>
      <div className="single">
        <div className="single__thumb">
          <Thumb photo={value} />
        </div>
        <div className="single__side">
          <UploadZone
            folder={folder}
            label={value.src ? "换一张照片" : "上传照片"}
            onUploaded={([p]) => onChange({ ...p, alt: value.alt?.en || value.alt?.zh ? value.alt : p.alt })}
          />
          <LocalizedInput
            label="照片描述"
            hint="给看不到图片的人读的，例如「在咖啡馆的窗边」"
            value={value.alt}
            onChange={(alt) => onChange({ ...value, alt })}
          />
        </div>
      </div>
    </Field>
  );
}

/** Several photos: upload, drag to reorder, remove. */
export function PhotoListField({
  label,
  folder,
  value,
  onChange,
}: {
  label: string;
  folder: string;
  value: Photo[];
  onChange: (p: Photo[]) => void;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  return (
    <Field label={label} hint="拖动照片可以调整顺序">
      {value.length > 0 && (
        <ul className="plist">
          {value.map((p, i) => (
            <li
              key={(p.src ?? "") + i}
              className={`plist__item ${drag === i ? "is-dragging" : ""}`}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (drag !== null) onChange(move(value, drag, i));
                setDrag(null);
              }}
              onDragEnd={() => setDrag(null)}
            >
              <Thumb photo={p} />
              <div className="plist__tools">
                <button type="button" aria-label="往前" onClick={() => onChange(move(value, i, i - 1))} disabled={i === 0}>
                  ←
                </button>
                <button
                  type="button"
                  aria-label="往后"
                  onClick={() => onChange(move(value, i, i + 1))}
                  disabled={i === value.length - 1}
                >
                  →
                </button>
                <button
                  type="button"
                  aria-label="删除这张"
                  className="danger"
                  onClick={() => onChange(value.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <UploadZone folder={folder} multiple label="添加照片" onUploaded={(ps) => onChange([...value, ...ps])} />
    </Field>
  );
}

/** A list of short bilingual items (interests, places…). */
export function LocalizedListField({
  label,
  hint,
  value,
  onChange,
  addLabel,
}: {
  label: string;
  hint?: string;
  value: Localized[];
  onChange: (v: Localized[]) => void;
  addLabel: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <ul className="llist">
        {value.map((item, i) => (
          <li key={i} className="llist__row">
            <input
              className="input"
              placeholder="EN"
              value={item.en}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))}
            />
            <input
              className="input"
              placeholder="中文"
              value={item.zh}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, zh: e.target.value } : x)))}
            />
            <button type="button" className="icon danger" aria-label="删除" onClick={() => onChange(value.filter((_, j) => j !== i))}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn--ghost" onClick={() => onChange([...value, emptyL()])}>
        + {addLabel}
      </button>
    </Field>
  );
}

export { Thumb };
