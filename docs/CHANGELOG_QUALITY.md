# Änderungen im Qualitätsprojekt

## Phase 01: Projektstruktur und Regeln (2026-12-22, REVIEW_REQUIRED)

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
