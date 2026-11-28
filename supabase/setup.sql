-- =====================================================================
-- KYLIE. website — one-time database setup
-- How to use: Supabase dashboard → your project → SQL Editor →
-- paste this whole file → Run. Safe to run only once on a NEW project.
-- =====================================================================

-- ---------- who may edit -------------------------------------------
create table public.admin_users (
  email text primary key
);
alter table public.admin_users enable row level security;  -- no API access at all

insert into public.admin_users (email) values ('kyliewong20031@gmail.com');

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- lets the admin page ask "am I allowed to edit?" (true/false only)
create or replace function public.am_i_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select private.is_admin(); $$;
revoke execute on function public.am_i_admin() from anon, public;
grant execute on function public.am_i_admin() to authenticated;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------- content tables -----------------------------------------
create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  date date not null default current_date,
  type text not null check (type in ('daily','weekend','photo-dump','cafe-food','travel','reflections')),
  lifestyle text[] not null default '{}'
    check (lifestyle <@ array['beauty','fashion','places','food','everyday','loves']),
  title jsonb not null default '{"en":"","zh":""}',
  excerpt jsonb not null default '{"en":"","zh":""}',
  body jsonb not null default '{"en":"","zh":""}',
  cover jsonb not null default '{"alt":{"en":"","zh":""},"ratio":0.8,"tone":"blush"}',
  photos jsonb not null default '[]',
  published boolean not null default false,
  placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index diary_entries_date_idx on public.diary_entries (date desc);
create trigger diary_touch before update on public.diary_entries
  for each row execute function public.touch_updated_at();

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  photo jsonb not null,
  caption jsonb not null default '{"en":"","zh":""}',
  date date,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index gallery_items_position_idx on public.gallery_items (position);

create table public.loving_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('music','cafe','book','beauty','fashion','inspo')),
  name jsonb not null default '{"en":"","zh":""}',
  note jsonb,
  position integer not null default 0
);
create index loving_items_position_idx on public.loving_items (position);

create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------- row level security: everyone reads, only admin writes ---
alter table public.diary_entries enable row level security;
alter table public.gallery_items enable row level security;
alter table public.loving_items enable row level security;
alter table public.site_settings enable row level security;

create policy "read published diary" on public.diary_entries
  for select to anon, authenticated using (published or (select private.is_admin()));
create policy "admin writes diary" on public.diary_entries
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "read gallery" on public.gallery_items for select to anon, authenticated using (true);
create policy "admin writes gallery" on public.gallery_items
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "read loving" on public.loving_items for select to anon, authenticated using (true);
create policy "admin writes loving" on public.loving_items
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admin writes settings" on public.site_settings
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.diary_entries, public.gallery_items, public.loving_items, public.site_settings to anon, authenticated;
grant insert, update, delete on public.diary_entries, public.gallery_items, public.loving_items, public.site_settings to authenticated;

-- ---------- photo storage: public to view, only admin uploads --------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "admin uploads photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and (select private.is_admin()));
create policy "admin updates photos" on storage.objects
  for update to authenticated using (bucket_id = 'photos' and (select private.is_admin()));
create policy "admin deletes photos" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and (select private.is_admin()));
create policy "admin lists photos" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and (select private.is_admin()));

-- ---------- sample content (replace it in /admin) -------------------
insert into public.site_settings (id, data) values (1, '{"heroPhoto":{"alt":{"en":"Kylie","zh":"Kylie"},"ratio":0.8,"tone":"blush"},"portrait":{"alt":{"en":"Portrait of Kylie","zh":"Kylie 的照片"},"ratio":0.8,"tone":"ivory"},"homeIntro":{"en":"[placeholder] Two or three lines in Kylie''s own words — who she is, what she loves, and what this little space is for.","zh":"【占位】这里放两三句 Kylie 自己写的话：我是谁、我喜欢什么、这个小空间是用来做什么的。"},"aboutIntro":[{"en":"[placeholder] A warm, first-person introduction written by Kylie goes here.","zh":"【占位】这里放 Kylie 自己写的第一人称介绍。"},{"en":"[placeholder] A second short paragraph — what an ordinary day looks like, or why this diary exists.","zh":"【占位】第二段：普通的一天是什么样子，或者为什么想写这个日记。"}],"interests":[{"en":"[interest]","zh":"【兴趣】"},{"en":"[interest]","zh":"【兴趣】"},{"en":"[interest]","zh":"【兴趣】"},{"en":"[interest]","zh":"【兴趣】"}],"placesOnMyList":[{"en":"[place]","zh":"【地点】"},{"en":"[place]","zh":"【地点】"},{"en":"[place]","zh":"【地点】"}],"instagramUrl":""}'::jsonb) on conflict (id) do update set data = excluded.data;
insert into public.loving_items (kind, name, note, position) values ('music', '{"en":"[song / artist]","zh":"【歌曲 / 歌手】"}'::jsonb, null, 0);
insert into public.loving_items (kind, name, note, position) values ('cafe', '{"en":"[favourite cafe]","zh":"【喜欢的咖啡馆】"}'::jsonb, null, 1);
insert into public.loving_items (kind, name, note, position) values ('book', '{"en":"[book]","zh":"【书名】"}'::jsonb, null, 2);
insert into public.loving_items (kind, name, note, position) values ('beauty', '{"en":"[beauty item]","zh":"【美妆单品】"}'::jsonb, null, 3);
insert into public.loving_items (kind, name, note, position) values ('fashion', '{"en":"[fashion piece]","zh":"【衣服 / 配饰】"}'::jsonb, null, 4);
insert into public.loving_items (kind, name, note, position) values ('inspo', '{"en":"[a small everyday joy]","zh":"【日常小确幸】"}'::jsonb, null, 5);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 1","zh":"相册照片 1"},"ratio":0.8,"tone":"blush"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 0);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 2","zh":"相册照片 2"},"ratio":1.5,"tone":"ivory"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 1);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 3","zh":"相册照片 3"},"ratio":0.6666666666666666,"tone":"grey"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 2);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 4","zh":"相册照片 4"},"ratio":1,"tone":"blush"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 3);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 5","zh":"相册照片 5"},"ratio":0.8,"tone":"ivory"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 4);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 6","zh":"相册照片 6"},"ratio":1.5,"tone":"grey"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 5);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 7","zh":"相册照片 7"},"ratio":0.6666666666666666,"tone":"blush"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 6);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 8","zh":"相册照片 8"},"ratio":0.8,"tone":"ivory"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 7);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 9","zh":"相册照片 9"},"ratio":1,"tone":"grey"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 8);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 10","zh":"相册照片 10"},"ratio":1.5,"tone":"blush"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 9);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 11","zh":"相册照片 11"},"ratio":0.8,"tone":"ivory"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 10);
insert into public.gallery_items (photo, caption, date, position) values ('{"alt":{"en":"gallery photo 12","zh":"相册照片 12"},"ratio":0.6666666666666666,"tone":"grey"}'::jsonb, '{"en":"[caption]","zh":"【说明】"}'::jsonb, null, 11);
insert into public.diary_entries (slug, date, type, lifestyle, title, excerpt, body, cover, photos, published, placeholder) values ('a-weekend-worth-remembering', '2026-11-22', 'weekend', array['places','food']::text[], '{"en":"a weekend worth remembering","zh":"值得记住的周末"}'::jsonb, '{"en":"[sample] A short two-line intro for this entry goes here.","zh":"【示例】这里放这篇日记的两行简介。"}'::jsonb, '{"en":"[sample] This is placeholder text for a weekend diary. Kylie''s own words will replace it.\n\n[sample] Each paragraph sits on its own line, with photos below.","zh":"【示例】这是周末日记的占位文字，之后会换成 Kylie 自己写的内容。\n\n【示例】每一段文字单独一行，照片放在下面。"}'::jsonb, '{"alt":{"en":"weekend cover photo","zh":"周末封面照片"},"ratio":0.8,"tone":"blush"}'::jsonb, '[{"alt":{"en":"weekend photo 1","zh":"周末照片 1"},"ratio":0.8,"tone":"ivory"},{"alt":{"en":"weekend photo 2","zh":"周末照片 2"},"ratio":1.5,"tone":"grey"},{"alt":{"en":"weekend photo 3","zh":"周末照片 3"},"ratio":0.8,"tone":"blush"}]'::jsonb, true, true);
insert into public.diary_entries (slug, date, type, lifestyle, title, excerpt, body, cover, photos, published, placeholder) values ('somewhere-in-my-camera-roll', '2026-11-15', 'photo-dump', array['everyday']::text[], '{"en":"somewhere in my camera roll","zh":"相册里的某个角落"}'::jsonb, '{"en":"[sample] A photo dump of little things from the past few weeks.","zh":"【示例】最近几周的小事照片合集。"}'::jsonb, '{"en":"[sample] Photo dumps can be mostly pictures with just a line or two.","zh":"【示例】照片合集可以以照片为主，只写一两句话。"}'::jsonb, '{"alt":{"en":"photo dump cover","zh":"照片合集封面"},"ratio":1.5,"tone":"ivory"}'::jsonb, '[{"alt":{"en":"photo 1","zh":"照片 1"},"ratio":1,"tone":"blush"},{"alt":{"en":"photo 2","zh":"照片 2"},"ratio":0.8,"tone":"grey"},{"alt":{"en":"photo 3","zh":"照片 3"},"ratio":1,"tone":"ivory"},{"alt":{"en":"photo 4","zh":"照片 4"},"ratio":0.8,"tone":"blush"}]'::jsonb, true, true);
insert into public.diary_entries (slug, date, type, lifestyle, title, excerpt, body, cover, photos, published, placeholder) values ('a-little-life-update', '2026-11-08', 'reflections', array['everyday','loves']::text[], '{"en":"a little life update","zh":"最近的小近况"}'::jsonb, '{"en":"[sample] A short reflection or a little milestone.","zh":"【示例】一点小感想或者小小的里程碑。"}'::jsonb, '{"en":"[sample] A reflective entry, written in Kylie''s own voice.","zh":"【示例】一篇用 Kylie 自己的语气写的小心得。"}'::jsonb, '{"alt":{"en":"life update cover","zh":"近况封面"},"ratio":0.8,"tone":"grey"}'::jsonb, '[{"alt":{"en":"life update photo","zh":"近况照片"},"ratio":1.5,"tone":"blush"}]'::jsonb, true, true);
insert into public.diary_entries (slug, date, type, lifestyle, title, excerpt, body, cover, photos, published, placeholder) values ('cafe-notes', '2026-10-30', 'cafe-food', array['places','food']::text[], '{"en":"cafe notes","zh":"咖啡馆小记"}'::jsonb, '{"en":"[sample] A cafe visit or a new food discovery.","zh":"【示例】一次咖啡馆探店，或者新发现的美食。"}'::jsonb, '{"en":"[sample] What the place felt like, what was ordered, whether it''s worth going back.","zh":"【示例】店里的感觉、点了什么、值不值得再去。"}'::jsonb, '{"alt":{"en":"cafe cover","zh":"咖啡馆封面"},"ratio":1,"tone":"ivory"}'::jsonb, '[{"alt":{"en":"cafe photo 1","zh":"咖啡馆照片 1"},"ratio":0.8,"tone":"ivory"},{"alt":{"en":"cafe photo 2","zh":"咖啡馆照片 2"},"ratio":0.8,"tone":"blush"}]'::jsonb, true, true);

-- done ♡
