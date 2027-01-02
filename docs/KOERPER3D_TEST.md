# 3D-Techniktest: räumlicher Körper mit gezeichnetem Gesicht

Status: REVIEW_REQUIRED · 2027-01-02 · isolierter Prototyp in [studien/koerper3d](../studien/koerper3d). Die Engine unter `src/` ist unverändert, keine Figur ist umgestellt, nichts wurde installiert.

**Aufgelöst:** ChatGPT wählte viermal 3D, zweimal E. Stehen ging an E, damit ist die Bedingung aus Abschnitt 4 nicht ganz erfüllt. Zuordnung und Folgerung: [FIGUREN_VORSCHLAG.md](FIGUREN_VORSCHLAG.md).

## 1. Aufbau
- **Ein Plan für beide Seiten:** gleiche Küche, Kamera, Sonne, Figur, Kleidung, Farben, Miene, Fußpunkte, Tasse und Haltung. Für die 3D-Seite fallen nur die Karten weg, der Körper tritt an dieselbe Stelle.
- **Kopf:** runde, leicht abgeflachte Form mit schmalerem Kinn. Das Gesicht ist die Zeichnung von E als Textur, sie folgt der Kopfdrehung.
- **Haare und Helm:** echte Formen um den Kopf, sie werfen Schatten.
- **Rumpf:** eine weiche, unten runde Form entlang einer biegsamen Rückenlinie.
- **Arme und Beine:** ein durchgehender Schwung je Glied. **Hände:** kleine Formen mit Fingern, der Griff sitzt am Henkelpunkt der Tasse.

## 2. Material und Licht
| Mittel | Entscheidung |
|---|---|
| Toon-Shading | ja, aber weich: eine Stufe plus ein flacher, breiter Verlauf. Harte Stufen sind nicht getestet |
| Glanz, Spiegelung, Lichtkante | keine |
| Haut | fast flach, der Schatten nur leicht violett. Das Gesicht bleibt lesbar |
| Stoff und Haar | deutlicher Verlauf, damit Volumen entsteht |
| Umgebungslicht | dieselben Werte wie bei E, dazu dessen Fülllicht |
| Schlagschatten | aus der vorhandenen Sonnenkarte, farbig statt schwarz |
| Kontaktschatten am Boden | die vorhandenen der Engine, für beide gleich |
| Kontur | umgestülpte Hülle mit fester Stärke am Bildschirm, zur Schattenseite dicker |
| Doppelkonturen | vermieden: Die Hülle liegt 11 mm hinter der Fläche, am Haaransatz zeichnet ein eigener Strich |

Eingestellt am groben Nachbau auf dem Prozessor, vor dem ersten Renderbild. Danach wurde nichts mehr geändert.

## 3. Was nicht ganz gleich ist
- Die 3D-Seite braucht Angaben, die eine flache Zeichnung nicht kennt: Richtung von Ellbogen und Fingern in die Tiefe, Drehung der Brust gegen die Hüfte, in zwei Motiven einen Handpunkt neben statt auf dem Körper.
- Das Kopfnicken wirkt im Raum stärker als in der Zeichnung und ist dort auf 62 % gesetzt.
- **Farbe:** Haar (Motive 1 bis 5) und Uniform samt Helm (Motiv 6) fallen trotz gleicher Farbwerte verschieden hell und kräftig aus. Die Skizze zeigte das nicht. Wahrscheinliche Ursache ist der Schleier im Figurenlicht, der nur auf E wirkt. Das ist ein Störfaktor: Wer nach Farbe wählt, bewertet nicht den Körper.
- **Nach der Wahl ergänzt:** Der Kopf von E wird in der Aufsicht gestaucht. Den Hutschatten im Gesicht hat nur 3D, gemalte Glanzstreifen nur E. In Motiv 3 ist der greifende 3D-Arm um 15 % gestreckt.
- Motiv 6 nutzt den Wachmann. Für ihn steht die Sonne höher, damit überhaupt ein Hutschatten entstehen kann.

## 4. Die sechs Blindvergleiche
| | Motiv | Bild |
|---|---|---|
| 1 | entspannt stehen, Dreiviertelansicht | [Bild 1](../studien/bilder/koerper3d_blind_1.jpg) |
| 2 | nach der Tasse greifen | [Bild 2](../studien/bilder/koerper3d_blind_2.jpg) |
| 3 | tief vorgebeugt | [Bild 3](../studien/bilder/koerper3d_blind_3.jpg) |
| 4 | Rücken, Blick über die Schulter | [Bild 4](../studien/bilder/koerper3d_blind_4.jpg) |
| 5 | Kamera schräg von oben | [Bild 5](../studien/bilder/koerper3d_blind_5.jpg) |
| 6 | Hut und Gesicht | [Bild 6](../studien/bilder/koerper3d_blind_6.jpg) |

Die Seiten sind je Paar ausgelost. Vielversprechend heißt: 3D gewinnt mindestens vier von sechs, und Stehen (1) sowie Greifen (2) sehen nicht schlechter aus.

## 5. Gemessen
Zwölf Berechnungen, 540 × 960, keine gescheitert, keine wiederholt, keine Warnung. Je Bild ein frischer Browser.

| | E | 3D |
|---|---|---|
| Zeit je Bild, Mittel Motiv 2 bis 6 | 1,28 s | 1,29 s |
| Spanne | 1,20 bis 1,37 s | 1,17 bis 1,40 s |
| Arbeitsspeicher Browser, Spitze, Mittel | 827 MB | 869 MB |
| Dreiecke der Figur mit Kontur | nicht gezählt | 55.000 bis 72.000 |
| Körper je Bild neu berechnen (Prozessor, ohne Gesichtszeichnung) | nicht gemessen | 11 bis 22 ms |

Motiv 1 ist im Mittel nicht enthalten: Dort lief das allererste Bild (3D, 5,2 s) mit kaltem Zwischenspeicher, E danach 1,4 s. Fünf Bilder je Seite sind wenig. Belastbar ist nur: Bei einer Figur gibt es keinen spürbaren Zeitunterschied. Die Zeit in einem laufenden Film und mit mehreren Figuren ist nicht gemessen.

| Aufwand | Befund |
|---|---|
| Neue Figur | Der Wachmann entstand aus denselben Plandaten wie bei E. Neu gebaut werden musste nur der Helm. Lange Haare, Mantel und Brille gibt es in 3D noch nicht |
| Neue Pose | dieselbe Haltung wie bei E, dazu zwei bis drei Richtungen je Arm |
| Drehung, Verdeckung | rechnet der Raum selbst, ohne Sonderfall |
| Szenenplan | passt unverändert, ein kleiner Zusatz je Figur |
| Einzelbilder | gleiche Geometrie in beliebiger Reihenfolge, per Test belegt. Bildpunkte wurden nicht doppelt gerendert |

## 6. Antworten
1. **Was könnte entfallen?** Extrakarten für greifende Arme, Kartenkorrektur beim Drehen, eigene Zeichnung für Profil und Rücken, Nachhilfe für freie Gesichter, eigenes Schattenbild je Karte. Gemalte Fußschatten bleiben vorerst.
2. **Neue Schwierigkeiten?** Ellbogen und Finger brauchen Richtungen in die Tiefe. Körperteile können sich durchdringen, das prüft noch nichts. Umrisse innerhalb der Figur brauchen Pflege. Jede Frisur und jedes Kleidungsstück ist ein kleines Modell.
3. **Bewegungsbausteine?** Die Haltungsdaten sind dieselben, deshalb sollten sie laufen. Getestet ist das nicht.
4. **Was bleibt von der Engine?** Räume, Kamera, Licht, Dinge, Schnitt, Ton, Plan und Haltungen. Neu wären Körperbau, Material und Kontur: im Prototyp rund 350 Zeilen.
5. **Bleibt der gezeichnete Charakter?** Teilweise. Gesicht ja, im Stehen wirkt die Figur steifer als gezeichnet.
6. **Blender?** Nicht nötig für das, was hier zu sehen ist. Denkbar für aufwendige Frisuren oder Kopfbedeckungen.
7. **Langfristig?** 3D nicht weiterführen, siehe [FIGUREN_VORSCHLAG.md](FIGUREN_VORSCHLAG.md).
8. **Ungeprüft:** jede Bewegung, flimmernde Konturen, Sprechen, mehrere Figuren, Kontakt zwischen Figuren, Nacht- und Lampenlicht, Full HD, Nahaufnahme von Händen, übrige Kleidung und Frisuren.

## 7. Nachrechnen
`node studien/koerper3d/skizze.mjs <ordner>` zeichnet beide Seiten ohne Render. `node studien/koerper3d/shader.mjs` prüft die Materialien. `node --test tests/koerper3d.test.mjs` prüft den Körper.
