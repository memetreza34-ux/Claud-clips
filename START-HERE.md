# Claud-Clips – Übergabe für ChatGPT und Claude Code

## Stand am 23.12.2026 · 07/08 Korrektur technisch gegengeprüft · Sichtfreigabe offen

Arbeitsbranch `feat/look-licht-10a`, Commit `2ee40219bff122b3df1ad071fafd3de2aa59b7e4`, Korrektur von `c4c951e`. Einstieg: `docs/FIGUREN.md`. Neuer Gelenk-/Figurenpfad (figur.ts, spiel.ts, place.ts, requisiten.ts), Blick, Griff, Mimik, Haltungswechsel und Requisiten, ruhigere Küche. Vorherigen Fokus-Prüffall aus 10a behoben (nur mit Look).

**Gegenprüfung:** ChatGPT hat den Diff gelesen und sechs isolierte Testgruppen aus extrahierten Originalfunktionen mit Node 24 (kleine Timing-/Bibliotheksattrappen) ausgeführt, 6/6 bestanden: ungültige Dauer, Dauer 1/Standard, Überlappung (Frame 24 = 3,52°, 25 = 5° statt 10°), unsortierte/dreifache Überlappung, Requisiten-Gate Fassung 2 + Look und Prüfung der Dauer beim Laden. Sichtbarkeit gehaltener Dinge bei versteckter Figur und Umrisshülle bei rand=0 im Code korrigiert, entsprechende Repo-Tests vorhanden. Zusätzliche Hand-Fokus-Interpolation im Diff nachvollziehbar, nicht unabhängig im vollständigen Render geprüft. Kein vollständiger npm-Lauf/GPU-Render durch ChatGPT. Kein weiterer technischer Arbeitsauftrag.

### Nächste Aktion: Arman lädt die drei vorhandenen Standbilder hoch

- Greifen, Henkel bricht, Reaktion. ChatGPT hat sie noch nicht gesehen; bisher nur A/B/C aus 10a V2. Wal/Lampen-Nacht vorläufige Arbeitsgrundlagen, Zielqualität nicht erreicht.
- Bilder nach allein aus dem Bild verständlicher Handlung, Silhouette, Mimik, Griff/Hand-Objekt-Kontakt, Perspektive, Raum und Farbgewicht prüfen. 07/08 bleibt REVIEW_REQUIRED bis zur visuellen Entscheidung. 10b/09 später.
- Danach je nach Bildurteil: gezielte Korrektur oder einmaliger 5–10-s-Mikrotest derselben Handlung mit Kamera, Licht und ggf. vorhandenem Ton, **erst nach ausdrücklicher Freigabe durch Arman**. Standbilder beweisen keine gute Bewegung. Keine weiteren Render ohne Freigabe, keine Vollproduktion, TTS, Modell-Downloads, Kosten, Merges, Force-Pushes. Produktionssperre AKTIV. Alte Clips und lokale Änderungen an rattenwal, room.ts und vendor schützen.
- Keine weiteren Phasen oder Umbauten bis Arman entscheidet. Eigene wiedererkennbare Cartoonwelt, hochwertige Inszenierung als Ziel, keine Kopie fremder Figuren, Assets oder konkreter Szenen. Denkaufwand mittel; hoch nur für komplexe Animation.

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
