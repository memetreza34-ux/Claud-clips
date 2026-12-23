# Claud-Clips – Übergabe für ChatGPT und Claude Code

## Stand am 23.12.2026 · 06/11/13 CHANGES_REQUIRED · Auftrag zur Korrektur

Basis ea89bd5 bis e782619 auf feat/regie-kamera-schnitt. Dort weiterarbeiten. 01–05, 04b, 18a und 14a technisch abgeschlossen. Der [Hauptauftrag](docs/AUFTRAG_06_11_13.md) bleibt als Kontext. Keine Wiederholung der Gesamtphase. Produktionssperre aktiv, keine Medien oder Modelle. Lokale Änderungen rattenwal, room.ts und vendor schützen. Kein Merge oder Force-Push. Hörvergleich erst nach Abnahme und separater Freigabe.

ChatGPT hat 24 isolierte Tests aus tests/regie.test.mjs mit Node 24 und extrahierten room-Rechenfunktionen bestanden, ohne Three-Projektion, Gesamtintegration oder npm test. Zwei zusätzliche Gegenproben scheitern in src/lib/regie.ts. Ereignis speichert nur a.unsicher. nach liest den Endframe b mit der Unsicherheit des Anfangs.

**Claude Code – jetzt gezielt korrigieren.** Erst folgende Fälle mit den bestehenden Helfern in tests/regie.test.mjs am alten Stand reproduzieren. Verwende stimme([0,"Es knallt? laut."]), Ereignis x und shots [{},{ab:{nach:"x"}}].

1. x ab {zeile:0,wort:"Es"}, bis {zeile:0,wort:"knallt"}. Aktuell trotz Warnung Schnitt auf Frame 12. Muss ohne geprüften Ersatz scheitern.
2. x ab {zeile:0,wort:"knallt"}, bis {zeile:0,wort:"laut"}. Aktuell Fehler trotz sicherem Ende. Muss Schnitt auf Frame 24 erlauben, Hinweis zum unsicheren Start bleibt. x selbst ist hier unkritisch.

Start und Ende mit eigener Unsicherheit führen. Direkter Bezug auf x nutzt Start, nach nutzt Ende. Bei fester Dauer erbt das Ende die Unsicherheit des Starts. Bei explizitem bis zählt dessen tatsächlicher Anker. Prüfe plus, Verkettung, ersatz, Ton und Treffer sowie Export und betroffene Verbraucher. Keine pauschale Sperre für beide Endpunkte. Ergänze Regressionstests, führe npm test aus, dokumentiere Ergebnis und Commit. Kein Umbau anderer Phasen. Danach ChatGPT-Review vor 10a.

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

Eigenständige animierte Erklärgeschichten mit Ricks Clips als Qualitätsreferenz. Three.js, Remotion, eigene 2D-Figuren in 3D-Welten und deutsche Stimme. Zeit und Credits sparen. Bis zur von Arman freigegebenen Endproduktion keine Shorts, Testvideos, MP4-Vorschauen oder neue Sprachproduktion. Nur günstige Prüfungen und ausdrücklich angeforderte Standbilder. Keine KI-Bilder oder KI-Videos. Keine ungefragten Pushes, Löschungen, Kosten oder Merges.

Die erste Analyse basierte auf Code, Skripten und Timings. Fertige T7-Videos wurden nicht gesichtet. Prüfansätze sind wiederkehrende Skriptformeln bei Wal und Fledermäusen, ein Shot je Sprachzeile als Vorgabe, 14 Überblendungen bei 19 Wal-Shots und widersprüchliche Sprachvorgaben. Kreative Empfehlungen bleiben Hypothesen bis zur Sichtprüfung.

## Phasennummern (aktuelle Reihenfolge siehe QUALITY_ROADMAP.md auf dem Arbeitsbranch)

01 Projektregeln und Architektur · 02 Referenzen und Qualitätsmaßstäbe · 03 Themen · 04 Skripte und Storytelling · 05 Humor und Spannung · 06 Storyboard und Regie · 07 Figurendesign · 08 Schauspiel · 09 Welten und Objekte · 10 Licht und Materialien · 11 Kamera · 12 Bewegung und Physik · 13 Schnitt · 14 Stimme · 15 Sound und Musik · 16 Untertitel · 17 Renderkosten · 18 Qualitätsprüfungen · 19 Integration · 20 erstes vollständiges Short nach Freigabe · 21 Sichtprüfung und Nachbesserung.
