# Wal-Rezept (2026-12-21)

Arman: Beim Wal (22.11., `src/videos/whalefull`) haben Figuren, Animation und Look gepasst. Neue Clips werden wieder so gebaut.
Gemessen am Wal-Video: Sättigung 41, Helligkeit 136. Rattenschwanz v7 kam nur auf 20 und 97.

## Was der Wal anders macht als der Rattenschwanz

| | Wal | Rattenschwanz v7 |
|---|---|---|
| Figuren | flache Karten mit **gezeichneten Armen** (`bodyFront`, Arm-Posen wie hip, up, cross, lift) | flache Karte mit **echten 3D-Schlauch-Armen** (`toastrick/puppet.ts`) |
| Kamera | **eine Einstellung pro Satz** (19 Shots), Kamerapunkte landen auf Wörtern, Push und Ruck (`camOf`), Schnitte und Überblendungen | **lange Kamerafahrten** pro Ort (`lib/flight.ts`), 8 Fahrten |
| Figurgröße | groß, frontal, nah | oft klein in vollen Szenen |
| Licht | Wal-Presets WARM und EVENING | eigene `ownLight`-Werte (warm, blaue Schatten) |
| Look | `GRADES.day`, Sättigung +0.12, Bloom 0.5, normale Linien | gedämpfter Grade (sat ~0.8), dünne Linien, Dunst und Grain (`atmos.ts`) |
| Orte | wenige große Formen, knallige Grundfarben | viele kleine Requisiten, beige, grau und braun |

## Regeln für den Wal-Weg
1. Pro Satz eine Einstellung (Beschreibung des Wals, keine Pflicht: neue Clips nach [REGIE.md](REGIE.md)). Die Kamera landet auf dem Schlüsselwort, bei Pointen gibt es Push und Ruck.
2. Figuren groß ins Bild. Arme sind gezeichnet (Posen), keine 3D-Arme.
3. Die Grundfarben der Orte sind kräftig: knallige Flächen statt beige und grau.
4. Kein Dunst, kein Grain. Licht über die Wal-Presets: `"look": "wal"` im Plan ([LICHT.md](LICHT.md)).
5. Den alten Schalter `wal` in `CodeShort` nicht mehr benutzen: Er ändert nur die Nachbearbeitung.
