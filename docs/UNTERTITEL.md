# Untertitel und Schrift

Stand 2026-12-30, REVIEW_REQUIRED. Gerechnet und in Chrome vermessen, im Entwurf von Lake Peigneur gesehen: lesbar, nichts abgeschnitten.
Gilt für Clips mit Regieplan. Alte Clips behalten `Captions.tsx` und ihr Aussehen.
Code: `src/lib/untertitel.ts` (Aufteilung, Größe), `src/lib/Schrift.tsx` (Anzeige).

## Regeln

- **1 bis 3 Wörter.** Schnelle Wörter stehen zusammen, langsame allein. Ziel: jede Gruppe mindestens 9 Bilder (0,3 s).
- Getrennt wird an Satzende und Pause, ungern nach einem Komma mittendrin oder hinter Artikel und Verhältniswort. Lesezeit geht vor: „Wer hat den | Stöpsel“ kommt bei sehr schnellen Stellen vor.
- Beginn genau mit dem ersten Wort. Nach dem Wort höchstens 0,4 s stehen lassen.
- Kein Wort verschwindet: Hat eine Gruppe kein eigenes Bild, geht sie im Nachbarn auf. An unsicheren Wortzeiten beginnt ungern eine neue Gruppe (Q-68).
- Satzzeichen bleiben, Anführungszeichen fallen weg.
- **Schrift:** Poppins ExtraBold, 84 px, weiß mit dunklem Rand und weichem Schatten, damit sie auch auf Schaum und hellem Himmel lesbar bleibt. Nur zu breite Wörter werden kleiner, nie unter 56 px.
- **Platz:** Mitte bei 77,5 % der Höhe, höchstens 840 px breit. Damit frei von den Knöpfen der App. `kamera_pruefen.mjs` hält dasselbe Band frei.

Anders schreiben als sprechen, im Plan (`shots.json`, oberste Ebene). Ein Wort, das nicht gesprochen wird, meldet der Plan als Fehler:

```json
"schreibweise": { "neunzehnhundertachtzig": "1980" }
```

## Schriftdatei

`public/schrift/Poppins-ExtraBold.otf`, SIL Open Font License 1.1, Copyright 2014-2019 Indian Type Foundry. Urheber und Lizenz stehen auch in der Datei. Sie lag schon auf Armans Mac, nichts heruntergeladen.
Fehlt sie, bricht der Render ab, statt still eine andere Schrift zu nehmen. Nach einem Wechsel: `node scripts/schrift_masse.mjs`.
Schilder und Tafeln in den Orten benutzen weiter die Systemschriften des Macs.

## Gemessen an Peigneur (230 Wörter)

| | alt | neu |
|---|---|---|
| Untertitel | 230 | 124 |
| kürzer als 9 Bilder | 166 | 10, alle 8 Bilder |
| zu breit für den Streifen | nicht geprüft | 0 |
