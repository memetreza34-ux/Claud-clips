# Änderungen im Qualitätsprojekt

## Phase 02, Korrektur nach Gegenprüfung (2026-12-22, REVIEW_REQUIRED)

- `video_measure.py`: Stichprobe deckt jetzt das ganze Video ab, Bildrate wird gelesen, Kamera und Schnitte nur bei konstant 30 Bildern/s
- neue Messwerte `phase02_messung_v2.json` (nur Farbe und Bildunterschied), Fassung 1 unverändert
- `phase02_schnitte.json`: geplante, erkannte und von Hand bestätigte Schnitte getrennt
- `phase02_check.py` rechnet die Tabellen nach, `test_video_measure.py` mit 11 Kurztests im Speicher
- Hauptzahl ist der Anteil verschiedener Nachbarbilder, nicht „neue Bilder pro Minute“
- Aussagen abgeschwächt: Schnittzahl der Referenz, Regie als Engpass, Kamera-Stillstand, Q-27 auf P3
- neu: Q-31, `PHASE_18A_PLAN.md`, Entscheidungen in der Roadmap
- Engine, Clips und `rattenwal` nicht geändert

## Phase 02: Referenzanalyse und Qualitätsmaßstab (2026-12-22, REVIEW_REQUIRED)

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
