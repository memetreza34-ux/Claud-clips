# Warum Ricks Figuren hochwertiger wirken (2027-01-02, REVIEW_REQUIRED)

Nur Recherche und Analyse. Nichts gebaut, gerendert, installiert oder gelöscht. Variante E bleibt vorläufig.

**Kennzeichen:** **A** Originalquelle · **B** im Bild nachvollziehbar · **C** Vermutung · **D** eigene Empfehlung

## 1. Kurzfassung

1. **E hat Ricks Maße, aber nicht sein Spiel.** Bei uns dreht sich meist nur der Kopf. Bei Rick und im Kaffeevideo erzählt der ganze Körper.
2. **Ricks Figuren verhalten sich in den geprüften Szenen wie echte 3D-Körper** mit aufgelegtem flachem Gesicht (B). Unsere sind Zeichnungen auf einer Karte. Drehung, Blick von oben, Verdeckung und Schatten müssen wir einzeln nachahmen.
3. **3D allein löst es nicht.** Ein fremdes Projekt mit echten 3D-Figuren wirkt schwächer als unser Kaffeevideo.
4. **Empfehlung (D):** three.js, Orte, Stimme und Regie behalten. Keine Variante F. Mit sechs Standbildern prüfen, ob ein einfacher 3D-Körper mit gezeichnetem Gesicht die Karte ersetzen soll.

## 2. Wie produziert der Kanal?

| Befund | Art | Quelle |
|---|---|---|
| Kanal seit August 2025. Keine Angabe zu Software, Studio oder Team | A | [Kanalseite](https://www.youtube.com/@RicksClips3000) |
| Erst Filmausschnitte, dann fremde Comics. Dort steht, der Kanal mache nur die Stimme, zuletzt gesehen am 2026-08-01 | A | [erstes Video](https://www.youtube.com/watch?v=OLs-InoExc4), [Comic 1](https://www.youtube.com/watch?v=GJWhVyk_FjA), [Comic 2](https://www.youtube.com/watch?v=olqsHmuHtis) |
| Ältester gefundener Zeichentrick dieser Art am 2026-10-06, in der angesehenen Szene flach. Aufrufe trotzdem: 7,4 Mio. | A Datum und Zahl, B Look | [Teleportation](https://www.youtube.com/watch?v=WbRdDyaPuAU) |
| Neun Tage später räumliche Welt und Figuren | B | [Spielhalle](https://www.youtube.com/watch?v=eQR3pgMiUF0) |
| Mindestens zwei der neuesten Videos zeigen realistische 3D-Menschen statt Strichfiguren | B | [28.12.](https://www.youtube.com/watch?v=MXtEFoqZHmc), [01.01.](https://www.youtube.com/watch?v=h341nRkRaNA) |
| Fertige Modelle, Team, Automatisierung oder KI hinter dem Tempo | C, **unbelegt** | – |

**Keine Aussage des Kanals zum Werkzeug gefunden.** Anleitungen „wie Rick“ stammen von Dritten ([oVideo](https://ovideo.io/resources/best-tools-to-make-videos-like-ricks-clips), [Style-Kit](https://github.com/Xbruza/ricksclips-style-kit), [Tutorial](https://www.youtube.com/watch?v=MnT_RcKIZdk)). Sie zeigen, wie man den Look nachbaut, nicht wie er entsteht. Auf Reddit und in Foren war nichts Belastbares. Unser Maßstab wandert also gerade selbst weiter.

**Belegtes Vorbild für die Bauart (A):** Worthikids beschreibt für „Bigtop Burger“ überwiegend 3D in Blender, nur die Gesichter sind von Hand flach darübergezeichnet ([Interview, 2022](https://animationobsessive.substack.com/p/how-worthikids-makes-hit-animation)).

### Karte oder Körper? (B)
Im Browser Bild für Bild angesehen, Bildnummern bei 30 Bildern je Sekunde:
- **Drehung**, Spielhalle, Bild 754 bis 761: Haar läuft um den Kopf, das Gesicht verschwindet am Rand, der Rumpf dreht mit. Andere Drehungen springen in einem Bild (801 auf 802).
- **Bücken** am Sofa ([Einbrecher](https://www.youtube.com/watch?v=nzbkkEZFM8g), ab Bild 85): Rumpf kippt, Knie tragen, das hintere Bein wird dunkler.
- **Licht:** Hutschatten läuft gekrümmt über das Gesicht, ein Lichtfleck fällt durchgehend über Figur und Wand. Nahe Hände sind glänzende Kugeln.

Unsere alte Referenzanleitung widerspricht sich hier: `motion.md` nennt echte 3D-Körper, `characters.md` und `lighting.md` nennen Karten. **Das haben wir früher übersehen.** Das genaue Verfahren bleibt C, und nicht jedes Video muss gleich gebaut sein.

## 3. Vergleich mit unseren Figuren

![Kaffeevideo, Pokaltest und Variante E](../studien/bilder/figuren_ursachen.jpg)

Nur eigene Bilder. Die Tafel mit Rick liegt bei Arman, nicht im Repo. Szenen und Licht sind verschieden, es ist also kein reiner Figurenvergleich.

| Merkmal | Rick | Kaffee / Pokal | E |
|---|---|---|---|
| Kopf, Proportion | schlicht, breiter als hoch | mehr Nase, Ohren, Plastik | **nah an Rick** |
| Augen | meist halb geschlossen, selten groß | klar, wechselnd | oft groß und weiß: wirkt dauernd erschrocken |
| Haltung, Gewicht | ganzer Körper, Knie tragen | **am stärksten bei uns** | Rumpf steif, Beine fast gerade |
| Arme, Hände | dünn und dunkel, aber große Pose vor ruhiger Fläche | hell mit dunkler Linie, gut lesbar | dünn und dunkel vor unruhigem Grund |
| Strich | dick und dünn, gleich auf dem Bildschirm | kräftig | passend, **nicht das Hauptproblem** |
| Kleidung | eine kräftige Farbe, wenig Teile | klare Flächen | etwas zu viele Teile |
| Licht | läuft über Kopf und Hut | gemalter Verlauf | gemalter Verlauf, keine gekrümmten Schatten |
| Perspektive | hinten, oben, im Kreis | vorn und seitlich | vorn und seitlich |
| Posenwechsel | oft 1 bis 4 Bilder, dann ruhige Pose | Ausholen, Stoß, Nachschwingen | 7 bis 18 Bilder, weich |
| Bildaufbau | ruhige Fläche hinter dem Kopf | ruhig | Unruhe hinter Köpfen 11,5 in Bankraub gegen 2,6 im Pokal |

**Stichprobe Handkontrast:** Hand gegen Wand 1,1 : 1 im Pokal und 1,1 : 1 beim Polizisten in E. Trotzdem liest man nur die erste. Sie ist hell **mit dunkler Linie**, die zweite ist durchgehend dunkel. Der Zahlenwert allein hätte in die Irre geführt.

## 4. Ursachen

| Unterschied | Warum | Ebene | Mit Karten lösbar? |
|---|---|---|---|
| Körper spielt kaum | kleine Ausschläge, fast gerade Beine, Posen zu ähnlich | **Animation, Regie** | **ja**, der Pokal beweist es |
| Hände verschwinden | dunkle Glieder ohne zweite Farbe, unruhiger Grund | Design, Regie | **ja** |
| dauernd große Augen | Grundform falsch gewählt | Design | ja |
| weiche, gerechnete Bewegung | viele Federn, zu wenig klare Haltepose | Animation | ja |
| nur Front und Seite | `richtung` und `blickwinkel` in Bankraub ungenutzt | Regie | ja |
| Drehung bis zum Rücken | jede Ansicht ist eine eigene Sonderrechnung in `figur.ts` | **Architektur** | teilweise, teuer |
| Blick von oben, Verkürzung | Karte dreht sich nur um die Hochachse (`spiel.ts`) | **Architektur** | nein, nicht sauber |
| Schatten über Kopf und Hut | eine Karte hat keine Rundung (`cardshade.ts`) | **Architektur** | nur vorgetäuscht |
| Greifen, Sitzen, Verdecken | Gelenke rechnen in 2D, Tiefe geschätzt, Zusatzkarten für Hände | **Rigging, Architektur** | je Fall eine Sonderregel |

Die ersten fünf Zeilen würden auch mit 3D bleiben. Die letzten vier kosten uns bei Karten jedes Mal neu Zeit.

## 5. Techniken im Vergleich

Noten 1 bis 5, **5 ist gut**, auch bei Tempo, Speicher, Kosten und Umstieg. Die Noten sind meine Einschätzung (D), kein Messergebnis.

| | Three.js Karten (heute) | **Three.js 3D-Körper, Gesicht gezeichnet** | Blender Toon 3D | Blender Grease Pencil | Spine | Rive | Moho | After Effects | OpenToonz |
|---|---|---|---|---|---|---|---|---|---|
| Bildqualität | 3 | 4 | 5 | 4 | 3 | 3 | 4 | 4 | 4 |
| Körperbewegung | 3 | 4 | 4 | 3 | 4 | 3 | 5 | 4 | 4 |
| Gesichter | 4 | 4 | 4 | 5 | 3 | 3 | 5 | 4 | 5 |
| Einbindung in den Raum | 2 | 5 | 5 | 4 | 1 | 1 | 1 | 2 | 1 |
| Kamerafreiheit | 2 | 5 | 5 | 3 | 1 | 1 | 2 | 2 | 1 |
| Automatik | 5 | 5 | 4 | 3 | 3 | 3 | 3 | 3 | 2 |
| Steuerbar durch Claude | 5 | 5 | 4 | 3 | 2 | 2 | 2 | 2 | 2 |
| Wiederverwendung | 4 | 5 | 5 | 3 | 4 | 4 | 4 | 3 | 2 |
| Tempo auf dem M4 | 5 | 4 | 2 | 2 | 5 | 5 | 4 | 3 | 4 |
| Speicher | 4 | 4 | 3 | 3 | 5 | 5 | 4 | 2 | 4 |
| Kosten | 5 | 5 | 5 | 5 | 3 | 4 | 2 | 1 | 5 |
| Kommerziell nutzbar | 5 | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 5 |
| Umstieg | 5 | 4 | 1 | 1 | 2 | 2 | 1 | 1 | 1 |
| Zukunft | 2 | 5 | 5 | 3 | 2 | 2 | 2 | 2 | 2 |

**Fakten dazu:**
- **Tempo:** three.js bei halber Größe 0,5 bis 0,9 s je Bild. Blender bei halber Größe 4,5 s schnell, 11 s voll (alte Messung, [scripts/blender](../scripts/blender/README.md)). Ein Short mit 45 s braucht damit rund 11 bis 20 Minuten gegen 1,7 bis 4,1 Stunden. Die 3D-Figur in three.js ist **ungemessen**.
- **Blender** 5.2.2 ist schon installiert und kostenlos, Ergebnisse gehören uns ([FAQ](https://www.blender.org/support/faq/)). Die Linien von Line Art werden je Modifier neu gerechnet, Stapeln bremst ([Handbuch](https://docs.blender.org/manual/en/3.6/grease_pencil/modifiers/generate/line_art.html)).
- **Spine** Essential ab 69 $, Professional ab 379 $, einmalig ([Preis](https://esotericsoftware.com/spine-purchase), Angaben dort teils widersprüchlich). Die Laufzeit verlangt eine Editor-Lizenz ([Lizenz](https://github.com/EsotericSoftware/spine-runtimes/blob/HEAD/LICENSE)).
- **Rive:** gratis mit Startbild im Export, ohne ab 9 $ im Monat bei Jahreszahlung ([Preis](https://rive.app/pricing)). **Moho Pro 14:** 399,99 $ ([Shop](https://moho.lostmarble.com/upgrade)). **After Effects:** ab 22,99 $ im Monat in den USA ([Adobe](https://www.adobe.com/products/aftereffects/plans.html)), Duik dazu frei ([Duik](https://github.com/rxlaboratory/duik)).
- **OpenToonz** ist frei, BSD ([Code](https://github.com/opentoonz/opentoonz)), lebt aber von Handzeichnung. **Synfig** (GPL), **Inochi2D** (BSD) und **DragonBones** (MIT) sind frei, lösen aber wie Spine nur 2D.

**Mischformen:** Karten für Statisten und Fernes, 3D-Körper für Hauptfiguren: sinnvoll. Blender nur für einzelne Glanzbilder: möglich, aber zwei Looks. 2D-Programme als Kartenlieferant: löst genau unsere Raumprobleme nicht.

## 6. Werkzeuge und Methoden

| Fund | Lizenz | Urteil nach Blick in Code oder Anleitung |
|---|---|---|
| [claude-3d-animated-shorts](https://github.com/thuann-vn/claude-3d-animated-shorts) | MIT, Möbel CC0 | **Nützlichster Fund.** `stickrig.js`: Kugelkopf, Gesicht als Auflage, Röhrenarme, 3D-Gelenke, Linie in Bildschirmpixeln, alles in three.js. Technik machbar. Bildbeispiele: steife Posen, eckiger Rumpf, Plastikwirkung. Das mitgenutzte Skelett „Xbot“ liegt nicht bei, dessen Rechte wären zu klären |
| [ricksclips-style-kit](https://github.com/Xbruza/ricksclips-style-kit) | MIT | wie wir: Karten in 3D-Welt. Eigene Einsicht dort: gerechnetes Wackeln ist kein Spiel |
| [ricks-clip-skill](https://github.com/JosuaZxz/ricks-clip-skill) | MIT | nur Dateiliste geprüft: ebenfalls gezeichnete Karten, dazu Blender. Kein neuer Weg erkennbar |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | GPL-3.0 | gut zum Ausprobieren von Hand. Für uns unnötig, Blender läuft auch per Skript |

Klassisches Handwerk nach [Lasseter, 1987](https://courses.cs.washington.edu/courses/cse457/03au/misc/p45-lasseter-tricks.pdf), und was uns davon fehlt (D): **Inszenierung** (eine Idee, klarer Umriss), **Ausholen**, **Timing** für Gewicht, **Übertreibung**. Prüffrage je Pose: Versteht man sie als schwarzen Umriss?

## 7. Die zwölf Fragen

1. **Warum wirken Ricks Figuren hochwertiger?** Klare Körperpose, ruhiger Hintergrund, echtes Verhalten im Raum. Der Kopf selbst ist einfacher als unserer.
2. **Was war grundsätzlich falsch?** Wir haben Maße kopiert und Zeichnungen getauscht, statt zuerst Spiel und Bauart zu prüfen.
3. **Ist E unsere beste Lösung?** Nein. E hat den besseren Kopf, aber das schwächere Spiel. Als „endgültig“ war E zu früh.
4. **War die Kaffeefigur besser?** Als Schauspieler ja, deutlich. Kopf und Nase sind weiter von Rick weg.
5. **Falsche Technik?** Für frontale Szenen nein. Für Drehung, Aufsicht, Greifen und Licht wahrscheinlich ja.
6. **Was täte ein Profi?** Vermutlich Orte, Kamera, Ton und Plan behalten und nur den Figurenkörper ersetzen. (C, niemanden befragt.)
7. **Drei größte Hebel:** große, als Umriss lesbare Posen · lesbare Hände vor ruhiger Fläche · echter Körper im Raum.
8. **Was brächte der Wechsel zu 3D?** Ansichten, Verdeckung, Verkürzung und Schatten ohne Sonderregeln. **Kein** besseres Spiel, keinen besseren Witz.
9. **Kostenlose Werkzeuge?** three.js, das wir haben, und der MIT-Code oben als Lesestoff. Blender nur als Rückfallweg.
10. **Falsche Empfehlungen:**
    - Claude: „Echte 3D-Körper wären ein Stilbruch“ ([Gegenanalyse](GEGENANALYSE_BANKRAUB.md) 4). Ohne Test behauptet.
    - Claude: Rückenansicht durch weitere Zeichenlogik. Verlängert die Sonderregeln.
    - Claude und ChatGPT: C, D und E fast nur als Zeichnung verglichen, E danach als abgeschlossen erklärt.
    - Beide: als Nächstes Bankraub v2. Hätte den Fehler in 38 Einstellungen vervielfacht.
    - Richtig war: Kopfform und Strich sind nicht das Hauptproblem. Kamera und Posen werden zu wenig genutzt.
11. **Was konkret tun?** 0 € ausgeben, nichts installieren, Test aus Abschnitt 8. Danach entscheiden.
12. **Welcher kleine Test?** Abschnitt 8.

## 8. Empfehlung und Beweistest (D, nicht begonnen)

**Reihenfolge**
1. Bankraub v2 und neue Varianten ruhen.
2. **Test, Stufe 1: sechs Standbilder**, halbe Größe, eine Figur, ein ruhiger vorhandener Ort. Links E, rechts ein einfacher 3D-Körper mit gleichem Kopf, gleicher Kleidung, gleichem Licht und gleicher Kamera. So vergleichen wir die Technik, nicht das Design.
   - Dreiviertel stehend · Greifen nach einer Tasse · tief gebückt · Rücken mit Kopf über die Schulter · Blick von schräg oben · Hutschatten im Gesicht
3. **Stufe 2 nur bei Erfolg:** fünf Sekunden, die Kaffeeszene nachgespielt, gegen das vorhandene Kaffeevideo.

**Bestanden**, wenn Arman ohne Beschriftung in mindestens vier von sechs Paaren 3D wählt **und** die zwei ruhigen Bilder (stehend, Greifen) nicht schlechter aussehen.
**Abbruch**, wenn die Figur nach einer Korrekturrunde noch nach Plastik aussieht. Dann bleiben die Karten, mit dem Spiel des Kaffeevideos und E-Kopf, ohne Rücken und Aufsicht.
**Grenze:** eigener Ordner, kein Eingriff in `src`, kein fremder Code, eine Korrekturrunde.

**Größtes Risiko:** Der gezeichnete Charme geht verloren. Genau das zeigt das fremde Beispiel, und genau deshalb zuerst Standbilder.

## 9. Was offen bleibt
- Ricks Software und Team. Ohne Aussage des Kanals nicht klärbar.
- Ob 3D-Körper in unserem Look besser aussehen und wie lange sie rechnen. Das klärt erst der Test.
- Bewegung bei Rick habe ich an zwei Videos Bild für Bild geprüft, den Rest aus Standbildern und den alten Messberichten.
- Tutorials Dritter habe ich nur über Beschreibungen geprüft, nicht ganz angesehen.
