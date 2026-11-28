"use client";

import { useCallback, useEffect, useState } from "react";
import { diaryTypeLabel, formatDate, lifestyleLabel } from "@/lib/i18n";
import { browserClient } from "@/lib/supabase";
import { DIARY_TYPES, LIFESTYLE_CATEGORIES, type DiaryEntry, type Localized } from "@/lib/types";
import { Field, LocalizedInput, PhotoField, PhotoListField, Thumb } from "./fields";
import { emptyL, errorText, refreshSite, slugify } from "./lib";
import type { Notify } from "./AdminApp";

type Row = DiaryEntry & { id?: string; published: boolean };

const today = () => new Date().toISOString().slice(0, 10);

const blank = (): Row => ({
  slug: "",
  date: today(),
  type: "daily",
  lifestyle: [],
  title: emptyL(),
  excerpt: emptyL(),
  body: emptyL(),
  cover: { alt: emptyL(), ratio: 4 / 5, tone: "blush" },
  photos: [],
  published: false,
  placeholder: false,
});

const titleOf = (l: Localized) => l.zh || l.en || "（还没有标题）";

export function DiaryTab({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await browserClient()
      .from("diary_entries")
      .select("*")
      .order("date", { ascending: false });
    if (error) return notify(errorText(error), "error");
    setRows(data as Row[]);
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  if (editing)
    return (
      <DiaryEditor
        initial={editing}
        notify={notify}
        onClose={() => {
          setEditing(null);
          load();
        }}
      />
    );

  return (
    <section>
      <div className="head">
        <h1>日记</h1>
        <button type="button" className="btn btn--ink" onClick={() => setEditing(blank())}>
          + 写新日记
        </button>
      </div>
      {!rows ? (
        <p className="muted">载入中…</p>
      ) : rows.length === 0 ? (
        <p className="muted">还没有日记，点右上角开始写第一篇吧。</p>
      ) : (
        <ul className="dlist">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" className="dlist__row" onClick={() => setEditing(r)}>
                <span className="dlist__thumb">
                  <Thumb photo={{ ...r.cover, ratio: 1 }} />
                </span>
                <span className="dlist__main">
                  <span className="dlist__title">{titleOf(r.title)}</span>
                  <span className="muted small">
                    {formatDate(r.date, "zh")} · {diaryTypeLabel[r.type].zh}
                    {r.placeholder && " · 示例"}
                  </span>
                </span>
                <span className={`status ${r.published ? "status--on" : ""}`}>{r.published ? "已发布" : "草稿"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DiaryEditor({ initial, notify, onClose }: { initial: Row; notify: Notify; onClose: () => void }) {
  const [d, setD] = useState<Row>(initial);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const set = <K extends keyof Row>(k: K, v: Row[K]) => setD((x) => ({ ...x, [k]: v }));

  const setTitle = (title: Localized) => {
    setD((x) => ({
      ...x,
      title,
      slug: slugTouched ? x.slug : slugify(title.en) || x.slug,
    }));
  };

  const save = async (publish?: boolean) => {
    const next = { ...d, published: publish ?? d.published };
    if (!next.title.en.trim() && !next.title.zh.trim()) return notify("请先写一个标题", "error");
    const slug = next.slug || slugify(next.title.en) || `entry-${next.date.replace(/-/g, "")}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
      return notify("网址名称只能用小写英文字母、数字和 -，例如 weekend-in-seoul", "error");

    setSaving(true);
    const { id, ...rest } = next;
    const payload = {
      slug,
      date: rest.date,
      type: rest.type,
      lifestyle: rest.lifestyle,
      title: rest.title,
      excerpt: rest.excerpt,
      body: rest.body,
      cover: rest.cover,
      photos: rest.photos,
      published: rest.published,
      placeholder: rest.placeholder ?? false,
    };
    const sb = browserClient();
    const res = id
      ? await sb.from("diary_entries").update(payload).eq("id", id).select().single()
      : await sb.from("diary_entries").insert(payload).select().single();
    setSaving(false);
    if (res.error) {
      const dup = res.error.code === "23505";
      return notify(dup ? "这个网址名称已经被另一篇日记用了，请换一个" : errorText(res.error), "error");
    }
    setD(res.data as Row);
    setSlugTouched(true);
    await refreshSite();
    notify(payload.published ? "已发布，网站已更新 ♡" : "草稿已保存", "ok");
  };

  const remove = async () => {
    if (!d.id) return onClose();
    if (!confirm(`确定要删除「${titleOf(d.title)}」吗？删除后不能恢复。`)) return;
    const { error } = await browserClient().from("diary_entries").delete().eq("id", d.id);
    if (error) return notify(errorText(error), "error");
    await refreshSite();
    notify("已删除", "ok");
    onClose();
  };

  const folder = `diary/${d.slug || "new"}`;

  return (
    <section>
      <div className="head">
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          ← 返回日记列表
        </button>
        <div className="head__actions">
          <button type="button" className="btn btn--ghost" onClick={() => setPreview((v) => !v)}>
            {preview ? "继续编辑" : "预览"}
          </button>
          {d.published && d.slug && (
            <a className="btn btn--ghost" href={`/diary/${d.slug}`} target="_blank" rel="noopener noreferrer">
              在网站上看 ↗
            </a>
          )}
        </div>
      </div>

      {preview ? (
        <Preview d={d} />
      ) : (
        <div className="form">
          <LocalizedInput label="标题" value={d.title} onChange={setTitle} />
          <div className="grid2">
            <Field label="日期">
              <input type="date" className="input" value={d.date} onChange={(e) => set("date", e.target.value)} />
            </Field>
            <Field label="日记类型">
              <select className="input" value={d.type} onChange={(e) => set("type", e.target.value as Row["type"])}>
                {DIARY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {diaryTypeLabel[t].zh}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="生活分类" hint="可以选多个，会出现在 Lifestyle 页">
            <div className="checks">
              {LIFESTYLE_CATEGORIES.map((c) => (
                <label key={c} className={`check ${d.lifestyle.includes(c) ? "is-on" : ""}`}>
                  <input
                    type="checkbox"
                    checked={d.lifestyle.includes(c)}
                    onChange={(e) =>
                      set("lifestyle", e.target.checked ? [...d.lifestyle, c] : d.lifestyle.filter((x) => x !== c))
                    }
                  />
                  {lifestyleLabel[c].zh}
                </label>
              ))}
            </div>
          </Field>
          <LocalizedInput label="简介" hint="一两句，显示在日记列表里" value={d.excerpt} onChange={(v) => set("excerpt", v)} multiline rows={2} />
          <LocalizedInput
            label="正文"
            hint="空一行 = 新的一段。只写一种语言也可以，另一边会自动显示这一种。"
            value={d.body}
            onChange={(v) => set("body", v)}
            multiline
            rows={12}
          />
          <PhotoField label="封面照片" folder={folder} value={d.cover} onChange={(v) => set("cover", v)} />
          <PhotoListField label="更多照片" folder={folder} value={d.photos} onChange={(v) => set("photos", v)} />
          <Field label="网址名称" hint={`日记的网址会是 /diary/${d.slug || "…"}`}>
            <input
              className="input"
              value={d.slug}
              placeholder="例如 weekend-in-seoul"
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"));
              }}
            />
          </Field>
          {d.placeholder && (
            <label className="check is-on">
              <input type="checkbox" checked={!!d.placeholder} onChange={(e) => set("placeholder", e.target.checked)} />
              这是示例内容（显示「示例」标签）。写好真的内容后取消勾选。
            </label>
          )}
        </div>
      )}

      <div className="savebar">
        <span className={`status ${d.published ? "status--on" : ""}`}>{d.published ? "已发布" : "草稿"}</span>
        <div className="savebar__btns">
          {d.id && (
            <button type="button" className="btn btn--ghost danger" onClick={remove} disabled={saving}>
              删除
            </button>
          )}
          {d.published ? (
            <>
              <button type="button" className="btn btn--ghost" onClick={() => save(false)} disabled={saving}>
                改回草稿
              </button>
              <button type="button" className="btn btn--ink" onClick={() => save()} disabled={saving}>
                {saving ? "保存中…" : "保存并更新"}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--ghost" onClick={() => save(false)} disabled={saving}>
                {saving ? "保存中…" : "存草稿"}
              </button>
              <button type="button" className="btn btn--ink" onClick={() => save(true)} disabled={saving}>
                发布
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Preview({ d }: { d: Row }) {
  const [lang, setLang] = useState<"en" | "zh">("zh");
  const pick = (l: Localized) => l[lang] || l[lang === "en" ? "zh" : "en"];
  return (
    <div className="preview">
      <div className="preview__switch">
        {(["zh", "en"] as const).map((l) => (
          <button key={l} type="button" className={`btn btn--ghost ${lang === l ? "is-on" : ""}`} onClick={() => setLang(l)}>
            {l === "zh" ? "中文" : "EN"}
          </button>
        ))}
      </div>
      <p className="muted small">
        {formatDate(d.date, lang)} · {diaryTypeLabel[d.type][lang]}
      </p>
      <h2 className="preview__title">{pick(d.title) || "（还没有标题）"}</h2>
      <p className="muted">{pick(d.excerpt)}</p>
      <div className="preview__cover">
        <Thumb photo={d.cover} />
      </div>
      {pick(d.body)
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      <div className="preview__photos">
        {d.photos.map((p, i) => (
          <Thumb key={i} photo={p} />
        ))}
      </div>
    </div>
  );
}
