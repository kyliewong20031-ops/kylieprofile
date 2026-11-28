"use client";

import { useCallback, useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase";
import type { Localized, Photo } from "@/lib/types";
import { Thumb, UploadZone } from "./fields";
import { emptyL, errorText, move, refreshSite } from "./lib";
import type { Notify } from "./AdminApp";

type Item = { id: string; photo: Photo; caption: Localized; date: string | null; position: number };

export function GalleryTab({ notify }: { notify: Notify }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await browserClient().from("gallery_items").select("*").order("position");
    if (error) return notify(errorText(error), "error");
    setItems(data as Item[]);
    setRemoved([]);
    setDirty(false);
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const update = (next: Item[]) => {
    setItems(next);
    setDirty(true);
  };

  const addPhotos = async (photos: Photo[]) => {
    const start = items?.length ?? 0;
    const rows = photos.map((photo, i) => ({ photo, caption: emptyL(), position: start + i }));
    const { data, error } = await browserClient().from("gallery_items").insert(rows).select();
    if (error) return notify(errorText(error), "error");
    setItems([...(items ?? []), ...(data as Item[])]);
    await refreshSite();
    notify(`已加入 ${photos.length} 张照片 ♡`, "ok");
  };

  const save = async () => {
    if (!items) return;
    setSaving(true);
    const sb = browserClient();
    if (removed.length) {
      const { error } = await sb.from("gallery_items").delete().in("id", removed);
      if (error) {
        setSaving(false);
        return notify(errorText(error), "error");
      }
    }
    const { error } = await sb
      .from("gallery_items")
      .upsert(items.map((it, i) => ({ id: it.id, photo: it.photo, caption: it.caption, date: it.date || null, position: i })));
    setSaving(false);
    if (error) return notify(errorText(error), "error");
    await refreshSite();
    setRemoved([]);
    setDirty(false);
    notify("相册已更新 ♡", "ok");
  };

  return (
    <section>
      <div className="head">
        <h1>相册</h1>
      </div>
      <UploadZone folder="gallery" multiple label="上传照片到相册" onUploaded={addPhotos} />
      {!items ? (
        <p className="muted">载入中…</p>
      ) : (
        <>
          <p className="muted small">拖动卡片可以调整顺序。改完说明或顺序后，记得按下面的「保存修改」。</p>
          <ul className="gal">
            {items.map((it, i) => (
              <li
                key={it.id}
                className={`gal__item ${drag === i ? "is-dragging" : ""}`}
                draggable
                onDragStart={() => setDrag(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (drag !== null) update(move(items, drag, i));
                  setDrag(null);
                }}
                onDragEnd={() => setDrag(null)}
              >
                <Thumb photo={it.photo} />
                <input
                  className="input"
                  placeholder="说明 EN"
                  value={it.caption?.en ?? ""}
                  onChange={(e) => update(items.map((x, j) => (j === i ? { ...x, caption: { ...x.caption, en: e.target.value } } : x)))}
                />
                <input
                  className="input"
                  placeholder="说明 中文"
                  value={it.caption?.zh ?? ""}
                  onChange={(e) => update(items.map((x, j) => (j === i ? { ...x, caption: { ...x.caption, zh: e.target.value } } : x)))}
                />
                <input
                  type="date"
                  className="input"
                  aria-label="日期（可以不填）"
                  value={it.date ?? ""}
                  onChange={(e) => update(items.map((x, j) => (j === i ? { ...x, date: e.target.value || null } : x)))}
                />
                <div className="plist__tools">
                  <button type="button" aria-label="往前" disabled={i === 0} onClick={() => update(move(items, i, i - 1))}>
                    ←
                  </button>
                  <button type="button" aria-label="往后" disabled={i === items.length - 1} onClick={() => update(move(items, i, i + 1))}>
                    →
                  </button>
                  <button
                    type="button"
                    aria-label="删除"
                    className="danger"
                    onClick={() => {
                      setRemoved((r) => [...r, it.id]);
                      update(items.filter((_, j) => j !== i));
                    }}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="savebar">
        <span className="muted small">{dirty ? "有还没保存的修改" : "全部已保存"}</span>
        <div className="savebar__btns">
          {dirty && (
            <button type="button" className="btn btn--ghost" onClick={load} disabled={saving}>
              取消修改
            </button>
          )}
          <button type="button" className="btn btn--ink" onClick={save} disabled={!dirty || saving}>
            {saving ? "保存中…" : "保存修改"}
          </button>
        </div>
      </div>
    </section>
  );
}
