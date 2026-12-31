# Projektstand

**Für jede neue Sitzung von Claude oder ChatGPT zuerst lesen.** Eine Seite, immer aktuell. Wer etwas abschließt, ändert diese Datei im selben Commit. Verlauf steht in [CHANGELOG_QUALITY.md](CHANGELOG_QUALITY.md), Regeln in [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) (die gelten, wenn etwas widerspricht).

Stand 2026-12-31 · Arbeitsbranch `feat/look-licht-10a` · kein Merge in `main`

## Wo wir sind
- **Ziel:** deutschsprachiger Erklär- und Unterhaltungskanal mit eigener Welt, Bildsprache auf dem Niveau von Rick.clips.
- **Produktionssperre: AKTIV.** Bild, Video und Stimme nur auf Armans ausdrückliche Freigabe, je Schritt. Text ist immer frei.
- **Lake Peigneur v1:** fertig als Entwurf, bleibt unverändert.
- **Bankraub v1:** ganzer Entwurf gerendert, technisch nicht bestanden (stehendes Bild bei 82,6 s). Freigabe verbraucht. Ergebnis: [RESULTS.md](../projects/bankraub/RESULTS.md).
- **Stimme:** F, 230 Wörter je Minute, abgenommen.

## Zuletzt
Gegenanalyse zu Bankraub v1: [GEGENANALYSE_BANKRAUB.md](GEGENANALYSE_BANKRAUB.md) (REVIEW_REQUIRED). Dazu repariert: Prüfungen halten den Render jetzt wirklich auf (`plan_pruefen.mjs`), neue Planfelder `ruhe` und `handlungen`.

## Als Nächstes zu entscheiden (Arman und ChatGPT)
1. Figuren behalten und zuerst das Schauspiel verbessern (Variante A), B nur als sparsamer Vergleich?
2. Auftrag für die Schritte 2 bis 6 der Gegenanalyse, ohne Render: Reaktionsbausteine, Rückenansicht, Lesefläche, Werkzeugspitze, Kontrastmessung?
3. Danach sechs Kontrollbilder freigeben?

Bis dahin baut niemand an Figuren, Bankraub oder Look weiter.

## Bekannte Schwächen
Müde und ähnlich wirkende Figuren, Kamera fast immer frontal, blasse Schrift unter Lampen, unruhiger Grund hinter Gesichtern, keine Ansicht von hinten. Offene Punkte mit Nummern: [QUALITY_ISSUES.md](QUALITY_ISSUES.md) Q-71 bis Q-77.

## Nicht anfassen
- Mac-Ordner `~/claud-clips-work/Claud-clips`: enthält fremde, nicht gesicherte Änderungen (`rattenwal`, `room.ts`, `vendor`). Gearbeitet wird in `~/claud-clips-work/Claud-clips-look`.
- fertige und alte Clips, ihre Pläne und Aufnahmen
- fremde Referenzbilder gehören nicht ins öffentliche Repo

## Prüfen
```bash
node scripts/plan_pruefen.mjs <name>
```
Tests: `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs`, `npx tsc --noEmit`.
