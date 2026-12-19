# Makropole Hamburgg

Kill-Team-Kampagne in Hamburgg – Kampagnenkarte, Ergebnis-App, Ranking.

*The North Re-Rolls.*

- Website: GitHub Pages (Ordner `/`, Branch `main`)
- Daten: Supabase (Schema in `supabase/schema.sql`)
- Keine Build-Schritte: reines HTML, CSS und JavaScript.

## Fraktionen

Aktuell gibt es zwei Lager: **Blau** (Diener des Imperators) und **Rot** (Helden der Revolution).
Die Lagerwahl im Formular ist ein Dropdown. Eine neue Fraktion kommt so dazu:

1. In `js/content.js` unter `factions` eine Zeile ergänzen (Schlüssel, Name, Kurzname, Farbe).
2. In Supabase: `insert into public.factions (key, name) values ('schluessel', 'Name');`

Karte, Lagebericht, Filter, Legende und Feld-Infos übernehmen die neue Fraktion automatisch.

## Kampagnenkarte

Terminal-Karte im Stil eines alten Kartengeräts (Stand 19.12.2026): **48 Hexfelder**, lose verteilt auf grünem Gelände
(`img/hamburgg-terrain.jpg`), Spalten A–I, Reihen 1–7. Feld-ID = Feldnummer, z. B. `D4` für das Herz.

- Lage und Symbole der Felder: `js/map.js` (`KEYS`, `ICONS`). Das Symbol eines Feldes steht in Supabase in der Spalte `sprite`.
- Inhalte (Name, Ort, Bedingung, Phase, Status): Tabelle `fields` in Supabase.
- Der Rand eines Feldes zeigt, wer es hält (Blau / Rot, grün = neutral). Gesperrte und verdeckte Felder zeigen ein Schloss.
- Umstellung einer bestehenden Datenbank: `supabase/update-2026-12-19-karte-48.sql` einmal im SQL-Editor ausführen.
