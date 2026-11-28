# KYLIE.

Kylie's Korean-minimal personal lifestyle diary. Next.js · bilingual (English at `/`, 简体中文 at `/zh`).
The full plan is in [WEBSITE_PLAN.md](./WEBSITE_PLAN.md).

**Live:** https://kylieprofile-kylie-8458.vercel.app · admin at `/admin`. Every push to the default branch redeploys on Vercel.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Editing content: the admin page

Open **`/admin`** on the site and sign in. Everything is saved in Supabase (project `kylie-website`), and the public site updates right after you save.

| Tab | What you can do |
|---|---|
| 日记 (Diary) | Write, edit and delete entries; save drafts; publish; preview; upload a cover and more photos |
| 相册 (Gallery) | Upload many photos at once, add captions and dates, drag to reorder, delete |
| 最近喜欢 (Currently loving) | Add, edit, reorder and delete items |
| 首页 & 关于我 | Home photo and intro, portrait, about text, interests, places, Instagram link |

Photos are resized in the browser before upload (max 2000px, WebP), so the pages stay fast.

**Who can edit:** only emails listed in the `admin_users` table. Row-level security in the database enforces this. Visitors can only read published content.

**First login:** in the Supabase dashboard → *Authentication → Users → Add user → Create new user*, enter the admin email and a password, and tick *Auto Confirm User*.

### Without the database

Set `CONTENT_SOURCE=local` to use the sample files in `src/content/` instead of Supabase.

## Project structure

| Path | What |
|---|---|
| `src/app/[lang]/` | Public pages (`/` English, `/zh` Chinese) |
| `src/app/admin/` | Admin page |
| `src/app/api/revalidate/` | Refreshes the public pages after a save (admin only) |
| `src/components/admin/` | Admin editors |
| `src/lib/content.ts` | Where the public pages read content |
| `src/lib/supabase.ts` | Supabase connection (the publishable key is meant to be public) |
