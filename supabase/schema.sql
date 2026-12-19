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
  gm_note text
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
  case when f.visibility = 'offen' then f.gear end as gear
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
  vpa int; vpb int; win uuid; bonus int; kpa int; kpb int; rpa int; rpb int;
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
  values (coalesce((g->>'played_on')::date, current_date), 'standard', me, opp, fa, fb,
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

notify pgrst, 'reload schema';
