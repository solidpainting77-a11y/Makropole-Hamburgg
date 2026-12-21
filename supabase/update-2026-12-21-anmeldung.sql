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
