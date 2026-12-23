# Claud-Clips – Übergabe für ChatGPT und Claude Code

## Stand am 23.12.2026 · Phase 10a Sichtprobe V2 · nächste Arbeit vorgeschlagen: 07/08

Arbeitsbranch `feat/look-licht-10a`, Commit `d2a57a722acd4c45f41f47dfe44c510d6dc2f7e9`. ChatGPT hat den Commit und die zentralen Änderungen an Kamera, Tiefenkarte, Figurenschatten, Nacht und Sets samt Regressionstests im Quellcode gesichtet. Kein vollständiger npm-Lauf/GPU-Render durch ChatGPT. Drei Screenshots A Brücke Tag, B Küche Tag, C Küche Nacht selbst gesehen; D nicht vorgelegt, keine Original-PNGs/Bewegungsprobe. Q-39-Fix plausibel und laut Claude mit Messung am Render belegt. Tests prüfen unter anderem Pufferzustand mit Attrappen, nicht die tatsächliche GPU-Pixelwirkung.

**Kreatives Urteil:** A hat brauchbare Tiefe; B ist frontal, zu bunt, statisch; C hat brauchbare Nachtstimmung, aber dieselbe steife Figur und Kulisse. Das angestrebte Qualitätsniveau ist nicht erreicht. Wal und Lampen-Nacht als vorläufige Arbeitsgrundlagen empfohlen, keine endgültige Look-Freigabe; Look-Feinschliff in 10b nach Figur/Handlung. Harter Schnitt bei Ortswechsel als Standard, nicht als Pflicht; Blenden nur mit erzählerischem Grund. D nicht selbst beurteilt. Arman fordert weitere Qualitätssteigerung.

**Technischer Prüffall:** In `src/sets/clip.ts` setzt `planKameras` den neuen automatischen Fokus aufs erste Motiv (`scharf: def && s.motive?.[0]`) auch bei Fassung 2 ohne `look`. Das widerspricht dem angekündigten Look-only-Umfang. Abgrenzen (z.B. `plan.look !== undefined && def ? s.motive?.[0] : undefined`) oder bewusst als allgemeine Änderung begründen; Regression mit Fassung 2 ohne Look und Motiv, Fassung 2 mit Look, explizitem Fokus. Tiefenkarte und Shadow-Fix nicht anhand bloßer Tests als optisch endgültig freigeben. Kleine Schattenlücke, kurze schwarze Kanten, Lampen ohne Schlagschatten bleiben dokumentiert. 10a REVIEW_REQUIRED bis Zustimmung und Gegenprobe; kein technischer Komplettumbau.

### Nächster vorgeschlagener Auftrag: 07 + 08 mit sichtbarer Handlung (erst nach Armans ausdrücklichem Auftrag)

- Zuerst oben genannten Fokus-Prüffall klären. Arbeitsbranch und lokale Änderungen an rattenwal, room.ts und vendor schützen; isolierte Arbeitskopie.
- Eigene Referenzbögen und Wal (positives Eigenbeispiel) mit A/B/C vergleichen: 6–10 vorhandene Bildbeispiele nach Pose, Silhouette, Hand-Objekt-Beziehung, Blickrichtung, Bildausschnitt, Vorder-/Hintergrund, Farbgewicht. Keine Kopie konkreter Rick-Figuren, Szenen, Assets, Texte oder Designs. Aus allgemeinen Gestaltungsmitteln eine eigene konsistente Cartoonwelt entwickeln. Bewegungsbefunde aus Einzelbildern nicht erfinden.
- In `toon.ts`, `cast.ts`, `room.ts`, `place.ts` usw. vorhandene Figurparameter, Gelenke/Handpunkte, Blick, Pose/Expression, Animation und Kartenperspektive nachvollziehen. Vorrang vor kosmetischem Redesign: glaubwürdige Silhouette/Proportionen, 3/4- und Seitenansicht, Haltung mit Gewichtsverlagerung, Blick aufs Objekt, Hände greifen/halten, Reaktion durch Gesicht UND Körper. Keine unnötige permanente Idle-Bewegung. Eigenes Design; keine Blender-Migration ohne belegten Bedarf.
- Nur einen bestehenden Ort (Küche) und einen einfachen Gegenstand (z.B. Tasse) als technische Schauspielprobe. Eine Figur plus optional zweite als Reaktionspartner. Drei zusammenhängende Zustände: aufmerksam greifen/handeln, Ereignis mit sichtbarer Veränderung, glaubwürdige Reaktion. Andere Bildgrößen gezielt nutzen; nicht nur frontale Totale. Keine neue Geschichte, kein neues vollständiges Short. Maximal drei neue lokale 9:16-PNGs nach ausdrücklicher Einzel-/Umfangsfreigabe; vorhandenes V2 als Vergleich. Renderzeiten und Commit angeben. Gestaltungsprioritäten: reduzierte harmonische Farbpalette, Vordergrund/Subjekt/Hintergrund unterscheiden, vorhandene Details nur handlungsbezogen verwenden. Kein Komplettumbau der Umgebung; 09/10b später.
- Vor der Sichtprobe keine Medien ohne Arman. Keine TTS, keine KI-Assets, keine kostenpflichtigen Dienste, keine Merges/Force-Pushes, keine Änderungen alter Clips. Produktionssperre bleibt AKTIV. Nach drei Bildern sofort stoppen und Arman zeigen. Danach separat freizugebender 5–10-s-Mikrotest mit Handlung, Kamera, Licht, ggf. vorhandenem Ton; keine Vollproduktion.
- Denkaufwand mittel; hoch bei komplexem Schauspiel/Rigging begründet. Priorität sichtbare Qualität, wenig Bürokratie. Nur konkrete, günstige Tool-/Skill-Verbesserungen mit belegtem Nutzen.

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
