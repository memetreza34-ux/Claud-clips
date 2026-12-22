# Referenzanalyse (Phase 02)

Stand 2026-12-22. Keine Regeln, nur Befunde. Der Maßstab daraus steht in [QUALITY_STANDARD.md](QUALITY_STANDARD.md), der Vergleich mit unseren Clips in [QUALITY_GAP_ANALYSIS.md](QUALITY_GAP_ANALYSIS.md).

**Kennzeichnung:** **A** selbst gemessen oder an vorhandenen Bildern selbst gesehen · **B** aus vorhandener Dokumentation übernommen, nicht nachgeprüft · **C** kreative Empfehlung · **D** unbestätigte Hypothese.
Bei „A, gesehen“ handelt es sich um Sichtbefunde, nicht um Zählungen.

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

Messwerkzeug: `scripts/analysis/video_measure.py` (nur lesend, mit `--selftest`). Rohwerte: `docs/data/phase02_messung.json`.
Grenzen: Der Schnittzähler fand beim Wal alle 18 geplanten Wechsel und 2 zusätzliche, bei Pigeon 14 von 19. Bei `ratten_v2` ist er unbrauchbar (Flackern). Farbwerte ohne Untertitelband, daher **nicht** mit `look_ref.json` oder `WAL_REZEPT.md` vergleichbar.

## 2. Messwerte

| Video | Schnitt / Blende | Wechsel pro min | Kamera steht / treibt / fährt | Helligkeit (Spanne p10–p90) | Sättigung | neue Bilder pro min* |
|---|---|---|---|---|---|---|
| **Rick, 20 Bögen (A)** | – | – | 10 / 24 / 65 % (**B**) | 109 (78) | 26 (11–38) | **37** (11–45) |
| Wal | 5 / 15 | 19 | 25 / 33 / 42 % | 135 (67) | 33 | 36 |
| Pigeon v16 | 3 / 11 | 14 | 21 / 54 / 25 % | 125 (80) | 24 | 20 |
| Bats v2 | 11 / 8 | 17 | 63 / 24 / 13 % | 116 (72) | 26 | 20 |
| Gestank v1 | 0 / 15 | 15 | 40 / 35 / 25 % | 125 (46) | 37 | 11 |
| Millenium | 11 / 2 | 13 | 53 / 20 / 27 % | 120 (51) | 28 | 22 |
| Rattenschwanz v7 | 2 / 6 | 8 | 5 / 58 / 37 % | 101 (40) | **17** | 33 |
| Rattenwal v1 | 17 / 6 | 24 | 19 / 59 / 23 % | 114 (40) | 24 | 33 |
| Mob Rules (fremd) | 106 / 0 | 43 | 8 / 48 / 44 % | 99 (65) | 19 | – |

*Anteil deutlich verschiedener Nachbarbilder bei etwa 1 Bild/s, umgerechnet. Zählt neue **Bildinhalte**, egal ob durch Schnitt, Fahrt oder Handlung. Für Rick gilt eine mittlere Länge von 53,9 s.

Lautheit (A): Wal, Gestank, Rattenschwanz −15,0 bis −15,1 LUFS, Mob Rules −14,1. Kein Handlungsbedarf.

## 3. Widersprüche der älteren Studien

| Thema | Aussage 1 | Aussage 2 | Bewertung | Empfehlung |
|---|---|---|---|---|
| Kamera | Style Bible: steht zu etwa 80 % | Teilbericht `motion.md`: steht 10 %, fährt 65 % (32.337 Bilder) | Die zweite Messung ist genauer und widerlegt die erste ausdrücklich | Style-Bible-Wert nicht mehr benutzen |
| Schnitte | Style Bible: 12 von 20 mit 0–1 hartem Schnitt | Tutorials: sehr viele Einstellungen | Verschiedene Kanäle, und „Einstellung“ ist oft eine Fahrt | Begriffe trennen (Abschnitt 4 I) |
| Wendung im Skript | Style Bible: „You see“ nach der Mitte | `RICK_REZEPT`: „Die Sache ist“ an Stelle 2 | 20 neueste gegen 2 erfolgreichste Videos, beide ohne erhaltene Transkripte | Keine feste Stelle vorschreiben |
| Satzlänge | Style Bible: Mitte 13,5 englische Wörter | `RICK_REZEPT`: kurze Sätze | Deutsch und Englisch nicht gleich zählbar | Kein Grenzwert |
| Bewegung im Stand | `motion.md`: Figuren frieren ein, kein Leerlauf | Q-13 (Phase 01): Leerlauf fehlt | Q-13 ist durch die Referenz **nicht** gestützt | Q-13 herabstufen |
| Kamerahöhe | Tutorials: tief | Teilbericht: 82 % Augenhöhe | Messung schlägt Behauptung | Augenhöhe als Normalfall |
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

**H. Welten.** Wenige Orte, mehrmals mit anderem Licht: Tag, Abend, Nacht (04, 09, 12). Dichte entsteht an den Rändern und im Hintergrund, die Mitte bleibt ruhig. Lampen beleuchten Köpfe sichtbar (09, 14, 16) (A, gesehen). Helligkeitsspanne im Mittel 78, bei unseren Rattenclips 40 (A).

**I. Schnitt.** Vier Dinge, die bisher vermischt wurden:

| Begriff | Bedeutung | Referenz | Wal |
|---|---|---|---|
| echter Schnitt | hartes neues Bild | 0–1 pro Video in 12 von 20 (B) | 5 (A, 4 geplant) |
| Kamerabewegung | neuer Ausschnitt ohne Schnitt | 6 Fahrten pro 10 s (B) | 5,9 pro 10 s (A) |
| Animation im Shot | Bild ändert sich, Kamera egal | häufig (A, gesehen) | teilweise |
| Ortswechsel | neuer Ort, meist kurze Blende | Blenden auf vielen Bögen sichtbar (A) | 14 geplant |

**J. Audio.** Referenz nicht prüfbar. Eigene Clips: 2,95–3,7 Wörter/s, höchstens 3 Pausen über 0,25 s je Clip (A). Die Dokumentation nennt für Rick 3,5–4,1 Wörter/s und ebenfalls kaum Pausen (B). „Rick macht 0,4 s Pause vor der Wendung“ ist unbelegt (D).

**K. Untertitel.** Rick: 1–3 Wörter, Höhe etwa 70 %, fette Schrift (A, gesehen). Wir: immer 1 Wort, 75 %. Bei uns folgt bei 14–25 % der Wörter das nächste in unter 0,15 s (A, sieben Clips). Der Code zeigt jedes Wort mindestens 4 Bilder, bei schnellen Folgen hinkt der Untertitel also nach.
