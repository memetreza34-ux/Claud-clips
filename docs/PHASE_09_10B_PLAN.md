# Phase 09 + 10b: Labor als Probeort (2026-12-24, REVIEW_REQUIRED)

**Stand:** Code und Rechnung fertig. **Kein Bild gerendert, das Aussehen ist nicht geprüft.** Ob es besser aussieht, zeigen erst die Bilder aus Abschnitt 5.

## 1. Vergleich der vorhandenen Bilder

Grundlage: vorhandene Bögen und Einzelbilder aus fertigen Videos. Eindrücke, keine Messwerte.

| | Rick (Referenz) | Kaffee, Wal (eigene Stärken) | Pokal, altes Labor (Schwächen) | Folge fürs Labor |
|---|---|---|---|---|
| Tiefe | großes Ding vorn, Bodenlinien laufen weg, Wand-Decken-Kante sichtbar | Tisch vorn, Regal hinten | Pokal: alles in mittlerer Entfernung. Labor: viele kleine Teile hintereinander | Rollwagen angeschnitten vorn, Prüfstand und Werkbank, dahinter ruhige Wand |
| Licht | Lichtform mit klarer Kante auf der Wand, Quelle im Bild | eine Sonne, Regalschatten an der Wand | Pokal: gleichmäßig gelb, Quelle unklar. Labor: Fenster ohne Wirkung | Dachfenster im Bild, sein Fleck mit Sprossen auf Wand und Bänken |
| Material | gemalte Glanzstreifen auf Metall | matt, aber saubere Farben | Labor: alles gleich matt | Metall, Rundmetall, Holz, Glas und Platten sind verschieden gemalt |
| Farbe | wenige große Flächen, ein Akzent | Mint und Creme, eine kräftige Figur | Labor: Dunkelblau, Braun und Regenbogen | Salbei, Petrol, Holz, ein Orange |
| Ausschnitt | Totale, Gesicht, Gegenstand wechseln | große Figur | überwiegend halbnah, Pult am Rand | vier neue Winkel |
| Erklärung | Schnitt in einer Farbe, kleines Schild mit Linie | Tafel, Zeitung | keine | Querschnitt, Vergleich, Hinweisschild |

## 2. Was gebaut ist

- **`src/lib/raumbild.ts`:** Baukasten für jeden Ort: `metall`, `rundmetall`, `holz`, `platten`, `schnittflaeche`, `glas`, `kontakt`, `dachlicht`, `zeichneHinweis`. Farben und Öffnungen wählt der Ort, deshalb sehen nicht alle gleich aus.
- **`src/sets/labor_neu.ts`:** Labor für Clips mit `look`. Marken wie bisher.
- **Neue Winkel:** `ueberblick`, `gesicht`, `schnittbild`, `vergleich`.
- **Neue Effekte:** `schnitt` (Abdeckung gleitet weg), `druck` (Gas hebt Kolben), `vergleich` (rechtes Glas füllt sich).
- **`sonne` am Ort:** feste Richtung im Raum. Vorher drehte sich die Sonne mit der ersten Kamera, ein Fenster hätte je Clip woanders hingeleuchtet. `licht.sonne` im Plan geht weiter vor.
- **`scripts/raumprobe.mjs`:** rechnet ohne Bild, was wo im Ausschnitt liegt und was Sonne bekommt.

**Geschützt:** Ohne `look` baut das Labor dieselben Netze wie vor dem Umbau (Test gegen Stand `5137040`). `room.ts`, Shader, Figuren und Engine sind unverändert.

## 3. Was die Rechnung schon gefunden hat

Alles vor dem ersten Bild behoben:

- Erster Entwurf: halbe Totale in der Sonne, also flach. Jetzt rund ein Viertel, mit begrenztem Fleck.
- Figur stand in der Totalen am rechten Rand, der Wagen vorn war fast nicht zu sehen.
- Zwei Marken lagen im Prüfstand, Figuren wären 14 cm eingesunken.
- Pinnwand lag genau hinter dem Schauzylinder.
- Gläser stießen an den Bildrand und hatten verschiedene Farben. Jetzt unterscheidet sich nur die Füllhöhe.

## 4. Skills und Tutorials

Nichts installiert.

| Quelle | Urteil |
|---|---|
| Remotion-Skills (vorhanden) | für 3D nur Grundlagen, die wir schon nutzen. Kein Mehrwert für Licht und Material |
| `TUTORIAL_ANALYSE.md`, `TUTORIAL_ANALYSE_2.md` | nützlich: Vordergrund, sichtbare Lichtquelle, ruhiger Hintergrund. Übernommen |
| [three.js: Schatten](https://threejs.org/manual/en/shadows), [Gobo](https://en.wikipedia.org/wiki/Gobo_(lighting)) | Idee übernommen: unsichtbares Dach mit Öffnungen formt das Licht |
| [Fresnel im three.js-Forum](https://discourse.threejs.org/t/fresnel-shader-or-similar-effect/9997) | Grundidee für den dunklen Glasrand |
| [Codrops: Lichtbrechung](https://tympanus.net/codrops/2019/10/29/real-time-multiside-refraction-in-three-steps/) | nicht übernommen: zusätzliche Durchgänge, realistischer Look passt nicht zum Cartoon |

Die Webquellen kenne ich nur aus der Suchübersicht, nicht im Volltext.

## 5. Bilderplan: vier Standbilder, noch nicht freigegeben

Plan: `mikrotest/labor/shots.json`, 1080 × 1920, eigener Mac, kein Ton, kein Video. „Vorher“ kommt aus dem vorhandenen `gertie_final.mp4`, dafür wird nichts gerendert.

| Nr. | Bild | Winkel | Was es beweisen soll | Durchgefallen, wenn |
|---|---|---|---|---|
| 1 | 60 | `ueberblick` | Raum hat Tiefe, Licht hat eine Richtung | Ebenen verschmelzen, Lichtfleck wirkt zufällig, Figur wirkt aufgeklebt |
| 2 | 150 | `gesicht` | Figur bleibt unsere Figur und löst sich vom Hintergrund | Wand lenkt ab, Szenenlicht kommt am Gesicht nicht an (Q-17) |
| 3 | 260 | `schnittbild` | Man versteht ohne Ton: heißes Gas hebt den Kolben. Metall, Gas und Schnittkante sind unterscheidbar | Schnitt nicht als Schnitt erkennbar, Schild verdeckt das Wichtige |
| 4 | 340 | `vergleich` | Glas wirkt wie Glas, der Unterschied ist sofort klar | Glas unsichtbar oder milchig, Schrift zu klein |

**Reihenfolge:** 1 und 3 zuerst, sie decken Raum, Licht, Material und Erklärung ab. Zeigt eines einen technischen Fehler, kommen 2 und 4 erst nach der Korrektur.

## 6. Grenzen

- Glas ist ein neuer kleiner Shader. Node kann ihn nicht übersetzen. Ob er auf der Grafikkarte läuft, zeigt erst Bild 4 (und der Kolben auf dem Wagen in Bild 1).
- Gemalte Glanzstreifen wandern nicht mit der Kamera. Bei ruhigen Fahrten vermutlich unauffällig, bei Umrundungen nicht.
- Nur die Sonne wirft Schatten, Hängelampen nicht.
- Kontaktschatten gelten für feste Möbel. Bewegte Dinge brauchen später eigene.
- Alte Winkel (`weit`, `pult`, …) sind mit dem neuen Labor nicht am Ausschnitt geprüft.
- Andere Orte sind nicht umgebaut. Das kommt erst nach dem Urteil über diese Bilder.

## 7. Renderprüfung (Q-47)

`BESTANDEN 2700` galt als Erfolg für 270 Bilder. Jetzt muss die ganze Zeile stimmen, mit Regressionstest.

**Einbau in `render_short.py`, Phase 17/18b, noch nicht gebaut:**

1. Nach jedem Render und jedem Teilstück (`--chunk`) prüfen, vor dem Zusammenfügen. Ein kaputtes Teil wird allein neu gerendert.
2. Erwartete Bildzahl kommt aus Plan oder `--frames`, nie aus der Datei selbst.
3. Startfehler, Abbruch und Rückgabewert sind Fehler, wie in `renderpruefung.mjs`.
4. Erst bestandene Dateien bekommen den endgültigen Namen.
5. Speicher: Bilder nacheinander lesen, nie das ganze Video laden. Vorher an einem langen vorhandenen Video messen.
