# Stimme: Aufbau und Bedienung

Stand 2026-12-22, Phase 14a. **Bisher nur mit künstlichem Ton und Modellattrappen geprüft.** Wie es klingt, weiß noch niemand.
Warum es so ist: [PHASE_14A_ANALYSE.md](PHASE_14A_ANALYSE.md).

## 1. Ablauf

```
SCRIPT.md ──tts.py──> voice/neu/ (voice.wav, roh.wav, takes.json)
                          │  words.py: lines.json, words.json, Siegel
                          └──Übernahme──> voice/        (alter Satz: voice/vorher/)
```

| Datei | Inhalt |
|---|---|
| `voice.wav` | fertige Stimme mit Pausen |
| `roh.wav` | dieselbe Sprache ungekürzt. Damit lassen sich Pausen ohne Modell ändern |
| `lines.json`, `words.json` | Zeiten je Skriptzeile und je geschriebenem Wort, Format wie immer |
| `takes.json` | Sprechgruppen, Sprechfassung, Einstellungen, Seed und die Prüfsummen aller vier Dateien („Siegel“) |

**Der alte Satz bleibt gültig, bis der neue vollständig ist.** Bricht etwas ab, `words.py` noch einmal starten.
`python3 scripts/aufnahme.py projects/<name>/voice` sagt, ob alles zusammenpasst, auch zum aktuellen Skript.
Diese Werkzeuge halten sonst an: `new_short.py --shots`, `mix_audio.py`, `captions.py`, `music.py`, `export_shots.mjs`, `render_short.py`. `code_check.py` meldet FAIL.
`render_short.py` prüft auch, ob `mix.wav` und schon gerenderte Teile zur Aufnahme gehören.
Aufnahmen von vor 14a haben kein Siegel. Sie bleiben benutzbar und werden als „nicht geprüft“ gemeldet.

## 2. Sprachregie

Tabelle in `SCRIPT.md`, **vor** `## Voice-over`. Im Sprechertext stehen nie Anweisungen: Sie könnten vorgelesen oder als Wort gezählt werden.

```
## Sprachregie
| Zeilen | Pause danach | Reaktion in der Pause | Wichtige Wörter |
|---|---|---|---|
| 1-2 | 0,5 s | Er schaut langsam nach oben | Kran |
| 3 | kurz | | |
| 4 | | | |
```

Jede Tabellenzeile ist eine **Sprechgruppe** und wird in einem Atemzug erzeugt. Was zusammengehört, entscheidet der Inhalt, nicht die Länge und nicht der Kameraschnitt.
Jede Zeile (ab 1) kommt genau einmal vor. Spalten darf man weglassen, nur `Zeilen` ist Pflicht. Ohne Tabelle wird jede Zeile einzeln gesprochen wie früher.

| Spalte | Werte | Wirkung |
|---|---|---|
| Zeilen | `3` oder `1-2` | **A** technisch umgesetzt |
| Pause danach | `keine`, `kurz` 0,15 s, `mittel` 0,35 s, `lang` 0,7 s oder Sekunden bis 5. Leer: knapper Anschluss | **A** technisch umgesetzt |
| Pausen innen | `natürlich` (Standard mit Tabelle) oder `höchstens 0,25 s` | **A** technisch umgesetzt |
| Tempo | Text | **B** nur durch spätere Audiobearbeitung möglich, gibt es heute nicht |
| Stimmung, Wichtige Wörter, Dynamik, Reaktion in der Pause, Anschluss | Text | **C** nur Hinweis für Menschen und Bildplanung |

- Unser Qwen-Modell kann beim Klonen weder Emotion noch Tempo steuern. B und C werden ihm nicht übergeben.
- Die Werte für `kurz`, `mittel`, `lang` sind Startwerte, noch an keiner Aufnahme angehört.
- Eine geplante Pause gilt von Wort zu Wort. Stille, die das Modell am Rand lässt, wird nicht dazugezählt.
- Eine Pause **zwischen** zwei Zeilen braucht zwei Gruppen.
- Über 70 Wörter in einer Gruppe: WARN, weil die Worterkennung in Fenstern von 30 s arbeitet.

## 3. Teile neu sprechen

| Lage | Befehl nach `tts.py … ` | Gesprochen wird |
|---|---|---|
| Text, Aussprache oder Gruppe geändert | `--redo` | nur die betroffenen Gruppen |
| nur Pausen geändert | `--redo` | nichts, das Modell wird nicht geladen |
| eine Stelle klingt schlecht | `--redo 4 --seed 7` | die ganze Gruppe mit Zeile 4 (Nummer aus `lines.json`, ab 0) |
| Stimme, Modell oder Sprache geändert | ohne `--redo` | alles. `--redo` hält an |

Danach immer `words.py`. Zugeordnet wird über den Text: Eine neue Zeile am Anfang lässt den Rest unberührt. Kommt derselbe Text jetzt anders oft vor und ist unklar, welche alte Fassung wohin gehört, wird neu gesprochen.

## 4. Unsichere Zeiten

`words.py` rät keine genauen Zeiten. Wo der Beginn nicht belegt ist, steht im Eintrag `"unsicher": {"grund", "von", "bis"}`.

| Grund | Bedeutung |
|---|---|
| geschätzt | Wort nicht erkannt, liegt zwischen den Nachbarn |
| mehrdeutig | wiederholtes Wort, passt an mehreren Stellen |
| geteilt | nur zusammen mit dem Nachbarwort erkannt |
| ohne Pause | nur bei Zeilen: keine messbare Stille an der Grenze |

**Auch Wörter ohne `unsicher` schwanken** mitten im Satz um mehrere Bilder (Q-51, [PHASE_14B_PLAN.md](PHASE_14B_PLAN.md) 4). Genaue Treffer nur auf Wörter nach einer hörbaren Pause.
`code_check.py` warnt, wenn ein Schnitt oder `beat()` darauf liegt. Erkennt Whisper weniger als die Hälfte einer Gruppe, wird nichts übernommen.

## 5. Sprache und Tempo

- `Format:` muss eindeutig „Deutsch“ oder „Englisch“ nennen. Fehlt beides, steht beides da oder passt der Text nicht dazu, startet kein Modell.
- `--speed` und `--voice` gelten nur für Piper und Kokoro. Mit Qwen brechen sie ab.
- Wer `voice.wav` nachträglich ändert (Tempo, Filter), bricht das Siegel. Dann gelten auch die Zeiten nicht mehr.

## 6. Hörvergleich, gesprochen am 2026-12-30

**Armans Urteil: „Alle klingen schwach“.** Die Stimme wird ersetzt, Arman hat **Stimme F** gewählt, noch nicht integriert: [PHASE_14C_STIMMEN.md](PHASE_14C_STIMMEN.md). Bis dahin bleibt der Ablauf unverändert.

Passage, Varianten, Blindtest, Freigabe und Befehle: [PHASE_14B_PLAN.md](PHASE_14B_PLAN.md). Kurz:

| Variante | Gruppen | Pausen innen | Pause danach |
|---|---|---|---|
| `--variante A` | jede Zeile einzeln | höchstens 0,10 s | wie bisher |
| `--variante B` | nach Sprachregie | höchstens 0,10 s | wie bisher |
| `--variante C` | nach Sprachregie | nach Plan, sonst natürlich | nach Plan |

B wird aus der Rohaufnahme von C geschnitten, ohne Modell. Ziel nie ein Ordner `voice`. `scripts/hoerprobe.py` mischt blind und misst die Wortzeiten nach.

## 7. Schnittstellen für Regie, Kamera und Schnitt (06, 11, 13)

- Einstellungen nennen weiter **Zeilen** (`shots.json`), nie Sprechgruppen. Beides darf sich beliebig überlappen.
- Eine Pause gehört zur Einstellung **davor**, denn die nächste beginnt mit ihrem ersten Wort. Raum für die Reaktion: vom Ende (`end`) der letzten Zeile bis zum Beginn der nächsten.
- Geplante Pausen und Reaktionen liest man mit `sprachplan.lesen(text, zeilen)`, tatsächliche Zeiten stehen in `takes.json` (`gruppen`: `zeilen`, `start`, `ende`, `danach`).
- Harte Schnitte und Treffer nicht auf Stellen mit `unsicher` legen.
- Ein Bild ohne Text am Schluss ist keine Pause, es braucht eine eigene Lösung in der Zeitleiste.
