-- Update 21.12.2026: Narrative Missionen im Eintragsformular
-- Ohne eigene Siegpunkte: Pauschale 1 Kampagnenpunkt + 1 Ruhm (plus Gelände-/Nemesis-Bonus) für jeden Spieler.
-- Mit eigenen Siegpunkten: normales System. Spielart wird gespeichert (standard / narrativ).
-- Einmal im Supabase SQL-Editor ausführen.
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
notify pgrst, 'reload schema';
