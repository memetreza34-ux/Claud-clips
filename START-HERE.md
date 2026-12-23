# Claud-Clips – Übergabe für ChatGPT und Claude Code

## Stand am 23.12.2026 · Phase 10a Code-Review abgeschlossen · Sichtprobe ausstehend

Arbeitsbranch `feat/look-licht-10a`, geprüfter Commit `1d4d73eacd4eab8967aa296b6128561d9dd44bbd`, Basis `cd62b982`. ChatGPT hat den Vergleich und die zentralen Licht-/Renderpfade sowie die Tests im Quellcode gesichtet. Profile, Lichtplanung und Renderer-Isolation sind plausibel umgesetzt. Claude meldet 258 erfolgreiche Tests; ChatGPT konnte den vollständigen npm-Lauf und echte GPU-Bilder hier nicht selbst reproduzieren. Legacy-Lichttests vergleichen je Einstellung Anfang/Mitte/Ende, keine vollständigen Pixelrender. Kein visuelles VERIFIED. Phase 10a bleibt REVIEW_REQUIRED bis zur Sichtprobe und Armans Urteil.

### Nächster Auftrag: 10a-Sichtprobe (erst nach Armans ausdrücklichem Ja)

- Nach Zustimmung genau vier lokale Render-Standbilder der bestehenden Engine in 9:16 erstellen: A außen bei Tag mit `wal`; B Küche bei Tag mit `wal`; C dieselbe Küche mit `lampen` bei Nacht; D Mittelpunkt einer Überblendung zwischen Tag und Nacht, mit zwei tatsächlich gleichzeitig aktiven Renderern. Keine neue Welt, keine neuen Figuren, keine KI-Medien.
- B/C mit identischer Kamera, Geometrie, Figur, Körperhaltung und Ausschnitt. Bei A und der Küche möglichst Figur und sichtbare Licht-/Schattenflächen im Bild. D soll die getrennte Beleuchtung prüfen; keine bloße nachträgliche Bildmontage. Framepositionen und Blendanteil dokumentieren.
- Vorher Arbeitsbranch und Commit prüfen, lokale Änderungen an rattenwal, room.ts und vendor schützen (isolierte Arbeitskopie). Bestehende Medien, Skripte und Pläne nicht überschreiben. Nur lokale Standbilder; keine Modellaufrufe, TTS, MP4, Vollproduktion, Merges, Force-Pushes oder zusätzlichen kostenpflichtigen Dienste.
- Vier PNGs mit eindeutigen Namen, nach Möglichkeit 1080×1920, plus optional ein Kontaktbogen aus denselben vier Bildern. Bilder wirklich ansehen; Komposition, Farbwirkung, Tiefe, Figureinbindung, Schatten, Lampen, Tageszeiten, störend helle Nachtfenster und Überblendung beurteilen. Bekanntes Limit: Lampen werfen keine Schlagschatten, Kontakt-/gemalte Schatten haben Einschränkungen. Nicht verbergen oder durch beliebige Farbregler kaschieren.
- Ergebnis: Bilder Arman zeigen, Einstellungen/Frames/Commit und gemessene Zeiten angeben, vorhandene Probleme priorisieren und maximal konkrete Korrekturvorschläge machen. Keine weitere Phase oder weitere Render ohne Zustimmung. Nach der Probe erst Arman und ChatGPT entscheiden, ob 10a visuell akzeptiert wird.
- Danach 07/08 (Figuren und Schauspiel); anschließend nach gesonderter Freigabe ein repräsentativer 5–10-s-Mikrotest mit Handlung, Kamera, Licht und möglichst vorhandenem Ton. Hörvergleich A/B/C separat freigeben, spätestens vor endgültigen Schnittzeiten. Keine vollständigen Shorts bis Phase 20 und Freigabe.
- Normaler Denkaufwand mittel; hoch nur für komplexe Figuren-/Bewegungsprobleme oder hartnäckige Fehler. Weniger neue Regeln, mehr überprüfbare visuelle Wirkung. Produktionssperre bleibt AKTIV; keine Umgehung. Sollte sie auch die angefragten vier Standbilder blockieren, erst Arman um eine eng begrenzte Entscheidung bitten.

01–05, 04b, 18a, 14a und 06/11/13 technisch abgeschlossen. Q-38 überprüft; unsichere Zeit bei kritischen Treffern blockiert, Beginn/Ende getrennt. 10a führt Wal-/Lampen-Profile und renderer-eigenes Licht ein, Legacy bleibt erhalten. Der ursprüngliche technische Auftrag steht in [docs/AUFTRAG_10A.md](docs/AUFTRAG_10A.md).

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
