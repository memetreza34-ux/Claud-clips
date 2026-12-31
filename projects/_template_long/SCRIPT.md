# "[Title]" - Skript v1

Format: long video, 16:9, Deutsch, 6-12 min, Stimme F (Qwen3-TTS), ein Erzähler.
Vorlage: 3
Wahrheit: [wahr | erklärt | hypothetisch | fiktional]
Freigabe: offen

Handbuch: `docs/SKRIPT_HANDBUCH.md`, Abschnitt 1. Von oben nach unten ausfüllen, **erst der Text, dann das Bild**. Beispiel: `docs/beispiel-skript/SCRIPT.md`.
Prüfen: `python3 scripts/script_check.py projects/<name>`. Nur den Text lesen: dasselbe mit `--lesen`. `Format:` muss "Deutsch" nennen.
Erst nach Armans Ja zu genau diesem Text: `Freigabe: Arman, JJJJ-MM-TT`, darunter `Freigabe-Text:` mit der Kennung aus der Prüfung.

## Kern
- Geschichte in einem Satz: [Jemand will ..., aber ..., deshalb ..., und am Ende ...]
- Frage des Zuschauers: [was er bis zum Höhepunkt wissen will]
- Nötig zu wissen: [jeder Zusammenhang so, wie du ihn einem Kind erklärst: Weil ..., passiert ...]
- Stärkster Moment: [ein Augenblick, kein Thema]
- Bleibt hängen: [was man morgen weitererzählt]

## Kapitel
Eine Hauptfrage trägt alles, jedes Kapitel hat eine eigene und verändert die Lage (Handbuch, Abschnitt 7).

| # | Titel | Frage | Was ist danach anders? |
|---|---|---|---|
| 1 | | | |

## Einstiege
Fünf Ideen, nicht fünf Wortlaute. Ein Satz genügt je Idee.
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
Die übrigen Fragen druckt der Prüfer. Dazu nur etwas aufschreiben, wenn es ein Problem gibt.
- Gelesen von: [neuer Chat | ChatGPT | Arman | gleicher Chat]
- Gelesener Text: [Kennung aus --lesen]
- Nacherzählt:
- Interesse sinkt bei:
- Missverständlich:
- Schwächster Satz:
- Schluss:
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
Title: [unter 70 Zeichen, verspricht nur, was das Video hält]
Description: [ein bis zwei Sätze, hier dürfen Ort, Jahr und Namen stehen, dann die Quelle]
Hashtags: #geschichte [Thema]

## Pronunciation
- [Wort] = [gesprochene Schreibweise]

## Sprachregie
Optional (`docs/STIMME.md`): eine Tabellenzeile je Gruppe, die zusammen gesprochen wird. Ohne Eintrag wird jede Zeile einzeln gesprochen. Zeilen und Pausen wirken, die übrigen Spalten sind nur Hinweise.

| Zeilen | Pause danach | Reaktion in der Pause | Stimmung | Wichtige Wörter |
|---|---|---|---|---|

## Voice-over
[Absatz 1. Eine Leerzeile trennt Absätze. Heute wird jeder Absatz eine Einstellung, deshalb etwa 6-25 Wörter.]

[Absatz 2. Dieser Abschnitt bleibt der letzte.]
