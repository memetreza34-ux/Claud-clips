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
**Variante D (Strichfiguren)** ist gebaut und mit C verglichen: Figurenbogen und drei Standbilder, Freigabe verbraucht ([VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), dritter Teil). Davor: Variante C, vorläufig in neuen Plänen (`"figuren": "C"`), dazu Figurenlicht, begrenzte Reichweite, Gefühle, Kontakt- und Bildprüfung. Drei Kontrollbilder und ein Bewegungstest (9,9 s) sind gerendert, Freigabe verbraucht. Auswertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), zweiter Teil.

## Als Nächstes zu entscheiden (Arman und ChatGPT)
1. Figuren: C, D oder D mit drei Korrekturen (Blick, Profil, Kantenlicht)? Noch ist keine Variante endgültig.
2. Gibt es nach den Korrekturen neue Standbilder?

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
