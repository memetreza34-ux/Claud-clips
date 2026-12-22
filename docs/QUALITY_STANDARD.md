# Qualitätsmaßstab

Stand 2026-12-22. Die drei Ebenen sind von ChatGPT angenommen, die Zahlen sind Orientierung. Beantwortet nur: Woran erkennen wir einen guten Clip?
Technik, Ablauf, Formate und Sperre stehen in [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) und gehen vor. Belege: [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md). A/B/C/D wie dort.

## 1. Drei Ebenen

| Ebene | Wirkung | Wer entscheidet |
|---|---|---|
| 1 Technischer Fehler | blockiert | Werkzeug |
| 2 Messbarer Hinweis | zeigt eine Stelle zum Ansehen, blockiert **nie** | Mensch sieht nach |
| 3 Kreative Entscheidung | keine Zahl | Arman |

Kein Gesamtwert, keine Punktzahl. Ein Clip mit null Hinweisen kann schlecht sein.

## 2. Ebene 1: harte Fehler

- vor der Stimme: Fakt ohne geprüfte Quelle, Platzhalter im Text, Länge außerhalb des Formats
- falsche Sprache oder Stimme, fehlende oder verschobene Wortzeiten
- schwarze, eingefrorene oder flackernde Bilder, die nicht geplant sind
- Text oder Hauptfigur außerhalb der Sicherheitszone, Untertitel verdeckt das Gesicht
- Kamera in einem Objekt, Hauptgegenstand des Satzes verdeckt
- Lautheit oder Spitze außerhalb von PRODUCTION_STANDARD 6

## 3. Ebene 2: Hinweise

Vergleichswerte sind **keine Ziele**. „Nachsehen“ heißt: Bild öffnen, begründen, weitermachen.

| Hinweis | Rick (Beleg) | Wal (A) | Nachsehen, wenn |
|---|---|---|---|
| Bildunterschied (Nachbarbilder, etwa 1 s Abstand) | 0,56, Spanne 0,17–0,69 (A) | 0,61 | unter 0,30 |
| gleicher Bildinhalt ohne neue Handlung | – | – | länger als etwa 4 s (C) |
| Kamera steht | 10 % (B) | 25 % | über 50 % |
| Helligkeitsspanne im Clip | 78, Spanne 37–102 (A) | 63 | unter 45 |
| Sättigung, Skala `video_measure.py` | 27, Spanne 12–38 (A) | 33 | unter 20 oder über 38 |
| Wortabstand unter 0,15 s | – | 25 % der Wörter | Wörter zusammen anzeigen |
| gleiche Formel wie in mindestens 2 früheren Clips (`script_check`) | – | – | immer |

**Kein Hinweis mehr:** Schnitte pro Minute, Satzlänge, Stelle der Wendung, Pflichtfrage, Pflichtanalogie, Zahl der Zitate.

## 4. Sättigung und Helligkeit

- Die mittlere Hälfte der Referenz liegt bei 23–28, der Wal liegt mit 33 im oberen Bereich der Referenz, Rattenschwanz v7 mit 17 darunter (A).
- **24–34 ist eine unverbindliche Orientierung** (C), kein Messergebnis und kein Prüfwert.
- Wichtiger als der Mittelwert: Licht wechselt im Lauf der Geschichte sichtbar.
- Farbe allein reicht vermutlich nicht (D). Rattenwal v1 hat bessere Farbwerte als Rattenschwanz v7 und gefiel Arman trotzdem nicht.

## 5. Ebene 3: Fragen an Arman und an uns

**Vor dem Bau, auf Papier:**
1. Will ich nach dem ersten Bild wissen, wie es weitergeht?
2. Was **passiert** in dieser Einstellung? „Figur steht da“ ist keine Antwort.
3. Versteht man die Geschichte ohne Ton? (Stummtest)
4. Welcher Gegenstand ist der Held, und wie hat er sich am Ende verändert?
5. Was fühlt die Figur, und sieht man es an Körper **und** Gesicht?
6. Ist das nächste Bild anders groß als dieses?
7. Klingt der Text wie dieser Clip oder wie der letzte?

**Am Standbild:** Wohin schaue ich zuerst? Ist es das, was gerade gesagt wird? Sitzt die Figur im Licht des Orts?

**Am fertigen Film:** Wo werde ich ungeduldig? Welche Stelle würde ich weitererzählen?

## 6. Gegenprobe mit Armans Urteilen

| Clip | Armans Urteil | `script_check` | Hinweise aus Abschnitt 3 |
|---|---|---|---|
| Wal | Figuren, Animation, Look passen | 0 von 15 verfehlt | nur Wortabstand |
| Rattenschwanz | **Skript freigegeben**, frühe Bildfassungen (v1/v2) „billiger als Vorbilder“ | **8 von 13 verfehlt** | v7: Sättigung, Wortabstand |
| Toastrick | **Text freigegeben** (2026-12-16), fertiger Film am 2026-12-17 abgelehnt: Thema, Verständlichkeit, Stimme | **0 von 12 verfehlt** | Film fehlt |
| Gestank | kein klares Urteil gefunden | 0 von 15 verfehlt | Bildunterschied 0,20 |
| Rattenwal v1 | gefällt nicht | gleicher Text | nur Wortabstand, sonst **unauffällig** |

- Die Spalte `script_check` zeigt den **alten** Prüfer. Der neue vergibt keine Punkte ([SKRIPT_ANALYSE.md](SKRIPT_ANALYSE.md)). Der alte trennte nicht zwischen gut und schlecht: volle Punktzahl für den abgelehnten Toast, schlechteste für das freigegebene Skript.
- Auch die neuen Hinweise erkennen Rattenwal v1 nicht. Der Wal hat denselben einzigen Hinweis. Ebene 2 darf deshalb nie freigeben.
- Wenige Clips, und Thema, Text, Licht und Kamera änderten sich gleichzeitig. Das ist eine Plausibilitätsprobe, kein Beweis.
