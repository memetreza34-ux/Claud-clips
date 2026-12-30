# Phase 09 + 10b: Labor als Probeort (2026-12-24, für das Labor abgeschlossen)

**Stand:** Bild 60 (V2) von ChatGPT angenommen, Bild 260 (V3) ebenfalls. ChatGPT hat das Labor mit `dc137f9` als visuelle Arbeitsgrundlage abgeschlossen. Keine weiteren Labor-Render. Was offen bleibt: Abschnitt 11. Bilder 150 und 340 sind nicht freigegeben. Abschnitte 1 bis 7 beschreiben den Stand vor dem Render.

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
- **Neue Winkel:** `ueberblick`, `gesicht`, `schnittbild`, `vergleich`, seit V2 `versuch`.
- **Neue Effekte:** `schnitt` (Abdeckung gleitet weg), `waerme` (Gas hebt Kolben, bis V2 `druck`), `vergleich` (rechtes Glas füllt sich).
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

**Einbau in `render_short.py`: gebaut am 2026-12-30, siehe [RENDERN.md](RENDERN.md). Der Plan war:**

1. Nach jedem Render und jedem Teilstück (`--chunk`) prüfen, vor dem Zusammenfügen. Ein kaputtes Teil wird allein neu gerendert.
2. Erwartete Bildzahl kommt aus Plan oder `--frames`, nie aus der Datei selbst.
3. Startfehler, Abbruch und Rückgabewert sind Fehler, wie in `renderpruefung.mjs`.
4. Erst bestandene Dateien bekommen den endgültigen Namen.
5. Speicher: Bilder nacheinander lesen, nie das ganze Video laden. Vorher an einem langen vorhandenen Video messen.

## 8. Ergebnis der zwei Standbilder (2026-12-24, REVIEW_REQUIRED)

[Bild 60](../mikrotest/labor/bild_60.jpg) und [Bild 260](../mikrotest/labor/bild_260.jpg), je 1080 × 1920, je einmal gerendert. Verglichen mit einem Bild aus dem Kaffeevideo, den Wal-Bögen und den Rick-Bögen. Eigene Eindrücke, keine Messung.

**Vorher korrigiert (Hinweise von ChatGPT, beide berechtigt):** Die Normalen der Innenwand zeigten seitlich nach außen. Der Deckel hatte kein Loch. Jetzt zeigt jede Normale zur Achse, die Stange läuft durch eine Messingführung. Zwei Regressionstests; der Normalentest schlägt mit dem alten Fehler an.

| | Bild 60, Totale | Bild 260, Querschnitt |
|---|---|---|
| Raumtiefe | **gut:** Kolben vorn, Figur, Prüfstand, Wand sind klar getrennt | **gut:** Zylinder scharf, Raum weich dahinter |
| Licht | **gut:** Dachfenster und Lichtfleck gehören sichtbar zusammen. Bodenflecken links wirken zerrissen | **gut:** Fensterschatten auf Wand und Tisch |
| Material | Glas und Fliesen gut, Prüfstand ist ein unklarer Stapel Platten | Schraffur, Messing und Holz gut. Gas sieht aus wie ein fester oranger Block |
| Figur | passt zur Welt, steht aber steif und schaut müde. Kein erkennbarer eigener Schatten im Raum | keine Figur, keine Hand |
| Verständlichkeit | „Labor“ sofort klar, aber es passiert nichts | Schnitt sofort klar. **„Heißes Gas hebt den Kolben“ nicht:** Schild unscharf, keine Richtung sichtbar |

**Gegen Kaffeevideo und Wal:** Licht und Tiefe sind auf dem Niveau der Küche, die Glanzkanten besser. Die Küche ist wärmer, und dort erzählt die Figur etwas. **Gegen Rick:** Der Raum trägt, die Erzählung noch nicht. Bei Rick hat fast jedes Bild eine Handlung und kräftigere Farbe.

**Fehler, noch nicht behoben:**

1. Q-48: Schild `hinweis` ist unscharf und liegt über dem Gewicht. Es schreibt keine Tiefe, die Unschärfe nimmt deshalb die Wand dahinter. Mein Test prüfte nur, ob es im Bild liegt.
2. Q-49: Gas ist nicht als heißes Gas lesbar. Vorschlag: durchscheinend mit wenigen Teilchen, die mit dem Druck schneller werden, dazu ein Pfeil nach oben. Der Punkt des Schilds muss in die Mitte des Gases.
3. Q-50: Totale ohne Handlung. Vorschlag: Figur am Schauzylinder, Blick und Hand dorthin, wache Miene. Vorhandene Haltungen reichen.
4. Kleiner: zerrissene Lichtreste am Boden, Zacken im Schatten an der Kolbenstange, Prüfstand ohne erkennbaren Zweck.

**Urteil:** Raum, Licht und Material sind eine brauchbare Grundlage. Als Erklärbild ist Bild 260 noch **nicht bestanden**.

## 9. V2 der zwei Standbilder (2026-12-24, REVIEW_REQUIRED)

Je einmal gerendert. V1 links, V2 rechts: [Bild 60](../mikrotest/labor/vergleich_60.jpg), [Bild 260](../mikrotest/labor/vergleich_260.jpg). Einzeln: [60 V2](../mikrotest/labor/bild_60_v2.jpg), [260 V2](../mikrotest/labor/bild_260_v2.jpg). Commit `bdc23cd` ist der gerenderte Stand. Eigene Eindrücke, keine Messung.

| | V1 | V2 |
|---|---|---|
| Schild (Q-48) | unscharf, über dem Gewicht | **gut:** Schrift, Linie und Punkt scharf, kein Bauteil von der Karte verdeckt, Punkt im Gas, Hintergrund weich. Der Punkt ähnelt den Teilchen etwas |
| Gas (Q-49) | fester oranger Block | **besser:** durchscheinend, 16 Teilchen mit Spur. Ein Sonnenfleck auf der Innenwand sieht aus wie Flüssigkeit, manche Spuren liegen über der Kugel, Teilchen drängen sich in der Mitte |
| Pfeil (Q-49) | keiner | **Fehler:** nur Umriss, in Bild 260 kaum zu sehen. Die Aufwärtsbewegung ist damit in V2 nicht erklärt |
| Handlung (Q-50) | steht steif, schaut müde | **gut:** Dreiviertelansicht, Blick und Finger am Zylinder, wache Miene |
| Ausschnitt (Q-50) | viel leere Decke | **besser:** Figur, Versuch und Raum zusammen, Tafel füllt die Wand. Das untere Drittel gehört jetzt Werkbank und Kiste, die Fingerspitze verschwindet hinter der Zylinderwand |

**Ursache des Pfeilfehlers:** three.js 0.175 erzeugt bei `ExtrudeGeometry` mit `bevelEnabled: false` keine Vorder- und Rückseite (nachgerechnet: 0 Punkte). Meine Tests prüften nur Lage und Sichtbarkeit, nicht die Fläche. Derselbe Fehler ließ auch die Ober- und Unterseite des Zylinderdeckels weg.

**Nach dem Render im Code korrigiert, in keinem Bild gesehen:**

- Pfeil und Deckel über `platte()` mit gefüllten Flächen, Regressionstest dazu
- Spuren liegen flach hinter den Kugeln, Teilchen nutzen mehr Breite
- Innenwand ohne Schattenmuster, Gas etwas kräftiger

**Physik:** Das Gewicht hält den Druck gleich. Volumen wächst wie die absolute Temperatur, das Teilchentempo wie ihre Wurzel. Der Effekt heißt deshalb `waerme` statt `druck`. Zeitraffer, keine Simulation.

**Nicht geändert:** Alte Clips nutzen `ExtrudeGeometry` ebenfalls ohne Kante. Sie sind fertig und bleiben, wie sie sind.

**Urteil:** Q-48 und Q-50 sind im Bild gelöst. Q-49 ist es **nicht**, weil der Pfeil fehlt. Ob die Korrektur trägt, zeigt erst ein neues Bild 260. Dafür liegt keine Freigabe vor.

## 10. Bild 260 V3 (2026-12-24, REVIEW_REQUIRED)

ChatGPT hat V2 geprüft: Q-48 und Q-50 visuell angenommen, Bild 60 wird nicht neu gerendert. Bild 260 wurde einmal als V3 gerendert, mit dem Code aus `76e8a9e`, ohne weitere Designänderung. [Bild 260 V3](../mikrotest/labor/bild_260_v3.jpg), [V1, V2, V3 nebeneinander](../mikrotest/labor/vergleich_260_v3.jpg). Eigene Eindrücke, keine Messung.

| Prüfpunkt | Ergebnis |
|---|---|
| Pfeil | **erfüllt:** voll gefüllt, klarer Umriss, steht frei neben Gewicht und Deckel |
| Zylinderdeckel | **erfüllt:** Unterseite ist jetzt da. Die Oberseite ist aus dieser Kamera nicht zu sehen, sie ist nur per Test geprüft |
| Gas und Teilchen | **erfüllt:** gleichmäßig durchscheinend, kein Lichtfleck mehr, alle 16 Kugeln frei. Zwei berühren sich fast, links oben steht eine kleine Gruppe |
| Schild, Linie, Punkt | **erfüllt:** scharf wie in V2. Der Punkt steht jetzt frei zwischen den Teilchen |
| Welt, Licht, Material | **unverändert** bis auf die Innenwand: Sie ist gleichmäßig hell, ohne Schattenmuster |

**Kleine Schwächen, kein Hindernis:** Der Pfeil verdeckt einen Teil der unscharfen Tafelschrift im Hintergrund. Pfeil und Gewicht haben fast dieselbe Farbe. Tempo und Bewegung der Teilchen sind nur gerechnet, ein Standbild zeigt sie nicht.

**Urteil:** Das Bild erklärt „Heißes Gas hebt den Kolben“ ohne Ton. Q-49 ist aus meiner Sicht gelöst.

## 11. Abschluss für das Labor (von ChatGPT angenommen, `dc137f9`)

**Fertig:** Raum mit drei Ebenen, Licht durch Dachfenster, unterscheidbare Materialien, Figur mit Handlung, Querschnitt mit Schild, Gas und Pfeil. Baukasten `src/lib/raumbild.ts` für weitere Orte. Alte Clips behalten das alte Labor (Test).

**Nicht am Bild geprüft:**

- Winkel `ueberblick` seit V1, `gesicht` und `vergleich` noch nie, alte Winkel mit dem neuen Labor
- jede Bewegung: Abdeckung, Kolben, Teilchen, Kamerafahrt
- kleine Punkte aus Abschnitt 8: Lichtreste am Boden, Prüfstand ohne klaren Zweck

**Regel für andere Orte (ChatGPT, 2026-12-24):** Kein Umbau auf Vorrat. Ein Ort wird ausgebaut, wenn eine konkrete Geschichte ihn braucht. Q-23 bleibt dafür offen.
