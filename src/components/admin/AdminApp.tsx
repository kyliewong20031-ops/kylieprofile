"use client";

import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { browserClient } from "@/lib/supabase";
import { DiaryTab } from "./DiaryTab";
import { GalleryTab } from "./GalleryTab";
import { errorText } from "./lib";
import { LovingTab } from "./LovingTab";
import { SettingsTab } from "./SettingsTab";

export type Notify = (msg: string, kind?: "ok" | "error") => void;

const tabs = [
  { id: "diary", label: "日记", icon: "✎" },
  { id: "gallery", label: "相册", icon: "▦" },
  { id: "loving", label: "最近喜欢", icon: "♡" },
  { id: "settings", label: "首页 & 关于我", icon: "◎" },
] as const;
type TabId = (typeof tabs)[number]["id"];

export function AdminApp() {
  const sb = browserClient();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [tab, setTab] = useState<TabId>("diary");
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "error" } | null>(null);

  const timer = useRef<number | undefined>(undefined);
  const notify: Notify = useCallback((msg, kind = "ok") => {
    setToast({ msg, kind });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), kind === "error" ? 7000 : 3500);
  }, []);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      setSession(s);
    });
    const fromHash = window.location.hash.slice(1) as TabId;
    if (tabs.some((t) => t.id === fromHash)) setTab(fromHash);
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      return;
    }
    sb.rpc("am_i_admin").then(({ data }) => setIsAdmin(data === true));
  }, [session, sb]);

  const go = (id: TabId) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
  };

  let body;
  if (session === undefined) body = <p className="muted center">载入中…</p>;
  else if (recovery && session) body = <NewPassword notify={notify} onDone={() => setRecovery(false)} />;
  else if (!session) body = <Login notify={notify} />;
  else if (isAdmin === null) body = <p className="muted center">检查权限中…</p>;
  else if (!isAdmin)
    body = (
      <div className="card center">
        <h1>这个账号没有编辑权限</h1>
        <p className="muted">请用网站管理员的邮箱登录。</p>
        <button type="button" className="btn btn--ink" onClick={() => sb.auth.signOut()}>
          退出登录
        </button>
      </div>
    );
  else
    body = (
      <div className="shell">
        <nav className="side" aria-label="后台">
          <p className="side__brand">
            KYLIE. <span>admin</span>
          </p>
          <ul>
            {tabs.map((t) => (
              <li key={t.id}>
                <button type="button" className={tab === t.id ? "is-on" : ""} aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
                  <span aria-hidden="true">{t.icon}</span> {t.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="side__foot">
            <a href="/" target="_blank" rel="noopener noreferrer">
              打开网站 ↗
            </a>
            <button type="button" onClick={() => sb.auth.signOut()}>
              退出登录
            </button>
          </div>
        </nav>
        <main className="main">
          {tab === "diary" && <DiaryTab notify={notify} />}
          {tab === "gallery" && <GalleryTab notify={notify} />}
          {tab === "loving" && <LovingTab notify={notify} />}
          {tab === "settings" && <SettingsTab notify={notify} />}
        </main>
      </div>
    );

  return (
    <>
      {body}
      <div className="toast-wrap" aria-live="polite">
        {toast && <div className={`toast toast--${toast.kind}`}>{toast.msg}</div>}
      </div>
    </>
  );
}

function Login({ notify }: { notify: Notify }) {
  const sb = browserClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [firstTime, setFirstTime] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) notify(error.message === "Invalid login credentials" ? "邮箱或密码不对" : errorText(error), "error");
  };

  const forgot = async () => {
    if (!email.trim()) return notify("先在上面填你的邮箱", "error");
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/admin` });
    if (error) return notify(errorText(error), "error");
    notify("重设密码的邮件已经寄出，请去邮箱看看", "ok");
  };

  if (firstTime) return <FirstTime notify={notify} onBack={() => setFirstTime(false)} />;

  return (
    <form className="card login" onSubmit={submit}>
      <p className="login__brand">KYLIE.</p>
      <h1>登录后台</h1>
      <label className="f">
        <span className="f__label">邮箱</span>
        <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="f">
        <span className="f__label">密码</span>
        <input
          className="input"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <button type="submit" className="btn btn--ink btn--block" disabled={busy}>
        {busy ? "登录中…" : "登录"}
      </button>
      <button type="button" className="linkbtn" onClick={forgot}>
        忘记密码？
      </button>
      <button type="button" className="linkbtn" onClick={() => setFirstTime(true)}>
        第一次使用？设定密码
      </button>
    </form>
  );
}

/** First-time setup: the owner chooses her own password (it goes straight from the browser to Supabase). */
function FirstTime({ notify, onBack }: { notify: Notify; onBack: () => void }) {
  const sb = browserClient();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return notify("密码至少 8 个字", "error");
    if (pw !== pw2) return notify("两次输入的密码不一样", "error");
    setBusy(true);
    const { data, error } = await sb.auth.signUp({
      email: email.trim(),
      password: pw,
      options: { emailRedirectTo: `${location.origin}/admin` },
    });
    setBusy(false);
    if (error) return notify(errorText(error), "error");
    if (data.session) return notify("密码设定好了，欢迎 ♡", "ok");
    // Supabase hides whether an account already exists: such a response has no identities.
    if (data.user && data.user.identities?.length === 0)
      return notify("这个邮箱已经有账号了，请直接登录，或者用「忘记密码」重设", "error");
    setSent(true);
  };

  if (sent)
    return (
      <div className="card login">
        <h1>快好了 ♡</h1>
        <p>
          确认邮件已经寄到 <b>{email.trim()}</b>。请打开邮件，点里面的确认链接。
        </p>
        <p className="muted small">
          点完之后，如果打开的页面显示错误也没关系，确认已经完成了。回到这里，用刚才设定的密码登录就可以。
        </p>
        <button type="button" className="btn btn--ink btn--block" onClick={onBack}>
          回到登录
        </button>
      </div>
    );

  return (
    <form className="card login" onSubmit={submit}>
      <p className="login__brand">KYLIE.</p>
      <h1>设定你的密码</h1>
      <p className="muted small">只有网站管理员的邮箱可以编辑网站。</p>
      <label className="f">
        <span className="f__label">邮箱</span>
        <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="f">
        <span className="f__label">密码（至少 8 个字）</span>
        <input className="input" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <label className="f">
        <span className="f__label">再输入一次密码</span>
        <input className="input" type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
      </label>
      <button type="submit" className="btn btn--ink btn--block" disabled={busy}>
        {busy ? "处理中…" : "设定密码"}
      </button>
      <button type="button" className="linkbtn" onClick={onBack}>
        ← 回到登录
      </button>
    </form>
  );
}

function NewPassword({ notify, onDone }: { notify: Notify; onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return notify("密码至少 8 个字", "error");
    setBusy(true);
    const { error } = await browserClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return notify(errorText(error), "error");
    notify("新密码已设定 ♡", "ok");
    onDone();
  };
  return (
    <form className="card login" onSubmit={submit}>
      <h1>设定新密码</h1>
      <label className="f">
        <span className="f__label">新密码（至少 8 个字）</span>
        <input className="input" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <button type="submit" className="btn btn--ink btn--block" disabled={busy}>
        保存新密码
      </button>
    </form>
  );
}
