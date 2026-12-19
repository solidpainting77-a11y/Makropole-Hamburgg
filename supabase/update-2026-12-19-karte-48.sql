-- Update 19.12.2026: neue Kampagnenkarte im Terminal-Stil (Auspex-Karte vom 12.12.2026)
-- 48 lose Hexfelder statt 31. Feld-ID ist jetzt die Feldnummer (z. B. D4).
-- Einmal komplett im Supabase SQL-Editor ausführen. Spieler und Spiele bleiben erhalten:
-- bereits gesetzte Kampagnenpunkte wandern mit ihrem Feld auf die neue Feldnummer.
-- Achtung: Der Status der Felder (offen / gesperrt) wird auf den Stand der neuen Karte gesetzt.

begin;

alter table public.placements drop constraint if exists placements_field_id_fkey;

-- Alte Koordinate -> neue Feldnummer (alle 31 bisherigen Felder gibt es weiter)
update public.placements p set field_id = m.new_id
from (values
  ('1,-3','D1'),
  ('-2,-1','A2'),
  ('-1,-2','B2'),
  ('0,-2','C2'),
  ('1,-2','E2'),
  ('3,-2','F2'),
  ('3,-1','I2'),
  ('-2,0','B3'),
  ('-1,-1','C3'),
  ('2,-3','E3'),
  ('2,-2','F3'),
  ('2,-1','G3'),
  ('-1,0','B4'),
  ('0,-1','C4'),
  ('0,0','D4'),
  ('1,-1','E4'),
  ('1,0','E5'),
  ('2,0','F5'),
  ('1,1','G5'),
  ('2,1','I5'),
  ('-3,1','A6'),
  ('-2,1','C6'),
  ('-1,1','D6'),
  ('0,1','E6'),
  ('0,2','F6'),
  ('1,2','H6'),
  ('-3,2','A7'),
  ('-2,3','B7'),
  ('-1,3','C7'),
  ('-2,2','D7'),
  ('-1,2','E7')
) as m(old_id, new_id)
where p.field_id = m.old_id;

delete from public.fields;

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
('H7','H7','Siedlerlager','Allermöhe','tent',null,false,'Versorgung','Clear Conditions','SC11','Keine Sonderregel.','–',1,'offen','Neues Feld (Karte 12.12.2026): Geländebedingung noch festlegen.');

alter table public.placements add constraint placements_field_id_fkey
  foreign key (field_id) references public.fields(id);

commit;

notify pgrst, 'reload schema';
