# Phase 14b: Hörvergleich der Stimme (2026-12-24, wartet auf Armans Freigabe)

**Stand:** Plan, Passage und Werkzeug sind fertig. Es wurde **nichts gesprochen** und kein Sprachmodell geladen. Die Produktionssperre ist aktiv und unverändert.
Gemessen wurde nur an vorhandenen alten Aufnahmen. Aufbau der Stimme: [STIMME.md](STIMME.md).

## 1. Passage

Zeilen 12 bis 16 aus `toastrick`, wörtlich, 56 Wörter. In der alten Aufnahme 14,2 s. Datei: [SCRIPT.md](../mikrotest/stimme/SCRIPT.md), Fingerabdruck `ac78f08b110f`.

| Gruppe | Text | Aufgabe | Pause danach in C |
|---|---|---|---|
| 1 | Genau das passiert deinem Toast, denn dein Tisch ist zu niedrig. Du brauchst also nur einen Tisch, der drei Meter hoch ist. Da schafft der Toast die ganze Drehung, nur kommst du leider nicht mehr an deinen Kaffee. | Erklärung | 0,45 s: Er schaut zum Kaffee hoch, dann kommt ihm eine Idee |
| 2 | „Dann werden wir eben größer!“ | Wendung | 0,7 s: Er steht stolz da |
| 3 | Geht nicht, denn so ein Riese bricht sich beim ersten Stolpern den Schädel. | Pointe | |

Die Pausen sind Startwerte, noch nie gehört. Jede Pause gehört zu einer sichtbaren Reaktion der Figur.

## 2. Varianten

| | Gruppen | Pausen innen | Pausen danach | Modell |
|---|---|---|---|---|
| A | 5 einzelne Zeilen | höchstens 0,10 s | 0,04 s | 5 Stücke sprechen |
| B | 3 Gruppen | höchstens 0,10 s | 0,04 s | **kein Lauf**, aus der Rohaufnahme von C geschnitten |
| C | 3 Gruppen | natürlich | 0,45 s und 0,7 s | 3 Stücke sprechen |

Gleich sind Text, Stimmvorlage, Modell und Seed 2. `hoerprobe.py mischen` prüft das und hält sonst an.

- **B gegen C** ist ein sauberer Vergleich: dieselbe Sprache, nur andere Pausen.
- **A gegen B** ist schwächer: Ein längerer Text ergibt auch bei gleichem Seed eine andere Zufallsfolge. Ein Unterschied kann an den Gruppen oder am Zufall liegen. Dafür bräuchte es später weitere Seeds.
- Nur die drei Sätze der Erklärung sind in B anders gruppiert als in A. Die letzten zwei Zeilen haben in A und C denselben Text und Seed. Sind sie gleich, arbeitet das Modell wiederholbar. Das wird mitgeprüft.

**Was der Vergleich nicht zeigt:** gezielte Betonung und Gefühl. Unser Modell nimmt dafür beim Klonen keine Anweisung an. Bleibt die Melodie flach, ist der nächste Hebel vermutlich eine lebendiger gesprochene Stimmvorlage von Arman. Das wäre eine eigene Freigabe.

## 3. Blind anhören

`mischen` macht alle Proben gleich laut, benennt sie `probe_1` bis `probe_4` und verrät die Reihenfolge nicht. Eine Variante ist doppelt.
Arman hört mit Kopfhörern alle vier einmal durch, danach beliebig oft. Nicht auf die Länge der Dateien schauen.

1. Reihenfolge von gut nach schlecht.
2. Wo klingt es abgehackt, wo leiert es?
3. Ist ein Wort undeutlich?
4. Bei welcher Probe sitzt „Geht nicht“ am besten?

Erst nach dem Urteil deckt `urteil` auf.

| Ergebnis | Folge |
|---|---|
| Die doppelte Probe liegt auseinander | Unterschiede kaum hörbar, keine Entscheidung |
| C vorn | Sprachregie mit natürlichen Pausen wird Vorschlag für den Standard |
| B vorn | Gruppen ja, Pausen kürzer planen |
| A vorn | zeilenweise bleibt, Gruppen nicht einführen |
| Alle schwach | Stimmvorlage prüfen, nicht weiter an Pausen drehen |

Ein Hörer, eine Passage und ein Seed geben eine Richtung, keinen Beweis. Die doppelte Probe liegt auch bei reinem Raten in der Hälfte der Fälle nebeneinander.

## 4. Wortzeiten: ein Fund (Q-51)

Eine richtige Zeit darf sich nicht ändern, wenn nur etwas Stille davor steht. Geprüft an der alten `toastrick`-Aufnahme, dieselben 56 Wörter, vier Versätze:

| Messart | wiederholbar auf 2 Bilder | Spanne, Mitte | größte Spanne |
|---|---|---|---|
| wie heute (`words.py`), zeilenweise | **5 von 56** | 0,17 s | 0,33 s |
| zweite Messart von `whisper-cli` (`-dtw`), zeilenweise | **56 von 56** | 0,01 s | 0,04 s |

**Wiederholbar heißt nicht richtig.** Gegenprobe an 31 Zeilenanfängen in `toastrick`, `toastlang` und `ratten`, bei denen der Ton nach einer Stille hörbar einsetzt:

| Messart | Abstand zum Toneinsatz, Mitte | Bereich |
|---|---|---|
| wie heute | rund 0,03 s | −0,04 bis 0,28 s |
| zweite Messart | rund 0,17 s zu spät | 0,08 bis 0,45 s |

- Nach einer Pause ist die heutige Messung besser. Dort nutzt `words.py` zusätzlich die gemessene Stille.
- Mitten im Satz schwankt die heutige Messung um mehrere Bilder. Die zweite ist dort stabil, ihr Versatz ist aber unbekannt.
- Einige „Toneinsätze“ sind vermutlich Atem. Die Gegenprobe ist deshalb selbst nicht exakt.

**Deshalb noch keine Änderung an `words.py`.** `hoerprobe.py zeiten` misst beide Arten und schreibt je eine Klickspur. Arman hört, welche Klicks auf den Wörtern sitzen.
Bis dahin gilt: genaue Treffer im Bild nur auf Wörter nach einer hörbaren Pause legen. Das spricht zusätzlich für geplante Pausen.
Alte Clips bleiben unverändert.

## 5. Freigabe, die gebraucht wird

`tts.py` hält heute auch bei `--variante` an: Sperre aktiv, Freigabe offen, und eine Passage erfüllt die Regeln für ganze Skripte nicht (Länge, Posting, Vorlage). **Daran wurde nichts geändert.**

Vorschlag nach Armans Ja, die Sperre selbst bleibt AKTIV:

- eine Zeile in [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) Abschnitt 0: Hörprobe erlaubt, Fingerabdruck `ac78f08b110f`, Datum, einmalig
- sie gilt nur mit `--variante`, nur für genau diesen Text, nur für den Ordner `out/stimme`, und nur solange dort noch keine Aufnahme liegt
- der normale Weg für Clips bleibt gesperrt, mit Test
- nach dem Lauf wird die Zeile auf „verbraucht“ gesetzt

**Umfang:** 2 Modellstarts, 8 kurze Stücke, ein Seed, alles lokal, keine Kosten. Misslingt ein Stück, wird nicht nachgesprochen, sondern gefragt.

## 6. Ablauf nach der Freigabe

`PY` = `~/claud-clips-work/venv-qwen/bin/python`, `S` = `mikrotest/stimme/SCRIPT.md`

1. `PY scripts/tts.py S out/stimme/C --variante C`
2. `out/stimme/C` nach `out/stimme/B` kopieren, dann `PY scripts/tts.py S out/stimme/B --variante B --redo` (lädt kein Modell, Test vorhanden)
3. `PY scripts/tts.py S out/stimme/A --variante A`
4. `PY scripts/hoerprobe.py mischen out/stimme`, Arman hört
5. `PY scripts/hoerprobe.py urteil out/stimme "2 4 1 3"`
6. `PY scripts/hoerprobe.py zeiten out/stimme/C`, Arman hört die zwei Klickspuren. Erst nach Schritt 5, sonst verrät es die Variante

## 7. Danach offen

Entscheidung über Sprechgruppen und Pausen als Standard, über die Messart der Wortzeiten und über eine neue Stimmvorlage. Aussprache schwieriger Wörter und längere Texte prüft diese Passage nicht.
