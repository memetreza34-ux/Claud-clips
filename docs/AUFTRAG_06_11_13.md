# Arbeitsauftrag für Claude Code · 06 Regie, 11 Kamera, 13 Schnitt

Freigegeben am 22.12.2026. Setze alle drei Phasen gemeinsam im Code um, teste und dokumentiere die Integration. Dieser Auftrag ist eigenständig. Der fehlende Chatbericht ist keine Voraussetzung. Basis ist ea89bd5 auf feat/quality-overhaul im Repo memetreza34-ux/Claud-clips. main enthält die Übergabe. Phase 14a ist technisch VERIFIED, echte Stimmqualität bleibt offen.

## 1. Arbeitsbereich und Schutz

- Prüfe Git-Status, Branch, HEAD und Remote. Bewahre vorhandene Arbeit. Bei Abweichungen neuere Änderungen berücksichtigen. Keine fremden Änderungen stagen, kein Reset, Stash, Force-Push oder Merge nach main.
- Die lokalen Änderungen an rattenwal, room.ts und vendor bleiben unangetastet. Nutze für die Umsetzung einen separaten sauberen Git-Worktree mit eigenem Arbeitsbranch vom bestätigten Feature-Stand. In dieser isolierten Kopie darfst du die eingecheckte room.ts gezielt ändern, wenn die Kamera es erfordert. Prüfe Überschneidungen mit der lokalen Fassung lesend. Bei Konflikten den isolierten Commit zur Prüfung behalten und Konfliktstellen nennen. Den ursprünglichen Arbeitsordner nicht umschalten oder überschreiben.
- Produktionssperre AKTIV. Keine Videos, Vorschauen, Standbilder, Hörproben, TTS, Modell-Downloads, kostenpflichtigen Dienste, Subagenten oder neue vollständige Geschichte. Erlaubt sind Code, Tests, mathematische Simulationen, synthetische Daten und lesender Zugriff auf vorhandene Projektmaterialien. Hörvergleich A/B/C erst nach diesen Phasen und separater Freigabe durch Arman, vor endgültigen produktiven Schnittzeiten.
- Lies auf dem Arbeitsbranch AGENTS.md, docs/PRODUCTION_STANDARD.md, ARCHITECTURE, QUALITY_ROADMAP, QUALITY_ISSUES, QUALITY_STANDARD, REFERENCE_ANALYSIS, QUALITY_GAP_ANALYSIS, SKRIPT_HANDBUCH, STIMME und WAL_REZEPT. Beachte aktive Vorlagen, Rollen und Workflows. Nutze vorhandene Referenzstudien. Keine feste Schnittquote aus Bildbögen ableiten.

## 2. Ziel und Reihenfolge

In einer eigenen Cartoonwelt erzählen wir Erklärstücke, echte kuriose Geschichten und Unterhaltung. Jede Geschichte bekommt die passende Inszenierung. Ricks Clips dient als handwerkliche Referenz. Eine Einstellung kann z. B. eine Ursache zeigen, eine Information zurückhalten, eine Reaktion lesbar machen oder einen Mechanismus erklären. Ein ruhiges Bild kann richtig sein.

1. Verfolge den Datenfluss durch src/lib/{timing,flight,room}.ts, CodeShort.tsx, Captions.tsx, scripts/new_short.py, export_shots.mjs, code_check.py, Renderweg und aktive Vorlagen. Vergleiche whalefull, rattenschwanz, toastrick und pigeon. Wo überschreiben Automatiken die Kamera, wo gehen Schnitte verloren? Reproduziere die Fehler vor der Korrektur mit kleinen Tests.
2. Implementiere zuerst Zeitauflösung und Ereignisse, dann Kamera und Schnitt, zuletzt Vorlagen, QA und Gegenproben. Keine separate Analysepause. Priorität haben Q-11, Q-34, Q-33, Q-07, Q-09 und Q-10. Erhalte Q-15, Q-31 und die Aufnahmeprüfungen. Q-06, Q-16, Q-32, Q-35 und Q-36 an Schnittstellen berücksichtigen, größere Licht-, Audio- und Cache-Umbauten bleiben späteren Phasen vorbehalten.

## 3. Schnittstellen aus 14a

Die folgende Passage stammt direkt aus docs/STIMME.md §7 auf dem Feature-Branch. Sie ersetzt die für diese Arbeit benötigte Information aus Antwort 10. Sie ist kein nachträglich erfundener Chatbericht.


- Einstellungen nennen weiter **Zeilen** (`shots.json`), nie Sprechgruppen. Beides darf sich beliebig überlappen.
- Eine Pause gehört zur Einstellung **davor**, denn die nächste beginnt mit ihrem ersten Wort. Raum für die Reaktion: vom Ende (`end`) der letzten Zeile bis zum Beginn der nächsten.
- Geplante Pausen und Reaktionen liest man mit `sprachplan.lesen(text, zeilen)`, tatsächliche Zeiten stehen in `takes.json` (`gruppen`: `zeilen`, `start`, `ende`, `danach`).
- Harte Schnitte und Treffer nicht auf Stellen mit `unsicher` legen.
- Ein Bild ohne Text am Schluss ist keine Pause, es braucht eine eigene Lösung in der Zeitleiste.


## 4. Phase 06 · Handlung und Zeitachse

- Erweitere den bestehenden Plan kompatibel. Unterscheide Szene, Handlungsschritt, Kameraeinstellung, Ereignis, Sprecherzeile und Sprechgruppe. Keine zweite konkurrierende Zeitquelle. Alte Pläne behalten ihr bisheriges Verhalten. Neue Pläne dürfen mitten im Satz schneiden, mehrere Zeilen in einer Einstellung halten und stumme Handlungen vorsehen.
- Halte die Eingabe kompakt. Je nach Bedarf Zweck, Motiv, Handlung, Zustand vorher/nachher, Blick- und Bewegungsrichtung, Bildschwerpunkt, Zuschauerfrage, Reaktion, Verhältnis zum Ton, Anschluss, Kamera und Soundereignis. Keine Pflicht für leere Felder. Dekoration ohne erkennbare Funktion und unbegründete Zustandswechsel als redaktionelle Hinweise behandeln.
- Löse Ereignisse zuerst aus gültigen Sprachdaten auf. Unterstütze Zeilenanfang/-ende, eindeutige Wortposition in Zeile oder Szene, Gruppen- und Pausengrenzen über Zeilenbezug, Frameversatz, Ende einer vorherigen Handlung und explizite Zeitpunkte. Danach Einstellungsgrenzen bestimmen. Fehlende, mehrdeutige oder zyklische Bezüge verständlich melden. Kein globales Abzählen gleicher Wörter. Kritische Schnitte oder Treffer auf unsicheren Wörtern verlangen einen explizit geprüften Ersatzanker. Keine erfundenen Zeitmarken.
- Verwende durchgehend eindeutige Intervalle [a,b), konsistente Rundung in Python und TypeScript, keine leeren oder überlappenden logischen Shots. Überblendungen bekommen getrennte Sichtbarkeitsfenster. Pausen gehören standardmäßig zur vorherigen Einstellung. Stumme Schlussreaktion explizit verlängern. Dauer, Audioende, Untertitel, Soundereignisse, Kompositionsregistrierung und QA-Export müssen zusammenpassen. Verhindere eingefrorene letzte Untertitel. Vorlauf synchron berücksichtigen.
- Zeige in der Regieanleitung, wann Charakterhandlung, Objektvorführung, Ursache und Wirkung, Kettenreaktion, Vorher/Nachher, Größenvergleich, POV, Enthüllung, Makro, Schnittansicht, Zeitraffer, Zeitlupe, Reaktion, Hintergrundwitz oder Rückbezug sinnvoll sind und wann sie ablenken. Verweise auf passende technische Mittel und benenne Grenzen. Keine neue Figuren- oder Physik-Engine.

## 5. Phase 11 · Kontrollierbare Kamera

- Neue Vorlagen respektieren geplante Kameras. Tabellenrotationen, Punch, Drift oder Zoom nur ausdrücklich aktivieren. Historische Standardwerte kompatibel halten. Prüfe die tatsächlich an Three.js übergebene Kamera einschließlich aller nachträglichen Transformationen.
- Baue wenige kombinierbare Funktionen für Halten, räumliche Fahrt vor/zurück/seitlich/vertikal, Pan, Tilt, Orbit, Verfolgung, optischen Zoom, Fokuswechsel und dosierten Impuls. Zeige, wie sich POV, Reveal und Crash-Zoom daraus planen lassen. Position, Orientierung, Blickpunkt, Brennweite und Fokus sauber interpolieren. Lineare, sanfte und impulsartige Verläufe sowie optionales Nachschwingen. Keine zufällige Bewegung pro Frame. Ungültige Zahlen, entartete Blickrichtungen, ungewolltes Rollen, Sprünge und erkennbare Motivdurchquerungen prüfen.
- Q-33 in flight.ts reproduzieren und beheben. Teste Schnitte bis einschließlich 14 Frames nach Halt, fehlenden Folgehalt, zwei Schnitte am gleichen Halt, benachbarte Schnitte und Bewegungsgrenzen. Jeder geplante Schnitt muss auf seinem Frame stattfinden oder klar abgewiesen werden. Kein Glätten über harte Schnitte hinweg.
- Projiziere markierte Punkte oder Grenzen mit realer Kameramatrix in 9:16 und 16:9. Prüfe Kopf, Hände, Requisiten, Blickraum, Bewegungsraum, Untertitel und konfigurierbare UI-Ränder. Berücksichtige Objekte hinter der Kamera. Erlaube bewusste Ausschnitte. Warnen statt automatisch umkomponieren. Projektion belegt keine Freiheit von Verdeckungen.

## 6. Phase 13 · Schnitt, Timing und Kontinuität

- Kein automatischer Ortswechsel-Fade bei neuen Projekten. Direkter Schnitt, Halten und bewusst gewählte Überblendung mit einstellbarer Dauer. Match Cut, Reaktionsschnitt, Schnitt in Bewegung und Perspektivwechsel sind redaktionelle Entscheidungen. Keine künstliche Effektpflicht.
- Teste lokale und globale Framezeiten, zu kurze Einstellungen, überlappende Blenden, Anfang und Ende, Deckung und Opazität. Keine geplanten Leerframes oder unbeabsichtigten Doppelbilder. Begrenze oder kennzeichne problematische Blenden bei gemeinsamem Licht Q-06 bis 10a.
- Vorbereitung, Erwartung, Aktion, Konsequenz, verzögerte Erkenntnis, Reaktion und Ruhe frei kombinieren. Aktionen vor, auf und nach einem Wort sowie in Stille erlauben. Definiere die Anschlüsse für Schauspiel und Physik. Hinweise auf widersprüchliche Blickachsen, Bewegungsrichtung, Position, Größe und Objektzustand. Ein zerdrücktes Auto bleibt beschädigt.
- Trenne Kamerawechsel von Set-Neubau. Prüfe Q-16 und vermeide unnötige Initialisierungen, soweit ohne riskante Cache-Migration möglich. Zustand eines Frames muss unabhängig von Auswertungsreihenfolge sein.

## 7. Abnahme ohne Medien

Implementiere automatisierte Tests gegen die produktiven Funktionen. Nutze kleine synthetische Daten, keine echten Produktionen.

- Parkplatz: Schatten, Einschlag, Blick zum Auto, stumme Schlussreaktion. Prüfe Trefferframe und Gesamtdauer.
- Ratte: Ziehen, Widerstand, Abrutschen, verzögerter Blick. Mehrere Perspektiven innerhalb einer Zeile.
- Erklärung: Außenansicht und Innenansicht eines Gegenstands, eindeutiger Fokus in beiden Formaten.
- Dasselbe Wort in mehreren Szenen, unsichere Wortzeit, fehlender Anker und Zyklus. Keine falschen Treffer.
- Mehrere Sätze pro Gruppe, mehrere Shots je Satz, ein Shot über mehrere Zeilen, geplante Pause. Prüfe zeitliche Unabhängigkeit und Export.
- Vergleiche jeden relevanten Grenzframe davor, darauf und danach. Prüfe vorwärts, rückwärts und in gemischter Reihenfolge. Alte Projekte lesend gegen die Basis vergleichen, einschließlich Beats, Kamerawerten, Übergängen, Dauer und exportierten Shots. Abweichungen einzeln begründen.
- Führe npm test und relevante neue Tests aus. Prüfe mit temporärer Vorlage ohne Medien, dass neue Funktionen tatsächlich vom normalen Produktionsweg erreicht werden. Kein rein isoliertes Demo-System. Melde bestanden, fehlgeschlagen, übersprungen und ungeprüft getrennt. Keine Behauptung über endgültige Bildwirkung.

## 8. Übergabe

Aktualisiere zentrale Regieanleitung, aktive Vorlagen, Skills, Workflows, ARCHITECTURE, QUALITY_ROADMAP, QUALITY_ISSUES und CHANGELOG_QUALITY. 14a technisch VERIFIED, 06/11/13 maximal REVIEW_REQUIRED. Erstelle nachvollziehbare Commits. Push nur gemäß bestehender Berechtigung. Kein Merge in main. Nenne tatsächlichen Branch, Basis, Commit-Hashes und Dateiliste. Keine Folgephase beginnen.

Berichte kompakt an Arman und ChatGPT. Welche Empfehlungen hast du geändert und warum? Wie kontrollierbar ist die Kamera? Wo bleiben Grenzen für Schnitte innerhalb eines Satzes, unabhängige Sprechgruppen und stille Reaktionen? Zeige berechnete Vorher-Nachher-Frames, behobene und verbleibende Fehler, Testzahlen, Risiken für Speicher und Renderzeit, drei größte Qualitätshindernisse, Empfehlungen für 10a und die später nötigen Sichtprüfungen. Keine Hörprobe ohne gesonderte Freigabe.
