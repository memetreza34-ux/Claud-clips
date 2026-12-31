# "[Title]" - Skript v1

Format: Short 9:16, Deutsch, Stimme F (Qwen3-TTS), ein Erzähler.
Vorlage: 3
Wahrheit: [wahr | erklärt | hypothetisch | fiktional]
Freigabe: offen

Handbuch: `docs/SKRIPT_HANDBUCH.md`, Abschnitt 1. Von oben nach unten ausfüllen, **erst der Text, dann das Bild**. Beispiel: `docs/beispiel-skript/SCRIPT.md`.
Prüfen: `python3 scripts/script_check.py projects/<name>`. Nur den Text lesen: dasselbe mit `--lesen`. `Format:` muss "Deutsch" nennen.
Die Geschichte bestimmt die Länge. Außerhalb von 51-70 s entscheidet Arman, dann zum Beispiel `Länge: 40-50 s` in den Kopf.
Erst nach Armans Ja zu genau diesem Text: `Freigabe: Arman, JJJJ-MM-TT`, darunter `Freigabe-Text:` mit der Kennung aus der Prüfung.

## Thema
- Karte: [Titel der Karte in IDEAS.md, dort stehen die zwölf Antworten]
- Stärkster Grund dagegen: [ehrlich]
- Nähe zu früheren Clips: [ähnlich zu ... / neu, weil ...]

## Kern
- Geschichte in einem Satz: [Jemand will ..., aber ..., deshalb ..., und am Ende ...]
- Frage des Zuschauers: [was er bis zum Höhepunkt wissen will]
- Problem: [was im Weg steht und was es kostet]
- Nötig zu wissen: [nur, ohne was man die Geschichte nicht versteht]
- Veränderung: [vorher → nachher]
- Stärkster Moment: [ein Augenblick, kein Thema]
- Bleibt hängen: [was man morgen weitererzählt]

## Einstiege
Fünf Ideen, nicht fünf Wortlaute.
- A ([Art]): [Text]
- B ([Art]): [Text]
- C ([Art]): [Text]
- D ([Art]): [Text]
- E ([Art]): [Text]
- Gewählt: [Buchstabe, weil ... Eingelöst in Zeile ...]

## Faden
Funktion: Hook, Einleitung, Hauptteil, Steigerung, Höhepunkt, Auflösung, Schluss. Reihenfolge frei, zwei dürfen zusammenfallen.

| Zeilen | Funktion | Was passiert | Ausgelöst durch | Offene Frage danach |
|---|---|---|---|---|
| [1-2] | [Hook] | [...] | [Anfang] | [...] |

## Fakten
Arten: Tatsache, Zahl, Zitat, umstritten, vereinfacht, hypothetisch, Spielszene, Gag. Typ: Hauptquelle oder Nebenquelle.

| Zeile | Aussage | Art | Quelle und Fundstelle | Typ | Geprüft |
|---|---|---|---|---|---|
| 1 | [Aussage] | Tatsache | [Link, Seite oder Minute] | Hauptquelle | offen |

## Redaktion
Füllt der kritische Redakteur aus (`.agents/skills/neuer-clip/roles/script-editor.md`), nicht der Autor. Er liest zuerst nur `--lesen`.
- Gelesen von: [neuer Chat | ChatGPT | Arman | gleicher Chat]
- Gelesener Text: [Kennung aus --lesen]
- Nacherzählt:
- Nach drei Sekunden:
- Worum es geht:
- Versprochen und eingelöst:
- Interesse sinkt bei:
- Überflüssig:
- Missverständlich:
- Schwächster Satz:
- Schluss:
- Gesprochenes Deutsch:
- Weitererzählen:
- Kein KI-Text, weil:
- Geändert:
- Urteil: [neu anfangen | überarbeiten | vorlegen]

## Szenen
**Erst nach Armans Ja zum Text.** Eine Szene ist eine Veränderung. Mehrere Zeilen pro Szene sind erlaubt, ebenso `### Szene 3 · ohne Text`.

### Szene 1 · Zeile 1
- Handlung: [wer tut was womit? mehrere Bilder: a) b)]
- Vorher: [Zustand]
- Nachher: [sichtbar anderer Zustand]
- Blick: [das Eine, das man sehen muss]
- Bild zum Ton: [demonstriert | ergänzt | Kontrast | trägt allein | Zusatzwitz]
- Reaktion:

## Welt
- Figuren: [Rolle, was sie will, Eigenart]
- Gegenstände: [Ding: Zustand 1 → Zustand 2]
- Orte und Zeit: [vorhandene zuerst: src/sets/LIBRARY.md]
- Maßstab und Regeln: [Vergleichsding, höchstens eine Ausnahme von der Physik]

## Posting
Title: [unter 60 Zeichen, verspricht nur, was der Clip hält]
Description: [ein bis zwei Sätze, hier dürfen Ort, Jahr und Namen stehen, dann die Quelle]
Hashtags: #shorts [Thema]

## Pronunciation
- [Wort] = [gesprochene Schreibweise]

## Sprachregie
Optional (`docs/STIMME.md`): eine Tabellenzeile je Gruppe, die zusammen gesprochen wird. Ohne Eintrag wird jede Zeile einzeln gesprochen. Zeilen und Pausen wirken, die übrigen Spalten sind nur Hinweise.

| Zeilen | Pause danach | Reaktion in der Pause | Stimmung | Wichtige Wörter |
|---|---|---|---|---|

## Voice-over
[Sprechtext, eine Zeile pro Gedanke. Dieser Abschnitt bleibt der letzte.]
