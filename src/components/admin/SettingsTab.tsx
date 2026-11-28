"use client";

import { useCallback, useEffect, useState } from "react";
import { site as defaults } from "@/content/site";
import { browserClient } from "@/lib/supabase";
import type { Localized, SiteSettings } from "@/lib/types";
import { Field, LocalizedInput, LocalizedListField, PhotoField } from "./fields";
import { errorText, refreshSite } from "./lib";
import type { Notify } from "./AdminApp";

/** About-page paragraphs are edited as one text per language (blank line = new paragraph). */
function joinParas(list: Localized[]): Localized {
  return { en: list.map((p) => p.en).join("\n\n"), zh: list.map((p) => p.zh).join("\n\n") };
}
function splitParas(l: Localized): Localized[] {
  const en = l.en.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const zh = l.zh.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  return Array.from({ length: Math.max(en.length, zh.length) }, (_, i) => ({ en: en[i] ?? "", zh: zh[i] ?? "" }));
}

export function SettingsTab({ notify }: { notify: Notify }) {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [about, setAbout] = useState<Localized>({ en: "", zh: "" });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await browserClient().from("site_settings").select("data").eq("id", 1).maybeSingle();
    if (error) return notify(errorText(error), "error");
    const merged = { ...defaults, ...((data?.data as Partial<SiteSettings>) ?? {}) };
    setS(merged);
    setAbout(joinParas(merged.aboutIntro));
    setDirty(false);
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  if (!s) return <p className="muted">载入中…</p>;

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => {
    setS({ ...s, [k]: v });
    setDirty(true);
  };

  const save = async () => {
    const url = s.instagramUrl.trim();
    if (url && !/^https:\/\/(www\.)?instagram\.com\//.test(url))
      return notify("Instagram 链接要像这样：https://www.instagram.com/你的账号/", "error");
    setSaving(true);
    const data: SiteSettings = { ...s, instagramUrl: url, aboutIntro: splitParas(about) };
    const { error } = await browserClient().from("site_settings").upsert({ id: 1, data });
    setSaving(false);
    if (error) return notify(errorText(error), "error");
    await refreshSite();
    setDirty(false);
    notify("首页和「关于我」已更新 ♡", "ok");
  };

  return (
    <section>
      <div className="head">
        <h1>首页 & 关于我</h1>
      </div>
      <div className="form">
        <h2 className="sub">首页</h2>
        <PhotoField
          label="首页主照片"
          hint="放在大标题中间的拍立得照片，竖图最好看"
          folder="site"
          value={s.heroPhoto}
          onChange={(v) => set("heroPhoto", v)}
        />
        <LocalizedInput label="首页简短介绍" hint="两三句就好" value={s.homeIntro} onChange={(v) => set("homeIntro", v)} multiline rows={3} />

        <h2 className="sub">关于我</h2>
        <PhotoField label="人像照片" folder="site" value={s.portrait} onChange={(v) => set("portrait", v)} />
        <LocalizedInput
          label="自我介绍"
          hint="空一行 = 新的一段"
          value={about}
          onChange={(v) => {
            setAbout(v);
            setDirty(true);
          }}
          multiline
          rows={8}
        />
        <LocalizedListField label="我喜欢的事" value={s.interests} onChange={(v) => set("interests", v)} addLabel="加一个兴趣" />
        <LocalizedListField label="想去的地方" value={s.placesOnMyList} onChange={(v) => set("placesOnMyList", v)} addLabel="加一个地方" />

        <h2 className="sub">社交链接</h2>
        <Field label="Instagram 链接" hint="不填的话，网站上就不显示 Instagram">
          <input
            className="input"
            type="url"
            placeholder="https://www.instagram.com/你的账号/"
            value={s.instagramUrl}
            onChange={(e) => set("instagramUrl", e.target.value)}
          />
        </Field>
      </div>
      <div className="savebar">
        <span className="muted small">{dirty ? "有还没保存的修改" : "全部已保存"}</span>
        <div className="savebar__btns">
          <button type="button" className="btn btn--ink" onClick={save} disabled={!dirty || saving}>
            {saving ? "保存中…" : "保存修改"}
          </button>
        </div>
      </div>
    </section>
  );
}
