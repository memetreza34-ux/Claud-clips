# Claud-Clips – Übergabe für ChatGPT und Claude Code

## Stand am 23.12.2026 · Mikrotest gerendert · Medienreview ausstehend

Arbeitsbranch `feat/look-licht-10a`, Commit `252a637668ec6b6e5de6b066ce65c41684238511`. Einstieg: `docs/FIGUREN.md`. Claude meldet einen lokalen Mikrotest (7,8 s, Tassenhandlung, vorhandene Geräusche, keine neue Stimme oder Musik). Datei: `/Users/arman/claud-clips-work/Claud-clips-look/out/mikrotest/tasse_bewegung.mp4`. Nicht auf GitHub. Arman soll die MP4 direkt hochladen.

**Gegenprüfung:** ChatGPT hat den Diff gelesen. Isolierter Node-24-Test der Originalfunktionen aus mikrotest/ablauf.ts (tropfen als äquivalente Tupelfunktion): alle 234 Frames ohne nichtfinite Koordinaten oder negative Strangradien, maximal 39 Stränge pro Flüssigkeitsfläche; Übergänge tasse→haengt bei Frame 82 und haengt→faellt bei Frame 103 stetig; Treffer Frame 111. Konkrete kleine Abweichung: lache() prüft zukünftige Partikel ohne p.f<=f, zeigt im Test ab Frame 92 eine Lache, tatsächlicher erster bereits emittierter Partikel erreicht Tisch erst Frame 95. In späteren Korrekturen minimal beheben und Regressionstest ergänzen. Robustheit vor regulärer Wiederverwendung: Kurvennamen nur anhand eigener Schlüssel prüfen, code-only Felder bahn/tu/straenge nicht ungeprüft aus JSON akzeptieren. Kein vollständiger npm-Lauf/GPU-Render durch ChatGPT.

**Status REVIEW_REQUIRED:** Die tatsächliche Bewegung, Bildqualität, Handkontakt, Klang, Timing sowie Pointe sind noch nicht gesichtet. Kein weiterer Render oder neue Phase beauftragt. Erst MP4 ansehen; danach gezielt entscheiden, ob kleiner Fix genügt oder eine weitere Bewegungsprobe nötig ist. Produktionssperre bleibt AKTIV, kein Merge/Force-Push.

### Vorherige Sichtprobe 07/08

Drei Screenshots (1 Greifen, 2 Henkel bricht, 3 Reaktion) aus Commit 2ee4021 gesehen. Handlung, Blick, Hand-Objekt-Interaktion und Mimik deutlich verbessert gegenüber 10a. Bild 2 am stärksten; Bild 3 verständliche Pointe. Überlange Arme, dünne Beine, geometrischer Raum und kompakte Flüssigkeit noch auffällig. Figuren nur als Arbeitsgrundlage für den Mikrotest angenommen, keine endgültige visuelle Freigabe. Frühere isolierte Gegenprüfung 2ee4021: 6/6 Testgruppen bestanden (Dauer, Überlappungen, Requisiten-Gate, Ladeprüfung).

01–05, 04b, 18a, 14a und 06/11/13 technisch abgeschlossen. Hörvergleich A/B/C offen, vor endgültigen Schnittzeiten. 09/10b später. Ursprünglicher 10a-Auftrag: [docs/AUFTRAG_10A.md](docs/AUFTRAG_10A.md). Alte Clips und lokale Änderungen rattenwal, room.ts und vendor schützen.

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
