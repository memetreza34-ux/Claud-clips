# Projektstand

**Für jede neue Sitzung von Claude oder ChatGPT zuerst lesen.** Eine Seite, immer aktuell. Wer etwas abschließt, ändert diese Datei im selben Commit. Verlauf steht in [CHANGELOG_QUALITY.md](CHANGELOG_QUALITY.md), Regeln in [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) (die gelten, wenn etwas widerspricht).

Stand 2027-01-01 · Arbeitsbranch `feat/look-licht-10a` · kein Merge in `main`

## Wo wir sind
- **Ziel:** deutschsprachiger Erklär- und Unterhaltungskanal mit eigener Welt, Bildsprache auf dem Niveau von Rick.clips.
- **Produktionssperre: AKTIV.** Bild, Video und Stimme nur auf Armans ausdrückliche Freigabe, je Schritt. Text ist immer frei.
- **Lake Peigneur v1:** fertig als Entwurf, bleibt unverändert.
- **Bankraub v1:** ganzer Entwurf gerendert, technisch nicht bestanden (stehendes Bild bei 82,6 s). Freigabe verbraucht. Ergebnis: [RESULTS.md](../projects/bankraub/RESULTS.md).
- **Stimme:** F, 230 Wörter je Minute, abgenommen.

## Zuletzt
**Variante D ist abgelehnt, C bleibt Standard.** Danach: Referenzvergleich und gezeichneter Entwurf E, ohne Render ([VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), vierter Teil). E liegt nur in `studien/` und ist nicht an die Engine angeschlossen. Empfehlung: C in der Form des Kaffeevideos.

## Als Nächstes zu entscheiden (Arman und ChatGPT)
Figuren endgültig: C mit den Lehren aus dem Kaffeevideo (empfohlen) oder E?

Bis dahin baut niemand weiter.

## Bekannte Schwächen
Dunkle Kleidung ausgewaschen, Endposen stehen zu lange, keine Sprechbewegung, flache Hände, kein echter Kontakt zwischen Figuren. Offene Punkte mit Nummern: [QUALITY_ISSUES.md](QUALITY_ISSUES.md).

## Nicht anfassen
- Mac-Ordner `~/claud-clips-work/Claud-clips`: enthält fremde, nicht gesicherte Änderungen (`rattenwal`, `room.ts`, `vendor`). Gearbeitet wird in `~/claud-clips-work/Claud-clips-look`.
- fertige und alte Clips, ihre Pläne und Aufnahmen
- fremde Referenzbilder gehören nicht ins öffentliche Repo

## Prüfen
```bash
node scripts/plan_pruefen.mjs <name>
```
Tests: `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs`, `npx tsc --noEmit`.
