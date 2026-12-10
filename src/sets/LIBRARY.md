# Set-Bibliothek

Erzeugt von `node scripts/library_md.mjs` aus `src/sets/`. Nicht von Hand ändern.

Ein Clip schreibt nur `projects/<name>/shots.json`. Pro Shot:
- `place`: ein Ort unten
- `cam`: Winkel-Namen. Der erste gilt ab Shot-Start. `"winkel@Wort"` fährt auf dem Wort dorthin, `"winkel@Wort|cut"` schneidet hart, `|whip` ist ein Reißschwenk.
- `punch` / `kick`: Wörter mit Reaktions-Zoom oder Stoß
- `cast`: `{"who": Person, "at": Marke, "expr", "arms": [links, rechts], "look", "facing", "hold", "on": [{"word", "expr", "arms", "walk": Marke, "hold"}]}`
- `crowd`: Anzahl Passanten (nur Orte mit Menge)
- `text`: `{"tafel": "..."}` für die Schrift-Flächen des Orts, `\n` = neue Zeile

Personen: forscher, assistent, passant, chef, reporter, arbeiter, dame, kind. Eigene Personen unter `"people"` oben in shots.json anlegen.
Gesichter (`expr`): neutral, stern, grin, laugh, smile, smile_closed, nervous, shock, relief, dazed, pained, whistle.
Arme: hang, point, up, wave, hip, belly, temple, lift, reach, cross, cheek, thumb.
In der Hand (`hold`, rechte Hand, `""` = weglegen): clipboard, mug, paper, phone, book, wrench.
Eigene Person (`"people"`): `{"jacket", "pants", "boots", "skin", "hat", "hair", "cap", "coat", "glasses", "beard", "moustache", "tie", "belt", "dress", "build", "hold"}` (Farben als #hex).
Hüte (`hat`): hair, bald, cap, beanie, fedora, hardhat, tophat, bonnet (Farbe in `hair` bzw. `cap`). Körper (`build`): adult, thin, round, stout, kid.
Fehler (unbekannter Winkel, Marke, Person oder Wort) stoppen das Rendern mit einer klaren Liste.

## labor
Versuchslabor: hohe Stahlfenster, Messpult mit Monitor, Prüfstand auf Schienen, Werkbank mit Maschine, Regale. Für Forscher, Erfinder, Experimente, Messungen.

**Winkel**
- `weit`: ganzer Raum schräg von rechts vorn, Prüfstand in der Mitte
- `pult`: Person am Messpult, Monitor und Fenster dahinter
- `pult_nah`: nah auf Monitor und Gesicht am Pult
- `pruefstand`: tief auf den Prüfstand, Insert
- `werkbank`: von oben auf die hintere Werkbank, Plan an der Wand
- `maschine`: nah auf die Maschine mit Kolben, Insert

**Marken**
- `pult`: vor dem Messpult (Winkel pult, pult_nah)
- `mitte`: vor dem Prüfstand (Winkel weit)
- `pruefstand_l`: auf dem Prüfstand links
- `pruefstand_r`: auf dem Prüfstand rechts
- `werkbank`: an der hinteren Werkbank (Winkel weit, werkbank)
- `fenster`: hinten links am Fenster

**Schrift-Flächen**: monitor (sonst "MESSUNG  /  ZEIT"), schild (sonst "VERSUCHSRAUM"), plan (sonst "VERSUCH 1")

## bruecke
Moderne Fußgängerbrücke über einen breiten Stadtfluss, Uferpromenade mit Laternen, Häuserzeilen, Kuppelkirche dahinter. Für Stadt, Menschenmengen, Brücken, Ufer, draußen.

**Winkel**
- `totale`: ganze Brücke über dem Fluss, Stadt und Kuppel, langsamer Flug
- `totale_links`: Gegenschuss der Totale von links
- `deck_hoch`: von oben über das Deck, gut für Menge
- `deck`: Augenhöhe längs über das Deck
- `deck_nah`: nah auf Person vorne am Deck
- `deck_tief`: ganz tief auf Fußhöhe, Insert Füße/Boden
- `gelaender`: nah aufs Geländer rechts, Fluss dahinter, Insert Hand
- `unter_deck`: unter der Brücke: Pfeiler, Stahlarme, Fluss

**Marken**
- `vorne`: vorne auf dem Deck (deck_nah, deck)
- `vorne_links`: links daneben
- `gelaender`: am rechten Geländer (gelaender)
- `mitte`: Mitte des Decks, weiter hinten
- `hinten`: weit hinten auf dem Deck

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `welle`: Fahrbahn wellt sich auf und ab (wie ein Teppich), wird stärker
- `verdrehen`: Fahrbahn verdreht sich seitlich, immer heftiger
- `reissen`: Mittelstück reißt und stürzt in den Fluss (danach bleibt es weg)

**Menge**: ja (`"crowd": 6-16`)
