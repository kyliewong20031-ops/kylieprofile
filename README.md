# KYLIE.

Kylie's Korean-minimal personal lifestyle diary. Next.js · bilingual (English at `/`, 简体中文 at `/zh`).
The full plan is in [WEBSITE_PLAN.md](./WEBSITE_PLAN.md).

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Changing content (phase 1, before the admin page)

All content lives in `src/content/`. Every text has an `en` and a `zh` version. If one is left empty, the other language is shown.

| What | File |
|---|---|
| Hero photo, portrait, intros, interests, Instagram link | `src/content/site.ts` |
| Diary entries | `src/content/diary.ts` |
| Gallery photos | `src/content/gallery.ts` |
| Currently loving | `src/content/loving.ts` |

**To replace a photo:**

1. Put the image in `public/images/`, e.g. `public/images/hero.jpg`.
2. Set `src: "/images/hero.jpg"` on that photo.
3. Set `ratio` to its shape: `4 / 5` for portrait, `3 / 2` for landscape, `1` for square.

Next.js resizes and optimises the image automatically.

**To add a diary entry:** copy one block in `diary.ts`, then give it a new `slug` (this becomes the URL) and a `date`. Remove `placeholder: true` from it.

**Instagram:** set `instagramUrl` in `site.ts`. The link stays hidden while this is empty.

## Phase 2

An admin page at `/admin` backed by Supabase. `src/lib/content.ts` is the only file that will switch from local files to the database.
