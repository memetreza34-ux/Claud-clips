# Plan Phase 18a: kleine Absicherung

Stand 2026-12-22. **Umgesetzt, REVIEW_REQUIRED.** Ergebnis: [CHANGELOG_QUALITY.md](CHANGELOG_QUALITY.md). Der Text unten ist der ursprüngliche Plan; überholt sind darin die Lösung für `bridge` (jetzt gefilterte Liste statt `<></>`) und die Zahl der Q-31-Fälle. Alles starten: `npm test`. Ziel: Zeit und Kamera absichern, bevor jemand die Engine ändert. Keine neue Testbibliothek, kein Render.

## 1. Die zehn Testfälle

| # | Prüft | Verhindert | Assets |
|---|---|---|---|
| 1 | `makeTiming`: Einstellungen lückenlos, Beginn 0, Ende `TOTAL`, auch mit Gruppen | verschobene oder schwarze Bilder | keine |
| 2 | `beat`: genaues Wort vor Wortanfang, n-tes Vorkommen, Fehler bei fehlendem Wort | Einsatz auf falschem Wort | keine |
| 3 | `phrases`, `wordStarts`, `beat`: nur Wörter der eigenen Einstellung (**schlägt heute fehl**, Q-31) | Kamera reagiert auf fremdes Wort | keine |
| 4 | `align` in `words.py`: Zeiten steigen, fehlende und zusätzliche Wörter werden verkraftet | Untertitel laufen weg | keine |
| 5 | `flight`: ohne Schnitt kein Sprung, geplanter Schnitt genau auf seinem Bild, nur gültige Zahlen | ungewollte Kamerasprünge | keine |
| 6 | `camOf` mit `direct: false`: Position nahe am Plan, Zoom in der richtigen Richtung | verschobene Ausschnitte | keine, Canvas-Ersatz |
| 7 | Export der Einstellungen: stimmt mit `PSHOTS` überein, nie leer | QA prüft ins Leere (Q-15) | keine |
| 8 | `code_check`: kaputtes Mini-Beispiel gibt Fehler, Ungeprüftes heißt „nicht geprüft“ (Q-14) | falsche Sicherheit | Mini-Beispiel als Text |
| 9 | `squeeze`: kürzt nur Stille, Sprache bleibt vollständig | abgeschnittene Wörter | künstlicher Ton im Speicher |
| 10 | `tsc` ohne Fehler (nach Korrektur von `bridge`) | neue Typfehler gehen im Altbestand unter | keine |

Dazu einmal ein Durchlauf von 1–3 über alle vorhandenen `lines.json` und `words.json`. Das braucht keinen Ton.
Werkzeug: `node --test` und `python -m unittest`. Beides ist schon da. Ein Befehl startet alles.

## 2. Besonders kritisch

`beat()` zuerst: Jeder Einsatz hängt daran, und ein falscher Treffer meldet keinen Fehler. Danach `makeTiming`, `align`, `phrases`/`wordStarts`.

## 3. Kamera ohne Render

- `flight.ts` und `timing.ts` laufen direkt in Node 24 (ausprobiert).
- `camOf` liegt in `room.ts` und lädt dabei Zeichenflächen. Gebündelt mit dem vorhandenen `esbuild` und einem fünfzeiligen Ersatz für `document` läuft es (ausprobiert). Engine-Umbau unnötig.
- Prüfbar: Position, Blickpunkt, Brennweite, Sprünge, Kamera im Boden. **Nicht** prüfbar: Bildwirkung und Verdeckung durch Objekte.
- Beispiel aus dem Versuch: geplant `[0, 1, 5]`, mit Standardwerten steht die Kamera auf `[-1,84, 0,43, 4,12]` (Q-07).

## 4. Nicht als gewünscht festschreiben

Q-03 (Tempo wirkungslos), Q-04 (0,10 s Pause), Q-05 (`wal`), Q-06 (gemeinsames Licht), Q-07 (Drehtabelle), Q-08 (Sonne bei 105°), Q-09 (Punch 14 %, 32 Bilder), Q-10 (immer 8 Bilder), Q-11 (Shot pro Zeile), Q-31 (Fenster zu weit).
Tests prüfen deshalb Eigenschaften, keine Momentaufnahmen dieser Werte. Für Q-07 später ein **einmaliger** Vorher-Nachher-Vergleich alter Clips.

## 5. Die sechs TypeScript-Fehler

`src/videos/bridge/Bridge.tsx` Zeile 66, 67, 68, 69, 71, 72: jeweils TS2322, `Element | null` statt `Element` als Kind von `EffectComposer`.
Lösung: `<></>` statt `null`. Im Speicher geprüft: danach 0 Fehler im ganzen Projekt. Risiko niedrig, nur ein alter Clip betroffen. Die Bildgleichheit ist ohne Standbild nicht bewiesen.

## 6. Aufteilung

| | jetzt (18a) | später (18b) |
|---|---|---|
| Q-14 | ehrliche Ausgabe: geprüft, übersprungen, fehlt | Verdeckung und Kamera an echten Werten |
| Q-15 | Einstellungen exportieren, leere Datei als Fehler melden | „POPS“ gegen Plan auswerten |
| Q-22 | die zehn Tests | Bildvergleiche, Prüfung ganzer Clips |
| Q-31 | beheben, vorher Einsätze alter Clips vergleichen | – |
| Q-20 | beheben | – |

## 7. Reihenfolge und Grenzen

1. Tests 1, 2, 4, 5, 6 gegen den heutigen Stand. 2. Q-31 mit Test 3. 3. Q-15 und Q-14 mit Tests 7 und 8. 4. Test 9. 5. Q-20 mit Test 10.

`timing.ts` (Q-31) ist gemeinsamer Engine-Code. Diese Änderung braucht mit der Freigabe von 18a ein ausdrückliches Ja.
`room.ts` hat lokale, nicht eingecheckte Änderungen und bleibt unangetastet. Tests laufen gegen die lokale Fassung, deshalb zusätzlich einmal gegen den eingecheckten Stand.
