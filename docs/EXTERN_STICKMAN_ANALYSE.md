# Analyse: 3d-stickman-animation (2026-12-30, REVIEW_REQUIRED)

Quelle: [Clara-Vale-Studio/3d-stickman-animation](https://github.com/Clara-Vale-Studio/3d-stickman-animation), Stand `e57530f`.
Gelesen wurden Anleitung, Beispielfilm und Werkzeuge. **Nichts installiert, nichts ausgeführt, nichts übernommen.** Einen fertigen Film daraus habe ich nicht gesehen, nur Code und das Figurenbild. Urteile über die Wirkung sind deshalb Vermutungen.

## 1. Ergebnis

**Kein Umstieg.** Das System ist einfacher als unseres: starre Figurenkarten, Bewegung nur als Verschieben und Hüpfen, eine fest programmierte Beispielgeschichte. Es ist mit uns verwandt: Es nennt `claude-animated-shorts` als Vorlage. Daraus stammen auch unsere Tonbausteine in `vendor`.
Stark ist es bei drei Dingen: Szenen mit vielen Statisten, Effekte als feste Pakete und ein Storyboard, das man vor dem Rendern ansehen kann.

## 2. Vergleich

| Bereich | Haben wir | Dort | Besser |
|---|---|---|---|
| **Kameraregie** | Fahrten, Schwenk, Kreis, Verfolgung, Schärfe, Stoß und Reißschwenk im Plan. Prüfung von Bildrand, Achse und Tempo | Schlüsselbilder je Einstellung, Schärfe, Rauschen als Wackeln. Keine Prüfung | wir. **Dort besser als Beispiel:** starke Wechsel von 17 bis 125 mm, Kranfahrt über das ganze Feld, tiefe Froschsicht |
| **Figuren** | Gelenke, Gang mit Fußkontakt, Gewicht, Blickziel, Griffe, Blinzeln | ein Bild je Pose, hartes Umschalten am Wort, Gleiten mit Hüpfen, Blinzeln | wir, deutlich |
| **Hintergrund** | dichte Orte. `crowd` lässt Spaziergänger durch einen Ort laufen, mehr Menge ist je Clip von Hand gebaut | `build_crowds`: viele Statisten in lockeren Reihen, gespiegelt, leicht verschieden groß, mit Liste, wann sie sichtbar sind | **dort** bei großen Mengen, bei uns gehen sie dafür |
| **Licht** | Profile, Stimmungen, Lampen auf Figuren, geplante Wechsel | vier Stimmungen, Blitzlicht bei jeder Explosion, Tag und Nacht im Zeitraffer | wir. Das Blitzlicht am Effekt ist gut |
| **Materialien** | gezeichnete Texturen, violette Schatten, Tusche | prozeduraler Matsch, Holz, Sandsack mit Relief, realistischer | anderer Stil |
| **Effekte** | Staub, Dampf, Explosion in einzelnen Clips, Flüssigkeit als Baustein | `boom`, `puff`, `muzzle`: Bild, Licht und Ton mit **einem** Aufruf | **dort**, weil nichts vergessen werden kann |
| **Ton** | Geräusche am Ereignis, Stereo, echte Instrumente, Umgebungston, −15 LUFS | alles künstlich erzeugt und mono, −14 LUFS. Effekte werden unter der Stimme leiser. Musik wird je Geschichte geschrieben und **stoppt am Aufschlag** | Technik wir, Musikdramaturgie **dort** |
| **Storyboard** | genauer Plan und Prüfungen, aber nur als JSON. Kontaktbogen erst aus Bildern | eine Seite mit Text, Zeit, Bildidee und Figur, vor jedem Render | **dort**: Arman kann es lesen |
| **Wortzeiten** | gemessen, siehe Q-51 | vom Online-Sprachdienst mitgeliefert | dort bequemer, aber unsere Stimme geht damit nicht |

## 3. Was wir übernehmen sollten

Als Idee mit eigenem Code, in dieser Reihenfolge. **Nichts davon ist gebaut.**

| Nr. | Technik | Nutzen | Aufwand | Phase |
|---|---|---|---|---|
| 1 | **Lesbares Storyboard** aus unserem Plan: je Einstellung Satz, Zeit, Handlung, Kamera, Reaktion, Ton. Eine HTML-Datei ohne Render | Geschichte und Regie beurteilen, bevor Renderzeit weg ist | klein | 06 |
| 2 | **Musik stoppt am Treffer** und setzt nach der Reaktion wieder ein. Heute geht Stille nur für eine ganze Einstellung | Pointen bekommen Raum. Passt zu den Pausen aus 14b | klein | 15 |
| 3 | **Effektpaket am Ereignis:** Bild, kurzes Licht, Kamerastoß und Ton aus einem Eintrag | Treffer wirken gleichzeitig, weniger Fehler | mittel | 13 |
| 4 | **`crowd` ausbauen** für Totalen: stehende Reihen, wenige Posen, gemeinsame Reaktion auf ein Ereignis | vollere Welten ohne Handarbeit je Clip | mittel | 09, erst wenn eine Geschichte ihn braucht |
| 5 | Effekte unter der Stimme etwas leiser | Verständlichkeit | klein | 15, zuerst anhören |

Zusätzlich zwei Hinweise für die Regie, ohne Code: mehr Mut zu sehr langen und sehr weiten Brennweiten im selben Clip, und weiße Dinge nie vor blassen Himmel stellen.

## 4. Was nicht passt

- **Blender:** Wir rendern direkt mit three.js. Ein Wechsel würde Figuren, Licht, Orte und Prüfungen entwerten.
- **Starre Figurenkarten und Hüpfen statt Gehen:** ein Rückschritt gegenüber Phase 07, 08 und 12.
- **Ihre Figuren:** weißer Kopf, Bohnenkörper und Tuschelinie sind unseren schon ähnlich. Übernahme würde unsere Welt verwechselbar machen.
- **Realistischer Matsch, Nebel über allem, gedämpfte Farben:** gegen unseren hellen, kräftigen Look.
- **Sprachdienst `edge-tts`:** schickt den Text an Microsoft. Bei uns bleibt die Stimme lokal.
- **Wackeln per Zufallsrauschen:** Unsere Kamera bewegt sich nur nach Plan.
- **Schnittzeiten im Programmcode:** Ein neuer Text macht dort die Einstellungen kaputt. Unser Plan ist besser getrennt.

## 5. Lizenz

- **Apache 2.0.** Nutzung, Änderung und kommerzielle Verwendung sind erlaubt.
- Bei Übernahme von **Code**: Lizenztext beilegen, geänderte Dateien kennzeichnen, vorhandene Hinweise und die `NOTICE` erhalten.
- Markennamen sind nicht mitlizenziert. Schriften, Stimmen und Programme haben eigene Bedingungen.
- Die `NOTICE` nennt zwei Vorlagen. Für `claude-animated-shorts` liegt die MIT-Lizenz bei. Für **`parthandparthfamily-cloud/ricksclips` steht dort keine Lizenz**. Was von dort stammt, ist nicht erkennbar.

**Folge:** keinen Code und keine Bilder kopieren. Ideen selbst bauen. Das ist keine Rechtsberatung.
