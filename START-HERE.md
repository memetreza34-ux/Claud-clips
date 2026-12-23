# Claud-Clips – Übergabe für ChatGPT und Claude Code

## Stand am 23.12.2026 · 07/08 Code-Review · Bildfreigabe offen

Arbeitsbranch `feat/look-licht-10a`, Commit `c4c951e4f92023100334c03b329ee6680a9c72cd`. Einstieg: `docs/FIGUREN.md`. Neuer Gelenk-/Figurenpfad (figur.ts, spiel.ts, place.ts, requisiten.ts), Blick, Griff, Mimik, Haltungswechsel und Requisiten, ruhigere Küche. Vorherigen Fokus-Prüffall aus 10a behoben (nur mit Look). Figuren und Bewegung bleiben REVIEW_REQUIRED. Drei lokale PNGs (Greifen, Henkel bricht, Reaktion) noch nicht von ChatGPT gesehen. Arman soll sie in Chat hochladen. A/B/C aus 10a V2 gesehen: Look nur vorläufig brauchbar, Zielqualität nicht erreicht, D nicht gesehen. 10b/09 später.

### Technische Gegenprüfung c4c951e (gezielte Korrektur nach Armans Auftrag)

ChatGPT hat die zentralen neuen Dateien und Tests gelesen und extrahierte Originalfunktionen mit Node 24 (TypeScript-Strip, kleine Testattrappen für Timing und Bibliothek) ausgeführt. Kein vollständiger npm-Lauf und kein GPU-Render. Drei reproduzierte Fälle:
1. `spielstand` in src/sets/place.ts: `dauer: 0` am Anker erzeugt `u: NaN`. Dauer validieren (positive ganze Framezahl; falls 0 ausdrücklich als Sofortsprung gewollt, klar separat behandeln), negative/ungültige Werte abweisen.
2. Zwei überlappende Haltungswechsel: 0°→10° ab Frame 20, Dauer 10; 10°→20° ab Frame 25, Dauer 10. Frame 24 = 3,52°, Frame 25 = 10° (Sprung). Entweder Überschneidungen eindeutig ablehnen oder aus der tatsächlichen Zwischenhaltung kontinuierlich weiterführen; auch Reihenfolge der Anker prüfen. Keine unnötige Umgestaltung.
3. `checkPlan` in src/sets/clip.ts akzeptiert Fassung 2 ohne Look, Requisit Tasse mit bei, keine Haltung (Fehlerliste leer). Entsprechend angekündigtem Look-only-Umfang auch Requisiten ohne Look bzw. ohne Fassung 2 abweisen. 
Ergänzende Prüffragen (Quellcode-Befund, nicht durch vollständigen Lauf bestätigt): gehaltenes Requisit einer ausgeblendeten Figur kann weiter sichtbar bleiben; `dazu` in src/sets/requisiten.ts enthält `if (!rand) return m;` versehentlich hinter //, vor unnötiger Hülle. Prüfen und nur bei bestätigtem Fehler beheben.
Regressionstests mit alten Clips, ohne Look, Animationseckfällen. Kein weiterer Render für die Korrektur ohne Auftrag. Commit-/Testbericht nach gesonderter Push-Freigabe. Alte Clips und lokale Änderungen an rattenwal, room.ts und vendor schützen.

### Nächste visuelle Entscheidung

Arman zeigt die drei Standbilder, ChatGPT bewertet sie nach Handlung aus dem Bild, Silhouette, Mimik, Greifen/Hand-Objekt-Kontakt, Perspektive, Raum und Farbgewicht. Kein neues Figuren-Redesign um seiner selbst willen. Eigenständige Cartoonwelt, keine Kopie fremder Figuren/Assets/konkreter Szenen. Erst danach entscheiden: Korrektur oder 5–10 Sekunden Bewegungstest mit klarer Handlung, Kameraführung und ggf. vorhandenem Ton; separate Freigabe nötig. Freigegebener Umfang der drei Standbilder bereits aufgebraucht. Keine neuen Medien, kein Ton, keine neuen Modelle, keine Kosten, Merges oder Force-Pushes. Produktionssperre AKTIV. Denkaufwand mittel, hoch gezielt bei Animation. Keine weiteren Phasen bis Arman entscheidet.

01–05, 04b, 18a, 14a und 06/11/13 technisch abgeschlossen. Hörvergleich A/B/C offen, vor endgültigen Schnittzeiten. Ursprünglicher 10a-Auftrag: [docs/AUFTRAG_10A.md](docs/AUFTRAG_10A.md).

## Kreativer Auftrag von Arman · 22.12.2026

Alle Formate spielen in derselben wiedererkennbaren Cartoonwelt. Ricks Clips ist die Referenz für verständliches Erzählen und Unterhaltung. Eigene Figuren, Requisiten und Orte dürfen wiederkehren. Perspektive, Epoche, Maßstab und Schauplatz dürfen je nach Thema wechseln. Erklärstücke und Aufklärung, kuriose wahre Geschichten sowie Unterhaltung über Figurenreaktionen sind gleichwertige Möglichkeiten. Keine Pflicht für eine Reaktionsszene oder feste Formel.

Ab 03–05 jede Idee mit einer sichtbaren Handlung testen. Welche Frage entsteht? Was tut die Figur? Welche Veränderung zeigt die Ursache oder liefert die Pointe? Was versteht man ohne Ton? Fakten und inszenierte Gags trennen. Beispiel aus dem Wal-Clip: intaktes Auto, wachsender Schatten, eingedrücktes Dach, Blick des Besitzers.

Bei jeder relevanten Phase aktuelle Tutorials, Skills, Modelle und MCPs auf konkrete Vorteile gegenüber dem Bestand prüfen. Herkunft, Nutzen, Aufwand und Test festhalten. Keine automatische Installation, Kosten oder zusätzlichen Render. Kandidaten: WinkLore/ricksclips-style-shorts (Schauspiel und Bildprüfung), mromidev/claude-animated-shorts (bestehende Basis), offizielle Remotion Agent Skills. Drittanbieter-Tutorials belegen Ricks eigene Arbeitsweise nicht. 18a bleibt im bisherigen Umfang.

## Bei jedem Neustart

1. Neueste Version dieser Datei auf GitHub main lesen. Lokal nach git fetch origin mit git show origin/main:START-HERE.md erreichbar, auch auf älteren Feature-Branches.
2. AGENTS.md, aktuellen Arbeitsbranch und vorhandene docs/QUALITY_ROADMAP.md, docs/QUALITY_ISSUES.md und docs/CHANGELOG_QUALITY.md prüfen. Neuere belegte Fortschritte berücksichtigen. Bei Abweichungen lokale Arbeit und remote geprüfte Ergebnisse getrennt ausweisen.
3. Arman übermittelt die Prompts und Antworten. ChatGPT analysiert, entwickelt Lösungen und prüft GitHub. Claude hinterfragt Vorschläge, setzt die aktuelle Phase um und berichtet. Auf Deutsch, kurz und konkret.
4. Claude meldet REVIEW_REQUIRED. ChatGPT oder Arman bestätigt VERIFIED erst nach Prüfung. Nach jedem Review aktualisiert ChatGPT diese Übergabe auf main mit Datum, Phase, Branch, geprüftem Commit, Tests, offenen Fragen und nächster Aktion. Claude pflegt die Detailberichte im Arbeitsbranch.

## Ziel und Grenzen

Eigenständige animierte Erklärgeschichten mit Ricks Clips als Qualitätsreferenz. Three.js, Remotion, eigene 2D-Figuren in 3D-Welten und deutsche Stimme. Zeit und Credits sparen. Bis zur von Arman freigegebenen Endproduktion keine vollständigen Shorts. Standbilder, kurze Mikrotests und Hörproben ausschließlich nach jeweils ausdrücklicher, eng begrenzter Freigabe von Arman; keine eigenmächtige Aufhebung der Produktionssperre. Keine KI-Bilder oder KI-Videos. Keine ungefragten Pushes, Löschungen, Kosten oder Merges.

Die erste Analyse basierte auf Code, Skripten und Timings. Fertige T7-Videos wurden nicht gesichtet. Prüfansätze sind wiederkehrende Skriptformeln bei Wal und Fledermäusen, ein Shot je Sprachzeile als Vorgabe, 14 Überblendungen bei 19 Wal-Shots und widersprüchliche Sprachvorgaben. Kreative Empfehlungen bleiben Hypothesen bis zur Sichtprüfung.

## Phasennummern (aktuelle Reihenfolge siehe QUALITY_ROADMAP.md auf dem Arbeitsbranch)

01 Projektregeln und Architektur · 02 Referenzen und Qualitätsmaßstäbe · 03 Themen · 04 Skripte und Storytelling · 05 Humor und Spannung · 06 Storyboard und Regie · 07 Figurendesign · 08 Schauspiel · 09 Welten und Objekte · 10 Licht und Materialien · 11 Kamera · 12 Bewegung und Physik · 13 Schnitt · 14 Stimme · 15 Sound und Musik · 16 Untertitel · 17 Renderkosten · 18 Qualitätsprüfungen · 19 Integration · 20 erstes vollständiges Short nach Freigabe · 21 Sichtprüfung und Nachbesserung.
