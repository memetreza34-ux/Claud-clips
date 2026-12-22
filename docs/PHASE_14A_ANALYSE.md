# Ausgangsanalyse Phase 14a: Stimme

Stand 2026-12-22. Grundlage für 14a, **umgesetzt in [STIMME.md](STIMME.md)**. Abschnitte 3 und 6 bis 8 beschreiben den Stand davor. Kein Modell wurde geladen, nichts wurde angehört.
Drei Arten von Aussagen: **Gemessen** (an vorhandenen Aufnahmen oder Dateien), **Code** (im installierten Paket oder bei uns gelesen), **Vermutung** (ungeprüft).

## 1. Modell und Version

| Was | Wert | Art |
|---|---|---|
| Paket | `mlx-audio` 0.6.5, `mlx` 0.32.4 | gemessen |
| Modell | `mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit`, Stand `e7dd058`, Typ `base` | gemessen |
| Stimmvorlage | `voice-ref/meine-stimme.wav`, 15,2 s, 24 kHz mono, dazu 38 Wörter Text | gemessen |
| Zeitmarken | `whisper-cli` mit `ggml-large-v3-turbo`, je Zeile einzeln | Code |

## 2. Was sich beim Klonen steuern lässt

| Parameter | Wirkung | Art |
|---|---|---|
| Text, Satzzeichen, Sprache | werden verarbeitet | Code |
| Stimmvorlage und ihr Text | dienen als Vorbild im selben Durchgang | Code |
| `temperature` 0,9, `top_k` 50, `top_p` 1,0, Seed | wirken. Wir setzen nur den Seed | Code |
| Wiederholungsstrafe | beim Klonen immer mindestens 1,5 | Code |
| `speed` | wird angenommen, aber nicht benutzt (Q-03) | Code |
| `instruct` (Stil, Emotion) | wird beim Klonen nicht weitergegeben | Code |

**Einschränkung:** Klonen kann nur `Base`. Stil per Anweisung können `CustomVoice` (nur 1.7B, feste Sprecher) und `VoiceDesign` (beschriebene Stimme). Armans Stimme mit Emotion per Anweisung gibt es hier nicht (Code und Paket-README).

## 3. Heutiger Ablauf

- **Zeilenweise (Code):** `tts.py` ruft das Modell für jede Skriptzeile neu auf, immer mit demselben Seed. Mehrere Sätze in einer Zeile werden zusammen gesprochen.
- **Vermutung:** Dadurch beginnt die Satzmelodie jedes Mal neu (Q-24).
- **Pausen (Code):** `squeeze()` kürzt jede Stille in einer Zeile auf 0,10 s, zwischen Zeilen liegen fest 0,04 s (Q-04).
- **Tempo (gemessen):** 2,9 bis 3,7 Wörter/s je Clip, nicht steuerbar.

## 4. Absatzweise sprechen

- **Code:** Das Modell nimmt den ganzen übergebenen Text in einem Durchgang. Technisch geht es.
- **Vermutung:** Es klingt natürlicher. Ebenso möglich: Tempo oder Stimme wandern in längeren Stücken.
- **Zeitmarken (Vorschlag):** Absatz sprechen, Wörter mit Whisper zuordnen, Zeilenanfang und -ende aus den Wortzeiten berechnen. `lines.json` und `words.json` behalten ihr Format, die Animation bleibt unberührt.
- **Risiko (gemessen, früher):** Bei ganzen Dateien lag Whisper an Zeilenanfängen bis zu 0,66 s daneben. Deshalb Absätze, nicht ganze Texte. Die Abweichung bei Absätzen ist unbekannt.

## 5. Betonung, Emotion, Pausen

- Betonung und Emotion nur indirekt: Satzbau, Satzzeichen, Seed, eine anders gesprochene Vorlage (Vermutung).
- Pausen sicher durch selbst eingefügte Stille (Code). Welche Länge gut klingt, ist offen.
- Tempo nachträglich: `ffmpeg atempo` und das Programm `rubberband` sind vorhanden. Nachteile: Pausen und Atem werden mitgedehnt, Betonung bleibt, alle Zeitmarken neu. Die Grenze von 5 bis 8 % ist eine Vermutung.

## 6. `--redo`

**Erledigt in 04b:** `takes.json` hält Sprechfassung, Sprache, Modell, Stand, Paketversion, Vorlage und Einstellungen fest. Passt etwas nicht, hält `tts.py` vor dem Modell an. Geänderte Zeilen werden neu gesprochen.

**Bleibt für 14a:**
- Aufnahmen von vor 04b haben keine `takes.json`. Dort geht `--redo` erst nach einer vollständigen Neuaufnahme.
- Bei Sprechgruppen muss `--redo` die ganze Gruppe ersetzen, sonst brechen Melodie und Anschluss.
- Zeilen werden nach Nummer verglichen. Eine eingefügte Zeile lässt alle folgenden neu sprechen: sicher, aber teurer.
- Für Piper und Kokoro wird nur der Name festgehalten, kein Dateistand. Beide sind nicht der Standard.
- Nach `--redo` muss `words.py` neu laufen. `make_clip.py voice` tut das, ein Einzelaufruf nicht.

## 7. Ohne Sprachgenerierung machbar

Pausenzeichen wie `[pause 0.4]`, Pausen nach Satzzeichen, Sprechgruppen bilden, Zeilenzeiten aus Wortzeiten, `speed` melden oder entfernen. Alles mit künstlichen Daten testbar.

## 8. Späterer Hörvergleich (braucht Armans Freigabe)

Eine vorhandene Passage, etwa 15 s mit Ruhe, Wendung und Pointe. Reihenfolge verdeckt, Arman hört blind:
1. zeilenweise wie heute
2. am Stück, Pausen nicht pauschal gekürzt
3. wie 2, anderer Seed

Eine vierte Probe mit neuer Vorlage nur, wenn Betonung das Hauptproblem bleibt. Drei Proben zeigen eine Richtung, keinen Beweis.
Vorgeschlagen ist ein getrennter Hörprobenmodus: eigene Freigabe, Ausgabe nur in einen Testordner, nie nach `projects/<name>/voice`.

## 9. Alternativen

Nur wenn Qwen in diesem Vergleich durchfällt.
- **Chatterbox:** Code liegt in `mlx-audio` (gemessen), das Modell nicht. Deutsch, Klonqualität, Emotion und Lizenz sind ungeprüft.
- **Piper:** liegt mit deutschen Stimmen auf der T7 (gemessen). Nicht Armans Stimme, nur Notlösung.
