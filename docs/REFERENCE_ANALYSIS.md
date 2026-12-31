# Referenzanalyse (Phase 02)

Stand 2026-12-22. Keine Regeln, nur Befunde. Der Maßstab daraus steht in [QUALITY_STANDARD.md](QUALITY_STANDARD.md), der Vergleich mit unseren Clips in [QUALITY_GAP_ANALYSIS.md](QUALITY_GAP_ANALYSIS.md).

**Kennzeichnung:** **A** selbst gemessen oder an vorhandenen Bildern selbst gesehen · **B** aus vorhandener Dokumentation übernommen, nicht nachgeprüft · **C** kreative Empfehlung · **D** unbestätigte Hypothese.
Bei „A, gesehen“ handelt es sich um Sichtbefunde, nicht um Zählungen.

## 0. Regel für künftige Referenzanalysen (2026-12-31)

Ein gutes Video wirkt als Ganzes. Deshalb gehört an den Anfang jeder neuen Analyse diese Tabelle, ehrlich ausgefüllt:

| Bestandteil | Untersucht? | Womit |
|---|---|---|
| Sprache (Wortlaut) | ja / teilweise / nein | Transkript, automatische Untertitel, selbst gehört |
| Stimme und Ton | | Tonspur |
| Handlung im Bild | | ganzer Film oder Einzelbilder, wie viele |
| Animation und Kamera | | nur aus bewegtem Bild, nie aus Einzelbildern |
| Humor | | Text, Bild, Timing getrennt nennen |
| Zusammenspiel | | nur „ja“, wenn Ton und bewegtes Bild gemeinsam vorlagen |

Bei „Zusammenspiel“ je Schlüsselstelle eine Zeile: Was sagt die Stimme, was tut das Bild **gleichzeitig**, wer hat den Witz, was erfährt man nur aus dem Bild?
Was nicht untersucht wurde, bekommt „nein“, und es wird nichts daraus gefolgert. Neue Analysen kommen in ein vorhandenes Dokument, nicht in ein neues.

## 1. Material

| Quelle | Was wirklich da ist | Trägt | Trägt nicht |
|---|---|---|---|
| Ricks Clips, „20 neueste Shorts“ (30.10.2026) | 20 Bögen mit je 60 Bildern (etwa 1 Bild/s, 180x320), 38 Einzelbilder (nur Sekunde 2 und 6), Style Bible, 7 Teilberichte | Farbe, Licht, Bildausschnitt, Bildwechsel, Objekte, Gesichter | Bewegung, Schnittart, Ton, Sprache |
| Rick, 2 Erfolgsvideos (`RICK_REZEPT.md`) | nur unser Text darüber | Ideen für den Aufbau | jede Verallgemeinerung |
| Tutorials (`TUTORIAL_ANALYSE*.md`, 11 + 14 Transkripte) | nur Zusammenfassungen | Arbeitsweisen | Behauptungen zu Aufrufen |
| „Mob Rules“, Minecraft-Geschichte (149 s) | ganzes Video, Ton, Transkript | Gegenbeispiel aus anderem Genre | Aussagen über Rick |
| Eigene Clips | 11 Videos gemessen, dazu Skripte, Wortzeiten, Code | alles Technische | Zuschauerwirkung: **alle `RESULTS.md` sind leer** |

Analysierbare Rick-Videos: **0**. Die Originale, Transkripte und Messdateien der ersten Studie fehlen.

**Deshalb nicht überprüfbar:** Sprechtempo, Pausen, Musik, Geräusche, Wortlaut der Hooks, Skriptformel („14 von 20“), exakte Schnitte, Kamerakurven, Blinzeln, Mundbewegung.

Messwerkzeug: `scripts/analysis/video_measure.py` (nur lesend, Kurztests in `test_video_measure.py`). Nachrechnen der Tabellen: `python3 scripts/analysis/phase02_check.py`.

## 2. Messwerte

Gemessen ist nur, was in den Tabellen steht. Alles Weitere sind Schätzungen.

### 2.1 Bildwerte (`docs/data/phase02_messung_v2.json`)

<!-- bildwerte -->
| Video | Bildunterschied | Helligkeit | Helligkeitsspanne | Sättigung | Streuung nach Startpunkt |
|---|---|---|---|---|---|
| Rick, 20 Bögen | 0,56 (0,17–0,69) | 114 (67–153) | 78 (37–102) | 27 (12–38) | – |
| Wal | 0,61 | 133 | 63 | 33 | 0,58–0,64 |
| Pigeon v16 | 0,36 | 121 | 81 | 24 | 0,32–0,37 |
| Bats v2 | 0,42 | 116 | 72 | 26 | 0,37–0,42 |
| Ratten v2 | 0,25 | 123 | 29 | 39 | 0,27–0,36 |
| Gestank v1 | 0,20 | 126 | 46 | 37 | 0,15–0,22 |
| Millenium | 0,34 | 121 | 50 | 28 | 0,29–0,37 |
| Rattenschwanz v7 | 0,54 | 101 | 46 | 17 | 0,49–0,54 |
| Rattenwal v1 | 0,47 | 115 | 52 | 26 | 0,46–0,49 |
| Mob Rules (fremd) | 0,88 | 98 | 64 | 19 | 0,83–0,93 |

- **Bildunterschied** ist die Hauptzahl: Anteil der 59 Nachbarpaare aus 60 gleichmäßig verteilten Bildern mit Ähnlichkeit unter 0,5. Referenzzeile: Median (kleinster–größter Wert) der 20 Bögen.
- Helligkeit und Sättigung: Median der 60 Bilder. Spanne: 90. minus 10. Perzentil. Ohne Untertitelband, daher **nicht** mit `look_ref.json` oder `WAL_REZEPT.md` vergleichbar.
- **Mob Rules ist beim Bildunterschied nicht vergleichbar:** 2,5 s statt etwa 1 s zwischen den Bildern. Bei festem Abstand von 0,9 s sind es 0,50, beim Wal 0,55.

**Schätzung pro Minute:** Anteil × 3600 / Dauer. Für Rick ergibt das etwa 37, mit der mittleren Dauer 53,9 s aus der alten Dokumentation (B). Die Einzeldauern fehlen. Das ist **keine** Zahl von Ereignissen, Einstellungen oder Schnitten.

**Grenzen des Bildunterschieds:**

| Frage | Befund |
|---|---|
| Schwelle 0,5 | gesetzt, nicht geeicht. Mit 0,4 / 0,6 liegt der Rick-Median bei 0,44 / 0,64, der Wal bei 0,49 / 0,71. Der Abstand zu Gestank (0,17 / 0,22) bleibt |
| Startpunkt der Stichprobe | verschiebt den Wert um etwa 0,1. Kleinere Unterschiede nicht deuten |
| JPEG der Bögen | eigene Videos als JPEG-Bogen (Qualität 75, nur im Speicher) ergaben überall denselben Wert. Die echte Kompression der Referenzvideos ist damit nicht geprüft |
| Zoom und Fahrt | zählen wie ein Schnitt, sobald sich das Bild stark verschiebt |
| Licht | gleichmäßig heller oder dunkler zählt nicht. Wandernde Schatten können zählen |
| Wechsel zwischen zwei Proben | fehlen. Hin und zurück ist unsichtbar |
| Bögen gegen eigene Videos | gleiche Bildgröße und gleiche Rechnung, aber die genauen Bildzeiten der Bögen sind nicht dokumentiert |

### 2.2 Schnitte (`docs/data/phase02_schnitte.json`)

<!-- schnittwerte -->
| Video | geplant (hart / Blende) | automatisch (hart / Blende) | Treffer | verpasst | zusätzlich | harte von Hand bestätigt |
|---|---|---|---|---|---|---|
| Wal | 18 (4 / 14) | 5 / 15 | 18 | 0 | 2 | 3 von 5 |
| Pigeon v16 | 19 | 3 / 11 | 14 | 5 | 0 | nicht geprüft |
| Bats v2 | 14 (6 / 8) | 11 / 8 | 13 | 1 | 6 | nicht geprüft |
| Ratten v2 | 13 | 18 / 4 | 5 | 8 | 17 | nicht geprüft |
| Gestank v1 | 13 | 0 / 15 | 13 | 0 | 2 | nicht geprüft |
| Millenium | 12 (10 / 2) | 11 / 2 | 12 | 0 | 1 | nicht geprüft |
| Rattenschwanz v7 | 7 (0 / 7) | 2 / 6 | 6 | 1 | 2 | 0 von 2 |
| Rattenwal v1 | 23 (16 / 7) | 17 / 6 | 20 | 3 | 3 | 14 von 17 |

- Automatische Zahlen sind **Näherungen**. Treffer heißt: höchstens 12 Bilder neben einem geplanten Wechsel. Die Art kann falsch sein, beim Wal wurde ein harter Schnitt als Blende gezählt.
- „Zusätzlich“ heißt nicht immer falsch: Bats hat bei Bild 1186 einen geplanten Schnitt innerhalb einer Einstellung.
- Von Hand geprüft sind nur die harten Treffer dreier Clips. Falsch waren Gesichtswechsel, Blitz, schnelle Fahrt und ein aufspringendes Plakat.
- Ratten v2 ist unbrauchbar (Rütteln). Mob Rules: 106 automatisch erkannte harte Schnitte, Plan unbekannt, ungeprüft.
- Für Rick gibt es **keine** eigene Schnittmessung.

### 2.3 Kamera und Ton

| | steht / treibt / fährt | Quelle |
|---|---|---|
| Rick | 10 / 24 / 65 % | B, `motion.md` |
| Wal | 25 / 33 / 42 % | A, `phase02_messung.json` |
| Rattenschwanz v7 | 5 / 58 / 37 % | A |
| Rattenwal v1 | 19 / 59 / 23 % | A |

Kamera- und Schnittwerte stammen weiter aus Fassung 1. Ihr Verfahren blieb gleich, und alle 12 Videos haben konstant 30 Bilder/s. Bei anderer Bildrate misst das Werkzeug diese Werte jetzt nicht mehr.
Lautheit: Wal, Gestank, Rattenschwanz −15,0 bis −15,1 LUFS, Mob Rules −14,1. Quelle: ffmpeg `ebur128`, nicht in den JSON-Dateien. Sprechtempo und Wortabstände: `projects/*/voice/words.json`.

### 2.4 Korrektur der ersten Fassung

- Das Werkzeug nahm jedes (n // 60)-te Bild und schnitt nach 60 ab. So fehlten bei den etwa einminütigen Clips die letzten 2–3 s, bei Mob Rules fast 4 s. Bei den Rattenclips liegt dort die Nacht: Spanne 40 → 46 (Rattenschwanz) und 40 → 52 (Rattenwal).
- Die Referenzwerte 109 (Helligkeit) und 26 (Sättigung) ließen sich aus den Rohdaten nicht nachrechnen. Richtig sind 114 und 27.
- `phase02_messung.json` bleibt als Fassung 1 unverändert.

## 3. Widersprüche der älteren Studien

| Thema | Aussage 1 | Aussage 2 | Bewertung | Empfehlung |
|---|---|---|---|---|
| Kamera | Style Bible: steht zu etwa 80 %, Grenze 0,5 px/Bild | Teilbericht `motion.md`: steht 10 %, Grenze 0,3 px/Bild | **Nicht dieselbe Definition.** Die Grenze allein erklärt den Abstand aber nicht: Laut `motion.md` bleiben nur 34 % unter 2 px/Bild. Der Bericht nennt als Ursache ein grobes Verfahren, das unter etwa 4 px/Bild nichts sieht. Beides B, Rohdaten fehlen | `motion.md` ist glaubwürdiger, nicht bewiesen |
| Schnitte | Style Bible: 12 von 20 mit 0–1 hartem Schnitt | Tutorials: sehr viele Einstellungen | Verschiedene Kanäle, und „Einstellung“ ist oft eine Fahrt | Begriffe trennen (Abschnitt 4 I) |
| Wendung im Skript | Style Bible: „You see“ nach der Mitte | `RICK_REZEPT`: „Die Sache ist“ an Stelle 2 | 20 neueste gegen 2 erfolgreichste Videos, beide ohne erhaltene Transkripte | Keine feste Stelle vorschreiben |
| Satzlänge | Style Bible: Mitte 13,5 englische Wörter | `RICK_REZEPT`: kurze Sätze | Deutsch und Englisch nicht gleich zählbar | Kein Grenzwert |
| Bewegung im Stand | `motion.md`: Figuren frieren ein, kein Leerlauf | Q-13 (Phase 01): Leerlauf fehlt | Q-13 ist durch die Referenz **nicht** gestützt | Q-13 herabstufen |
| Kamerahöhe | Tutorials: tief | Teilbericht: 82 % Augenhöhe | Dokumentierte Messung (B) gegen Behauptung | Augenhöhe als Normalfall |
| Dunst | `WAL_REZEPT`: keiner | Referenz: ferne Flächen heller und blasser (A, gesehen) | Wal-Regel ist Geschmack, kein Referenzwert | In Phase 10 am Standbild entscheiden |
| Aufbau pro Ort | `WAL_REZEPT`: ein Shot pro Satz | Tutorials: eine durchgehende Fahrt | Referenz zeigt beides (A, gesehen) | Nach Handlung entscheiden, nicht nach Zeile |
| Sättigungsziel | `look_ref.json`: hell 26–38 | `WAL_REZEPT`: 41 | `look_ref` stammt nur aus Sekunde 2 und 6, also aus Hooks | Siehe Standard, Abschnitt 4 |

**Überlebensfehler:** `RICK_REZEPT.md` leitet Regeln aus zwei Videos mit 34 und 36 Mio. Aufrufen ab. Schwache Rick-Videos mit demselben Aufbau wurden nie dagegengehalten. Die Regeln können stimmen, belegt sind sie nicht (**D**). Themenabhängig sind außerdem: Zähler im Bild, Bauplan-Tafeln, Tag-Nacht-Bögen.

## 4. Befunde nach Bereich

**A. Hook.** Der erste gezeigte Moment ist meist eine laufende Handlung oder ein Gegenstand: Kugel im Flug (04), roter Knopf (09), Sturz vom Turm (18), Kanonenschuss (12) (A, gesehen). Wortlaut nicht prüfbar. → Erst das Bild, dann den Satz erfinden (C).

**B. Skript.** Nur B-Material. Auf den Bögen erkennbar: eine Hauptfigur mit Ziel, und das Ende greift einen früheren Gegenstand auf (Knopf 08, Sofa 03, Zettel 06) (A, gesehen).

**C. Humor.** Kommt aus Gegenständen und Reaktionen, nicht aus Zusatzsätzen: Spinnwebe im Posteingang und Schild „Career Development Room“ (09), Pulversack mit Schweißtropfen (12), Gehirn am Zeichentisch (18), Polizist kreuzt „Gambling: none“ an (16) (A, gesehen).

**D. Visuelles Storytelling.** Ein Heldengegenstand trägt die Geschichte und kehrt in anderem Zustand wieder. Erklärt wird **im** Ort statt auf einer Extra-Tafel: Augenfenster als Zimmer (04), Kugel im Ofen (12). In 16 bleibt das Bild 8 Bilder lang fast gleich, aber bei jedem Wort liegt eine neue Ware auf der Theke. Das ist Bildhandlung ohne Kamera.

**E. Figuren.** Einfacher als vermutet: weißer Kopf, Strichglieder, Strichmund. Die Wirkung entsteht durch klare Silhouette (Hut, Haar, Bart), große Augenwechsel, Requisit in der Hand, Anlehnen, Zeigen, Liegen, Fallen. Figuren stehen oft schräg oder von hinten (A, gesehen). Kopfform und Strichstärke sind bei uns nicht das Hauptproblem.

**F. Kamera.** Starke Größenwechsel: Makro (Uhr, Pupille, Knopf) neben Totale (Hochhaus, Flotte, Stadt von oben). Dazu Blick über die Schulter, Aufsicht, Blick durch Öffnungen (A, gesehen). Unschärfe nur in etwa einem Drittel der Bilder (B).

**G. Animation.** Nur B: Handlung 0–3 Bilder vor dem Wort, Ausholen wird etwa 6 Bilder gehalten, der Schlag kommt in einem Bild, danach Stillstand. Kein Dauerwackeln.

**H. Welten.** Wenige Orte, mehrmals mit anderem Licht: Tag, Abend, Nacht (04, 09, 12). Dichte entsteht an den Rändern und im Hintergrund, die Mitte bleibt ruhig. Lampen beleuchten Köpfe sichtbar (09, 14, 16) (A, gesehen). Helligkeitsspanne im Mittel 78, aber von 37 bis 102. Unsere Rattenclips liegen mit 46 und 52 im unteren Teil (A).

**I. Schnitt.** Vier Dinge, die bisher vermischt wurden:

| Begriff | Bedeutung | Referenz | Wal |
|---|---|---|---|
| echter Schnitt | hartes neues Bild | 0–1 pro Video in 12 von 20 (B, nicht nachprüfbar) | 4 geplant |
| Kamerabewegung | neuer Ausschnitt ohne Schnitt | 6 Fahrten pro 10 s (B) | 5,9 pro 10 s (A) |
| Animation im Shot | Bild ändert sich, Kamera egal | häufig (A, gesehen) | teilweise |
| Ortswechsel | neuer Ort, meist kurze Blende | Blenden auf vielen Bögen sichtbar (A) | 14 geplant |

**J. Audio.** Referenz nicht prüfbar. Eigene Clips: 2,95–3,7 Wörter/s, höchstens 3 Pausen über 0,25 s je Clip (A). Die Dokumentation nennt für Rick 3,5–4,1 Wörter/s und ebenfalls kaum Pausen (B). „Rick macht 0,4 s Pause vor der Wendung“ ist unbelegt (D).

**K. Untertitel.** Rick: 1–3 Wörter, Höhe etwa 70 %, fette Schrift (A, gesehen). Wir: immer 1 Wort, 75 %. Bei uns folgt bei 14–25 % der Wörter das nächste in unter 0,15 s (A, sieben Clips). Der Code zeigt jedes Wort mindestens 4 Bilder, bei schnellen Folgen hinkt der Untertitel also nach.
