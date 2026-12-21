-- Update 21.12.2026: Jedes Feld bekommt eine echte Geländebedingung – kein „Clear Conditions“ mehr.
-- Die 24 bisher leeren Felder erhalten eigene Kampagnen-Bedingungen (Code HR = Hausregel).
-- Einmal komplett im Supabase SQL-Editor ausführen.
begin;
update public.fields f set condition = v.cond, code = v.code, rule = v.rule, gear = v.gear,
  gm_note = case when f.gm_note like '%Geländebedingung noch festlegen%' then null else f.gm_note end
from (values
 ('B1','Ladeverkehr','HR01','Ein Dash, der komplett auf Bodenebene stattfindet, darf 1" weiter gehen.','–'),
 ('D2','Ohrenbetäubende Propaganda','HR02','Jeder Ready-Step: Jeder Spieler wählt einen gegnerischen Operative. Er bekommt −1 APL bis Ende seiner nächsten Aktivierung (nie unter 1).','–'),
 ('F1','Giftiger Schlackestaub','HR03','Ziele weiter als 6" entfernt gelten als obscured – außer der Schütze steht auf Vantage-Gelände.','Vantage-Gelände'),
 ('G1','Heilige Litanei','HR04','Einmal pro Wendepunkt darf jeder Spieler für einen eigenen Operative einen Verteidigungswürfel neu würfeln.','–'),
 ('H1','Verschanzte Stellung','HR05','Wer in Deckung hinter Heavy-Gelände verteidigt, darf einen Verteidigungswürfel neu würfeln.','Heavy-Gelände'),
 ('C3','Blutdurst der Menge','HR06','Hat ein Operative in dieser Aktivierung gechargt, darf er im Nahkampf einen Angriffswürfel neu würfeln.','–'),
 ('F3','Heimvorteil Blau','HR07','Blau erhält zu Spielbeginn 1 CP extra. Rot hat dafür in Wendepunkt 1 die Initiative.','–'),
 ('H3','Fehlgeleitete Servitoren','HR08','Bei jeder Aktivierung W6: Bei einer 1 darf der Operative in dieser Aktivierung nicht schießen.','–'),
 ('I3','Überwachungsturm','HR09','Für Operatives auf Vantage-Gelände gelten Ziele nicht als obscured.','Vantage-Gelände'),
 ('B4','Heimvorteil Rot','HR10','Rot erhält zu Spielbeginn 1 CP extra. Blau hat dafür in Wendepunkt 1 die Initiative.','–'),
 ('G4','Wilde Grox','HR11','Charge-Aktionen erhalten +2" Bewegung. Fall Back kostet 1 AP mehr.','–'),
 ('H4','Schwarzmarkt','HR12','Jeder Spieler darf 5 statt 4 Ausrüstungen wählen.','–'),
 ('I4','Treibsand','HR13','Bewegt sich ein Operative mehr als 3" auf Bodenebene, W6: Bei einer 1 endet seine Bewegung sofort.','–'),
 ('A5','Suchscheinwerfer','HR14','Zu Beginn jedes Wendepunkts wählt der Spieler mit Initiative einen gegnerischen Operative: Er kann bis Ende des Wendepunkts nicht obscured sein.','–'),
 ('C5','Echo im Schacht','HR15','Ein Operative, der geschossen hat, kann bis zu seiner nächsten Aktivierung nicht obscured sein.','–'),
 ('D5','Spiegelfassaden','HR16','Bei Beschuss aus mehr als 6" darf der Verteidiger einen Verteidigungswürfel neu würfeln.','–'),
 ('F5','Überflutete Becken','HR17','Reposition und Fall Back auf Bodenebene: −1" Bewegung.','–'),
 ('G6','Sturmflut','HR18','In Wendepunkt 3 und 4: −1" Bewegung für Operatives, die ihre Aktivierung auf Bodenebene beginnen.','–'),
 ('I6','Sporennebel','HR19','Jeder Ready-Step: Jeder Spieler würfelt W6. Bei 1–2 wählt der Gegner einen seiner Operatives: −1 Hit beim Schießen bis Ende des Wendepunkts.','–'),
 ('A7','Dichtes Feldgewächs','HR20','Operatives in Kontrollreichweite von Light-Gelände gelten beim Verteidigen gegen Fernkampf als in Deckung.','Light-Gelände'),
 ('D7','Promethiumdämpfe','HR21','Zeigt beim Schießen ein Angriffswürfel eine 1, nimmt der Schütze 1 Schaden.','–'),
 ('E7','Verlassene Kommandobastion','HR22','Wer am Spielende mehr Missionsziele kontrolliert, bekommt 1 Siegpunkt extra.','–'),
 ('F7','Nasse Kaimauern','HR23','Klettern und Springen kosten 1" zusätzliche Bewegung.','–'),
 ('H7','Hilfsbereite Siedler','HR24','Einmal pro Spiel und Spieler: Ein eigener Operative heilt zu Beginn seiner Aktivierung W3 Wunden.','–')
) as v(id, cond, code, rule, gear)
where f.id = v.id;
commit;
select count(*) filter (where code = 'SC11') as clear_uebrig, count(*) as felder from public.fields;
