"use client";

import { useCallback, useEffect, useState } from "react";
import { lovingLabel } from "@/lib/i18n";
import { browserClient } from "@/lib/supabase";
import type { Localized, LovingKind } from "@/lib/types";
import { emptyL, errorText, move, refreshSite } from "./lib";
import type { Notify } from "./AdminApp";

type Item = { id?: string; kind: LovingKind; name: Localized; note: Localized | null };
const kinds = Object.keys(lovingLabel) as LovingKind[];

export function LovingTab({ notify }: { notify: Notify }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await browserClient().from("loving_items").select("*").order("position");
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
  const patch = (i: number, p: Partial<Item>) => update(items!.map((x, j) => (j === i ? { ...x, ...p } : x)));

  const save = async () => {
    if (!items) return;
    setSaving(true);
    const sb = browserClient();
    if (removed.length) {
      const { error } = await sb.from("loving_items").delete().in("id", removed);
      if (error) {
        setSaving(false);
        return notify(errorText(error), "error");
      }
    }
    const rows = items.map((it, i) => ({
      ...(it.id ? { id: it.id } : {}),
      kind: it.kind,
      name: it.name,
      note: it.note && (it.note.en || it.note.zh) ? it.note : null,
      position: i,
    }));
    const existing = rows.filter((r) => "id" in r);
    const fresh = rows.filter((r) => !("id" in r));
    const a = existing.length ? await sb.from("loving_items").upsert(existing) : { error: null };
    const b = fresh.length ? await sb.from("loving_items").insert(fresh) : { error: null };
    setSaving(false);
    if (a.error || b.error) return notify(errorText(a.error || b.error), "error");
    await refreshSite();
    notify("「最近喜欢」已更新 ♡", "ok");
    load();
  };

  return (
    <section>
      <div className="head">
        <h1>最近喜欢</h1>
        <button
          type="button"
          className="btn btn--ink"
          onClick={() => update([...(items ?? []), { kind: "music", name: emptyL(), note: null }])}
        >
          + 新增一项
        </button>
      </div>
      <p className="muted small">会显示在首页和「关于我」页。只是自己的小清单，不放购买链接。</p>
      {!items ? (
        <p className="muted">载入中…</p>
      ) : (
        <ul className="loves">
          {items.map((it, i) => (
            <li key={it.id ?? `new-${i}`} className="loves__row">
              <select className="input" value={it.kind} onChange={(e) => patch(i, { kind: e.target.value as LovingKind })} aria-label="类型">
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {lovingLabel[k].zh}
                  </option>
                ))}
              </select>
              <input className="input" placeholder="名称 EN" value={it.name.en} onChange={(e) => patch(i, { name: { ...it.name, en: e.target.value } })} />
              <input className="input" placeholder="名称 中文" value={it.name.zh} onChange={(e) => patch(i, { name: { ...it.name, zh: e.target.value } })} />
              <input
                className="input"
                placeholder="一句话备注 EN（可不填）"
                value={it.note?.en ?? ""}
                onChange={(e) => patch(i, { note: { ...(it.note ?? emptyL()), en: e.target.value } })}
              />
              <input
                className="input"
                placeholder="一句话备注 中文（可不填）"
                value={it.note?.zh ?? ""}
                onChange={(e) => patch(i, { note: { ...(it.note ?? emptyL()), zh: e.target.value } })}
              />
              <div className="plist__tools">
                <button type="button" aria-label="往上" disabled={i === 0} onClick={() => update(move(items, i, i - 1))}>
                  ↑
                </button>
                <button type="button" aria-label="往下" disabled={i === items.length - 1} onClick={() => update(move(items, i, i + 1))}>
                  ↓
                </button>
                <button
                  type="button"
                  aria-label="删除"
                  className="danger"
                  onClick={() => {
                    if (it.id) setRemoved((r) => [...r, it.id!]);
                    update(items.filter((_, j) => j !== i));
                  }}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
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
