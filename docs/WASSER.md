# Wassersystem

Stand 2026-12-30, von Arman als vorläufige Arbeitsgrundlage angenommen, keine weiteren Einzeltests. Für Seen, Meere, Flüsse und Überschwemmungen. Keine neue Abhängigkeit, kein fremder Code.

| Datei | Aufgabe |
|---|---|
| `src/lib/wasser.ts` | Rechnung: Höhe, Neigung, Strömung, treibende Dinge, Spritzer |
| `src/lib/wasserflaeche.ts` | Zeichnung: Farben, Spiegelung, Glanz, Schaum, Tropfen |
| `src/sets/see.ts` | erster Ort damit: See mit Wald, Steg, Schilf und Kahn |
| `tests/wasser.test.mjs` | 12 Tests |

## 1. Prinzip

- Alles folgt nur aus der Zeit in Sekunden. Kein Bild braucht das vorige.
- Die gezeichnete Fläche hat genau die gerechneten Höhen. Was schwimmt, sitzt deshalb auf dem sichtbaren Wasser.
- Ändert sich ein Tempo, wird über die Zeit summiert. Dadurch springt nichts.

## 2. Bedienung

```ts
const w = wasser("see", { pegel: [[2, 0], [10, -2.6]], wellen: { hoehe: 0.1 }, wirbel: [{ ...SEE_WIRBEL, staerke: [[1, 0], [5, 1]] }] });
const stand = flaeche.zeige(w, t, { koerper });            // zeichnen
const ort = treibt(w, { x: 5, z: -6 }, t0, t, 0.55);       // wohin der Kahn treibt
setze(kahn, schwimmt(stand, ort.x, ort.z, ort.dreh, rumpf)); // Höhe, Neigung, Drehung
```

| Gruppe | Werte |
|---|---|
| Vorlagen | `see`, `meer`, `fluss`, `flut`. Gerendert ist nur `see` |
| Pegel | `pegel`, fest oder Verlauf |
| Wellen | `hoehe`, `laenge`, `tempo`, `richtung`, `streuung`, `spitz` |
| Strömung | `richtung`, `tempo` |
| Wirbel (bis 3) | Ort, `radius`, `kern`, `mulde`, `tempo`, `sog`, `sinn`, `staerke` |
| Zeichnung | `farben`, `stufen`, `spiegelung`, `licht`, `glanz`, `schaumUfer`, `schaumKamm`, `schaumWirbel`, `schaumRand`, `straehnen`, `kraeusel`. 0 schaltet aus |
| Spritzer | Ort, Zeitpunkt, Zahl, Höhe, Weite, Größe, Saat |

Ort `see` im Plan: Effekte `wirbel`, `sinkt`, `steigt`, `platsch`, Winkel `weit`, `kahn`, `steg`.

## 3. Lake Peigneur

- Belegt (über die Auswertung des Berichts, nicht im Original geprüft): Wirbel von etwa 400 m, kein Trichter festgestellt.
- **Nicht belegt:** Tiefe, Form, Drehrichtung und Tempo. Alle Werte in `SEE_WIRBEL` sind gestaltet.
- Der gebaute See ist eine kleine Bühne: Wirbel 26 m breit, Mitte 0,85 m tiefer, steilste Stelle etwa 19 cm je Meter. Das sind keine historischen Maße.

## 4. Vorbilder

Gelesen wurden Beschreibungen, übernommen nur allgemein bekannte Prinzipien, selbst geschrieben:
- Farbe und Schaum nach Wassertiefe: [Stylized Water Shader](https://alexanderameye.github.io/notes/stylized-water-shader), [Toon Water](https://godotshaders.com/shader/toon-water/)
- Muster mit der Strömung bewegen: [Catlike Coding, Flow](https://catlikecoding.com/unity/tutorials/flow/texture-distortion/). Unser Weg ist anders: Koordinaten entlang der Spirale statt überblendeter Verzerrung
- Eigene Messungen an Wasser im Referenzstil: heller zum Horizont, wenige liegende Striche

## 5. Die Bilder

Ausnahme verbraucht. `mikrotest/wasser/A_ruhiger_see.jpg` (Bild 60) und `B_flacher_wirbel.jpg` (Bild 390, zehn Sekunden Wirbel), 1080 × 1920. Rechenzeit 4,8 und 2,6 s.

**Gut:** Verlauf von Türkis nach Blau, Lichter auf den Wellen, Uferschaum, Schatten vom Steg. Der Wirbel ist sofort lesbar, breit und ohne Loch. Der Kahn liegt sichtbar im Wasser und ist mitgetrieben.

**Bild B V2** (`B_flacher_wirbel_v2.jpg`, einmal neu gerendert, Ausnahme verbraucht): Arman hat die Bilder am 2026-12-30 freigegeben und V2 beauftragt.

**Nach der ersten Runde behoben, Ergebnis in V2:**

| Fehler im Bild | Ursache | Änderung | in B V2 |
|---|---|---|---|
| gepunktete Fehllinien im Wirbel (B) | Liniendicke an einer Sprungstelle falsch gemessen | Steigung vor dem Falten messen | weg |
| zu viele grelle Glanzflecken (A, B) | Schwelle zu niedrig | gerechnet etwa 1 bis 3 % der Fläche statt 1 bis 5 % | ruhiger, neben dem Wirbel noch ein heller Fleck |
| Sand und Wiese gegenüber eckig | Bodennetz dort zu grob | feineres Netz | besser, Stufen noch leicht sichtbar |
| senkrechte Farbkante links im Wasser | harter Farbwechsel in der Uferspiegelung | Farben gemittelt | weg |
| Tuschestriche unter Bug und Heck | Rumpf zu tief unter Wasser | Rumpf unten gekürzt | Rumpf sauber geschlossen |
| Schilf fast schwarz | Tuschestrich so breit wie der Halm | Schilf ohne Tusche | grün und klar |

**Bewegungstest** (`out/wasser/wasser_bewegung.mp4`, 195 Bilder, stumm, ein Render in 212 s, Ausnahme verbraucht, liegt nur lokal): 1,5 s ruhiger See, dann wächst der Wirbel. Beurteilt an Einzelbildern und der Änderung von Bild zu Bild, nicht am laufenden Film.
- Kein Sprung, auch nicht beim Start des Wirbels. Keine kaputten Bilder. Glanz wandert, statt von Bild zu Bild zu würfeln. Der Kahn treibt an.
- Danach im Code geändert, **noch nicht im Bild gesehen**: Schaummitte wurde bei Sekunde 5 bis 6 zum weißen Klecks (Rand ruhiger, Wasserlücken). Glanz lief als greller Strich quer durch den Wirbel (dort fast aus).

**Offen:**
- Die Mulde selbst sieht man kaum, der Wirbel lebt von den Linien. Das ist die Folge von „flach“. Ein tieferer Kamerawinkel zeigt sie besser.
- Schaumlinien im Wirbel sind sehr weiß und grafisch. Geschmacksfrage für Arman.
- Bäume gegenüber spiegeln sich nur schwach.
- Wolken sind oben angeschnitten und eckig.
- Der Kahn treibt in den ersten fünf Sekunden nur langsam los. Im Clip früher starten oder stärker ziehen lassen.
- Meer, Fluss, Flut, Abend, Nacht, Pegelwechsel und Spritzer sind gerechnet oder getestet, aber nie gerendert.
- Für die Szene mit leerem See fehlt der Schlammboden.
