# "[Title]" - Skript v1

Format: Short 9:16, Deutsch, 51-70 s, Armans geklonte Stimme (Qwen3-TTS), ein Erzähler.
Vorlage: 2
Wahrheit: [wahr | erklärt | hypothetisch | fiktional]
Freigabe: offen

Handbuch: `docs/SKRIPT_HANDBUCH.md` (Reihenfolge: Abschnitt 1). `Format:` muss "Deutsch" nennen, sonst wird keine Stimme erzeugt.
Andere Länge als im Standard nur mit Armans Ja: Kopfzeile `Länge: 30-45 s`. Prüfen: `python3 scripts/script_check.py projects/<name>`.
Erst nach Armans Ja zu genau diesem Text: `Freigabe: Arman, JJJJ-MM-TT`, darunter `Freigabe-Text:` mit dem Fingerabdruck, den die Prüfung anzeigt.

## Thema
- Frage: [der eine Satz, den ein Freund stellen würde]
- Interesse: [warum will man die Antwort?]
- Überraschung: [welche Annahme bricht?]
- Sichtbare Handlung: [wer tut was, und was ist danach anders?]
- Nähe zu früheren Clips: [ähnlich zu ... / neu, weil ...]
- Entscheidung: [weiter, weil ... Stärkster Grund dagegen: ...]

## Erzählweg
- Form: [eine oder mehrere aus dem Handbuch, Abschnitt 2]
- Warum hier: [Grund aus diesem Thema]
- Verworfen: [andere Form, und warum sie schlechter passt]

## Einstiege
- A ([Mechanismus]): [Text]
- B ([anderer Mechanismus]): [Text]
- C ([anderer Mechanismus]): [Text]
- Gewählt: [Buchstabe, weil ...]

## Fakten
Arten: Tatsache, Zahl, Zitat, umstritten, vereinfacht, hypothetisch, Spielszene, Gag. Typ: Hauptquelle oder Nebenquelle.

| Zeile | Aussage | Art | Quelle und Fundstelle | Typ | Geprüft |
|---|---|---|---|---|---|
| 1 | [Aussage] | Tatsache | [Link, Seite oder Minute] | Hauptquelle | offen |

## Szenen
Eine Szene ist eine Veränderung. Mehrere Zeilen pro Szene und mehrere Bilder pro Zeile sind erlaubt, ebenso `### Szene 3 · ohne Text`.

### Szene 1 · Zeile 1
- Funktion: [wozu ist sie da?]
- Handlung: [wer tut was womit? mehrere Bilder: a) b)]
- Wer: [Figur oder Gegenstand]
- Vorher: [Zustand]
- Nachher: [sichtbar anderer Zustand]
- Blick: [das Eine, das man sehen muss]
- Bild zum Ton: [demonstriert | ergänzt | Kontrast | trägt allein | Zusatzwitz]
- Reaktion:
- Anschluss: [deshalb / aber ...]
- Frage: [offen: ... / beantwortet: ...]

## Welt
- Figuren: [Rolle, was sie will, Eigenart]
- Gegenstände: [Ding: Zustand 1 → Zustand 2]
- Orte und Zeit: [vorhandene zuerst: src/sets/LIBRARY.md]
- Maßstab und Regeln: [Vergleichsding, höchstens eine Ausnahme von der Physik]

## Gegenlesen
Ehrliche Notiz mit Schwächen, keine Note. Fragen dazu: `script_check.py`, Stufe REVIEW.
- Hook:
- Spannung:
- Verständlichkeit:
- Humor:
- Originalität:
- Bild:
- Fakten:

## Posting
Title: [unter 60 Zeichen, verspricht nur, was der Clip hält]
Description: [ein bis zwei Sätze, dann die Quelle]
Hashtags: #shorts [Thema]

## Pronunciation
- [Wort] = [gesprochene Schreibweise]

## Sprachregie
Optional (`docs/STIMME.md`): eine Tabellenzeile je Gruppe, die zusammen gesprochen wird. Ohne Eintrag wird jede Zeile einzeln gesprochen. Zeilen und Pausen wirken, die übrigen Spalten sind nur Hinweise.

| Zeilen | Pause danach | Reaktion in der Pause | Stimmung | Wichtige Wörter |
|---|---|---|---|---|

## Voice-over
[Sprechtext, eine Zeile pro Gedanke. Was zusammen gesprochen wird, steht in der Sprachregie. Dieser Abschnitt bleibt der letzte.]
