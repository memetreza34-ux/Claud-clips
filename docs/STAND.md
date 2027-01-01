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
**Variante E ist Standard für neue Clips, das Figurendesign ist abgeschlossen.** C bleibt für bestehende Clips und als Alternative. Danach Bestandsaufnahme aller Bereiche mit Plan: [BESTANDSAUFNAHME.md](BESTANDSAUFNAHME.md).

## Als Nächstes zu entscheiden (Arman und ChatGPT)
Bankraub v2 mit E beginnen, zuerst als stummes Storyboard aus Skizzen (ohne Render)? Und: Platz schaffen und die T7 schneller anschließen, sonst startet kein Render.

Bis dahin baut niemand weiter.

## Bekannte Schwächen
Gebaute Mittel (Reaktionen, Gehen, Blickrichtung) in den Filmen kaum benutzt, Nah-Hände passen nicht zu E, dunkle Hände vor dunklem Grund, dunkle Kleidung ausgewaschen, Endposen stehen zu lange, keine Sprechbewegung, flache Hände, kein echter Kontakt zwischen Figuren. Offene Punkte mit Nummern: [QUALITY_ISSUES.md](QUALITY_ISSUES.md).

## Nicht anfassen
- Mac-Ordner `~/claud-clips-work/Claud-clips`: enthält fremde, nicht gesicherte Änderungen (`rattenwal`, `room.ts`, `vendor`). Gearbeitet wird in `~/claud-clips-work/Claud-clips-look`.
- fertige und alte Clips, ihre Pläne und Aufnahmen
- fremde Referenzbilder gehören nicht ins öffentliche Repo

## Prüfen
```bash
node scripts/plan_pruefen.mjs <name>
```
Tests: `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs`, `npx tsc --noEmit`.
