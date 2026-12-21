-- Makropole Hamburgg – Datenbank v0.1 (Felder: Stand 19.12.2026)
-- Im Supabase SQL-Editor einmal komplett ausführen.

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tabellen ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Fraktionen: neue Fraktion = eine Zeile hier + eine Zeile in js/content.js
create table if not exists public.factions (
  key text primary key,                -- z. B. blau, rot
  name text not null,
  active boolean not null default true
);
insert into public.factions (key, name) values
  ('blau','Diener des Imperators'),
  ('rot','Helden der Revolution')
on conflict (key) do nothing;
alter table public.factions enable row level security;
drop policy if exists factions_read on public.factions;
create policy factions_read on public.factions for select using (true);

create table if not exists public.fields (
  id text primary key,                 -- Feldnummer, z. B. D4 (Lage und Symbol stehen in js/map.js)
  label text not null unique,          -- gleich der Feldnummer
  name text not null,
  loc text not null,
  sprite text not null,               -- Symbol-Schlüssel aus js/map.js (ICONS)
  hq text,                             -- Schlüssel aus public.factions (blau / rot)
  is_heart boolean not null default false,
  category text,
  condition text,
  code text,
  rule text,
  gear text,
  phase int not null default 1,
  visibility text not null default 'offen' check (visibility in ('offen','verdeckt','gesperrt')),
  gm_note text,
  intro text                            -- Kurzbeschreibung (Infofeld), unter 400 Zeichen
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);
create unique index if not exists players_nick_idx on public.players (lower(nickname));

create table if not exists public.player_codes (
  player_id uuid primary key references public.players(id) on delete cascade,
  code_hash text not null
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  played_on date not null default current_date,
  mode text not null default 'standard',
  player_a uuid not null references public.players(id) on delete cascade,
  player_b uuid not null references public.players(id) on delete cascade,
  faction_a text not null,
  faction_b text not null,
  team_a text, team_b text, map text, crit_op text,
  terrain boolean not null default false,
  weather boolean not null default false,
  nemesis boolean not null default false,
  a_tac int not null default 0, a_kill int not null default 0, a_primary int not null default 0, a_crit int not null default 0,
  b_tac int not null default 0, b_kill int not null default 0, b_primary int not null default 0, b_crit int not null default 0,
  vp_a int not null, vp_b int not null,
  winner uuid,
  kp_a int not null, kp_b int not null,
  rp_a int not null, rp_b int not null,
  approved boolean not null default true
);

create table if not exists public.placements (
  id bigint generated always as identity primary key,
  game_id uuid not null references public.games(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  faction text not null,
  field_id text not null references public.fields(id),
  kp int not null check (kp between 1 and 4)
);

-- ---------- Hilfsfunktionen ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Der erste angemeldete Nutzer, der das aufruft, wird Spielleiter. Danach niemand mehr.
create or replace function public.claim_admin() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.admins) then
    return exists (select 1 from public.admins where user_id = auth.uid());
  end if;
  insert into public.admins (user_id) values (auth.uid());
  return true;
end $$;

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.fields enable row level security;
alter table public.players enable row level security;
alter table public.player_codes enable row level security;
alter table public.games enable row level security;
alter table public.placements enable row level security;

drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists fields_admin on public.fields;
create policy fields_admin on public.fields for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists players_read on public.players;
create policy players_read on public.players for select to anon, authenticated using (true);
drop policy if exists players_admin on public.players;
create policy players_admin on public.players for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists games_read on public.games;
create policy games_read on public.games for select to anon, authenticated using (approved or public.is_admin());
drop policy if exists games_admin on public.games;
create policy games_admin on public.games for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists placements_read on public.placements;
create policy placements_read on public.placements for select to anon, authenticated using (true);
drop policy if exists placements_admin on public.placements;
create policy placements_admin on public.placements for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- player_codes: keine Policy -> nur über Funktionen erreichbar

grant usage on schema public to anon, authenticated;
grant select on public.players, public.games, public.placements to anon, authenticated;
grant select, insert, update, delete on public.fields, public.players, public.games, public.placements to authenticated;
grant select on public.admins to authenticated;
revoke all on public.player_codes from anon, authenticated;

-- ---------- Öffentliche Sicht auf die Felder (versteckt Inhalte) ----------
create or replace view public.fields_public as
select f.id, f.label, f.hq, f.is_heart, f.visibility, f.phase,
  case when f.visibility = 'offen' then f.name end as name,
  case when f.visibility = 'offen' then f.loc end as loc,
  case when f.visibility = 'offen' then f.sprite end as sprite,
  case when f.visibility = 'offen' then f.category end as category,
  case when f.visibility = 'offen' then f.condition end as condition,
  case when f.visibility = 'offen' then f.code end as code,
  case when f.visibility = 'offen' then f.rule end as rule,
  case when f.visibility = 'offen' then f.gear end as gear,
  case when f.visibility = 'offen' then f.intro end as intro
from public.fields f;
grant select on public.fields_public to anon, authenticated;

create or replace view public.field_control as
select p.field_id, p.faction, sum(p.kp)::int as kp
from public.placements p join public.games g on g.id = p.game_id
where g.approved
group by p.field_id, p.faction;
grant select on public.field_control to anon, authenticated;

-- ---------- Spieler-Funktionen ----------
create or replace function public.verify_player(p_nick text, p_code text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare pid uuid;
begin
  select p.id into pid from public.players p join public.player_codes c on c.player_id = p.id
  where lower(p.nickname) = lower(trim(p_nick)) and c.code_hash = crypt(p_code, c.code_hash);
  if pid is null then raise exception 'Kennung oder Zugangscode falsch'; end if;
  return pid;
end $$;
grant execute on function public.verify_player(text, text) to anon, authenticated;

create or replace function public.submit_game(p_nick text, p_code text, g jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  me uuid; opp uuid; fa text; fb text;
  at int; ak int; ap int; ac int; bt int; bk int; bp int; bc int;
  vpa int; vpb int; win uuid; bonus int; gmode text; flat boolean; kpa int; kpb int; rpa int; rpb int;
  gid uuid; pl jsonb; side text; fld text; amount int; suma int := 0; sumb int := 0;
begin
  me := public.verify_player(p_nick, p_code);
  opp := (g->>'opponent_id')::uuid;
  if opp is null or opp = me or not exists (select 1 from public.players where id = opp) then
    raise exception 'Gegner ungültig';
  end if;
  fa := g->>'faction_a'; fb := g->>'faction_b';
  if fa is null or fb is null or fa = fb
     or not exists (select 1 from public.factions where key = fa and active)
     or not exists (select 1 from public.factions where key = fb and active) then
    raise exception 'Es müssen zwei verschiedene Lager spielen';
  end if;
  if exists (select 1 from public.games x where x.created_at > now() - interval '48 hours' and (
      (x.player_a = me and x.player_b = opp and x.faction_a = fa) or
      (x.player_a = opp and x.player_b = me and x.faction_a = fb))) then
    raise exception 'Bereits gemeldet: dieselben Spieler mit denselben Lagern innerhalb von 48 Stunden';
  end if;

  gmode := case when g->>'mode' = 'narrativ' then 'narrativ' else 'standard' end;
  flat := gmode = 'narrativ' and not coalesce((g->>'narr_vp')::boolean, false);

  at := greatest(coalesce((g->>'a_tac')::int,0),0); ak := greatest(coalesce((g->>'a_kill')::int,0),0);
  ap := greatest(coalesce((g->>'a_primary')::int,0),0); ac := greatest(coalesce((g->>'a_crit')::int,0),0);
  bt := greatest(coalesce((g->>'b_tac')::int,0),0); bk := greatest(coalesce((g->>'b_kill')::int,0),0);
  bp := greatest(coalesce((g->>'b_primary')::int,0),0); bc := greatest(coalesce((g->>'b_crit')::int,0),0);
  vpa := at+ak+ap+ac; vpb := bt+bk+bp+bc;
  win := case when vpa > vpb then me when vpb > vpa then opp else null end;
  bonus := (case when (g->>'terrain')::boolean then 1 else 0 end)
         + (case when (g->>'weather')::boolean then 1 else 0 end)
         + (case when (g->>'nemesis')::boolean then 1 else 0 end);
  kpa := vpa / 5 + (case when win = me then 1 else 0 end);
  kpb := vpb / 5 + (case when win = opp then 1 else 0 end);
  rpa := ap + bonus; rpb := bp + bonus;
  -- Narrative Mission ohne eigene Siegpunkte: Pauschale 1 Kampagnenpunkt + 1 Ruhm (plus Boni) für jeden Spieler
  if flat then
    at := 0; ak := 0; ap := 0; ac := 0; bt := 0; bk := 0; bp := 0; bc := 0;
    vpa := 0; vpb := 0; win := null;
    kpa := 1; kpb := 1; rpa := 1 + bonus; rpb := 1 + bonus;
  end if;

  for pl in select * from jsonb_array_elements(coalesce(g->'placements','[]'::jsonb)) loop
    side := pl->>'side'; fld := pl->>'field'; amount := (pl->>'kp')::int;
    if amount is null or amount < 1 or amount > 4 then raise exception 'Pro Feld 1 bis 4 Kampagnenpunkte'; end if;
    if not exists (select 1 from public.fields where id = fld and visibility <> 'gesperrt') then
      raise exception 'Feld % ist gesperrt oder unbekannt', fld;
    end if;
    if side = 'a' then suma := suma + amount; elsif side = 'b' then sumb := sumb + amount; else raise exception 'Seite fehlt'; end if;
  end loop;
  if suma <> kpa or sumb <> kpb then
    raise exception 'Kampagnenpunkte nicht vollständig verteilt (% von %, % von %)', suma, kpa, sumb, kpb;
  end if;

  insert into public.games (played_on, mode, player_a, player_b, faction_a, faction_b, team_a, team_b, map, crit_op,
    terrain, weather, nemesis, a_tac, a_kill, a_primary, a_crit, b_tac, b_kill, b_primary, b_crit,
    vp_a, vp_b, winner, kp_a, kp_b, rp_a, rp_b)
  values (coalesce((g->>'played_on')::date, current_date), gmode, me, opp, fa, fb,
    left(g->>'team_a',80), left(g->>'team_b',80), left(g->>'map',80), left(g->>'crit_op',80),
    coalesce((g->>'terrain')::boolean,false), coalesce((g->>'weather')::boolean,false), coalesce((g->>'nemesis')::boolean,false),
    at, ak, ap, ac, bt, bk, bp, bc, vpa, vpb, win, kpa, kpb, rpa, rpb)
  returning id into gid;

  for pl in select * from jsonb_array_elements(coalesce(g->'placements','[]'::jsonb)) loop
    insert into public.placements (game_id, player_id, faction, field_id, kp)
    values (gid, case when pl->>'side' = 'a' then me else opp end,
            case when pl->>'side' = 'a' then fa else fb end, pl->>'field', (pl->>'kp')::int);
  end loop;

  return jsonb_build_object('id', gid, 'vp_a', vpa, 'vp_b', vpb, 'kp_a', kpa, 'kp_b', kpb, 'rp_a', rpa, 'rp_b', rpb, 'winner', win);
end $$;
grant execute on function public.submit_game(text, text, jsonb) to anon, authenticated;

-- ---------- Spielleiter-Funktionen ----------
create or replace function public.admin_save_player(p_nick text, p_code text, p_avatar text default null) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare pid uuid;
begin
  if not public.is_admin() then raise exception 'Nur für die Spielleitung'; end if;
  if length(trim(p_nick)) < 2 then raise exception 'Nickname zu kurz'; end if;
  select id into pid from public.players where lower(nickname) = lower(trim(p_nick));
  if pid is null then
    insert into public.players (nickname, avatar_url) values (trim(p_nick), p_avatar) returning id into pid;
  elsif p_avatar is not null then
    update public.players set avatar_url = p_avatar where id = pid;
  end if;
  if p_code is not null and length(p_code) > 0 then
    if length(p_code) < 4 then raise exception 'Zugangscode mindestens 4 Zeichen'; end if;
    insert into public.player_codes (player_id, code_hash) values (pid, crypt(p_code, gen_salt('bf')))
    on conflict (player_id) do update set code_hash = excluded.code_hash;
  end if;
  return pid;
end $$;
grant execute on function public.admin_save_player(text, text, text) to authenticated;
grant execute on function public.claim_admin() to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Startdaten: 48 Felder (Terminal-Karte vom 12.12.2026) ----------
insert into public.fields (id,label,name,loc,sprite,hq,is_heart,category,condition,code,rule,gear,phase,visibility,gm_note) values
('B1','B1','Verladetor Nord','Schnelsen','car',null,false,'Logistik','Clear Conditions','SC11','Keine Sonderregel.','–',2,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('D1','D1','Jäger-Landefeld','Fuhlsbüttel (Flughafen)','plane',null,false,'Logistik','Dust Storms','SC21','Fernkampf −1 Hit, außer mit Heavy-Gelände in Kontrollreichweite, in Stronghold oder unter Vantage.','Heavy-/Vantage-Gelände',3,'gesperrt',null),
('F1','F1','Schlackehalde','Hummelsbüttel','junk',null,false,'Industrie','Clear Conditions','SC11','Keine Sonderregel.','–',2,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('G1','G1','Ekklesiarchie-Kapelle','Poppenbüttel','church',null,false,'Religion','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('H1','H1','Wehrdorf-Bastei','Volksdorf','militia',null,false,'Festung','Clear Conditions','SC11','Keine Sonderregel.','–',3,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('A2','A2','Flak-Batterie','Osdorf','base',null,false,'Festung','Automated System Error','TC24','Jeder Ready-Step: eine zufällige Hatchway wechselt zwischen offen und zu.','Hatchways (Tomb World)',2,'gesperrt',null),
('B2','B2','Astropathen-Chor','Eidelstedt','dish',null,false,'Kommunikation','Neurotechnic Haunting','TC36','Aktiviert auf einem Missionsziel: W6, bei 1–2 zählt APL für Marker-Kontrolle als 1 niedriger.','–',1,'offen',null),
('C2','C2','Xenos-Bestie','Stellingen (Hagenbeck)','cave',null,false,'Xenos','Scarab Swarm','TC22','Schwarm-Marker in der Mitte, zieht jeden Ready-Step 2W3" zum nächsten Operative; Kontakt = W3 Schaden.','Schwarm-Marker',2,'gesperrt',null),
('D2','D2','Propaganda-Kaster','Lokstedt (Studios)','cinema',null,false,'Verwaltung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('E2','E2','Heiltank','Eppendorf (UKE)','hospital',null,false,'Medicae','Xenoviral Demise','TC33','Wird ein Operative ausgeschaltet: alle anderen in 2" würfeln W6, bei 4+ nehmen sie 2 Schaden.','–',1,'offen',null),
('F2','F2','Ossuarium','Ohlsdorf (Friedhof)','grave',null,false,'Nekropole','Crypt Fatigue','TC26','Jeder Ready-Step: so viele eigene Operatives wie die Wendepunkt-Nr. bekommen −1 APL bis Ende ihrer nächsten Aktivierung.','–',2,'gesperrt',null),
('I2','I2','Makropolen-Schleuse','Rahlstedt','vault',null,false,'Logistik','Collapsing Tomb','TC34','Ready-Step WP 2: W3 Schaden für Operatives an Breach Points, danach alle Breach Points offen.','Breach Points (Tomb World)',1,'offen',null),
('B3','B3','Archäotech-Relikt','Bahrenfeld (DESY)','rad',null,false,'Archäotech','Hyperspatial Breach','TC32','Jeder Spieler nimmt einen zufälligen Operative raus; er kommt in WP 2 zurück (6" von eigener Kante oder 3" bei Verbündeten).','–',3,'gesperrt',null),
('C3','C3','Gladiatorengrube','Volkspark (Stadion)','stadium',null,false,'Arena','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen',null),
('E3','E3','Sternwarte','Winterhude (Planetarium)','observatory',null,false,'Archäotech','Temporal Diffusement','TC31','Bei Aktivierung W6: 1–2 = −1" Move, 5+ = +1" Move.','–',1,'offen',null),
('F3','F3','Kommandobastion Blau','Barmbek','crest','blau',false,'HQ','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen',null),
('G3','G3','Administratum-Spire','Wandsbek (Bezirksamt)','capitol',null,false,'Verwaltung','Gyromantic Shards','SC34','Beim Schießen: zeigt ein Angriffswürfel eine 1, alle Angriffswürfel neu würfeln.','–',2,'gesperrt',null),
('H3','H3','Servitor-Werkstatt','Tonndorf (Studios)','robot',null,false,'Industrie','Clear Conditions','SC11','Keine Sonderregel.','–',3,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('I3','I3','Wachturm Ost','Jenfeld','police',null,false,'Festung','Clear Conditions','SC11','Keine Sonderregel.','–',2,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('B4','B4','Kommandobastion Rot','Altona','crest','rot',false,'HQ','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen',null),
('C4','C4','Makropolen-Spelunke','St. Pauli / Schanze','skull',null,false,'Unterwelt','Darkness','TC21','Ziele weiter als 8" entfernt gelten als obscured.','–',1,'offen',null),
('D4','D4','Kathedrale der Schädel','Innenstadt (Michel, Rathaus)','heart',null,true,'Zentrum','Missile Strike','SC24','In Wendepunkt W3+1: alle Operatives bis 6" um die Mitte nehmen W6+3 Schaden.','–',1,'offen',null),
('E4','E4','Statue der Heiligen','St. Georg (Mariendom)','monument',null,false,'Religion','Skull Mounds','SC26','Sieger +1 Kampagnenpunkt (einmal pro Spieler und Kampagne).','–',1,'offen',null),
('G4','G4','Grox-Rennbahn','Horn (Rennbahn)','club',null,false,'Arena','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('H4','H4','Unterstadt-Markt','Billstedt','city',null,false,'Unterwelt','Clear Conditions','SC11','Keine Sonderregel.','–',2,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('I4','I4','Dünenwüste','Lohbrügge (Boberger Dünen)','rock',null,false,'Ödland','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('A5','A5','Leuchtfeuer-Spitze','Blankenese (Süllberg)','lighthouse',null,false,'Kommunikation','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('C5','C5','Elbtunnel-Schacht','Landungsbrücken','metro',null,false,'Unterwelt','Clear Conditions','SC11','Keine Sonderregel.','–',3,'gesperrt','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('D5','D5','Kristallpalast','HafenCity (Elbphilharmonie)','tower',null,false,'Wahrzeichen','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('E5','E5','Magnetbahn-Knoten','Hammerbrook / Hauptbahnhof','rails',null,false,'Logistik','Subterranean Tremors','SC31','Charge: −1" Move. Dash: −1" Bewegung.','–',1,'offen',null),
('F5','F5','Wasser-Rückgewinnung','Rothenburgsort (Wasserwerk)','sewer',null,false,'Versorgung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen',null),
('G5','G5','Munitorum-Depot','Billbrook','warehouse',null,false,'Logistik','Minefield','SC25','Minen-Marker auf jedem Missionsziel; jeder muss Mines nehmen (5 statt 4 Ausrüstungen).','Mines-Marker',1,'offen',null),
('I5','I5','Bollwerk','Bergedorf (Schloss)','castle',null,false,'Festung','Weakened Structure','TC25','Breach und Operate Hatch kosten 1 AP weniger.','Breach Points/Hatchways (Tomb World)',3,'gesperrt',null),
('A6','A6','Landungsschiff-Hangar','Finkenwerder (Airbus)','factory',null,false,'Industrie','Gravitic Anomaly','SC36','1× pro Wendepunkt und Spieler: ein Operative darf bei einer Bewegung fliegen (umsetzen im Move-Radius).','–',2,'gesperrt',null),
('C6','C6','Schädelbrücke','Köhlbrandbrücke','highway',null,false,'Logistik','Cryoflux Blizzard','SC35','Vor einem Charge W6 über APL: Gegner zieht deinen Operative an einen von dir gewählten Feind.','–',1,'offen',null),
('D6','D6','Leerraum-Werft','Steinwerder (Blohm+Voss)','wreck',null,false,'Industrie','Metallic Infused Vegetation','SC33','Jeder muss die Heavy Barricade nehmen (5 statt 4 Ausrüstungen). Wer sie in 1" überquert, nimmt W3 Schaden.','Heavy Barricade',1,'offen',null),
('E6','E6','Schmelzforge','Veddel (Aurubis)','stacks',null,false,'Industrie','Radiation Field','SC22','Bei Aktivierung ohne Heavy-Gelände in Kontrollreichweite: W6; unter Save-Wert = so viel Schaden.','Heavy-Gelände',1,'offen',null),
('F6','F6','Generatorium','Wilhelmsburg (Energiebunker)','dome',null,false,'Energie','Tesla Rupture','TC23','Ready-Step WP 2 und 4: 1 Schaden für Operatives mit Wand in Kontrollreichweite (und alle daneben).','Wall-Gelände (Tomb World)',3,'gesperrt',null),
('G6','G6','Deichfestung','Moorwerder (Bunthaus)','bunker',null,false,'Festung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('H6','H6','Brennender Schrein','Vier- und Marschlande','ruin',null,false,'Religion','Blighted Land','SC23','Jeder Ready-Step: 1 Schaden für jeden Operative auf dem Boden (außer in einer Stronghold).','Stronghold (Volkus) optional',2,'gesperrt',null),
('I6','I6','Gewächshaus-Kuppeln','Kirchwerder','forest',null,false,'Versorgung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('A7','A7','Agrarkuppel','Altes Land','farm',null,false,'Versorgung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen',null),
('B7','B7','Raumhafen','Neugraben','airship',null,false,'Industrie','Nanoweave Web Traps','TC35','Nach jedem Dash W6: bei 1 keine Bewegungsaktionen bis Ende der nächsten Aktivierung.','–',3,'gesperrt',null),
('C7','C7','Vox-Mast','Harburger Berge','radio',null,false,'Kommunikation','Exotic Particle Field','SC32','Liegt die Mittellinie dazwischen: einen Erfolg (zuerst Crit) neu würfeln.','–',3,'gesperrt',null),
('D7','D7','Promethium-Raffinerie','Moorburg (Kraftwerk)','fuel',null,false,'Energie','Clear Conditions','SC11','Keine Sonderregel.','–',2,'gesperrt',null),
('E7','E7','Kommandobastion Grün','Harburg','crest','gruen',false,'HQ','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen',null),
('F7','F7','Binnenhafen-Schleuse','Harburger Binnenhafen','pier',null,false,'Logistik','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.'),
('H7','H7','Siedlerlager','Allermöhe','tent',null,false,'Versorgung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.')
on conflict (id) do nothing;

-- Kurzbeschreibungen der Felder (Infofeld)
update public.fields f set intro = v.t
from (values
  ('B1','Hier endet die Nordroute: Kolonnen aus Lastenkriechern stauen sich vor dem großen Tor, Zöllner des Munitorums prüfen jede Ladung, die in die Makropole will. Wer das Tor hält, bestimmt, was hinein- und was hinausrollt. Zwischen den Wracks am Straßenrand verschwinden Fahrer, deren Papiere nicht stimmten.'),
  ('D1','Auf den Pisten im Norden starten Abfangjäger in den grauen Himmel, ihre Triebwerke heulen Tag und Nacht. Hangars voller Treibstoff, Munition und Ersatzteile machen das Landefeld zu einem Schatz für jede Seite. Wer es hält, beherrscht den Luftraum über Hamburgg. Wer es verliert, sieht die Bomben kommen.'),
  ('F1','Ein Berg aus Asche, Schlacke und verbogenem Stahl, aufgetürmt über Jahrhunderte. Schrottsammler graben darin nach Brauchbarem, und manchmal finden sie mehr, als ihnen lieb ist. Der Gipfel bietet freie Sicht über den ganzen Norden. Unter der Oberfläche glimmt es noch immer.'),
  ('G1','Eine kleine Kapelle der Ekklesiarchie, umgeben von gepflegten Gärten, in denen die Reichen des Nordens für ihr Seelenheil zahlen. Die Prediger kennen jedes Geheimnis ihrer Gemeinde. Wer die Kapelle kontrolliert, hat das Ohr der Wohlhabenden. Die Glocke läutet auch dann, wenn niemand am Seil zieht.'),
  ('H1','Das alte Wehrdorf hat sich hinter Palisaden aus Panzerplatten verschanzt. Die Bauern hier tragen Lasgewehre statt Sensen und trauen keinem Fremden. Wer ihr Vertrauen gewinnt, bekommt eine erfahrene Miliz an die Seite. Wer es verspielt, findet seinen Trupp im Moor wieder.'),
  ('A2','Auf den Hügeln im Westen recken sich die Rohre der Flak-Batterie in den Himmel, bemannt von Veteranen, die seit Jahren keinen Schlaf mehr kennen. Kein Schiff landet unbemerkt im Westen. Wer die Geschütze kontrolliert, entscheidet, wer vom Himmel fällt. Die Munition reicht noch für einen langen Krieg.'),
  ('B2','In einem fensterlosen Turm sitzen blinde Astropathen im Kreis und flüstern Botschaften in den Warp. Ihre Gesänge hallen nachts durch Eidelstedt und rauben den Anwohnern den Schlaf. Wer den Chor hält, spricht mit den Sternen. Manchmal antwortet etwas, das nicht gerufen wurde.'),
  ('C2','Hinter rostigen Gittern hält ein Sammler fremdartige Kreaturen aus allen Winkeln des Sektors. Die Käfige sind alt, die Wärter wenige, und nachts hört man Laute, die kein Tier dieser Welt macht. Wer das Gelände betritt, sollte auf die offenen Türen achten. Manche Gehege sind leer.'),
  ('D2','Aus den Sendestudios von Lokstedt flimmert die Propaganda der Makropole auf jeden Bildschirm: Siege, Helden, Treueschwüre. Wer die Kaster kontrolliert, schreibt die Wahrheit für Millionen. Die Techniker hier wissen genau, welche Bilder nie gesendet wurden. Sie reden nicht darüber.'),
  ('E2','Im großen Hospital schwimmen Verwundete in Tanks aus grüner Nährflüssigkeit, bis Fleisch und Knochen wieder zusammenwachsen. Medicae arbeiten in Schichten ohne Ende. Wer die Heiltanks hält, schickt seine Kämpfer schneller zurück an die Front. Nicht alles, was in den Tanks treibt, war vorher ein Mensch.'),
  ('F2','Unter den Grabfeldern von Ohlsdorf liegen Gewölbe voller Knochen, aufgeschichtet zu Mustern, die nur die Ossuarien-Priester verstehen. Pilger kommen, um ihre Toten zu ehren. Schmuggler kommen, weil hier niemand sucht. Wer in den Gängen falsch abbiegt, wird Teil der Sammlung.'),
  ('I2','Ein gewaltiges Zahnradtor trennt die Makropole von den Ödlanden im Osten. Hinter dem Stahl warten Flüchtlinge, Händler und Schlimmeres auf Einlass. Wer die Schleuse hält, öffnet oder verschließt den Osten. Die Kratzspuren an der Innenseite des Tors sind frisch.'),
  ('B3','In einem kilometerlangen Ring unter Bahrenfeld schlummert Archäotech aus vergessenen Zeitaltern. Die Tech-Priester des Mechanicus beten es an und fürchten es zugleich. Wer das Relikt kontrolliert, besitzt Macht, die niemand versteht. Die Geigerzähler am Eingang schlagen jeden Tag stärker aus.'),
  ('C3','In der alten Arena brüllen Zehntausende, wenn Gladiatoren auf Leben und Tod kämpfen. Der Sand wird nie ganz trocken. Wer die Grube hält, kontrolliert die Wetten, die Kämpfer und die Stimmung der Massen. Mancher Champion von heute war gestern noch ein Gefangener der anderen Seite.'),
  ('E3','Unter der Kuppel der Sternwarte beobachten Gelehrte den Himmel und zählen die Schiffe im Orbit. Ihre Sternkarten sind mehr wert als Gold. Wer die Sternwarte hält, sieht den Feind kommen, bevor er landet. In letzter Zeit sehen die Gelehrten Lichter, die auf keiner Karte stehen.'),
  ('F3','Das Hauptquartier der Diener des Imperators: ein Bunker aus Ziegel und Plaststahl, gekrönt vom Aquila. Hier laufen alle Befehle für die Ostseite zusammen, hier lagern die Pläne. Wer die Bastion stürmt, trifft das Imperium ins Herz. Die Wachen schießen zuerst und fragen nie.'),
  ('G3','Der Turm des Administratums ragt über Wandsbek wie ein drohender Finger. Tausende Schreiber verwalten hier Steuern, Rationen und Todesurteile. Wer den Turm hält, kontrolliert die Bürokratie der halben Stadt. Ein falsch abgelegtes Formular kann ganze Viertel verhungern lassen.'),
  ('H3','In den alten Studiohallen von Tonndorf bauen Tech-Adepten Servitoren aus Fleisch und Maschine. Fließbänder bringen Leiber herein, die ohne Erinnerung wieder herauskommen. Wer die Werkstatt hält, verfügt über unermüdliche Arbeiter und Kämpfer. Woher die Leiber stammen, fragt man besser nicht.'),
  ('I3','Ein einsamer Wachturm an der Ostgrenze, besetzt von Arbitratoren, die das Gesetz mit dem Schockstab durchsetzen. Von hier aus wird jede Bewegung im Osten gemeldet. Wer den Turm hält, hat Augen überall. Die Zellen im Keller sind nie leer.'),
  ('B4','Das Hauptquartier der Helden der Revolution: eine besetzte Fabrik in Altona, voller Barrikaden, Flugblätter und Waffenlager. Hier schmieden die Aufständischen ihre Pläne gegen das Imperium. Wer die Bastion fällt, bricht der Revolution das Rückgrat. Jede Wand hier hat Augen und Ohren.'),
  ('C4','Zwischen flackernden Neonschädeln und Amasec-Dunst wird hier alles gehandelt: Waffen, Gerüchte, Seelen. Die Spelunken der Unterstadt gehören niemandem und jedem zugleich – wer sie hält, hört als Erster, was in Hamburgg geflüstert wird. Ein falsches Wort am Tresen, und die Kneipe wird zum Schlachtfeld. Niemand fragt, wer am nächsten Morgen fehlt.'),
  ('D4','Die Kathedrale der Schädel ist das Herz der Makropole: ein Turm aus Stein und Gebeinen, dessen Glocken über ganz Hamburgg schallen. Rathaus, Kirche und Macht liegen hier dicht beieinander. Wer das Herz hält, hält die Stadt. Jeder Krieg um Hamburgg endet hier.'),
  ('E4','Auf dem Platz vor dem Dom wacht die Statue einer Heiligen über Pilger, Bettler und Prediger. Man sagt, sie weine Blut, wenn Unheil naht. Wer den Platz hält, gewinnt die Herzen der Gläubigen. In den letzten Wochen haben viele die Tränen gesehen.'),
  ('G4','Auf der alten Rennbahn jagen Reiter auf gezüchteten Grox um die Wette, während der Adel auf den Tribünen Vermögen verspielt. Die Ställe sind voller Fleisch für die halbe Stadt. Wer die Rennbahn hält, kontrolliert Wetten und Vorräte. Ein ausgebrochener Grox hat schon ganze Trupps zertrampelt.'),
  ('H4','Unter den Hochhäusern von Billstedt liegt ein Markt, der nie schließt. In engen Gängen wechseln Waffen, Drogen und gestohlene Vorräte den Besitzer. Wer den Markt hält, versorgt seine Leute mit allem, was das Munitorum verweigert. Die Händler hier bezahlen ihre Schulden mit Blut.'),
  ('I4','Hinter der Stadtgrenze beginnt eine Wüste aus wanderndem Sand, in dem alte Bunker und Fahrzeugwracks versinken. Sandstürme kommen ohne Vorwarnung. Wer die Dünen hält, sichert die Ostflanke der Makropole. Was der Sand freigibt, hat er lange versteckt.'),
  ('A5','Am steilen Elbhang brennt auf der Spitze ein Leuchtfeuer, das die Schiffe sicher in den Hafen führt. Die Villen darunter gehören Händlerfamilien, die beide Seiten bezahlen. Wer das Feuer kontrolliert, lenkt den Verkehr auf der Elbe. Ein gelöschtes Licht kann eine ganze Flotte versenken.'),
  ('C5','Ein alter Schacht führt von den Landungsbrücken tief unter die Elbe. Fahrstühle aus Messing tragen Arbeiter in die Tunnel, die längst nicht mehr alle auf den Karten stehen. Wer den Schacht hält, hat einen Weg unter dem Fluss hindurch. Aus der Tiefe dringt manchmal ein grünes Leuchten.'),
  ('D5','Wie ein Kristall aus Glas thront der Palast über dem Hafen, ein Prachtbau für den Adel der Makropole. In den Konzertsälen werden Bündnisse geschmiedet und Verräter vergiftet. Wer den Palast hält, sitzt am Tisch der Mächtigen. Von oben sieht man jedes Schiff, das in den Hafen kommt.'),
  ('E5','Hier kreuzen sich alle Magnetbahnen der Makropole. Millionen Arbeiter rauschen täglich durch die Hallen, Truppen und Nachschub rollen auf denselben Gleisen. Wer den Knoten hält, bewegt seine Kräfte schneller als jeder andere. Ein Anschlag hier legt die ganze Stadt lahm.'),
  ('F5','In riesigen Becken wird das Wasser der Makropole gefiltert, gereinigt und wieder in die Leitungen gepumpt. Ohne diese Anlage verdurstet Hamburgg in wenigen Tagen. Wer sie hält, hat die Stadt an der Kehle. In den Filtern bleibt manchmal hängen, was jemand verschwinden lassen wollte.'),
  ('G5','Endlose Lagerhallen voller Munition, Rationen und Ersatzteile – das Depot des Munitorums versorgt die halbe Front. Jede Kiste ist nummeriert, jede Lücke wird bestraft. Wer das Depot hält, entscheidet, wer weiterkämpfen kann. Die Bestandslisten stimmen schon lange nicht mehr.'),
  ('I5','Das alte Schloss im Südosten wurde zur Festung ausgebaut: Mauern aus Stein und Ceramit, Gräben voller Stacheldraht. Generationen von Verteidigern haben es nie aufgegeben. Wer das Bollwerk hält, sichert den Südosten der Makropole. Belagerer sterben hier schneller, als sie graben.'),
  ('A6','In den gewaltigen Hangars auf der Elbinsel werden Landungsschiffe gebaut und repariert. Die Werkshallen sind so groß, dass sich unter ihren Dächern eigene Wolken bilden. Wer den Hangar hält, bringt Truppen überall in der Stadt zum Einsatz. Ein halb fertiges Schiff ist auch eine gute Bombe.'),
  ('C6','Hoch über dem Hafen spannt sich die Schädelbrücke, geschmückt mit den Köpfen hingerichteter Verräter. Sie ist der einzige Weg über den Fluss für schwere Fahrzeuge. Wer die Brücke hält, kontrolliert den Weg nach Süden. Die Stahlseile ächzen bei jedem Konvoi lauter.'),
  ('D6','In den Docks der Werft werden Leerraumschiffe gebaut, deren Rümpfe den Himmel verdunkeln. Halbfertige Wracks liegen wie Skelette im Wasser. Wer die Werft hält, besitzt die Flotte von morgen. Zwischen den Gerüsten verstecken sich Schmuggler, die nie wieder an Land wollen.'),
  ('E6','In der Schmelzforge glüht das Metall Tag und Nacht, die Schlote speien Rauch über den ganzen Hafen. Hier wird das Erz für Panzer, Waffen und Brücken gegossen. Wer die Forge hält, rüstet seine Seite aus. Die Arbeiter tragen Masken, und keiner weiß, wie lange sie noch atmen.'),
  ('F6','Unter einer gewaltigen Kuppel summt das Generatorium und versorgt den Süden mit Energie. Die Maschinengeister darin sind launisch und wollen täglich besänftigt werden. Wer das Generatorium hält, lässt die Lichter brennen oder ausgehen. Wenn es überlastet, flackern Blitze über den Beton.'),
  ('G6','An der Spitze der Elbinsel, wo sich der Fluss teilt, steht eine Festung im Deich. Ihre Geschütze bewachen beide Flussarme. Wer die Deichfestung hält, kontrolliert den Wasserweg in die Stadt. Wenn die Fluten steigen, hält nur noch sie das Wasser auf.'),
  ('H6','Zwischen verbrannten Höfen und eingestürzten Scheunen steht ein Schrein, in dem ein ewiges Feuer brennt. Niemand weiß, wer es entzündet hat, und niemand konnte es je löschen. Pilger sagen, es zeige die Zukunft. Wer zu lange in die Flammen sieht, kommt nicht mehr zurück.'),
  ('I6','Gläserne Kuppeln reihen sich über das flache Marschland, darin wachsen Gemüse und Heilkräuter für die ganze Makropole. Die Bauern arbeiten in feuchter Hitze unter künstlichem Licht. Wer die Kuppeln hält, versorgt seine Seite mit frischer Nahrung. Manche Pflanzen hier wachsen schneller, als sie sollten.'),
  ('A7','Unter riesigen Agrarkuppeln reifen Obstbäume in endlosen Reihen, die letzten grünen Felder vor der Stadt. Ohne ihre Ernte hungert die Makropole. Wer die Kuppeln hält, bestimmt, wer satt wird. Die Bauern verteidigen ihre Bäume mit allem, was sie haben.'),
  ('B7','Auf dem Raumhafen im Südwesten landen Frachter und Luftschiffe aus allen Teilen des Planeten. Hier kommen Nachschub, Pilger und Söldner an – und manchmal Schlimmeres. Wer den Hafen hält, öffnet oder schließt das Tor nach draußen. Nicht jedes Schiff, das landet, hat eine Besatzung.'),
  ('C7','Auf den bewaldeten Hügeln im Süden ragt der Vox-Mast in den Himmel und trägt Befehle in jeden Winkel der Makropole. Wer ihn hält, spricht mit allen Truppen gleichzeitig – oder bringt die des Gegners zum Schweigen. Nachts knistern Stimmen im Funk, die keiner Seite gehören.'),
  ('D7','Die Raffinerie verwandelt Rohöl in Promethium, den Treibstoff des Krieges. Ihre Tanks und Rohre sind ein Labyrinth, in dem ein Funke genügt. Wer die Raffinerie hält, füllt die Tanks seiner Panzer und Flammenwerfer. Die Luft riecht nach Feuer, auch wenn nichts brennt.'),
  ('E7','Im Süden der Makropole, jenseits des Flusses, liegt eine dritte Kommandobastion – erbaut für eine Macht, die nie erschienen ist. Ihre Tore sind verschlossen, ihre Banner grün und verblasst. Wer sie einnimmt, hält den ganzen Süden. Manche sagen, die wahren Herren warten nur auf ihre Rückkehr.'),
  ('F7','Im alten Binnenhafen regeln Schleusen den Weg zwischen Fluss und Kanälen. Lastkähne warten hier tagelang, und die Schleusenwärter nehmen Bestechung in jeder Währung. Wer die Schleuse hält, kontrolliert den Warenverkehr des Südens. Im trüben Wasser treiben öfter Säcke, als gut ist.'),
  ('H7','In einem Lager aus Zelten und Containern hausen Siedler, die vor dem Krieg aus anderen Makropolen geflohen sind. Sie haben wenig, aber sie wissen viel über den Feind. Wer ihr Lager schützt, gewinnt Arbeiter und Rekruten. Wer es plündert, macht sich tausend neue Feinde.')
) as v(id, t)
where f.id = v.id;

notify pgrst, 'reload schema';
