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
Schritte 2 bis 7 der Gegenanalyse umgesetzt (REVIEW_REQUIRED), Auswertung mit sechs Vergleichsbildern: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md). Neu und dauerhaft: Figuren aus jeder Richtung (`richtung`), Reaktionen nach Wesen (`reaktionen`), Werkzeugspitze (`mit`), Lesefläche (`lesen`), Bildprüfung vor dem Render, begründete Kamera (`blickwinkel`, [REGIE.md](REGIE.md) 5a), Rolle `director.md`.

## Als Nächstes zu entscheiden (Arman und ChatGPT)
1. Figuren: A behalten und aus B nur Brauen, größere Augen und ruhigere Kleidung übernehmen?
2. Zuerst die Helligkeit spielender Gesichter in dunklen Räumen lösen (ohne Render)?
3. Danach ein kurzer Bewegungstest einer Reaktion, damit Übergänge im Film sichtbar werden?

Bis dahin baut niemand an Figuren, Bankraub oder Look weiter. Die sechs Render sind verbraucht.

## Bekannte Schwächen
Gesichter in dunklen Räumen zu dunkel (Q-78), Reaktionen und Rückenansicht nur an Standbildern und Skizzen gesehen, keine Sprechbewegung, flache Hände. Offene Punkte mit Nummern: [QUALITY_ISSUES.md](QUALITY_ISSUES.md).

## Nicht anfassen
- Mac-Ordner `~/claud-clips-work/Claud-clips`: enthält fremde, nicht gesicherte Änderungen (`rattenwal`, `room.ts`, `vendor`). Gearbeitet wird in `~/claud-clips-work/Claud-clips-look`.
- fertige und alte Clips, ihre Pläne und Aufnahmen
- fremde Referenzbilder gehören nicht ins öffentliche Repo

## Prüfen
```bash
node scripts/plan_pruefen.mjs <name>
```
Tests: `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs`, `npx tsc --noEmit`.
