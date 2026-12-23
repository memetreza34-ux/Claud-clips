# Phase 10a – Beleuchtung und Look-Profile

Datum 23.12.2026. Auftrag für Claude Code, Repository memetreza34-ux/Claud-clips. Phase 06, 11 und 13 technisch VERIFIED nach Korrektur Q-38 auf cd62b982 (feat/regie-kamera-schnitt). ChatGPT hat 28 isolierte Node-Tests und 5 Python-Tests erfolgreich durchgeführt. Keine vollständige Three.js-Integration oder Bildprüfung. Claude meldet 221/0/1 im vollständigen Lauf. Kamerastoß auf unsicherem Zeitanker gilt als kritischer Treffer: richtig. Der bekannte Kreisfall bleibt bewusst abgewiesen. Keine weitere Zeitachsen-Migration.

## Ziel und Grenzen

Die gemeinsame Cartoonwelt soll genauso ausdrucksstark und hochwertig wie die besten eigenen Wal-Szenen werden. Ricks Clips dient als Referenz für lesbare Figuren, klare Formen, räumliche Tiefe und ausdrucksstarkes Licht. Je nach Geschichte brauchen wir Tageslicht, Nacht, Innenräume, Spannung, technische Nahaufnahmen oder helle Demonstrationen. Eine wiedererkennbare gestalterische Basis mit flexiblen Varianten ist erwünscht. Keine starre Farbzahl, kein pauschal greller Filter. Der Wal ist ein von Arman akzeptierter interner Maßstab, keine universelle Pflicht für alle Themen.

10a liefert die technische Beleuchtungsgrundlage und ein nachvollziehbares Look-Profil. Der eigentliche Figurenumbau folgt 07/08, Bewegungen 12, Weltgestaltung 09, visueller Feinschliff 10b.

Produktionssperre bleibt AKTIV. Keine neuen Standbilder, Vorschauen, Videos, TTS, Modell-Downloads, externen kostenpflichtigen Dienste oder Subagenten. Vorhandene Bilder und Videos dürfen lesend untersucht werden. Keine neue Geschichte. Ziel ist eine kleine, belastbare Implementierung mit Tests ohne Render. Eine kontrollierte Sichtprobe (höchstens 1–3 Standbilder) nach dem Review separat mit Arman entscheiden. Hörvergleich A/B/C separat freigeben, spätestens vor endgültigen produktiven Schnittzeiten.

## 1. Git und Basis

Arbeite vom bestätigten cd62b982 auf feat/regie-kamera-schnitt aus. Empfohlen: neuer isolierter Branch feat/look-licht-10a aus diesem Commit, in einem sauberen Git-Worktree. Wenn du bereits einen geeigneten sauberen Arbeitszweig hast, begründe dessen Nutzung. Keine fremden oder ungesicherten Änderungen aufnehmen. Lokale rattenwal-, room.ts- und vendor-Arbeit im ursprünglichen Ordner bleibt unangetastet. In der isolierten Kopie darfst du die benötigten Engine-Dateien ändern. Kein Reset, Stash, Force-Push, Löschen oder Merge nach main oder feat/quality-overhaul.

Hole und lies START-HERE.md auf origin/main. Auf dem Arbeitsbranch lies AGENTS, PRODUCTION_STANDARD, ARCHITECTURE, QUALITY_ISSUES, QUALITY_ROADMAP, QUALITY_STANDARD, REFERENCE_ANALYSIS, QUALITY_GAP_ANALYSIS, REGIE und WAL_REZEPT. Beachte bestehende aktive Vorlagen und Tests.

## 2. Bestandsaufnahme gezielt, dann implementieren

Untersuche src/lib/room.ts und CodeShort.tsx, die tatsächlichen Licht-, Material- und Kartenpfade, src/videos/pigeon/{shade,cardshade,grade,lights,ink,lensblur}.ts (tatsächliche Dateinamen prüfen), whalefull/{room,WhaleFull,sets}, whalecode, src/sets/{clip,place}, verwendete Kit-/Materialfabriken, Texturen, Pool, atmos, Lampen, Kontakt- und Schlagschatten sowie Regieplan und Shot-Export. Finde alle Verbraucher von TONE/CHAR und Material-Caches, insbesondere Shader onBeforeCompile, Shader-Programmschlüssel, geteilte Materialien zwischen Welten und Karten.

Belege Unterschiede zwischen Wal und gemeinsamer Engine durch konkrete Werte und Funktionspfade. ChatGPT hat folgende Unterschiede bereits im Code gesehen:
- Wal: HueSaturation 0,12, Exposure 1,0, Bloom 0,5. Gemeinsames wal=true: Sättigung 0,32 und Exposure 1,3; es ersetzt keine Raumlichtwerte.
- WARM Wal lit [1.62,1.3,0.98], shade [0.3,0.27,0.48], lift [0.06,0.05,0.13]. Gemeinsames WARM lit [1.7,1.32,0.96], shade [0.21,0.2,0.42], lift [0.04,0.04,0.12]. INSIDE warm macht es nochmals erheblich dunkler (lit [0.82,0.6,0.38], shade [0.1,0.075,0.13]).
- Q-06: gemeinsame TONE/CHAR-Uniform-Objekte, in room.update überschrieben, Materialshader binden deren Referenzen. Bei zwei gleichzeitig aktiven Welten (Überblendung/Vorlauf) droht ein Überschreiben des jeweils anderen Lichts. Die tatsächliche sichtbare Auswirkung ist ohne Render nicht bewiesen.

Prüfe diese Angaben gegen den aktuellen Stand. Erfasse weitere nachgewiesene Ursachen, vermeide eine erneute Vollanalyse der alten Clips oder rein kosmetische Dokumentationsarbeit.

## 3. Q-05 – ein vollständiges Look-Profil

Baue eine zentrale, typisierte Auflösung für Look/Licht, so klein wie sinnvoll. Ein Profil muss die von ihm beanspruchten Einstellungen tatsächlich bis zur produktiven Renderkette durchreichen. Trenne globales Profil, Szenenlicht und ausdrücklich gewählte Abweichungen. Stelle nachvollziehbar eine Wal-basierte Variante bereit, die die relevanten echten Vorbildwerte benutzt (WARM/EVENING/day/night, Helligkeit/Schatten/Charakterlicht, verwendete Grade, Postprocessing, Umgebung). Alte Parameter ermitteln statt erraten. Keine pauschale Erhöhung von Bloom, Belichtung oder Farbsättigung als Ersatz für das Licht.

- Legacy muss das bisherige Verhalten der alten Clips behalten (einschließlich wal-Schalter, sofern vorhandene Projekte ihn benutzen). Neue Vorlagen wählen bewusst ein Profil und eine Lichtstimmung. Eindeutige Vorrangregeln für Profil, Szenenplan, Welt-Overrides und bisherige inside/ownLight. Kein unbemerkter Rückfall in dunkle Innenraum-Presets, wenn ein helles Wal-Profil ausdrücklich ausgewählt wurde.
- Relevante Parameter: Sonnenrichtung/Einfall, key/shade/lift, Himmels-/Umgebungslicht, warme Reflexionen, praktische Lampen, Schattenkontrast, Figurentönung und Körpergradient, Kontaktschatten, Gradekurve, Belichtung, Sättigung, Bloom, Vignette, Ink und optionale Tiefenunschärfe. Nutze bestehende Renderer- und Materialfunktionen. Nur getrennte Parameter anbieten, wenn sie einen klaren Zweck haben.
- Profilwerte sind Orientierung, Szenenlicht ist Handlungsmittel. Erlaube helle, klare Demonstration, warmes Tageslicht, Innenraum und Nacht mit lesbarer Hauptaktion. Nicht jede dunkle Szene braucht künstliche Aufhellung. Keine fixe Helligkeit/Sättigung als automatische Sperre. Messwerte aus QUALITY_STANDARD nach derselben Methode betrachten, ältere Skalen nicht vermischen.
- Prüfe Lichtrichtung unabhängig vom ungewollten Wechsel der Kamera. Q-08 stilles Kappen von Sonnenwinkeln prüfen. Nur falls für Profilkorrektheit nötig gezielt korrigieren, ältere Sequenzen bewahren; sonst mit Fundstelle vertagen. Kein Licht das bei jedem Schnitt unbeabsichtigt springt, kein automatisches Umstellen mitten in einer Kamerafahrt. Regieplan muss Lichtwechsel explizit ausdrücken können, soweit dies mit der bestehenden Datenstruktur möglich ist. Kein unnötiges drittes Planungssystem.

## 4. Q-06 – unabhängiges Licht für jede sichtbare Welt

Reproduziere zuerst eine tatsächliche falsche Zustandszuordnung, soweit ohne Rendering möglich: zwei unabhängige Welten A (Tag) und B (Nacht), verschiedene TONE/CHAR-Werte, abwechselnde Updates, beide Material-/Shader-Referenzen prüfen. Unterscheide Referenzaliasing im Code von sichtbarem Einfluss im fertigen Bild. Keine Behauptung über eventuelle GPU-Synchronisation ohne Beleg.

Entwickle eine robuste Szenenbindung. Preferiere separate Uniform-Instanzen je Welt/Renderkontext für die gemeinsame neue Engine, bei Bedarf Bindung am konkreten Material oder Draw Call. Wenn du stattdessen onBeforeRender nutzt, belege dass Uniform-Upload, geteilte Materialien, Postprocessing und unterschiedliche Canvas-Kontexte korrekt funktionieren. Ein Zurücksetzen globaler Werte pro Update reicht nicht als Nachweis. Keine versehentlich geteilten Vector-/Color-Werte, keine Mutation gemeinsamer Profile. Legacy-Verbraucher unverändert halten oder sauber migrieren und ihre Konstanten erhalten.

Berücksichtige:
- Shader-Kompilierung, Program-Reuse und Materialcache; keine Shader-Kompilierung pro Frame.
- Figurenkarten, Schattenkarten, Requisiten, dynamisch erzeugte Materialien und alle produktiven Fabriken. Falls Material/Welt gemeinsam genutzt werden, das Ownership-Modell explizit testen. Keine Isolation nur für die Bodenplatte bei globalen Figurenwerten.
- Gleichzeitige Szenen (Crossfade/Vorlauf, zwei Canvas), gleiches Set mit weiterlaufender Bühne, verschiedene Lichtstile, Frame-Auswertung vorwärts/rückwärts/gemischt. A → B → A muss deterministisch sein.
- Saubere Freigabe von Ressourcen; keine unnötigen geometrischen Kopien, kein umfassender Cache-Umbau. Render- und Speicherwirkung als Schätzung kennzeichnen.
- Falls eine echte Überblendung oder bestimmter Materialpfad noch nicht sicher isoliert werden kann, transparent benennen und die bekannte technische Einschränkung explizit behandeln, statt falsche Freigabe zu behaupten.

## 5. Visuelle Gestaltung als praktische Regiehilfe

Schreibe eine kurze neue/nachgezogene zentrale Anleitung, welche konkrete Lichtentscheidung welchem Bild dient. Verwende die vorhandenen Wal- und Rattenbeispiele. Hauptaktion klar lesbar, Hintergrund abgestuft, verständliche Silhouette, Kontakt zum Boden, natürliche Trennung der Figur von der Welt, kräftige aber kontrollierte Farbflächen, gezielte Schatten und Tiefenstaffelung. Vermeide flaches pastellartiges Licht, schwarzen Matsch, pauschal beige Welten oder unnötiges Dunst/Grain, sofern das Thema es nicht bewusst benötigt. Keine universelle Look-Pflicht für dramatische oder wissenschaftliche Szenen. Erhalte weiße Köpfe und aktuelle Figurenform. Keine Neuentwicklung von Figuren, Materialien für sämtliche Props oder Welten. Später in 10b anhand echter Bilder abschließend einstellen.

## 6. Tests und Integration

Nutze bestehende Testmittel und die produktiven Funktionen. Kein visueller Render. Ergänze reproduzierbare Regressionstests:
1. Aufgelöste Profilwerte stimmen mit den relevanten Wal-Originalwerten überein, durchreichen bis Licht/Grade/Postprocessing; selbst ein inside=true darf ein ausdrücklich ausgewähltes Profil nicht unbemerkt überschreiben.
2. Legacy-Beispiele mit/ohne wal bleiben gegenüber cd62b982 numerisch unverändert, auch bei Welt-Overrides. Erkläre jede unvermeidbare Änderung.
3. Doppelte A/B-Welten: Uniform-Objekte und darin enthaltene Vektoren sind unabhängig. Simulation der Licht-, Figuren- und Materialbindung bei abwechselnden Aktualisierungen und Reuse. Alte Legacy-Instanz kann neue nicht überschreiben. Teste mindestens zwei repräsentative Materialfabriken, Figur und Welt.
4. Unterschiedliche Lichtprofile an mehreren Einstellungen, explizite Änderung, stabile Werte bei Kamerawechsel, deterministische Frame-Reihenfolge. Prüfe Vorlauf und Blende.
5. Ungültiges Profil, nicht-finite Werte, fehlende oder widersprüchliche Einstellungen verständlich melden. Keine ungültigen Werte still zurechtbiegen, wenn dadurch Lichtentscheidung verloren geht.
6. Neuer Normalproduktionsweg aus temporärem Gerüst: Profil wird tatsächlich benutzt und der Export dokumentiert es ausreichend. Keine reine zweite Demo-Engine. Weiterhin gültiger Regieplan und Kompositionsdauer.
7. Keine Veränderung an bestehenden Clips, Skripten, Timing oder Audio. Vollständiges npm test und TypeScript ausführen; bekannte Altvergleiche beibehalten. Trenne statische/numerische Abnahme von ungetesteter visueller Wirkung.

## 7. Abschluss und spätere Sichtprobe

Aktualisiere Produktionsanleitungen und aktive Vorlagen, ARCHITECTURE, QUALITY_ISSUES, QUALITY_ROADMAP, CHANGELOG_QUALITY. 06/11/13 als VERIFIED für technische Prüfung. 10a maximal REVIEW_REQUIRED. Q-05 und Q-06 mit Belegen, offenem Render-Risiko und betroffenen Pfaden dokumentieren. Behalte Q-32 bis 36 bzw. offene Teile davon und 14a-Hörprobe im Blick. Q-38 abgeschlossen. Keine nächste Phase.

Schlage maximal drei spätere Standbilder aus bestehender Projektgeometrie vor, möglichst mit unveränderter Kamera und identischer Szene:
- heller Wal-ähnlicher Außenraum mit Figur und wichtigem Objekt,
- Innenraum mit Figur, Requisit und Kontaktschatten,
- Übergang mit gleichzeitig sichtbarem Tag-/Nacht-Licht oder gezielt aussagekräftige Alternative.
Noch nicht rendern. Nenne die erwarteten sichtbaren Unterschiede, welche Frage jede Probe klärt und groben Aufwand. Keine neue Geschichte und kein vollständiges Short.

Berichte kompakt über bestätigte Ursache, tatsächlich geänderte Produktivpfade, Profile und Override-Hierarchie, Vorher-Nachher-Werte, Uniform-Ownership/Legacy, Tests und Grenzen. Was würdest du anders lösen als ChatGPT und warum? Welche tatsächliche Verbesserung ist gemessen, welche nur erwartet? Welche drei Aufgaben sind für 07/08 besonders wichtig? Gib Branch, Basis, Commits, Dateiliste, Schutzstatus lokaler Arbeit an. Push nach bestehender Berechtigung. Kein Merge oder Force-Push. Warte auf Gegenprüfung.
