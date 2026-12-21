-- Anmeldungen neuer Spieler (Formular unter #/anmeldung)
-- Einmal im Supabase-SQL-Editor ausführen.
create table if not exists public.signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nickname text not null check (char_length(nickname) between 2 and 40),
  vorname text not null check (char_length(vorname) between 1 and 40),
  email text not null check (char_length(email) between 5 and 120 and email like '%@%'),
  kill_team text check (kill_team is null or char_length(kill_team) <= 80),
  notiz text check (notiz is null or char_length(notiz) <= 500),
  done boolean not null default false
);
alter table public.signups enable row level security;
drop policy if exists signups_insert on public.signups;
create policy signups_insert on public.signups for insert to anon, authenticated with check (done = false);
drop policy if exists signups_admin on public.signups;
create policy signups_admin on public.signups for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant insert on public.signups to anon, authenticated;
grant select, update, delete on public.signups to authenticated;

-- Ergänzung: Start-Fraktion und Wunsch-Profilbild
alter table public.signups add column if not exists faction text check (faction is null or char_length(faction) <= 40);
alter table public.signups add column if not exists avatar_url text check (avatar_url is null or char_length(avatar_url) <= 400);

-- Speicher für Profilbilder (öffentlich lesbar, max. 2 MB, nur Bilder)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists avatars_signup_upload on storage.objects;
create policy avatars_signup_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = 'anmeldung');
drop policy if exists avatars_admin on storage.objects;
create policy avatars_admin on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and public.is_admin()) with check (bucket_id = 'avatars' and public.is_admin());
