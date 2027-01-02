# Änderungen im Qualitätsprojekt

## Letzte Designuntersuchung (2027-01-02, REVIEW_REQUIRED)

- **Neu:** [FIGUREN_VORSCHLAG.md](FIGUREN_VORSCHLAG.md) mit Auflösung des Blindtests, Antworten, Techniken und einem Vorschlag: Kaffeefigur statt E, kein 3D.
- **Ausprobiert, nur als Skizze:** Kaffeefigur auf räumlichem Körper (`studien/koerper3d/kombi.ts`). Nicht überzeugend.
- **Nicht geändert:** Engine, Figuren, Clips, Standard. Kein Render.

## 3D-Techniktest, sechs Blindvergleiche (2027-01-02, REVIEW_REQUIRED)

- **Neu:** isolierter Prototyp [studien/koerper3d](../studien/koerper3d) mit Test, Auswertung in [KOERPER3D_TEST.md](KOERPER3D_TEST.md). Zwölf Standbilder in halber Auflösung, als sechs gemischte Paare.
- **Damals offen:** die Wahl. Aufgelöst im Eintrag darüber.
- **Nicht geändert:** Engine, Figuren, Clips. Kein Video, keine Aufnahme, keine Installation.

## Ursachenanalyse Figurenqualität (2027-01-02, REVIEW_REQUIRED)

- **Neu:** [FIGUREN_URSACHEN.md](FIGUREN_URSACHEN.md) mit Quellen, Vergleichsbild aus eigenen Filmen, Ursachen, Techniken und Beweistest.
- **Berichtigt:** „3D-Körper wären ein Stilbruch“ war nie getestet. E gilt nicht mehr als abgeschlossen.
- **Nicht geändert:** Engine, Figuren, Clips. Kein Render, keine Installation, nichts gelöscht.

## Variante E ist Standard, Bestandsaufnahme (2027-01-01, REVIEW_REQUIRED)

- **Standard:** `new_short.py` trägt `"figuren": "E"` in neue Pläne ein. Vorhandene Pläne bleiben, mit Test. `gefuehle.mjs` zeichnet E, außer der Plan sagt C.
- **Spielregeln** aus dem Bewegungstest in den Rollen Regie, Ortsbau und Bildprüfung.
- **Verworfen:** ein Prüfer für Hände vor dunklem Grund. Die Skizze sagte 3,7 : 1, der Film zeigte 1,0 : 1.
- **Neu:** [BESTANDSAUFNAHME.md](BESTANDSAUFNAHME.md). Kein Render, keine Aufnahme, nichts gelöscht.

## Variante E in Bewegung (2027-01-01, REVIEW_REQUIRED)

- **Vorläufig gewählt:** E. C bleibt vollständig erhalten.
- **Verbessert an E:** gleichmäßig dunkle Glieder, kleine Hände mit Fingern nur beim Greifen und Zeigen, Brauen unter dem Haarrand, Lider folgen dem Blick, Bauch und Arme hängen nach.
- **Fehler behoben:** Nach dem Loslassen verschwand der Arm hinter dem Körper. Nur für E.
- **Neu:** `projects/bewegungstest_e`, `tests/bewegungstest_e.test.mjs`.
- **Render:** ein Bewegungstest, 9,9 s, halbe Auflösung. Auswertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), sechster Teil.
- **Nicht geändert:** Variante C, alte Clips, 1170 alte Haltungen gleich.

## Variante E in der Engine (2027-01-01, REVIEW_REQUIRED)

- **Neu:** `"figuren": "E"`, `src/lib/figur_e.ts`, `zug` am Anzug, `studien/persoenlichkeit.mjs`, `tests/variante_e.test.mjs`.
- **Render:** drei Standbilder. Auswertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), fünfter Teil.
- **Nicht geändert:** Variante C, alte Clips, 1170 alte Haltungen gleich.

## Referenzvergleich und Entwurf E (2027-01-01, REVIEW_REQUIRED)

- **Entschieden:** Variante D abgelehnt, C bleibt Standard.
- **Neu:** `studien/` mit Zeichnung E und Bogen C, D, E. Kein Render, keine Änderung in `src`.
- **Auswertung:** [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), vierter Teil.

## Variante D, Strichfiguren im Vergleich (2027-01-01, REVIEW_REQUIRED)

- **Neu:** `"figuren": "D"`, `src/lib/figur_d.ts`, `scripts/figurenbogen.mjs`, `tests/variante_d.test.mjs`. Räume, Licht, Gelenke und Prüfungen unverändert.
- **Render:** drei Standbilder. Auswertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), dritter Teil.
- **Nicht geändert:** Variante C, alte Clips, 1170 alte Haltungen gleich.

## Variante C und Bewegungstest (2027-01-01, REVIEW_REQUIRED)

- **Neu:** Figuren C, Figurenlicht, begrenzte Reichweite, neun Gefühle, Bildaufbau- und Kontaktprüfung (FIGUREN 12, LICHT 10, REGIE 5a). Regressionstests in `tests/variante_c.test.mjs`.
- **Vorschau:** Skizze rechnet Figurenlicht und die Tiefe greifender Hände.
- **Render:** drei Kontrollbilder, ein Bewegungstest mit 9,9 s. Auswertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md).
- **Nicht geändert:** alte Clips, 1170 alte Haltungen gleich.

## Schritte 2 bis 7 der Gegenanalyse (2027-01-01, REVIEW_REQUIRED)

- **Figuren:** acht Richtungen mit Rückseite (`richtung`), Werkzeugspitze (`mit`, `ort.punkt`), vereinfachte Zeichnung `schlicht` nur zum Vergleich. 1170 alte Haltungen sind unverändert.
- **Schauspiel:** `src/lib/reaktion.ts`, sechs Reaktionen, sechs Wesen, Körperspannung.
- **Lesefläche:** `src/lib/leseflaeche.ts`, Planfeld `lesen`. Block im Endbild 10 : 1 statt 1,5 bis 1,8 : 1.
- **Prüfen:** neu `bild_pruefen.mjs`, `schrift_messen.py`, `rundum.mjs`. `kontakte_pruefen.mjs` prüft jede geführte Werkzeugspitze und nennt Ungeprüftes. Alles vor jedem Render über `plan_pruefen.mjs`.
- **Regie:** REGIE 5a, Rolle `director.md`, Vorlagen, `new_short.py`. 62 von 78 Bibliothekswinkeln waren frontal, drei Seitenwinkel dazu.
- **Render:** sechs Standbilder, keines wiederholt. Auswertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md).
- **Nicht geändert:** alte Clips, Bankraub v1, Stimme, Ton.

## Gegenprüfung Bankraub v1 (2026-12-31, REVIEW_REQUIRED)

- **Analyse:** [GEGENANALYSE_BANKRAUB.md](GEGENANALYSE_BANKRAUB.md) mit Messungen, allen 38 Einstellungen, Widerspruch und Plan. Stand für neue Sitzungen: [STAND.md](STAND.md).
- **Renderweg:** `plan_pruefen.mjs` läuft vor jedem Paket. Fehler bei Stillstand, Händen oder Durchfahrten halten auf, Tempo und Drehung bleiben Hinweise.
- **Stillstand:** erkennt jetzt verformte Flächen, bemalte Blätter, Farben und Licht. Meldet Fehler in der Szene, statt sie zu verschlucken.
- **Planfelder:** `ruhe` (mit Grund, gilt vorher und nachher) und `handlungen` (wer, welche Hand, womit, woran, wann, wie herum).
- **Nicht geändert:** Figuren, Look, Pläne und Filme. Kein Render.

## Bankraub: ganzer Entwurf (2026-12-31, REVIEW_REQUIRED)

- **Film:** 38 Einstellungen, 2568 Bilder, 85,6 s, halbe Größe. Der Plan entsteht aus `projects/bankraub/plan_bauen.py`.
- **Wortzeiten:** neu gemessen aus Stille und Abgleich, Unsicheres bleibt markiert (Q-68). Die Aufnahme ist unverändert.
- **Orte neu:** `stadtmodell` (750 Fähnchen), `banktueren`, `bakerstrasse`, `wache`, `pausenkiste`, `ladentisch`, `tuerschnitt`. Requisiten in `requisiten_tat.ts`, mit Zuständen (`stand`, `lauf`).
- **Ton:** 41 neue Klänge, acht neue Betten, Tunnelhall. Alles berechnet oder aus den vorhandenen CC0-Aufnahmen.
- **Ergebnis:** gerendert, QA **nicht bestanden** wegen eines stehenden Bildes bei 82,6 s. Alles andere bestanden. Schwächen in [RESULTS.md](../projects/bankraub/RESULTS.md).
- **Prüfen:** `bahnen_pruefen.mjs`, `kontakte_pruefen.mjs`, `stillstand_pruefen.mjs`. Skizzen laden jetzt den echten Clip mit Licht und Dingen.
- **Fehler gefunden:** fehlende Deckflächen in three r175 (Q-69). Im Stadtmodell schien die Sonne von hinten, alle Fähnchen waren lila; erst das echte Bild hat es gezeigt.
- **Renderweg:** Das Paket legt keinen Zwischenspeicher mehr an (`--bundle-cache=false`), der belegte mit jedem Lauf mehr Platz.

## Bankraub: Stimme, Figuren, Orte, vier Kontrollbilder (2026-12-31, REVIEW_REQUIRED)

- **Stimme:** ganze Aufnahme mit F, 83,1 s, 309 Wörter, `aufnahme.py` PASS. Zwei Zahlwörter schrieb die Erkennung als Ziffern, ihre Zeiten sind an der Tonspur nachgesehen.
- **Figuren:** Körperbau (`statur`), Kleidung der 1970er, Frisuren, Bärte, Hüte, Brille, Decke, neue Mienen, echtes Sitzen und Aufstehen mit festen Füßen, `raumfest` gegen Pappaufsteller. Alles nur hinter neuen Feldern. Ein Test vergleicht alte Figuren Strich für Strich mit `516615e`.
- **Behoben:** Sitzenden fehlten im Bild die Schuhe, ihre Zeichenkarte war unten zu kurz.
- **Orte:** `funkwohnung`, `daecher`, `unterwelt` (Tresorgang, Tresorraum, Tunnel, Ladenkeller in einem Modell, mit `schnitt` aufgeschnitten). Zehn neue Requisiten in `requisiten_london.ts`.
- **Prüfen vor dem Render:** `skizze.mjs` rechnet Aufbau, Verdeckung und grobes Licht ohne Browser in Sekunden. `fahrt_pruefen.mjs` prüft Kamerafahrten auf Anstoßen, Drehung, Tempo und zu steilen Blick auf Figuren. `figurenblatt.mjs` zeichnet Figuren als SVG.
- **Bilder:** `projects/bankraub/bilder/`. Kein Video.

## Bankraub v3 und Regie-Idee (2026-12-31, REVIEW_REQUIRED)

- **Stand:** ChatGPT hat das Skriptsystem mit den sechs Videoarten angenommen (`469e460`).
- **Prüfer:** Fehlt in einem Skript mit Vorlage 3 die Zeile `Videoart:`, gibt es FAIL. Ältere Skripte bleiben gültig, mit Test.
- **Bankraub:** Text v3 nach ChatGPTs Rückmeldung. Kanalwechsel nur noch als Frage, 750 Banken als Umfang, Feierabend ohne Adresse, stärkere Schlusszeile. Freigabe offen.
- **Regie-Idee:** `projects/bankraub/SHOTS.md`. Kein Plan, keine Aufnahme, kein Bild.

## Kanalidentität und Videoarten (2026-12-31, REVIEW_REQUIRED)

Anlass: Arman stellt klar, dass wir ein Erklär- und Unterhaltungskanal sind, kein reiner Geschichten- und kein True-Crime-Kanal.
- **Regeln:** `THEMEN.md` 1 bis 5 und `SKRIPT_HANDBUCH.md` 1 bis 10 passten nur auf Geschichten. Jetzt sechs Videoarten mit eigener Probe, eigenem Kernsatz und eigener Bedeutung der Faden-Funktionen. Dazu Regeln fürs Erklären, für Kulturen, Gedankenexperimente und Studien. Rollen, Skill, Workflow, `AGENTS.md`, `README.md` angeglichen.
- **Vorlagen und Prüfer:** Kopfzeile `Videoart:`, „Geschichte in einem Satz“ heißt „Kern in einem Satz“ (alter Name bleibt gültig), je Art ein Zusatzfeld. Ohne Geschichte verlangt der Prüfer keinen Höhepunkt, dafür die Antwort des Redakteurs aus dem Kopf. Pauschale Sätze über ein Volk geben WARN. Fehlt die Zeile, gilt Geschichte (seit dem nächsten Eintrag nur noch bei alten Skripten).
- **Analyse:** `SKRIPT_ANALYSE.md` 4, Runde 3 mit 28 weiteren Videos.
- **Themen:** 19 neue Kandidaten nach Videoart in `IDEAS.md`.
- **Bankraub:** Skript v2, Schluss auf dem Mietvertrag, Anzeige gegen Robert gestrichen. Freigabe offen.
- **Offen:** Die neuen Arten sind noch an keinem Skript erprobt. Lake Peigneur unverändert, Sperre aktiv.

## Skriptsystem, Abschluss (2026-12-31, REVIEW_REQUIRED)

- Themen und Skripte brauchen keine Freigabe mehr, Stimme, Bild und Video weiterhin. `new_short.py <name> --text` legt nur das Skript an
- Länge für neue Shorts meist 45 bis 75 s, bis 90 s ohne Warnung. Zahlen und späte Fragen sind nur noch Hinweise
- Handbuch: Technik für Zuschauer ohne Vorwissen, gesprochen statt geschrieben. Prüfer meldet Amtsdeutsch, abstrakte Sätze und lange Wörter
- Weniger Formular: Abschnitt Thema entfällt, Kern 5 statt 7 Felder, Redaktion 6 statt 13 schriftliche Antworten, Themenvorrat wird nur aufgefüllt
- Zwang statt Hinweis: Vorlage 2 ist für neue Skripte FAIL, ein Test prüft alle Projekte
- Künftige Referenzanalysen nennen je Bestandteil, was wirklich untersucht wurde ([REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md) 0)
- Peigneur und das Beispielskript unverändert. Kein Render, keine Aufnahme
- Nachtrag: `new_short.py` nimmt `--text` und `--shots` nicht mehr zusammen an, mit Test. Themenrunde mit 24 Kandidaten in `IDEAS.md`

## Skriptqualität und Themenrecherche (2026-12-31, REVIEW_REQUIRED)

- Anlass: Arman findet den Film Peigneur gut, Hook und Geschichte zu schwach. Nur Text geändert: keine Stimme, kein Bild, Peigneur unverändert
- [SKRIPT_ANALYSE.md](SKRIPT_ANALYSE.md) neu: Ursachen, Fallstudie, drei alte Skripte, 26 fremde Kurzvideos aus Untertiteln, Vorher-Nachher
- [SKRIPT_HANDBUCH.md](SKRIPT_HANDBUCH.md) und [THEMEN.md](THEMEN.md) neu gefasst: Kern in einem Satz, fünf Einstiege, Faden, getrennte Redaktion, Bild nach dem Text, zehn Kandidaten und zwölf Fragen
- Neue Rolle `script-editor`. Beide Vorlagen auf „Vorlage: 3“, Vorlage 2 wird unverändert weiter geprüft
- `script_check.py`: `--lesen`, Prüfung von Kern, Faden und Redaktion, Hinweise auf Baukastensätze, viele Zahlen, abgehackte Sätze und späte neue Fragen. Neun alte Skripte vorher und nachher gleich
- Beispielskript [beispiel-skript](beispiel-skript/SCRIPT.md) und drei Themenkarten in `IDEAS.md`, kein Projekt, keine Freigabe
- Renderfreigabe für Peigneur als verbraucht eingetragen. Nichts installiert. Sperre aktiv

## Lake Peigneur, Entwurf v1 (2026-12-30, REVIEW_REQUIRED)

- Freigabe von Arman nur für diesen Clip, Entwurf in halber Größe. Volle Größe erst nach seiner Abnahme
- Drei neue Orte (`bohrsee`, `salzbergwerk`, `schnitt`), gemeinsame Bauteile (`bauteile.ts`), Helm und Latzhose für Figuren, zwei Requisiten, 29 Einstellungen, 65,4 s, 5 neue Tests
- Behoben: flache Platten ohne Vorderseite (`platte()` statt eigener Extrusion), Klangbett „Abfluss“ brach bei manchen Längen ab
- Erster Lauf fertig gerendert, von der Prüfung wegen zweier stehender Stellen gestoppt. Nachgebessert: Kamera, Hand am Schalter, Flimmern an Seegrund und Boot, Gischt
- Zweiter Lauf: alle technischen Prüfungen bestanden, an Einzelbildern durchgesehen. Nicht am laufenden Film mit Ton beurteilt, das macht Arman
- Renderzeit in halber Größe: rund 29 Minuten für 1962 Bilder, etwa 0,9 s je Bild

## Render- und Qualitätsprüfungen (2026-12-30, REVIEW_REQUIRED)

- Neuer Renderweg für Clips mit Regieplan ([RENDERN.md](RENDERN.md)): Produktionssperre auch vor dem Render, Vorprüfung, geprüfte Teilstücke, Weitermachen nach Abbruch, Ton am Stück, strenge QA vor dem richtigen Namen. 7 Tests
- Eigener Einstieg je Clip (`index.tsx`), damit nicht alle alten Clips mit ins Paket kommen. Prüfungen lesen lange Videos in Portionen
- Nichts gerendert, keine neue Abhängigkeit. Sperre aktiv

## Untertitel und Typografie (2026-12-30, REVIEW_REQUIRED)

- Neu für Clips mit Regieplan ([UNTERTITEL.md](UNTERTITEL.md)): 1 bis 3 Wörter nach Lesezeit, Poppins ExtraBold aus dem Projekt, Breite passt immer in den freien Streifen, `schreibweise` für Zahlen, 8 Tests. Alte Clips unverändert
- Kein Download, keine neue Abhängigkeit, kein Bild gerendert. Noch nicht im Bild gesehen. Sperre aktiv

## Geräusche und Musik (2026-12-30, REVIEW_REQUIRED)

- Neu für Clips mit Regieplan und `klang` ([KLANG.md](KLANG.md)): `scripts/klang.py`, 29 Klänge, 5 Klangbetten, Musik „Puls“ mit Tempo, Tonart und Stille vor dem Knall, Absenken unter der Stimme, 17 Tests
- Kenney-Aufnahmen auf den Mac kopiert, die T7 ist nicht mehr nötig. Fehlende Aufnahmen werden gemeldet
- Alter Weg unverändert: zwei alte Clips vorher und nachher Byte für Byte gleich. Kein Download, keine neue Abhängigkeit
- Eine freigegebene Hörprobe mit der vorhandenen Peigneur-Stimme erzeugt, von Arman abgenommen („Passt, weiter“), Ausnahme verbraucht. Danach: Schluss klingt aus, Musik standardmäßig auf −12. Sperre aktiv

## Kontaktschatten (2026-12-30, REVIEW_REQUIRED)

- Neu für Clips mit Look: Kern und Hof unter Figuren, Schatten weg von der stärksten Lampe, Eckenschatten der Welt ([LICHT.md](LICHT.md) 8), Regler `kontakt`, 7 Tests
- N8AO verworfen, eigener Weg ohne Ränder um Figuren. Keine neue Abhängigkeit
- Zwei freigegebene Standbilder gerendert, Ausnahme verbraucht. Danach drei Schwächen behoben (Webmuster, Tasse, Tischbein), noch nicht im Bild geprüft. Sperre aktiv

## Natürliche Figurenbewegung (2026-12-30, REVIEW_REQUIRED)

- Neu: `"bewegung": "natuerlich"` im Plan ([FIGUREN.md](FIGUREN.md) 6), `src/lib/schauspiel.ts`, 12 Tests. Keine neue Abhängigkeit, alte Clips unverändert
- Ein stummer A/B-Vergleich gerendert (7,9 s), Ausnahme verbraucht. Die Kachelprüfung meldete einen Fehlalarm, weil derselbe Raum zweimal im Bild steht. Beide Hälften einzeln: bestanden
- Wassersystem von Arman als vorläufige Arbeitsgrundlage angenommen. Sperre aktiv

## Wassersystem (2026-12-30, REVIEW_REQUIRED)

- Neu: `src/lib/wasser.ts`, `src/lib/wasserflaeche.ts`, Ort `see`, 12 Tests. Keine neue Abhängigkeit. Alles dazu: [WASSER.md](WASSER.md)
- Zwei freigegebene Standbilder gerendert, Ausnahme verbraucht. Sechs Fehler behoben und in Bild B V2 geprüft. Bewegungstest gerendert, danach Schaummitte und Glanz im Wirbel geändert, noch nicht im Bild geprüft
- Werkzeugrecherche als Grundlage abgenommen, sechs Bausteine für spätere Phasen vorgemerkt. Sperre aktiv

## Werkzeugrecherche und Abnahme der Stimme (2026-12-30, REVIEW_REQUIRED)

- Arman nimmt Stimme F am ganzen Short ab („Stimme passt“)
- [WERKZEUG_RECHERCHE.md](WERKZEUG_RECHERCHE.md): Skills, MCP-Server, Bibliotheken, Figuren, Kamera, Wasser, Licht, Ton. Vier Vorschläge, keiner braucht eine neue Abhängigkeit
- Nur gelesen: nichts installiert, nichts gerendert, kein Code übernommen. Sperre aktiv

## Phase 14c: Erster ganzer Short mit Stimme F gesprochen (2026-12-30, von Arman abgenommen)

- `projects/peigneur/voice`: 63,8 s, 230 von 230 Wörtern erkannt, Wortzeiten vorbereitet. Auffälligkeiten: [PHASE_14C_STIMMEN.md](PHASE_14C_STIMMEN.md) 12
- `script_check.py`, `tts.py`: einmalige Ausnahme „Sprachtest“, gilt nur für einen Text, ein Ziel und einen Lauf. Verbraucht, Sperre aktiv
- Nur Ton. Kein Bild, kein Video

## Skript „Der See mit dem Stöpsel“ v1 (2026-12-30, wartet auf Armans Freigabe)

- [projects/peigneur/SCRIPT.md](../projects/peigneur/SCRIPT.md): Text, Sprachregie, Szenen, Quellen
- Der Behördenbericht wurde nur über eine Auswertung mit Seitenzahlen geprüft, nicht im Original
- Keine Stimme, kein Bild, keine Komposition angelegt. Sperre aktiv

## Themenauswahl für den Stimmtest (2026-12-30, Arman wählt)

- Fünf wahre Geschichten mit Quellen, Streitpunkten und Gegenargument in [IDEAS.md](../IDEAS.md)
- Roadmap: erst Stimmtest mit ganzem Short, danach Werkzeugrecherche
- Kein Skript, keine Aufnahme, kein Bild. Sperre aktiv

## Phase 14c: Stimme F eingebaut (2026-12-30, REVIEW_REQUIRED)

- `tts.py`: Stimme F, Tempo 230 Wörter/min, kurze Pausen, Warnung bei Tonhöhensprung ([STIMME.md](STIMME.md) 5)
- `script_check.py`: Warnung bei einzeln gesprochenen Zeilen, neue Längenschätzung
- Nichts neu gesprochen, Sperre aktiv, alte Clips und alte Stimmvorlage unverändert
- `npm test`: 330 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 14c: Sechs neue Stimmen (2026-12-30, REVIEW_REQUIRED, Arman wählt F)

- Zwölf Kanäle untersucht, Belege und Vermutungen getrennt: [PHASE_14C_STIMMEN.md](PHASE_14C_STIMMEN.md)
- Sechs erfundene Stimmen mit Qwen3-TTS VoiceDesign, lokal und kostenlos. Einmalige Ausnahme, benutzt und geschlossen
- Fehler in der Prüfung führte zu 18 statt etwa 6 Aufnahmen, behoben ohne neues Sprechen
- `scripts/stimmprobe.py` neu. `tts.py`, `words.py`, alte Stimme und Clips unverändert
- `npm test`: 328 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 14b: Hörproben gesprochen, fremdes System analysiert (2026-12-30, REVIEW_REQUIRED)

- Einmalige, eng begrenzte Ausnahme von der Sperre, benutzt und geschlossen. Zwei Modellstarts, acht Stücke
- Blindproben mit gemeinsamer Hördatei, Urteil offen
- Q-51: fester Abzug reicht nicht, kombinierter Weg als Klickspur im Prüfwerkzeug. `words.py` unverändert
- [EXTERN_STICKMAN_ANALYSE.md](EXTERN_STICKMAN_ANALYSE.md): kein Wechsel, fünf Ideen, nichts übernommen
- `npm test`: 326 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 14b: Hörvergleich vorbereitet (2026-12-24, wartet auf Freigabe, nichts gesprochen)

- Passage, drei Varianten, Blindtest und Freigabevorschlag: [PHASE_14B_PLAN.md](PHASE_14B_PLAN.md)
- `scripts/hoerprobe.py`: blind mischen, Urteil festhalten, Wortzeiten nachmessen
- Q-51 gefunden: Wortzeiten schwanken mitten im Satz um mehrere Bilder. `words.py` noch unverändert
- Phase 09 + 10b für das Labor abgeschlossen, Q-49 VERIFIED (ChatGPT)
- `npm test`: 323 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 09 + 10b: Bild 260 V3, Abschluss vorbereitet (2026-12-24, REVIEW_REQUIRED)

- Bild 260 einmal als V3 gerendert: Pfeil gefüllt, Deckel geschlossen, Gas ohne Lichtfleck. V1 und V2 erhalten
- Q-48 und Q-50 VERIFIED durch ChatGPT, Q-49 wartet auf die Gegenprüfung
- Andere Orte werden nur ausgebaut, wenn eine Geschichte sie braucht
- `npm test`: 317 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 09 + 10b: Laborbilder V2 (2026-12-24, REVIEW_REQUIRED)

- Q-48: Schild scharf, verdeckt kein Bauteil, Punkt im Gas
- Q-49: durchscheinendes Gas, Teilchentempo folgt der Temperatur, Effekt `waerme` statt `druck`. **Pfeil in V2 nur als Umriss**, danach im Code behoben, nicht erneut gerendert
- Q-50: Figur zeigt am Zylinder, neue Marke und neuer Winkel `versuch`
- Bild 60 und 260 je einmal gerendert, V1 erhalten
- `npm test`: 317 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 09 + 10b: zwei Laborbilder (2026-12-24, REVIEW_REQUIRED)

- Normalen der Zylinderinnenwand und Loch im Deckel korrigiert, zwei Regressionstests
- Bild 60 und 260 gerendert: Raum, Licht und Material tragen, das Erklärbild noch nicht (Q-48 bis Q-50)
- Q-47 VERIFIED durch ChatGPT
- `npm test`: 312 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 09 + 10b: Labor (2026-12-24, REVIEW_REQUIRED, kein Bild gerendert)

- Labor mit Look neu: drei Raumebenen, Licht durch Dachfenster, Kontaktschatten, unterscheidbare Materialien, vier Winkel, Querschnitt und Vergleich
- Baukasten für weitere Orte: `src/lib/raumbild.ts`. Alte Clips behalten das alte Labor (Test)
- `scripts/raumprobe.mjs` prüft Orte ohne Bild
- Q-47 behoben: Renderprüfung verlangt die ganze Ergebniszeile
- `npm test`: 310 bestanden, 0 fehlgeschlagen, 1 übersprungen
- Vier Standbilder vorgeschlagen, nicht freigegeben: [PHASE_09_10B_PLAN.md](PHASE_09_10B_PLAN.md)

## Phase 12, Schritt G2: erneuter Pokal-Test (2026-12-24, REVIEW_REQUIRED)

- ein freigegebener Render, 9 s, ein Tab: **0 von 270 Bildern mit Kachelfehler**. Ursache des ersten Fehlers weiter unbewiesen
- Q-46 behoben: Renderprüfung konnte ohne laufende Prüfung bestehen. Jetzt `scripts/renderpruefung.mjs`, vier Regressionstests
- Mienen des Moderators, Handweg beim Abstellen, Schlussblick, dezente Publikumsreaktion
- `npm test`: 295 bestanden, 0 fehlgeschlagen, 1 übersprungen
- Antworten auf die sechs Prüffragen: [PHASE_12_PLAN.md](PHASE_12_PLAN.md) Abschnitt 11

## Phase 12, Schritt G: Pokal-Test (2026-12-24, REVIEW_REQUIRED, Render fehlerhaft)

- ein freigegebener Render, 9 s. **16 von 270 Bildern zerstört** (Q-45), nicht erneut gerendert
- Q-44 behoben: gleiche Uhr für Prüfung und Bild
- Bühne mit Look neu ausgestattet, Jackett, Hemd, Haarkranz, Pokal mit Medaille, Bildausschnitt korrigiert
- `scripts/bildfehler.py` findet zerstörte Bilder, `film.mjs` prüft damit nach jedem Render
- `npm test`: 291 bestanden, 0 fehlgeschlagen, 1 übersprungen
- Einzelheiten: [PHASE_12_PLAN.md](PHASE_12_PLAN.md) Abschnitt 10

## Phase 12, Schritte A bis F (2026-12-23, REVIEW_REQUIRED)

Kein Render, kein Ton, keine neue Bibliothek. Ergebnis und offene Punkte: [PHASE_12_PLAN.md](PHASE_12_PLAN.md) Abschnitt 9.

- Gehen auf festen Tritten (`src/lib/gang.ts`), Tragen, Übergeben und Abstellen über `traegt` und `weg`, Zeigen, Gewicht (`src/sets/auftritt.ts`)
- Kaffeelache startet beim ersten Aufprall, strengere Ladeprüfung: Q-40 bis Q-43
- Pokal, drei Bühnenmarken, zwei Figuren im Anzug (noch nie gerendert)
- Pokal-Test nur in `mikrotest/pokal/shots.json`, Bewegungsbogen mit `scripts/bewegungsbogen.mjs`
- `npm test`: 287 bestanden, 0 fehlgeschlagen, 1 übersprungen

## Phase 12, Plan (2026-12-23, REVIEW_REQUIRED)

Nur Dokumentation. Kein Code, kein Render.

- [PHASE_12_PLAN.md](PHASE_12_PLAN.md): was vom Mikrotest wiederverwendbar ist, Lösung für Gehen, Tragen und Übergeben, zweiter Mikrotest „Der Pokal“
- gemeldete Fehler nachgestellt, weitere gefunden: Q-40 bis Q-43, alle offen
- 07 + 08: visuelle Arbeitsgrundlage von ChatGPT angenommen, eingetragen

## Bewegungstest Tasse (2026-12-23, REVIEW_REQUIRED)

Ein freigegebener Test, 7,8 s, eine Einstellung ohne Schnitt, 1080×1920, 30 Bilder/s, Renderzeit 72 s. Datei nur lokal: `out/mikrotest/tasse_bewegung.mp4`.

- Körperteile laufen einzeln (`spielHaltung`): Augen vor Kopf vor Rumpf. `kurve` je Wechsel, Hände fliegen Bögen (`bogen`), Lidschlag (`zu`), Saum hängt nach
- Requisiten bewegen sich (`bahn`, `tu`), die Hand bleibt am bewegten Griff
- fließender Kaffee (`src/lib/fluessig.ts`): Strahl, Aufschlag, Lache, Läufe an der Kante, Tropfen
- Ton nur aus vorhandenen Aufnahmen und Klangfunktionen, keine Stimme, keine Musik
- erster Render war stumm (Klangbausteine fehlen im Nebenordner), behoben und neu gerendert
- Test `figur`: vier neue Fälle

## Phase 07 + 08, Korrektur nach Gegenprüfung (2026-12-23, REVIEW_REQUIRED)

Nur Code und Tests, kein Render.

- `dauer: 0` ergab ungültige Zahlen. Erlaubt sind jetzt ganze Bilder ab 1, geprüft beim Laden und beim Rechnen
- überlappende Haltungswechsel sprangen. Jetzt geht es vom Zwischenstand weiter, die Reihenfolge im Plan ist egal
- `requisiten` ohne `look` oder ohne Fassung 2 werden abgewiesen
- gehaltenes Ding blieb sichtbar, wenn seine Figur ausgeblendet war
- Umrisshülle entstand auch bei Teilen ohne Rand (Zeile war versehentlich auskommentiert)
- selbst gefunden: Kamera und Schärfe auf eine Hand sprangen, wenn die Hand zu einem Ding wechselte
- Test `figur`: sieben neue Fälle

## Phase 07 + 08: Spielende Figur (2026-12-23, REVIEW_REQUIRED)

Drei Standbilder, kein Video, kein Ton. Anleitung und Bildvergleich: [FIGUREN.md](FIGUREN.md).

- Fokus-Prüffall aus der Gegenprüfung: Schärfe auf das erste `motive` galt auch in Fassung 2 ohne `look`. Jetzt nur mit `look`, drei Fälle im Test `bild`
- neu `haltung` im `cast`: Drehung, Beuge, Gewicht, Kopf, Blick, Lider, Brauen, Mund, Hände und Füße einzeln
- Hände greifen Dinge im Raum: Handfläche dahinter, Finger davor, aus jeder Kamera deckungsgleich
- neu `requisiten`: Tasse, Henkel, Scherben, Kaffee, Dampf
- `kueche` mit Look ruhiger: Schränke in der Farbe der Fliesen, blasses Holz, Gläser in drei Tönen
- Test `figur`

Nicht geändert: alte Clips, alte Figuren (`toon.ts`), Produktionssperre.

## Phase 10a, Korrektur nach Sichtprobe (2026-12-23, REVIEW_REQUIRED)

Vier Standbilder, kein Video, kein Ton. Alles gilt nur für Clips mit `look`.

- Tiefenunschärfe zeichnete das ganze Bild weich, Ursache behoben (Q-39)
- scharf ist das erste `motive`, wenn der Winkel nichts anderes sagt
- Figuren werfen Schatten in voller Breite passend zur Sonne (Q-17)
- `lampen` bei Nacht: schwaches Mondlicht statt zweiter warmer Sonne, dunkles Fenster ohne Tageslicht, Lampenschirm behält seine Farbe
- `kueche`: Fliesen, Bord, Töpfe, Vorhang, Blick aus dem Fenster, ruhiger Teppich auf dem Boden statt schwebend, keine Staubpunkte
- `bruecke`: Wimpel gefüllt. Alle Orte mit Himmel: mehr und tiefere Wolken
- Test `bild`, `licht_alt` weiter ohne Abweichung

## Phase 10a: Licht und Look-Profile (2026-12-23, REVIEW_REQUIRED)

Ohne Bild, Video oder Ton. Anleitung: [LICHT.md](LICHT.md). Eigener Branch `feat/look-licht-10a`, Basis `cd62b98`.

- neu `look.ts`: Profile `wal` und `lampen`, eine feste Reihenfolge der Entscheidungen, `licht` und `wechsel` im Plan (Q-05, Q-27)
- jede Zeichenfläche hat ihr eigenes Licht (`shade.ts`, `cardshade.ts`, `cast.ts`; Q-06)
- Lampen treffen in neuen Clips auch Figuren, Schatten auf Figuren ist einstellbar (Q-17 teilweise)
- Sonnenwinkel aus dem Plan gelten genau, gekappte Orte melden sich (Q-08)
- `new_short.py` legt neue Clips mit `"look": "wal"` an, `export_shots.mjs` zeigt das geltende Licht
- Tests: `look`, `buehne` (zwei echte Bühnen gleichzeitig, ohne Grafikkarte), `licht_alt` (14 alte Clips gegen `cd62b98`)
- Phasen 06, 11, 13 und Q-38 nach Gegenprüfung auf VERIFIED (Technik)

Nicht geändert: alte Clips und ihr Licht, Pläne, Skripte, Aufnahmen, Produktionssperre.

## Phasen 06 + 11 + 13, Korrektur nach Gegenprüfung (2026-12-23, REVIEW_REQUIRED)

- Beginn und Ende eines Ereignisses haben je eine eigene Unsicherheit, `nach` prüft das Ende (Q-38)
- ebenso geprüft: Zeilenende und Pausenbeginn, Geräusche aus `cues.json`, Kamerastöße, `wortZeit` mit `@ereignis`

## Phasen 06 + 11 + 13: Regie, Kamera, Schnitt (2026-12-22, REVIEW_REQUIRED)

Ohne Bild, Video oder Ton. Anleitung: [REGIE.md](REGIE.md). Eigener Branch `feat/regie-kamera-schnitt`, Basis `ea89bd5`.

- neuer Plan `"fassung": 2`: Ereignisse, Schnitte mitten im Satz, stumme Handlung, eigenes Ende, Vorlauf (`regie.ts`; Q-11, Q-34)
- neue Kamera aus kombinierbaren Schritten, nichts bewegt sich ungefragt (`kamera.ts`; Q-07, Q-09)
- harter Schnitt als Standard, Blende mit eigener Dauer, gemeinsame Bühne im selben Ort (`schnitt.ts`, `CodeShort.tsx`; Q-10, Q-16 teilweise)
- `flight` verliert keinen Schnitt mehr still (Q-33); Untertitel bleiben in der Stille nicht stehen (Q-37)
- neu `kamera_pruefen.mjs`: Motive im Bild für 9:16 und 16:9, Achse, Anschluss
- `new_short.py` legt neue Clips mit Regieplan an; `mix_audio.py`, `code_check.py`, `export_shots.mjs` lesen dasselbe Ergebnis
- Tests vergleichen 14 alte Clips Bild für Bild mit der Basis

Nicht geändert: alte Clips und ihre Pläne, Aufnahmen, Skripte, Produktionssperre.

## Phase 14a: Spracharchitektur (2026-12-22, REVIEW_REQUIRED)

Ohne Modell, ohne Aufnahme, ohne Hörprobe. Aufbau und Bedienung: [STIMME.md](STIMME.md).

- neu `aufnahme.py`: Siegel über `voice.wav`, `roh.wav`, `lines.json`, `words.json`. Neue Aufnahmen werden erst nach dem Ausrichten übernommen, der alte Satz bleibt bis dahin gültig (Q-35)
- neu `sprachplan.py`: Tabelle `## Sprachregie` für Sprechgruppen, Pausen und Hinweise
- `tts.py`: Gruppen, natürliche und geplante Pausen, Wiederverwendung über den Text statt über die Zeilennummer, Pausen ändern ohne Modell. Entfallen: `--gap`, `--max-pause`
- `words.py`: Alignment je Gruppe gegen die Sprechfassung, Zeilengrenzen aus Wortzeiten und gemessener Pause, unsichere Stellen markiert
- Sprache wird nie geraten (Q-01), wirkungsloses `--speed` bricht ab (Q-03)
- alle aktiven Werkzeuge halten bei veralteten Daten an, `render_short.py` auch bei altem Mix und alten Teilen (Q-36)
- `--variante A|B|C` für den späteren Hörvergleich vorbereitet

Nicht geändert: `timing.ts`, Engine, Clips, vorhandene Aufnahmen, Skripte, Produktionssperre.

## Phase 04b: Letzte Korrektur der Freigaben (2026-12-22, VERIFIED durch ChatGPT)

- Produktionssperre: nur Abschnitt 0, genau eine vollständige Statuszeile, echtes Datum bis heute. Widerruf, Zusätze und kaputte Datei zählen als gesperrt
- `Freigabe-Text:` bindet jetzt auch Sprache, benutzte Aussprache und ausgeschriebene Jahreszahlen. Unbenutzte Einträge zählen nicht
- neu `sprechtext.py`: Prüfer und `tts.py` bilden die Sprechfassung an derselben Stelle. `tts.py` spricht den geprüften Text, ohne die Datei neu zu lesen
- neu `takes.json`: `--redo` spricht geänderte Zeilen neu und hält an, wenn Vorlage, Modell oder Einstellungen nicht passen
- neu `PHASE_14A_ANALYSE.md`. Kein Verweis auf den alten Codex-Klon gefunden

## Phase 04, Korrektur nach Gegenprüfung (2026-12-22, REVIEW_REQUIRED)

- Freigabe: nur noch genau „Freigabe: Arman, JJJJ-MM-TT“ mit echtem Datum. Verneinte, doppelte und zukünftige Angaben gelten nicht
- neu `Freigabe-Text:`, Fingerabdruck des Sprechertexts. Ändert sich ein Wort oder Satzzeichen, gilt die Freigabe nicht mehr
- Altbestand ist eine feste Liste von 14 Projekten. Andere Skripte ohne „Vorlage: 2“ sind FAIL. Freigabe alter Projekte: `FREIGABE.txt`, Skript bleibt unverändert
- `tts.py` ruft dieselbe Prüfung selbst auf, vor dem Modell. Es liest jetzt auch die Produktionssperre
- keine Umgehung per Schalter. Ein Hörprobenmodus gehört zu 14a

## Phasen 03 + 04 + 05: Themen, Skript, Humor (2026-12-22, 03 und 05 VERIFIED, 04 siehe Korrektur)

Neu:
- `docs/THEMEN.md`, `docs/SKRIPT_HANDBUCH.md`, `docs/SKRIPT_ANALYSE.md`, `tests/test_skript.py`

Geändert:
- `script_check.py` neu: FAIL, WARN, REVIEW statt Regelzählung, Vergleich mit früheren Skripten, `--vor-stimme`. Aufruf und `--at` bleiben gleich
- `make_clip.py voice` hält bei FAIL an. Vorher lief die Stimme trotz Fehlern weiter
- beide `SCRIPT.md`-Vorlagen (Kopfzeile „Vorlage: 2“) und beide `SHOTS.md`-Vorlagen
- Skill, Autorenrolle, Workflow, `AGENTS.md`, Produktionsstandard, Checkliste
- `IDEAS.md`: Urteile mit Gründen, alte Punkte unverändert im Archiv
- `RICK_REZEPT.md` ist für Thema und Skript nur noch ein Beispiel
- Toastrick berichtigt: Text freigegeben, Film abgelehnt

Nicht geändert: alte Skripte, Clips, Engine, Stimme, Licht, Kamera. Nichts gerendert.

## Phase 18a: Technische Absicherung (2026-12-22, VERIFIED durch ChatGPT)

- `npm test` startet alles: künstliche Tests, vorhandene Clips, Tabellen, TypeScript. Kein Render, kein Netz, keine T7, keine neue Bibliothek
- Q-31: `timing.ts` ordnet jedes Wort genau einer Einstellung zu, `shot_timing.py` spiegelt die Regel für Python. Ungültige Eingaben melden sich
- `mix_audio.py`: genaues Wort vor Wortanfang, wie im Bild
- Q-15: `export_shots.mjs`, genutzt von `render_short.py`, `make_clip.py` und `short_qa.py`. `new_short.py` legt keine leere Liste mehr an
- Q-14: `code_check.py` mit PASS, FAIL, SKIPPED, NOT_CHECKED
- Q-20: `bridge` ohne Typfehler, Effektkette gleich
- `phase02_check.py`: `zip()` übersah fehlende und zusätzliche Zellen. Jetzt werden Spalten, Zeilen, Doppelte und Aufbau geprüft
- neu gefunden: Q-32, Q-33, Q-34 (nicht behoben)
- nur mit Projektdateien aus dem Git: `*.projekt.test.mjs` und der Render-Listen-Test. Ohne numpy werden die Tests für Pausen, Videomessung und QA-Liste übersprungen oder schlagen fehl
- keine Clips, Lichter, Kameras oder Aufnahmen geändert, nichts gerendert

## Phase 02, Korrektur nach Gegenprüfung (2026-12-22, VERIFIED durch ChatGPT)

- `video_measure.py`: Stichprobe deckt jetzt das ganze Video ab, Bildrate wird gelesen, Kamera und Schnitte nur bei konstant 30 Bildern/s
- neue Messwerte `phase02_messung_v2.json` (nur Farbe und Bildunterschied), Fassung 1 unverändert
- `phase02_schnitte.json`: geplante, erkannte und von Hand bestätigte Schnitte getrennt
- `phase02_check.py` rechnet die Tabellen nach, `test_video_measure.py` mit 11 Kurztests im Speicher
- Hauptzahl ist der Anteil verschiedener Nachbarbilder, nicht „neue Bilder pro Minute“
- Aussagen abgeschwächt: Schnittzahl der Referenz, Regie als Engpass, Kamera-Stillstand, Q-27 auf P3
- neu: Q-31, `PHASE_18A_PLAN.md`, Entscheidungen in der Roadmap
- Engine, Clips und `rattenwal` nicht geändert

## Phase 02: Referenzanalyse und Qualitätsmaßstab (2026-12-22, VERIFIED mit der Korrektur)

Neu:
- `docs/REFERENCE_ANALYSIS.md`, `docs/QUALITY_STANDARD.md`, `docs/QUALITY_GAP_ANALYSIS.md`
- `scripts/analysis/video_measure.py` (nur lesend) und Messwerte in `docs/data/phase02_messung.json`
- Q-27 bis Q-30

Geändert:
- Roadmap: Phase 01 VERIFIED, neuer Reihenfolgevorschlag, eigener Vorschlag aus Phase 01 korrigiert
- Prioritäten: Q-11 auf P1, Q-04 auf P2, Q-13 auf P3
- `AGENTS.md`, `CLAUDE.md`: Verweis auf `START-HERE.md` (liegt auf `origin/main`)

Nicht geändert: Engine, Clips, Skriptprüfer, Stimme, Assets, ältere Analysen.

## Phase 01: Projektstruktur und Regeln (2026-12-22, VERIFIED durch ChatGPT)

Neu:
- `docs/PRODUCTION_STANDARD.md` als einzige verbindliche Quelle, mit Produktionssperre
- `docs/ARCHITECTURE.md`, `docs/QUALITY_ISSUES.md`, `docs/QUALITY_ROADMAP.md`, diese Datei
- `projects/README.md`: Clip-Ordner sind Geschichte, keine Vorlagen

Angeglichen:
- `AGENTS.md`, Skill `neuer-clip`, Rollen, Workflow, Antigravity-Regel: Verweis auf den Standard, Sperre, three.js statt Blender als Endbild, Skript nach `RICK_REZEPT.md`
- `projects/_template/`: Deutsch und eigene Stimme statt Englisch und Kokoro, Aufbau nach `RICK_REZEPT.md`, 2–4 Orte
- `CHECKLIST.md`: als Lernarchiv gekennzeichnet, Stimme und Untertitelhöhe berichtigt, Google-Flow-Abschnitt als überholt markiert
- `README.md`: Einrichtung für die deutsche Stimme, veralteter Projektstand entfernt
- `IDEAS.md`, `SETS.md`, `scripts/blender/README.md`: Hinweis auf ihren Status
- `docs/TUTORIAL_ANALYSE_2.md`: falsche Aussage zu `receiveShadow` berichtigt

Skripte, nur Texte, kein Verhalten geändert:
- `new_short.py`: toter Verweis auf `clip-pipeline/SKILL.md`
- `tts.py`, `render_short.py`: Beschreibungen an die echten Standardwerte angepasst

Nicht geändert: Engine, Clips, Assets, Stimme, historische Projektdokumente.
