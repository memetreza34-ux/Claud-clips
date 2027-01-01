# Qualitätsprobleme

Stand 2026-12-22, geprüft an Commit `c1ab5e4`. Zeilennummern gelten für diesen Commit.

- **Beleg:** `Code` = im Code eindeutig, `Messung` = an vorhandenen Dateien gemessen, `Vermutung` = aus dem Code abgeleitet, Sichtprüfung fehlt (Rendern ist gesperrt).
- **Aufwand:** S unter 1 h, M ein halber Tag, L mehr. **Priorität:** P1 begrenzt die Qualität stark, P2 spürbar, P3 Pflege.
- **Status:** wie in der [Roadmap](QUALITY_ROADMAP.md).

## Übersicht

| ID | Problem | Prio | Aufwand | Risiko | Phase | Beleg | Status |
|---|---|---|---|---|---|---|---|
| Q-01 | Neue Clips starteten mit englischer Stimme | P1 | S | niedrig | 01, 14 | Code | REVIEW_REQUIRED (14a) |
| Q-02 | Skriptprüfer verlangt das Gegenteil des Rick-Rezepts | P1 | M | niedrig | 04 | Messung | REVIEW_REQUIRED |
| Q-03 | Sprechtempo-Schalter wirkt bei der eigenen Stimme nicht | P1 | M | mittel | 14 | Code | REVIEW_REQUIRED (14a), Klang ungeprüft |
| Q-04 | Alle Pausen werden auf 0,10 s gekürzt | P2 (war P1) | M | mittel | 14 | Code + Messung | REVIEW_REQUIRED (14a), Klang ungeprüft |
| Q-05 | Schalter `wal` stellt den Wal-Look nicht her | P1 | M | mittel | 10 | Code + Test + Bild | REVIEW_REQUIRED (10a), Urteil von Arman offen |
| Q-06 | Licht-Uniforms sind global, Überblendungen teilen sich das Licht | P1 | M | mittel | 10 | Code + Test + Bild | REVIEW_REQUIRED (10a) |
| Q-07 | Kamera wird ungefragt gedreht | P1 | S | niedrig | 11 | Code | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-08 | Sonnenwinkel über 105° werden still gekappt | P2 | S | mittel | 10 | Code | REVIEW_REQUIRED (10a) |
| Q-09 | Kamera-Automatik aus festen Tabellen | P2 | M | mittel | 11 | Code | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-10 | Immer dieselbe 8-Bild-Überblendung | P2 | M | niedrig | 13 | Code | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-11 | Eine Einstellung pro Sprachzeile als Vorgabe | P1 (war P2) | M | niedrig | 06 | Code | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-12 | Mimik: 14 feste Gesichter, kein Übergang, kein Sprechen | P1 | L | mittel | 08 | Code + Test + Bild | IN_PROGRESS (Gesicht frei einstellbar mit Übergang, Sprechen fehlt) |
| Q-13 | Leerlauf der Figuren fast abgeschaltet | P3 (war P2) | S | niedrig | 08 | Code | OPEN |
| Q-14 | `code_check` meldet „clean“, ohne viel zu prüfen | P2 | M | niedrig | 18 | Code | VERIFIED (18a) |
| Q-15 | QA kennt die Einstellungen neuer Clips nicht | P2 | S | niedrig | 18 | Code + Messung | VERIFIED (18a) |
| Q-16 | Jeder Ort wird pro Einstellung neu gebaut | P2 | L | hoch | 17 | Code | IN_PROGRESS (selber Ort in neuen Clips erledigt) |
| Q-17 | Figuren reagieren nur schwach auf Szenenschatten | P1 | M | mittel | 07, 10 | Code | IN_PROGRESS (Regler und Lampen in 10a) |
| Q-18 | Geräusche hängen still an der T7 | P2 | S | niedrig | 15 | Code | REVIEW_REQUIRED (15) |
| Q-19 | Musik mit festem Tempo und fester Tonart im Ersatzweg | P3 | M | niedrig | 15 | Code | REVIEW_REQUIRED (15), Klang von Arman abgenommen |
| Q-20 | 6 alte TypeScript-Fehler in `bridge` | P3 | S | niedrig | 18 | Messung | VERIFIED (18a) |
| Q-21 | Render-Kern liegt im Clip-Ordner `pigeon` | P3 | M | mittel | 19 | Code | OPEN |
| Q-22 | Keine automatischen Tests | P2 | M | niedrig | 18 | Messung | VERIFIED (18a) |
| Q-23 | Bibliothek: Look auf Blender abgestimmt, wenige Orte | P2 | L | mittel | 09 | Code | IN_PROGRESS (Labor umgebaut, andere Orte nach Bedarf je Geschichte) |
| Q-24 | Zeilen werden einzeln gesprochen, Satzmelodie beginnt immer neu | P2 | M | mittel | 14 | Code, Wirkung vermutet | REVIEW_REQUIRED (14a), Klang ungeprüft |
| Q-25 | Falsche Aussage in `TUTORIAL_ANALYSE_2.md` | P3 | S | niedrig | 01 | Code | VERIFIED |
| Q-26 | Widersprüchliche aktive Regeln | P1 | S | niedrig | 01 | Code | VERIFIED |
| Q-27 | Licht wechselt über die Geschichte zu wenig | P3 | M | niedrig | 06, 10 | Messung | IN_PROGRESS (planbar seit 10a) |
| Q-28 | Kein Lernkreislauf: keine Zuschauerdaten, zu viele Änderungen auf einmal | P1 | S | niedrig | 21 | Messung | OPEN |
| Q-29 | Referenzbasis lückenhaft und einseitig | P2 | S | niedrig | 02 | Messung | OPEN |
| Q-30 | Untertitel hinkt bei schnellen Wörtern nach | P3 | S | niedrig | 16 | Code + Messung | REVIEW_REQUIRED (16) |
| Q-31 | Wortsuche greift ins erste Wort der nächsten Einstellung | P2 | S | mittel | 18a | Code + Messung | VERIFIED (18a) |
| Q-32 | Ton und Bild rechnen Einstellungen getrennt | P3 | S | niedrig | 15 | Code + Messung | REVIEW_REQUIRED (15), alte Clips bewusst unverändert |
| Q-33 | `flight` verliert geplante Schnitte ohne Meldung | P2 | S | mittel | 06, 11, 13 | Code + Test | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-34 | Wort über den ganzen Clip gezählt, Einsatz landet am falschen Ort | P2 | S | niedrig | 06, 11, 13 | Code + Messung | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-35 | Alte Zeitmarken konnten mit neuer Stimme weiterlaufen | P1 | M | mittel | 14 | Code + Test | REVIEW_REQUIRED (14a) |
| Q-36 | Alter Mix und alte Renderteile konnten zu neuer Stimme gelangen | P2 | S | niedrig | 14, 17 | Code | REVIEW_REQUIRED (14a) |
| Q-37 | Letzter Untertitel blieb in der Stille stehen | P3 | S | niedrig | 13 | Code + Test | VERIFIED (ChatGPT, Technik, `cd62b98`), am Bild ungeprüft |
| Q-38 | Unsicherheit von Beginn und Ende verwechselt | P2 | S | niedrig | 06, 13 | Code + Test | VERIFIED (ChatGPT, Technik, `cd62b98`) |
| Q-39 | Tiefenunschärfe zeichnet das ganze Bild weich, auch die scharfe Figur | P1 | S | mittel | 10, 12 | Messung + Bild | REVIEW_REQUIRED (10a) |
| Q-40 | `lache()` im Mikrotest zeigt Kaffee vor dem ersten Aufprall | P3 | S | niedrig | 12 | Code + Messung | REVIEW_REQUIRED |
| Q-41 | Ladeprüfung lässt falsche Namen, Felder und Funktionen durch | P2 | S | niedrig | 12 | Code + Messung | REVIEW_REQUIRED |
| Q-42 | Füße spielender Figuren hängen am Körper und rutschen | P1 | M | mittel | 12 | Code + Messung | REVIEW_REQUIRED |
| Q-43 | Dinge können den Besitzer nicht wechseln, Figuren kennen einander nicht | P1 | M | mittel | 12 | Code | REVIEW_REQUIRED |
| Q-44 | Ladeprüfung rechnete Stationen mit einer anderen Uhr als das Bild | P2 | S | niedrig | 12 | Code + Test | REVIEW_REQUIRED |
| Q-45 | Pokal-Render mit 16 zerstörten Bildern (wiederholte Browserkachel) | P1 | S | mittel | 12 | Messung + Sichtung | REVIEW_REQUIRED, Ursache unbewiesen |
| Q-46 | Renderprüfung bestand auch, wenn die Prüfung gar nicht lief | P1 | S | niedrig | 12 | Code + Test | REVIEW_REQUIRED |
| Q-47 | Renderprüfung nahm `BESTANDEN 2700` für 270 Bilder an | P2 | S | niedrig | 12 | Code + Test | VERIFIED (ChatGPT, Technik) |
| Q-48 | Hinweisschild unscharf und über dem Gewicht | P1 | S | niedrig | 09 | Bild 260 V2 + Test | VERIFIED (ChatGPT, Bild) |
| Q-49 | Gas im Querschnitt wirkt wie ein fester Block, Richtung fehlt | P1 | S | mittel | 09 | Bild 260 V3 + Test | VERIFIED (ChatGPT, Bild) |
| Q-50 | Labor-Totale ohne Handlung, Figur steif | P2 | S | niedrig | 09 | Bild 60 V2 + Test | VERIFIED (ChatGPT, Bild) |
| Q-51 | Wortzeiten mitten im Satz schwanken um mehrere Bilder | P1 | M | mittel | 14b | Messung an alten Aufnahmen | OPEN (Messart wartet auf Hörprüfung) |
| Q-68 | Kurze Wörter ohne Dauer in den Wortzeiten | P1 | M | mittel | Bankraub | Messung + Test | REVIEW_REQUIRED |
| Q-69 | three r175: ausgestanzte Formen ohne Vorder- und Rückseite | P1 | S | niedrig | Bankraub | Bild | REVIEW_REQUIRED |
| Q-70 | Kamerabahnen und Handkontakte fertiger Pläne ungeprüft | P1 | S | niedrig | Bankraub | Test | REVIEW_REQUIRED |
| Q-71 | Stillstandprüfer verschluckt Fehler, endet immer mit 0, hält Wasser für Stillstand | P1 | S | niedrig | Gegenprüfung | Messung + Test | REVIEW_REQUIRED |
| Q-72 | Stillstand, Hände und Bahnen nicht im Renderweg | P1 | S | niedrig | Gegenprüfung | Code + Test | REVIEW_REQUIRED |
| Q-73 | Handprüfung weiß nicht, womit gehandelt wird | P1 | M | niedrig | Gegenprüfung | Film + Test | REVIEW_REQUIRED (Prüfung), OPEN (Werkzeugspitze steuern) |
| Q-74 | Schrift auf hellem Papier unter Lampen fast unlesbar | P1 | S | niedrig | offen | Messung | REVIEW_REQUIRED für neue Pläne (`lesen`), im Film ungeprüft |
| Q-75 | Figuren reagieren gleichzeitig, klein und ohne Pause | P1 | M | mittel | offen | Messung am Plan | REVIEW_REQUIRED für neue Pläne (`reaktionen`), im Film ungeprüft |
| Q-76 | Kamera auf Figuren immer frontal, keine Rückenansicht | P1 | M | mittel | offen | Messung | REVIEW_REQUIRED für neue Pläne (`richtung`, Rückenansicht), im Film ungeprüft |
| Q-77 | Unruhiger Grund hinter Gesichtern | P1 | S | niedrig | offen | Messung | OPEN |

## Details

### Q-01 Neue Clips starteten mit englischer Stimme
- **Ort:** `projects/_template/SCRIPT.md` Zeile 3, `scripts/tts.py` `is_german()`
- **Ursache:** Die Vorlage sagte „English … Kokoro“. `tts.py` wählt die Stimme allein nach dieser Zeile. Fehlt „Deutsch“, kommt ohne Warnung Kokoro.
- **Auswirkung:** falsche Sprache und Stimme, falsches Soll-Tempo in `script_check.py`.
- **Lösung:** Vorlage auf Deutsch (erledigt). Offen: `tts.py` soll bei fehlender oder englischer Angabe abbrechen, außer mit `--lang en`.
- **Teilweise erledigt (04, Korrektur):** `tts.py` prüft vor dem Modell. Neue Skripte ohne „Deutsch“ sind FAIL, nur der Altbestand darf Englisch sein.
- **Erledigt in 14a:** Fehlende, doppelte oder zum Text unpassende Sprachangabe hält vor dem Modell an, auch bei direktem Aufruf. Englisch nur, wenn `Format:` es ausdrücklich nennt. `words.py` rät die Sprache nicht mehr.

### Q-02 Skriptprüfer verlangt das Gegenteil des Rick-Rezepts
- **Ort:** `scripts/script_check.py` `script_rules()`, `shot_rules()`
- **Ursache:** Feste Regeln aus der ersten Studie: Hook 10–16 Wörter, „Die Sache ist“ erst bei 45–80 %, Pflichtfrage „Moment, …?“, Pflicht-Analogie, zwei Zitate, mittlere Satzlänge 9–16.
  Das spätere `RICK_REZEPT.md` setzt „Die Sache ist“ an Stelle 2 und verlangt kurze Sätze.
- **Auswirkung:** Das von Arman freigegebene Rattenschwanz-Skript verfehlt 8 von 13 Regeln, `gestank` und `millenium` erfüllen alle. Der Prüfer belohnt also die alte Formel und macht Skripte gleichförmig.
- **Gegenprobe (Phase 02):** Toastrick (Text freigegeben, fertiger Film von Arman abgelehnt) erfüllt alle 12 Regeln. Der Prüfer trennt gute und schlechte Clips nicht.
- **Lösung:** harte Fehler (Fakten, Platzhalter, Länge) von Hinweisen trennen, Aufbau an das Rezept anpassen. Bis dahin gilt PRODUCTION_STANDARD 4.4.
- **Erledigt in 03–05:** Der Prüfer kennt nur noch FAIL, WARN und REVIEW. Hook-Länge, Formeln, Zitate, Satzlängen, Orte und Lage der Erklärung sind keine Pflicht mehr. Wiederkehrende Formeln sind jetzt eine WARN. Rezept, Skill, Rolle, Workflow und Vorlagen sind umgestellt.
- **Beleg:** [SKRIPT_ANALYSE.md](SKRIPT_ANALYSE.md) Abschnitt 8.2, `tests/test_skript.py`. Offen: Vorlage 2 wurde nur bei Peigneur benutzt und reichte nicht, siehe Q-52.

### Q-03 Sprechtempo-Schalter wirkt nicht
- **Ort:** `scripts/tts.py` `speak()` (`speed=args.speed or 1.15`)
- **Ursache:** Das installierte `mlx_audio` 0.6.5 nimmt `speed` an, benutzt es aber nicht („not directly supported yet“).
- **Auswirkung:** Das Tempo ist Zufall des Modells: 2,9–3,7 Wörter/s je Clip. Gezieltes Verlangsamen der Pointe ist unmöglich.
- **Lösung:** Tempo je Zeile nachträglich ändern (ffmpeg `rubberband`/`atempo`) oder über die Vorlage-Aufnahme steuern. Hörprobe nötig.
- **Erledigt in 14a:** `--speed` und `--voice` brechen mit Qwen ab, statt Wirkung vorzutäuschen. Gewünschtes Tempo ist nur ein Hinweis in der Sprachregie. Steuerbar ist das Tempo damit weiterhin nicht.

### Q-04 Alle Pausen werden gekürzt
- **Ort:** `scripts/tts.py` `squeeze()`, `--max-pause 0.10`, `--gap 0.04`
- **Ursache:** Jede Stille in einer Zeile wird auf 0,10 s gekürzt, zwischen Zeilen liegen immer 0,04 s. Eine Angabe je Zeile gibt es nicht.
- **Auswirkung:** Das Rezept fordert etwa 0,4 s vor der Wendung. Gemessen: der Zeilenabstand ist in jedem Clip überall gleich, die längste Wortpause ist 0,37 s. Kein Atmen, keine Spannung.
- **Einordnung (Phase 02):** Auch für die Referenz sind kaum Pausen dokumentiert. Die 0,4 s sind unbelegt. Erst Hörprobe, dann umbauen.
- **Lösung:** Pausenzeichen im Skript, zum Beispiel `[pause 0.4]`, das `tts.py`, `script_check.py` und `words.py` gemeinsam verstehen.
- **Erledigt in 14a, anders als vorgeschlagen:** Tabelle `## Sprachregie` statt Zeichen im Text. Natürliche, begrenzte oder geplante Pausen je Gruppe. Klang ungeprüft.

### Q-05 Schalter `wal` stellt den Wal-Look nicht her
- **Ort:** `src/lib/CodeShort.tsx` `Inner`, `ShotView`; `src/lib/room.ts` `WARM`, `EVENING`, `INSIDE`, `lightFor()`
- **Ursache:** `wal` ändert nur die Nachbearbeitung (Sättigung 0,32, Belichtung 1,3). Die Lichtwerte bleiben die dunkleren neuen, in Räumen zusätzlich `INSIDE`. Im Original sind es Sättigung 0,12, Belichtung 1,0 und hellere Schatten.
- **Auswirkung:** Grelle Farbe über dunklem Licht statt des hellen Wal-Bilds. `WAL_REZEPT.md` Regel 4 („Licht über die Wal-Presets“) ist mit `src/lib` derzeit nicht erfüllbar.
- **Lösung:** Look-Profil mit den echten Wal-Werten. Danach Standbild gegen `whalefull` messen.
- **Umgesetzt (10a):** `"look": "wal"` im Plan. Test: dieselben Lichtwerte, dieselbe Sonne und dieselbe Nachbearbeitung wie der Wal-Code, in allen vier Stimmungen, innen und außen. Der alte Schalter bleibt für alte Clips.
- **Rechenbeispiel, kein Bild:** mittelbraune Wand innen, Helligkeit 0–255, ohne Sättigung, Bloom und Kontaktschatten. Nacht fehlt, dort nutzt der alte Schalter eine andere Kurve.

| Stimmung | alt mit `wal`: Licht / Schatten | Profil `wal`: Licht / Schatten |
|---|---|---|
| warm | 160 / 43 | 198 / 119 |
| golden | 193 / 62 | 188 / 140 |
| day | 206 / 77 | 207 / 124 |


### Q-06 Licht-Uniforms sind global
- **Ort:** `src/videos/pigeon/shade.ts` `TONE`, `CHAR`; gesetzt in `src/lib/room.ts` `update()`
- **Ursache:** Alle Orte teilen dieselben Uniform-Objekte. Beim Ortswechsel sind 18 Bilder lang (`PRE` 10 + `FADE` 8) zwei Orte gleichzeitig aktiv. Der zuletzt berechnete bestimmt das Licht für beide.
- **Auswirkung:** Die alte Einstellung kann etwa 0,6 s vor dem Wechsel das Licht der neuen annehmen, zum Beispiel Tag zu Nacht. Bei gleichem Licht unsichtbar.
- **Lösung:** zuerst mit zwei Standbildern beweisen (Bild vor und nach Beginn der 18 Bilder). Dann Uniforms pro Szene oder Setzen in `onBeforeRender`.
- **Bestätigt (10a):** mit dem echten three.js-Renderer ohne Bild. Rechnen erst beide Bühnen und zeichnen dann, bekommt die Tagwand 1,30/1,06/0,82 (Nacht) statt 1,58/1,50/1,33. Ob der Browser im Film immer in dieser Reihenfolge arbeitet, ist nicht gemessen.
- **Umgesetzt (10a):** ein Lichtsatz je Zeichenfläche ([LICHT.md](LICHT.md) 5). Gilt für Clips mit `look` und für geplante Blenden. Alte Clips behalten das alte Verhalten.
- **Aufwand:** ein kleiner Satz Zahlen je Zeichenfläche, keine Kopien von Material. Wirkung auf Speicher und Renderzeit geschätzt vernachlässigbar, nicht gemessen.

### Q-07 Kamera wird ungefragt gedreht
- **Ort:** `src/lib/room.ts` `direct()`, `DIRECT_YAW`, `DIRECT_PITCH`, `camOf()`
- **Ursache:** Ohne `direct: false` dreht die Engine jede geplante Kamera nach einer 8er-Tabelle um bis zu 27° seitlich und 12° in der Höhe und rückt 7 % näher. Die Tabelle hängt an der Nummer der Einstellung.
- **Auswirkung:** Bildausschnitte sind nicht planbar. Eine eingefügte Einstellung ändert alle folgenden. Verdeckte Gesichter und leere Ecken sind möglich. `flight` und die Bibliothek sind nicht betroffen, handgebaute `camOf`-Orte schon (`gestank`, `ratten`, `looktest`).
- **Lösung:** Standard umdrehen: `direct` nur auf Wunsch. Alte Clips behalten den heutigen Wert ausdrücklich.
- **Umgesetzt (06 + 11 + 13):** Neue Pläne übergeben die Kamera unverändert, geprüft an der three.js-Kamera nach `update()`. Alte Clips behalten die Drehung.

### Q-08 Sonnenwinkel werden still gekappt
- **Ort:** `src/lib/room.ts` `seedSun()` (Zeile 335)
- **Ursache:** Werte über 105° werden auf 105° gesetzt. Kommentar und `CHECKLIST.md` empfehlen weiterhin 125°. 18 Orte in `ratten`, `gestank` und `millenium` geben mehr als 105° an.
- **Auswirkung:** Frontallicht von vorn ist unmöglich, Einstellungen verhalten sich anders als geschrieben.
- **Lösung:** Grenze als Warnung statt Zwang, oder Parameter `force`.
- **Umgesetzt (10a):** `licht.sonne` im Plan gilt genau, über 105° mit Hinweis. `kueche`, `schwimmbad` und `buehne` rechnen weiter mit 105°, melden es aber. Alte Clips unverändert.

### Q-09 Kamera-Automatik aus festen Tabellen
- **Ort:** `src/sets/place.ts` `shotCam()`, `lens()`, `BEAT_*`; `src/lib/room.ts` `PUNCH_K`, `DRIFT`
- **Ursache:** Auf Satzteilen schwenkt die Kamera nach festen 6er-Tabellen, immer 32 Bilder lang. Winkel über 42° werden umgerechnet. Punch ist immer 14 % in 20 Bildern. Alle Gleitfahrten nutzen dieselbe Kurve `glide`.
- **Auswirkung:** Bewegung ohne erzählerischen Grund, gleiches Gefühl in jedem Clip.
- **Lösung:** Stärke, Dauer und Kurve pro Einstellung, Automatik nur als Rückfall. Abschalten geht heute schon mit `beats: false`.
- **Umgesetzt (06 + 11 + 13):** In neuen Plänen bewegt sich nur, was in `kamera` steht. `cam`, `beats`, `punch`, `kick` werden dort abgewiesen.

### Q-10 Immer dieselbe Überblendung
- **Ort:** `src/lib/CodeShort.tsx` `FADE = 8`; `src/sets/clip.ts` `XF`
- **Ursache:** Ortswechsel = 8 Bilder Überblendung, automatisch. Harte Schnitte beim Ortswechsel oder Durchflüge sind in `shots.json` nicht vorgesehen.
- **Auswirkung:** Kein Schnitt-Rhythmus, der Knall verliert Wucht.
- **Einordnung (Phase 02):** Nicht die Zahl der Blenden ist das Problem, sondern die fehlende Auswahl. Der Wal hat 14 und gefiel Arman.
- **Lösung:** Feld `in: "cut" | "fade" | "whip" | "push"` mit Dauer.
- **Umgesetzt (06 + 11 + 13):** Harter Schnitt ist Standard, `uebergang: {blende: n}` auf Wunsch.

### Q-11 Eine Einstellung pro Sprachzeile
- **Ort:** `scripts/new_short.py` `make_shots()`
- **Ursache:** Shorts bekommen je Sprachzeile eine Einstellung, Ort `labor`, Licht `warm`. Erneutes `--shots` setzt eine Gruppierung mehrerer Zeilen zurück.
- **Auswirkung:** Bildrhythmus folgt dem Zeilenumbruch. `timing.ts` kann Gruppen, aber keine Einstellung, die mitten in einer Zeile beginnt.
- **Lösung:** Einstellungen an Wörter statt an Zeilen binden, wie `rattenwal/shots.ts` (`CUTS`) es schon macht. Gute Vorlage für die Engine.
- **Umgesetzt (06 + 11 + 13):** Einstellungen beginnen an jedem Zeitpunkt, auch im Satz oder in der Stille. `--shots` überschreibt keinen bearbeiteten Plan.

### Q-12 Mimik
- **Ort:** `src/videos/pigeon/toon.ts` `Expr`, `FACE`; `src/sets/place.ts` `castState()`
- **Ursache:** 14 feste Gesichter mit hartem Wechsel, verdeckt durch 4 Bilder Lidschlag. Keine Zwischenstufen, keine Mundbewegung. 12 Armposen, ebenfalls ohne Übergang.
- **Auswirkung:** Figuren wirken wie ausgetauschte Bilder. Spott und Schreck tragen nicht.
- **Lösung:** Augen, Brauen und Mund einzeln steuern und über 3–6 Bilder überblenden, Armgelenke interpolieren, einfacher Sprechmund bei wörtlicher Rede. `FACE` ist schon in Augen, Brauen und Mund getrennt.
- **Umgesetzt für spielende Figuren (2026-12-30):** Gesicht in Stufen, Blinzeln, versetzte Teile ([FIGUREN.md](FIGUREN.md) 6). Offen: Sprechmund.

### Q-13 Leerlauf fast abgeschaltet
- **Ort:** `src/lib/room.ts` `update()`, `personAt()`
- **Ursache:** Atmen 0,4 % statt 1,2 %, Wiegen 0,006 statt 0,02 rad, Kopfneigung 0 statt ±2° (Vergleich mit `whalefull/room.ts`).
- **Auswirkung:** Stehende Figuren wirken eingefroren.
- **Einordnung (Phase 02):** Laut `motion.md` friert auch die Referenz ein. Der Unterschied liegt in fehlenden Handlungen (Q-12), nicht im fehlenden Wackeln.
- **Lösung:** Werte ins Look-Profil. Kosten: Kopfneigung zeichnet die Figur öfter neu.
- **Umgesetzt für spielende Figuren (2026-12-30):** Atem, Standbein, bewusster Stillstand.

### Q-14 `code_check` prüft wenig
- **Ort:** `scripts/code_check.py`
- **Ursache:** Textsuche mit festen Zahlen. Berechnete Kameras, eigene Zeitrechnungen und fehlende Sprachdateien blieben ungeprüft, die Ausgabe hieß trotzdem „clean“.
- **Erledigt in 18a:** je Bereich PASS, FAIL, SKIPPED oder NOT_CHECKED. Fehlende Pflichtdaten sind FAIL. Ohne vollständige Prüfung heißt es „TEILPRÜFUNG, keine Freigabe“ (Ende 2). Der Aufruf vor dem Render (`--strict-tex`) hält nur bei FAIL an.
- **Folge:** Für heutige Clips ist die Kamera immer NOT_CHECKED. Ein volles PASS gibt es erst mit 18b.
- **Offen (18b):** Verdeckung und Kamera an echten Werten.

### Q-15 QA kennt neue Clips nicht
- **Ort:** `scripts/export_shots.mjs`, `scripts/render_short.py` `shots_of()`, `scripts/short_qa.py`
- **Ursache:** `shots_render.json` wurde leer angelegt und nie gefüllt. Schnitte erschienen als Fehler („POPS“).
- **Erledigt in 18a:** Quelle ist `PSHOTS` aus dem Clip-Code. Der Export läuft vor jedem Render neu, eine alte Liste kann also nicht mehr gelten. `short_qa` hält bei leerer Liste an und meldet eine Liste, die nicht zum Video passt. Auch `make_clip.py sheet` und die Längenberechnung nutzen den Export.
- **Beleg:** Bei `ratten` und `gestank` stimmt der Export mit den früher gespeicherten Listen überein, samt Überblendungen. Die gespeicherte Liste von `millenium` weicht an zwei Stellen um ein Bild ab.
- **Nebenbefund:** Die alte Längenformel war bei `rattenschwanz` 4 und bei `toastrick` 1 Bild zu kurz (nur bei `--chunk`).
- **Offen (18b):** „POPS“ gegen Plan auswerten. Blitze (`FLASHES`) stehen nur im Clip-Code und fehlen im Export.

### Q-16 Orte werden pro Einstellung neu gebaut
- **Ort:** `src/lib/CodeShort.tsx` `Inner` (`useMemo(() => set.make(kit))`), `ShotView`
- **Ursache:** Jede Einstellung hat eine eigene Zeichenfläche mit eigener Szene, eigenen Shadern und Texturen.
- **Auswirkung:** Aufwärmzeit bei jedem Schnitt, mehr Speicher. Bestraft genau die kurzen Einstellungen, die wir wollen. Größe nicht gemessen.
- **Lösung:** eine Zeichenfläche je Ort. Erst messen, dann umbauen.
- **Umgesetzt (06 + 11 + 13):** Harte Schnitte im selben Ort teilen sich in neuen Clips eine Bühne. Kommt ein Ort später wieder, wird er neu gebaut. Speicher und Renderzeit nicht gemessen.

### Q-17 Figuren reagieren schwach auf Szenenschatten
- **Ort:** `src/videos/pigeon/cardshade.ts`, `cast.ts` `Actor`, `src/lib/room.ts` `charLook`
- **Ursache:** Karten empfangen Schatten, aber `charShade` 0,76–0,88 dunkelt nur um 12–24 % ab. Lampen (`lamps.ts`) wirken nur auf Zwei-Ton-Materialien. Mit `charLook` (0,52) gibt es einen Hebel, den bisher nur `rattenwal/amt.ts` nutzt.
- **Auswirkung:** Figuren sehen aus wie aufgeklebt.
- **Lösung:** `charLook` ins Look-Profil, Raumfarbe und nächste Lampe in die Kartenfarbe einrechnen.
- **Teilweise (10a):** `figur.schattenhell`, `figur.hell` und Lampen auf Figuren sind planbar. Vorher trafen Lampen Figuren gar nicht. Nach der Sichtprobe: Figuren werfen Schatten in voller Breite (unsichtbare Karte zur Sonne). Offen: Urteil von Arman.
- **Umgesetzt (2026-12-30):** Kontakt-, Lampen- und Eckenschatten ([LICHT.md](LICHT.md) 8), an zwei Standbildern geprüft.

### Q-18 Geräusche hängen an der T7
- **Ort:** `scripts/mix_audio.py` `SAMPLES`, `kenney()`
- **Ursache:** Fester Pfad `/Volumes/T7/…`. Fehlt die Platte, kommt ohne Hinweis ein künstlicher Ersatzton.
- **Auswirkung:** Derselbe Clip klingt je nach Rechner anders.
- **Lösung:** Paket nach `~/claud-clips-work/assets` kopieren, Pfad über Umgebungsvariable, bei Ersatz warnen.
- **Umgesetzt in 15:** lokale Kopie, Variable `CLIPS_KLANG`, Warnung im alten Weg, Abbruch im neuen ([KLANG.md](KLANG.md)).

### Q-19 Musik
- **Ort:** `scripts/mix_audio.py` `music()`, `duck()`
- **Ursache:** Ersatzmusik immer 112 bpm in F mit derselben Folge. Absenkung unter der Stimme fest 3 dB. Das Rezept verlangt Stille vor dem Knall, das geht nur über die Stimmung `silent` einer ganzen Einstellung.
- **Lösung:** Tempo, Tonart und Stille-Marken je Clip.
- **Umgesetzt in 15:** Feld `klang` im Plan ([KLANG.md](KLANG.md)). Hörprobe abgenommen.

### Q-20 TypeScript-Fehler
- **Ort:** `src/videos/bridge/Bridge.tsx`
- **Ursache:** `Element | null` als Kind von `EffectComposer`.
- **Erledigt in 18a:** gefilterte Liste der aktiven Effekte. `tsc` hat 0 Fehler.
- **Beleg:** Installiert ist `@react-three/postprocessing` 3.0.4. Es liest nur echte Objekte aus der Gruppe, `null` und leere Fragmente erzeugen keines. `tests/bridge.test.mjs` vergleicht alle 64 Schalterstellungen: gleiche Durchgänge in gleicher Reihenfolge.
- **Restrisiko:** Bild nicht verglichen.

### Q-21, Q-22 Struktur und Tests
- Render-Kern in `src/videos/pigeon/`: siehe [ARCHITECTURE.md](ARCHITECTURE.md) Abschnitt 2 und 5.
- Es gibt keine Testdatei. Gut testbar ohne Render: `timing.ts`, `flight.ts`, `camOf`, `squeeze()`, `align()`, `script_rules()`.

### Q-23 Set-Bibliothek
- **Ort:** `src/sets/`, `scripts/blender/sets/`
- **Ursache:** 5 Orte, alle Innenräume oder technisch. `make_clip.py look` und die Belichtung wurden an Blender-Bildern abgestimmt, der Standard ist aber three.js. Die Wal-Orte sind nicht aufgenommen.
- **Stand 09 + 10b:** Labor mit Look neu gebaut, Baukasten in `src/lib/raumbild.ts`. Zwei Bilder bewertet, siehe [Plan](PHASE_09_10B_PLAN.md) Abschnitt 8, V2 und V3 in Abschnitt 9 und 10. Andere Orte nur, wenn eine Geschichte sie braucht.
- **Lösung:** Wal-Orte (Strand, Büro, Tafel, Straße) nach und nach als `PlaceDef` übernehmen, Look-Prüfung auf three.js-Standbilder umstellen.

### Q-24 Satzmelodie
- **Ort:** `scripts/tts.py` `main()`
- **Ursache:** Jede Zeile wird allein erzeugt, immer mit demselben Startwert und ohne Kontext.
- **Auswirkung:** vermutlich der Eindruck „Stimme komisch“: jede Zeile beginnt neu. Hörprobe nötig.
- **Lösung:** zusammengehörige Sätze gemeinsam sprechen, danach mit den Wortzeiten trennen.
- **Erledigt in 14a:** Sprechgruppen, Zeilengrenzen aus Wortzeiten und gemessener Pause. Ob es natürlicher klingt, zeigt erst die Hörprobe.

### Q-25 Falsche Aussage in der Tutorial-Analyse
- `TUTORIAL_ANALYSE_2.md` sagte „geprüft: Schatten fallen nicht auf Figuren, weil kein `receiveShadow` gesetzt ist“. `cast.ts` setzt es seit Commit `ca35c2a`. Richtig ist Q-17: Die Wirkung ist zu schwach. Im Dokument berichtigt.

### Q-26 Widersprüchliche aktive Regeln (vor Phase 01)
| Thema | Stand vorher | Jetzt |
|---|---|---|
| Stimme | `CHECKLIST`, `_template`, README: Kokoro; `AGENTS`: Qwen | Qwen, STANDARD 5 |
| Bildquelle | `CHECKLIST` „Fastest good path: Google Flow“; `AGENTS`: nie KI | nie KI, Abschnitt als überholt markiert |
| Endbild | `AGENTS`, Skill: Blender; `WAL_REZEPT`: three.js | three.js, STANDARD 2 |
| Skriptaufbau | Skill, Rolle, Vorlage: alte Formel; `RICK_REZEPT`: neu | `RICK_REZEPT` |
| Untertitel | `CHECKLIST` 64 %; Code 75 % | 75 % |
| Orte | je Satz ein neuer, 6+, 3–5, 2–4 | 2–4 |
| Vorlage | README: `bridge` als Basis neuer Shorts | `new_short.py` |
| Verweis | `new_short.py` nennt `clip-pipeline/SKILL.md` (gibt es nicht) | `neuer-clip/SKILL.md` |

### Q-27 Zu wenig Lichtwechsel
- **Beleg:** Helligkeitsspanne im Clip: Referenz 78 (37–102), Wal 63, Rattenwal v1 52, Rattenschwanz v7 46, Ratten v2 29. Nur Ratten v2 liegt außerhalb der Referenz (Werte in Phase 02 korrigiert).
- **Auswirkung (Vermutung):** Alle Teile der Geschichte fühlen sich gleich an.
- **Lösung:** Lichtplan pro Clip (Tageszeit, Stimmung je Abschnitt) schon im Bildplan.
- **Teilweise (10a):** Stimmung, Look und `wechsel` sind planbar. Ob ein Clip sie nutzt, entscheidet die Regie.

### Q-28 Kein Lernkreislauf
- **Beleg:** Alle `projects/*/RESULTS.md` sind leer. Zwischen zwei Clips änderten sich Thema, Text, Licht, Kamera und Figuren zugleich.
- **Auswirkung:** Wir wissen nicht, warum ein Clip besser ist.
- **Lösung:** Urteil je Clip getrennt nach Thema, Text, Stimme, Bild, Figuren festhalten. Pro Versuch nur eine große Änderung.

### Q-29 Referenzbasis
- **Beleg:** Rick-Originale, Transkripte und Messdateien fehlen. `look_ref.json` stammt nur aus Sekunde 2 und 6. `RICK_REZEPT.md` stützt sich auf zwei Erfolgsvideos.
- **Lösung:** siehe [QUALITY_GAP_ANALYSIS.md](QUALITY_GAP_ANALYSIS.md) Abschnitt 7. Arman entscheidet.

### Q-30 Untertitel bei schnellen Wörtern
- **Ort:** `src/lib/Captions.tsx`, Modus `short`
- **Ursache:** Immer ein Wort, mindestens 4 Bilder. 14–25 % der Wörter folgen in unter 0,15 s.
- **Lösung:** kurze Wörter mit dem nächsten zusammen zeigen, wie die Referenz (1–3 Wörter).
- **Umgesetzt in 16:** neue Clips, siehe [UNTERTITEL.md](UNTERTITEL.md). Alte unverändert.

### Q-31 Wortsuche greift in die nächste Einstellung
- **Ort:** `src/lib/timing.ts`, `scripts/shot_timing.py` (dieselbe Regel für `mix_audio.py` und `code_check.py`), `scripts/script_check.py --at`
- **Ursache:** Das Suchfenster reichte auf beiden Seiten 0,05 s über die Zeile hinaus, der Zeilenabstand ist aber nur 0,04 s (`tts.py --gap`).
- **Erledigt in 18a:** Ein Wort gehört zu der Einstellung, in deren Zeit es beginnt: Beginn einschließlich, Beginn der nächsten ausschließlich. Das Bild eines Einsatzes bleibt immer in seiner Einstellung.
- **Beleg:** 15 Clips, 159 Einstellungen, 2282 Wörter ([phase18a_q31.json](data/phase18a_q31.json)). Vorher 5 fremde Wörter, jetzt 0, keines fehlt. Die Zuordnung stimmt mit der Wortzahl im Skripttext überein. Geändert haben sich nur 5 Phrasenlisten: `ratten` 5 und 11, `millenium` 11, `bibtest` 11, `toastlang` 4. Kein Einsatz, keine Tonmarke, keine Kamera.
- **Berichtigung:** Phase 02 nannte 6 Einstellungen, auch in `toastrick` und `rattenschwanz`. Das war je Zeile gerechnet. Diese Clips nutzen `timing.ts` nicht, dafür fehlten `toastlang` und `bibtest`.
- **Nicht geändert:** `whale/timing.ts`, `whale_audio.py` (historisch, alte Grenze, aber kein Wort betroffen) und `millenium/thames.ts` (eigene Suche innerhalb der Einstellung).

### Q-32 Ton und Bild rechnen Einstellungen getrennt
- **Ort:** `scripts/mix_audio.py` (`shots.json`), Clips mit eigener `shots.ts`
- **Beleg:** `rattenschwanz` hat im Film 8 Einstellungen, im Tonplan 7. Bei `toastrick` und `toastprobe` weichen die Grenzen um 1–5 Bilder ab.
- **Auswirkung:** Musikstimmung und Geräuschbett wechseln etwas neben dem Bild. Hörbarkeit nicht geprüft.
- **Lösung:** `mix_audio.py` nimmt die Grenzen aus `export_shots.mjs`.
- **Stand 15:** gilt für alle Clips mit Regieplan. Alte Clips bleiben, wie sie sind, damit sich ihre fertige Mischung nicht ändert.

### Q-33 `flight` verliert geplante Schnitte
- **Ort:** `src/lib/flight.ts`, Schleife über `cuts`
- **Ursache:** Ein Schnitt fällt weg, wenn er höchstens 14 Bilder nach dem ersten Halt liegt, wenn danach kein Halt mehr kommt oder wenn zwei Schnitte denselben Halt treffen. Es gibt keine Meldung.
- **Beleg:** Test in `tests/kamera.test.mjs`, als offen markiert. Ob ein fertiger Clip dadurch einen sichtbaren Schnitt verloren hat, ist nicht einzeln geprüft.
- **Lösung:** Schnitt immer ausführen oder Fehler melden. Entscheidung mit der Kamera-Phase.
- **Umgesetzt (06 + 11 + 13):** Jeder Schnitt sitzt auf seinem Bild oder steht in `verworfen`; `streng` bricht ab. In `rattenwal` fehlt dadurch belegbar ein geplanter Schnitt (Farm, Bild 1381). Der Clip bleibt unverändert.

### Q-34 Einsatz auf dem falschen Vorkommen eines Worts
- **Ort:** `at(wort, n)` in `rattenschwanz`, `rattenwal`, `toastrick`: `n` zählt über den ganzen Clip
- **Beleg:** `rattenschwanz/gasse.ts` nutzt `at("sie", 3)`, das ist Bild 705. Der Satz „Doch dann sieht er sie“ liegt bei Bild 1199, also beim vierten „sie“. Die Kamerabewegung der Straßenszene (ab Bild 1174) ist da längst vorbei.
- **Auswirkung:** Die geplante Bewegung auf „sie“ fehlt, `rattenwal` hat dieselbe Stelle. Im Film nicht angesehen.
- **Lösung:** Neue Clips nur mit `beat(einstellung, wort)`. Alte Clips nicht automatisch ändern.
- **Umgesetzt (06 + 11 + 13):** Neue Pläne zählen nur innerhalb einer Zeile oder Szene, Mehrdeutiges bricht ab. Alte Clips unverändert.

### Q-35 Alte Zeitmarken zu neuer Stimme
- **Ort:** `scripts/tts.py`, alle Verbraucher von `words.json`
- **Ursache:** `tts.py` überschrieb `voice.wav` und `lines.json` sofort, `words.json` blieb bis zum nächsten `words.py` alt. Bei gleicher Wortzahl merkte das niemand.
- **Erledigt in 14a:** Zwischenordner, Siegel über alle Dateien, gemeinsame Übernahme. Auch ein nach der Aufnahme geändertes Skript fällt auf. Belege: `tests/test_aufnahme.py`.
- **Offen:** Remotion Studio und direkte `npx remotion`-Aufrufe fragen nicht nach. `render_short.py --into` übernimmt den Ton des alten Videos ungeprüft.

### Q-36 Alter Mix, alte Renderteile
- **Ort:** `scripts/render_short.py`
- **Ursache:** Ein direkter Aufruf nahm jedes vorhandene `mix.wav`. `--chunk` setzte mit alten Teilen fort, auch nach einer neuen Aufnahme.
- **Erledigt in 14a:** Beides hält an, wenn die Aufnahme nicht passt. Offen war: Änderungen am Clip-Code bemerkte `--chunk` nicht. Für Clips mit Regieplan behoben ([RENDERN.md](RENDERN.md)).

### Q-37 Letzter Untertitel blieb stehen
- **Ort:** `src/lib/Captions.tsx`
- **Ursache:** Ein Untertitel blieb bis zum nächsten Wort stehen, am Schluss bis zum Ende des Films. Bei einer stummen Schlussreaktion fällt das auf.
- **Umgesetzt (06 + 11 + 13):** Neue Clips blenden ihn 0,4 s nach dem Wort aus. Alte Clips unverändert.

### Q-38 Unsicherheit von Beginn und Ende verwechselt
- **Ort:** `src/lib/regie.ts`, gefunden von ChatGPT an `e782619`
- **Ursache:** Ein Ereignis merkte sich nur die Unsicherheit des Beginns. `nach` las damit das Ende falsch: Schnitt auf ein unsicheres Ende ging durch, Schnitt auf ein sicheres Ende wurde gesperrt.
- **Gleicher Fehler an weiteren Stellen:** Zeilenende und Pausenbeginn galten immer als sicher. Geräusche aus `cues.json` und Kamerastöße auf unsicheren Ereignissen liefen ohne Fehler durch.
- **Umgesetzt:** `unsicher` und `unsicherEnde` getrennt, auch im Export. Regressionstests in `tests/regie.test.mjs` und `tests/test_regie.py`.
- **Bekannte Grenze:** „x dauert bis y“ und „y beginnt mit x“ zusammen meldet weiter einen Kreis, obwohl es lösbar wäre. Es wird abgewiesen, nie falsch gerechnet. Ausweg: y an dieselbe Sprachstelle hängen wie x.

### Q-39 Tiefenunschärfe zeichnet alles weich
- **Ort:** `src/lib/CodeShort.tsx`, Kette der Nachbearbeitung
- **Ursache:** Die Effekte schreiben abwechselnd in zwei Puffer. An einem hängt die Tiefenkarte. Seit der Dunst-Schritt vor der Unschärfe steht, wird sie überschrieben, bevor die Hauptunschärfe sie liest. Die sieht dann überall „unendlich weit“. Das Wal-Video hatte den Schritt nicht und war deshalb knackig.
- **Messung (Brücke, Kantenstärke der Figur):** ohne Unschärfe 149,5 · vorher 23,4, egal wohin scharf gestellt wurde · nachher 146,2 bei richtiger Schärfe, 57 bis 90 daneben.
- **Umgesetzt:** Clips mit Look halten die Tiefenkarte bis zum Ende (`InkPass.tiefeHalten`). Test in `tests/bild.test.mjs`.
- **Grenze:** Alte Clips behalten den Fehler, damit ihr Bild gleich bleibt.

### Q-40 Kaffeelache zu früh
- **Ort:** `mikrotest/ablauf.ts` `lache()`, gefunden von ChatGPT
- **Ursache:** Die Suche nach dem ersten Tropfen auf dem Tisch zählt auch Tropfen mit, die noch nicht geflossen sind. Lache ab Bild 92, echter Aufprall Bild 95.
- **Lösung:** nur geflossene Tropfen zählen und die Uhr beim ersten Aufprall starten, sonst erscheint die Lache mit 1,5 cm Radius auf einen Schlag. Regressionstest.

### Q-41 Lücken in der Ladeprüfung
- **Ort:** `src/sets/clip.ts` `checkPlan()`, `src/lib/kamera.ts` `fahrt()`
- **Ursache:** Namen werden mit `!X[name]` geprüft. Eingebaute Namen wie `constructor` gelten dadurch als vorhanden: Kurven, Orte, Marken, Personen. Bei Requisiten fehlt die Prüfung von Feldern, Zahlen, doppelten Namen und der Funktionen `bahn`, `tu`, `straenge`.
- **Auswirkung:** ungültige Haltung oder Absturz erst beim Rendern.
- **Lösung:** [Plan Phase 12](PHASE_12_PLAN.md) 4.5.

### Q-42 Füße rutschen
- **Ort:** `src/sets/place.ts` `castState()`, `stage()`; `src/lib/figur.ts` `gelenke()`
- **Ursache:** Füße sind Zeichenmaße auf der Karte. Die Karte wandert beim `walk` und dreht sich zur Kamera.
- **Messung (gerechnet, kein Bild):** 40 mm je Bild beim Gehen, 2 bis 10 cm im Stand bei schwenkender Kamera.
- **Lösung:** feste Tritte im Raum, Plan 4.1.

### Q-43 Kein Besitzerwechsel
- **Ort:** `src/sets/requisiten.ts` `requisitPunkt()`, `src/sets/place.ts` `stage()`
- **Ursache:** Ein Ding gehört für die ganze Einstellung einem Ort oder einer Hand. Ziele für Hand und Blick sind nur Raumpunkte und Requisiten.
- **Lösung:** Stationen und Figurenziele, Plan 4.2 und 4.3.

### Q-44 Zwei Uhren für Stationen
- **Ort:** `src/sets/clip.ts` `requisitFehler`, gefunden von ChatGPT
- **Ursache:** Die Prüfung nahm das Wort selbst, das Bild setzt 2 Bilder früher ein. Gemischte Bezüge konnten sich unbemerkt überlappen.
- **Lösung:** beide über `einsatz`. Test in `tests/bewegung.test.mjs`.

### Q-45 Zerstörte Bilder im Render
- **Ort:** `out/mikrotest/pokal_bewegung.mp4`, 16 von 270 Bildern
- **Ursache:** nicht bewiesen, siehe [Phase 12](PHASE_12_PLAN.md) Abschnitt 10
- **Stand:** zweiter Render mit einem Tab ohne Fehler (0 von 270). Das ist kein Beweis für die Ursache. `render_short.py` prüft bei Clips mit Regieplan jetzt jedes Teilstück und den fertigen Film ([RENDERN.md](RENDERN.md)).

### Q-46 Renderprüfung konnte fälschlich bestehen
- **Ort:** `mikrotest/film.mjs`, gefunden von ChatGPT
- **Ursache:** `if (p.status)` ist falsch, wenn der Prozess nicht startet oder abgebrochen wird (`status: null`).
- **Lösung:** `scripts/renderpruefung.mjs`: nur ein sauberer Lauf mit richtiger Bildzahl und ausdrücklichem Ergebnis besteht. Tests in `tests/renderpruefung.test.mjs`.
- **Grenze:** findet nur den bekannten Kachelfehler, keine allgemeine Bildprüfung.

### Q-47 Renderprüfung verglich nur einen Textteil
- **Ort:** `scripts/renderpruefung.mjs`, gefunden von ChatGPT
- **Ursache:** `includes("BESTANDEN 270")` trifft auch `BESTANDEN 2700` und `NICHT BESTANDEN 270`.
- **Lösung:** die ganze Zeile muss stimmen. Regressionstest in `tests/renderpruefung.test.mjs`.

### Q-48 bis Q-50 Befunde aus den Laborbildern
- **Ort:** `src/sets/labor_neu.ts`, `src/lib/raumbild.ts`, `mikrotest/labor/shots.json`
- **Ursache und Vorschlag:** [Plan](PHASE_09_10B_PLAN.md) Abschnitt 8, Umsetzung und V2 in Abschnitt 9, V3 in Abschnitt 10. Alle drei von ChatGPT angenommen.

### Q-51 Wortzeiten schwanken
- **Ort:** `scripts/words.py` `transcribe()`, alle Treffer im Bild, die auf einem Wort mitten im Satz liegen
- **Beleg:** Dieselbe alte Aufnahme mit etwas Stille davor ergibt andere Zeiten: 51 von 56 Wörtern weichen um mehr als 2 Bilder ab, Mitte 0,17 s. [Plan](PHASE_14B_PLAN.md) Abschnitt 4.
- **Auswirkung:** Kleine Versätze zwischen Wort und Bild. Hörbarkeit und Sichtbarkeit in fertigen Clips nicht geprüft.
- **Lösung:** Die zweite Messart von `whisper-cli` ist wiederholbar, meldet Wörter nach Pausen aber 0,05 bis 0,39 s zu spät. Ein fester Abzug heilt das nicht (36 von 52 auf 2 Bilder). Vorschlag: nach Pausen der gemessene Toneinsatz, sonst die zweite Messart ([Plan](PHASE_14B_PLAN.md) 8). Erst per Klickspur anhören, dann entscheiden. Alte Clips nicht ändern.

### Q-52 Skript trägt nicht, obwohl alle Prüfungen bestehen
- **Ort:** `projects/peigneur/SCRIPT.md`, Armans Urteil vom 2026-12-31: Film gut, Hook und roter Faden zu schwach
- **Ursache:** kein Kern verlangt, Fakten gereiht, Autor bewertet sich selbst ([Analyse](SKRIPT_ANALYSE.md) 1 und 2)
- **Lösung:** Vorlage 3 mit Kern, Faden, fünf Einstiegen, getrennter Redaktion, Bild erst nach dem Text. Peigneur bleibt unverändert
- **Stand:** an einem Beispieltext erprobt, noch an keinem echten Clip. Offen bis Arman ein so entstandenes Skript gut findet

### Q-53 Redakteur ist nicht wirklich unabhängig
- **Ort:** `.agents/skills/neuer-clip/roles/script-editor.md`
- **Ursache:** Dasselbe Modell schreibt und kritisiert. Subagenten sind im Qualitätsprojekt gesperrt
- **Lösung:** neuer Chat mit nur dem Fließtext, oder ChatGPT, oder Arman. Sonst steht „gleicher Chat“ da, und der Prüfer meldet es
- **Grenze:** Ob ehrlich gelesen wurde, kann kein Werkzeug feststellen

### Q-54 Sperre verbietet auch das Üben von Skripten
- **Ort:** [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) Abschnitt 0, „keine neue Geschichte“
- **Auswirkung:** Texte entstehen nur, wenn schon produziert werden soll. Dann wird das erstbeste Thema genommen
- **Lösung:** Arman hat reine Textarbeit am 2026-12-31 dauerhaft erlaubt, `new_short.py --text`. Stimme, Bild und Video bleiben gesperrt. **Erledigt**

### Q-68 Wortzeiten: kurze Wörter ohne Dauer
- **Ort:** `scripts/words.py`
- **Auswirkung:** Am Bankraub hatten 26 von 309 Wörtern unter 70 ms, vier gar keine Dauer, sieben kein eigenes Bild. Sie konnten aus den Untertiteln verschwinden, Ereignisse daran lagen daneben
- **Ursache:** whisper verteilt die Zeitmarken kurzer Wörter nach Schriftlänge und schiebt Pausen in das nächste Wort, bis 0,33 s
- **Lösung:** `messen()` nimmt drei Quellen: Ende einer Stille (sicher), Abgleich mit der Tonspur (DTW) und die alte Zeitmarke. Sind sich die letzten beiden nicht einig, bleibt das Wort `unsicher`. Ein Plan darf daran nichts Bildkritisches hängen. In den Untertiteln geht eine Gruppe ohne eigenes Bild im Nachbarn auf. Nur neue Aufnahmen, alte Dateien bleiben. **REVIEW_REQUIRED**

### Q-69 Flächen fehlen bei ausgestanzten Formen
- **Ort:** three r175, `ExtrudeGeometry` mit `bevelEnabled: false`
- **Auswirkung:** Vorder- und Rückseite fehlen, übrig bleibt nur der Rand. Schilder, Fähnchen und Papier waren durchsichtig
- **Lösung:** immer winzige Fase: `bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1`. In allen neuen Dateien so. `see.ts`, `whale*`, `bats3d` bleiben unverändert (fertige Clips)

### Q-70 Kamerabahnen fertiger Pläne ungeprüft
- **Ort:** `fahrt_pruefen.mjs` kennt nur einzelne Testfahrten
- **Lösung:** `bahnen_pruefen.mjs <name>` rechnet jedes Bild jeder Einstellung gegen die gebaute Welt, `kontakte_pruefen.mjs <name>` prüft, ob jede Hand ihr Ziel erreicht. Beides in Sekunden, ohne Render

### Q-71 bis Q-73 Prüfer vor dem Render
- **Ort:** `stillstand_pruefen.mjs`, `kontakte_pruefen.mjs`, `bahnen_pruefen.mjs`, `renderweg.py`
- **Auswirkung:** Der Stillstand im Bankraub war gemeldet und wurde trotzdem gerendert. Der Schlüssel in der falschen Hand bestand die Prüfung. Bei Peigneur gab es falsche Meldungen
- **Lösung:** ein gemeinsamer Aufruf `plan_pruefen.mjs`, fest vor dem Paket. Planfelder `ruhe` und `handlungen`. Tests am echten Plan des Bankraubs: `tests/plan_pruefen.projekt.test.mjs`

### Q-74 bis Q-77 Bildwirkung
- **Belege und Vorschläge:** [GEGENANALYSE_BANKRAUB.md](GEGENANALYSE_BANKRAUB.md). Kontrast auf dem Block 1,5 bis 1,8 : 1, auf dem Vertrag 11,8 : 1. Kamera in 26 von 26 Figureneinstellungen höchstens 20° seitlich. Unruhe hinter Köpfen 11,5 statt 2,6 im Pokal.
- **Stand 2027-01-01 (REVIEW_REQUIRED):** umgesetzt für neue Pläne, drei Szenen gerendert: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md). Bankraub v1 bleibt, wie er ist

### Q-78 Spielende Gesichter in dunklen Räumen
- **Ort:** Figurenlicht (`cardshade.ts`), Look `lampen`
- **Beleg:** Kommissar am Funkgerät 28, Wachtmeister am Loch 36 von 255. In der Skizze wirkten beide hell, sie rechnet keine Schatten auf Figuren
- **Stand 2027-01-01 (REVIEW_REQUIRED):** für neue Pläne mit Figuren C gelöst (LICHT 10), Skizze rechnet das Licht mit. Offen: Dunkle Kleidung wird dabei ausgewaschen

### Q-79 Gegenstände an Köpfen
- **Beleg:** Die Antenne läuft dem langen Polizisten über die Wange, `bild_pruefen.mjs` meldet das nicht
- **Stand 2027-01-01 (REVIEW_REQUIRED):** Dinge, Hände und Köpfe vor dem Gesicht eines Motivs halten bei Figuren C den Render auf. Unterarme noch nicht
