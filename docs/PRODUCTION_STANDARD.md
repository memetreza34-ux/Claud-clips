# Produktionsstandard

Stand 2026-12-31. **Einzige verbindliche Quelle für neue Clips.** Steht woanders etwas anderes, gilt diese Datei.
Aufbau des Codes: [ARCHITECTURE.md](ARCHITECTURE.md). Bekannte Mängel: [QUALITY_ISSUES.md](QUALITY_ISSUES.md).

## 0. Produktionssperre

**Status: AKTIV** (Qualitätsprojekt, Phasen 01–19, siehe [QUALITY_ROADMAP.md](QUALITY_ROADMAP.md))

Solange hier AKTIV steht:
- kein neuer Clip, kein Video-Render (auch kein Draft, keine Vorschau, kein Blender-Render)
- keine neue Sprachaufnahme
- keine Standbilder, außer sie werden einzeln ausdrücklich angefordert
- keine Subagenten, keine externen oder kostenpflichtigen Dienste
- nur die freigegebene Phase bearbeiten

**Dauerhaft erlaubt, ohne Freigabe** (Arman, 2026-12-31): Themen recherchieren, Skripte entwickeln, schreiben, kritisieren und überarbeiten, auch als neues Projekt mit `new_short.py <name> --text`. Dabei entsteht nur Text.
Ein fertiger Text ist noch keine Erlaubnis für Stimme, Bild oder Video. Die gibt nur Arman, je Schritt.

Erlaubt: lesen, Code und Doku der laufenden Phase ändern, Typprüfung, Syntaxprüfung, Unit-Tests, statische Prüfungen.
Einmalige Ausnahme für den Hörvergleich ([PHASE_14B_PLAN.md](PHASE_14B_PLAN.md) 5): nur dieser Text, nur `tts.py --variante`, nur `out/stimme`, je Variante ein Lauf. Eintragen darf sie nur Arman oder jemand auf seine ausdrückliche Ansage.

Hörprobe verbraucht: ac78f08b110f, Arman, 2026-12-30 (zwei Modellstarts, acht Stücke)

Einmalige Ausnahme für sechs entworfene Stimmen ([PHASE_14C_STIMMEN.md](PHASE_14C_STIMMEN.md)), Armans Auftrag vom 2026-12-30: nur derselbe Text, nur `stimmprobe.py`, nur `out/stimmen`, ein Lauf.

Stimmproben verbraucht: ac78f08b110f, Arman, 2026-12-30 (ein Modellstart, 18 Aufnahmen für sechs Stimmen, siehe PHASE_14C_STIMMEN.md 5)

Einmalige Ausnahme für eine siebte Stimme, Armans Auftrag vom 2026-12-30: nur derselbe Text, nur `stimmprobe.py sprechen g`, nur `out/stimmen_g`, ein Lauf, höchstens drei Versuche.

Stimmprobe G verbraucht: ac78f08b110f, Arman, 2026-12-30

Einmalige Ausnahme für den Klontest, Armans Freigabe vom 2026-12-30 („Ja, sprechen“): nur die drei Sätze in `mikrotest/klontest`, nur `klontest.py`, nur `out/klontest`, ein Lauf.

Klontest F verbraucht: d514ecb38aa7, Arman, 2026-12-30

Einmalige Ausnahme für den Sprachtest mit einem ganzen Short, Armans Freigabe vom 2026-12-30: nur der Text von `projects/peigneur`, nur `tts.py` nach `projects/peigneur/voice`, ein Lauf, nur Ton. Ist der Ordner da, ist die Ausnahme verbraucht.

Sprachtest peigneur verbraucht: 0f92e94be9a9, Arman, 2026-12-30 (ein Modellstart, 13 Gruppen, nichts wiederholt)

Einmalige Ausnahme für das Wasser, Armans Auftrag vom 2026-12-30: genau zwei Standbilder in 1080 × 1920 (A ruhiger See, B derselbe See mit flachem Wirbel), nur `mikrotest/wasser/bilder.mjs`, nur `out/wasser`. Liegen beide da, ist die Ausnahme verbraucht.

Wasserbilder verbraucht: A Bild 60, B Bild 390, Arman, 2026-12-30 (je ein Render, nichts wiederholt)

Einmalige Ausnahme für Bild B V2, Armans Freigabe vom 2026-12-30: genau ein Standbild, Bild 390, nur `mikrotest/wasser/bilder.mjs`, nur `out/wasser`.

Bild B V2 verbraucht: Bild 390, Arman, 2026-12-30 (ein Render)

Einmalige Ausnahme für den Wassertest als Video, Armans Freigabe vom 2026-12-30 („Ja, Video rendern“): ein stummes Video, 195 Bilder (6,5 s), nur `mikrotest/wasser/film.tsx`, nur `out/wasser/wasser_bewegung.mp4`, ein Render.

Wassertest verbraucht: 195 Bilder, Arman, 2026-12-30 (ein Render)

Einmalige Ausnahme für den Figurenvergleich, Armans Auftrag vom 2026-12-30: ein stummes A/B-Video mit derselben Handlung vor und nach der Verbesserung, 236 Bilder (7,9 s), nur `mikrotest/figur/film.mjs`, nur `out/figur/bewegung_ab.mp4`. Danach keine isolierten Figurenproben ohne Freigabe.

Figurenvergleich verbraucht: 236 Bilder, Arman, 2026-12-30 (ein Render)

Einmalige Ausnahme für das Licht, Armans Freigabe vom 2026-12-30 („Ja, zwei Bilder“): genau zwei Standbilder, Küche am Tag und Küche nachts mit Lampe, je Bild 225, nur `mikrotest/licht/bilder.mjs`, nur `out/licht`.

Lichtbilder verbraucht: Küche Tag und Küche Nacht, je Bild 225, Arman, 2026-12-30 (je ein Render)

Einmalige Ausnahme für die Hörprobe Ton, Armans Freigabe vom 2026-12-30 („Ja, Hörprobe“): nur Ton, nur die vorhandene Aufnahme `projects/peigneur/voice`, nur `mikrotest/hoerprobe.py`, nur `out/klang`, eine Fassung. Keine neue Sprache, kein Bild.

Hörprobe Ton verbraucht: Arman, 2026-12-30 (`out/klang/peigneur_hoerprobe`, 65,4 s)

Freigabe für einen ganzen Clip, Armans Ansage vom 2026-12-30 („Ja, Peigneur bauen“): Orte, Regieplan, Ton, Standbilder zur Kontrolle und ein Entwurf in halber Größe. Die volle Größe erst, wenn Arman den Entwurf abgenommen hat. Keine neue Sprache, keine Veröffentlichung.

Renderfreigabe verbraucht: peigneur, Arman, 2026-12-30 (Entwurf in halber Größe fertig. Auftrag vom 2026-12-31: kein Render, keine Aufnahme, das Video bleibt, wie es ist)

Auftrag vom 2026-12-31, nur Text: Skriptsystem und Themenwahl überarbeiten, drei Themenkarten, ein gekennzeichnetes Beispielskript. Kein Projekt, keine Stimme, kein Bild.

Begrenzte Produktion für den Bankraub, Armans Auftrag vom 2026-12-31: Text angenommen („im Tresorraum“ statt „im Tresor“), dann eine vollständige Sprachaufnahme mit Stimme F, die nötigen Erweiterungen, Figuren und Orte und **genau vier Kontrollbilder** (Wohnung, Dächer, Tresortür, Tresorraum), nur nach `out/bankraub`. Kein Video, auch kein Entwurf, keine Veröffentlichung.

Sprachtest bankraub verbraucht: 119709c84aa1, Arman, 2026-12-31 (eine Aufnahme, 83,1 s, 309 Wörter)

Kontrollbilder bankraub verbraucht: 2026-12-31. Vier Bilder abgegeben. Gerechnet wurden neun, A dreimal, B bis D je zweimal, weil erst das echte Bild fehlende Schuhe, zu dunkle Gesichter und eine Lampe hinter Roberts Kopf gezeigt hat. Weitere Bilder brauchen eine neue Freigabe.

Freigabe für den ganzen Bankraub-Short, Armans Auftrag vom 2026-12-31: **genau ein vollständiger Entwurfsrender in halber Größe** mit allen Animationen, Untertiteln, Geräuschen und Musik. Dazu höchstens vier einzelne Kontrollbilder bei technischem Bedarf. Keine neue Sprache, keine volle Größe, keine Veröffentlichung.

Renderfreigabe verbraucht: bankraub, Arman, 2026-12-31 (ein voller Entwurf, 2568 Bilder in halber Größe, 22 Minuten; dazu vier Einzelbilder: 1505, 1450, 2180 und 1505 noch einmal nach der Lichtkorrektur)

Aufheben darf die Sperre nur Arman. Dann wird die Statuszeile auf `AUFGEHOBEN (Datum)` gesetzt. Die Abschnitte 1–7 gelten danach weiter.

Einmalige Ausnahme für den Figurenvergleich A/B, Auftrag vom 2027-01-01: höchstens sechs Standbilder, drei Szenen in zwei Varianten, nur `src/videos/bankraub/vergleich.tsx`. Keine Wiederholung.

Figurenvergleich A/B verbraucht: Bild 80, 160 und 254, je A und B, Arman, 2027-01-01 (sechs Renderaufrufe, nichts wiederholt)

Einmalige Ausnahme für Variante C, Auftrag vom 2027-01-01: höchstens drei Kontrollbilder und ein stummer Bewegungstest in halber Auflösung, höchstens 10 Sekunden, nur `src/videos/bewegungstest`. Keine Sprachaufnahme, kein Bankraub-Video.

Variante C verbraucht: Kontrollbilder 92, 180 und 262, ein Bewegungstest (297 Bilder, 9,9 s, 540 × 960, stumm), 2027-01-01 (vier Renderaufrufe, nichts wiederholt)

Einmalige Ausnahme für Variante D, Auftrag vom 2027-01-01: höchstens drei Standbilder, nur `src/videos/variante_d`. Kein Video, keine Sprachaufnahme.

Variante D verbraucht: Bild 92, 180 und 262, 2027-01-01 (drei Renderaufrufe, nichts wiederholt)

Einmalige Ausnahme für Variante E, Auftrag vom 2027-01-01: höchstens drei Standbilder, nur `src/videos/variante_e`. Kein Video, keine Sprachaufnahme.

Variante E verbraucht: Bild 92, 180 und 262, 2027-01-01 (drei Renderaufrufe, nichts wiederholt)

Einmalige Ausnahme für E in Bewegung, Auftrag vom 2027-01-01: genau ein Bewegungstest, höchstens 10 Sekunden, halbe Auflösung, ohne Ton.

Bewegungstest E verbraucht: 297 Bilder, 9,9 s, 540 × 960, stumm, 2027-01-01 (ein Renderaufruf, nichts wiederholt)

Einmalige Ausnahme für den 3D-Techniktest, Auftrag vom 2027-01-02: sechs Bildpaare, höchstens zwölf Bildberechnungen, halbe Auflösung, nur `studien/koerper3d`. Kein Video, keine Sprachaufnahme, keine Wiederholung.

3D-Techniktest verbraucht: zwölf Bildberechnungen, 540 × 960, 2027-01-02 (keine gescheitert, keine wiederholt)

## 1. Rangfolge der Dokumente

| Rang | Dokument | Rolle |
|---|---|---|
| 1 | Armans direkte Ansage | gilt immer, danach hier nachtragen |
| 2 | diese Datei | Regeln |
| 3 | `AGENTS.md`, `.agents/skills/neuer-clip/` | Bedienung: Befehle, Reihenfolge, Rollen |
| 4 | [THEMEN.md](THEMEN.md) (Thema), [SKRIPT_HANDBUCH.md](SKRIPT_HANDBUCH.md) (Skript, Humor, Szenen), `docs/WAL_REZEPT.md` (Bild) | Handwerk, aktuell |
| – | [QUALITY_STANDARD.md](QUALITY_STANDARD.md) | Maßstab zum Beurteilen, drei Ebenen angenommen, Zahlen nicht bindend |
| 5 | `docs/RICK_REZEPT.md`, `CHECKLIST.md`, `docs/TUTORIAL_ANALYSE*.md` | Beispiel, Lernarchiv und Quellen, **nicht bindend** |
| – | `IDEAS.md` | Themenliste mit Urteilen, nach THEMEN.md geführt |
| – | `projects/<clip>/*.md` | Geschichte des jeweiligen Clips, **nie als Vorlage** |

## 2. Technik

- Remotion + React + TypeScript + three.js. Das Endbild kommt **direkt aus three.js** (`scripts/render_short.py`).
- Die Blender-Strecke (`make_clip.py ... look`, `final --blender`, `scripts/blender/`) ist **experimentell und kein Standard**.
- Neue Clips nutzen `src/lib/` (`CodeShort`, `room`, `timing`). Ausgangspunkt für den Look: siehe ARCHITECTURE.md, Abschnitt 4.
- Gearbeitet wird in `~/claud-clips-work/Claud-clips`, fertige Ergebnisse gehen mit `scripts/to_t7.py` auf die T7.

## 3. Erlaubte Assets

| Erlaubt | Verboten |
|---|---|
| Geometrie und Texturen aus Code, gezeichnete 2D-Figuren (`Pen`, `toon.ts`) | KI-generierte Bilder und Videos |
| CC0-Modelle und -Texturen: Kenney, Poly Haven (Lizenzdatei daneben legen) | KI-Restyle über eigene Renders (Lockerung vom 2026-12-20 ist für dieses Projekt aufgehoben) |
| eigene Aufnahme als Stimmvorlage, CC0-Geräusche, programmierte Musik | Ricks Figuren, Bilder, Geschichten; kostenpflichtige Dienste |

## 4. Ablauf (Schritte 1 bis 4 immer, ab Schritt 5 nur mit Freigabe)

1. Thema: aus dem Vorrat in `IDEAS.md` nach [THEMEN.md](THEMEN.md), höchstens drei Karten. Arman wählt.
2. `python3 scripts/new_short.py <name> --text --title "..."` legt nur das Skript an. Nach der Freigabe des Clips dasselbe ohne `--text`, das Skript bleibt. Vorlagen: `projects/_template` (Short), `projects/_template_long`.
3. `SCRIPT.md` nach [SKRIPT_HANDBUCH.md](SKRIPT_HANDBUCH.md) Abschnitt 1: Recherche, Kern, fünf Einstiege, Text, **getrennter Redakteur**, mindestens eine echte Überarbeitung.
   Erst dann liest Arman den reinen Text (`--lesen`) und **gibt ihn frei**. Szenen und Welt entstehen danach. Fakten gegen eine Hauptquelle prüfen.
   Eine Freigabe des Textes sagt nichts über den fertigen Film.
4. `scripts/script_check.py`: **FAIL** blockiert, **WARN** ansehen, **REVIEW** beurteilt ein Mensch. Vor der Stimme `--vor-stimme`:
   offene Fakten, offene Redaktion, fehlende Szenen, fehlende oder veraltete Freigabe und die Produktionssperre sind dann FAIL. `tts.py` prüft das
   bei jedem Aufruf selbst. **Kein FAIL ist kein Beweis für ein gutes Skript.** Die Freigabe gilt nur für genau den Text, dem Arman zugestimmt hat, samt wirksamer Aussprache (`Freigabe-Text:`), und wird nie
   ohne sein Ja eingetragen. Alte Projekte: dieselben zwei Zeilen in `projects/<name>/FREIGABE.txt`. Ein freigegebenes Skript wird nicht für eine WARN umgeschrieben.
5. Sprachregie ausfüllen ([STIMME.md](STIMME.md)). Hörproben, Arman gibt die Stimme frei, dann `tts.py` und immer direkt danach `words.py`.
6. Handlung, Kamera und Schnitt planen (`shots.json`, [REGIE.md](REGIE.md)), Licht wählen ([LICHT.md](LICHT.md)), Code prüfen (`code_check.py`), ein Standbild pro Einstellung.
7. Ton (`mix_audio.py`), Draft, Arman schaut, Final mit QA. Befehle und Grenzen: [RENDERN.md](RENDERN.md).
8. Auf die T7 schieben. Lehre in `CHECKLIST.md`, neue **Regel** hierher.

## 5. Stimme

- Deutsch, **Stimme F** (Armans Wahl vom 2026-12-30, erfundene KI-Stimme): Qwen3-TTS lokal, Vorlage `voice-ref/stimme-f.wav` + `.txt`. Die alte Stimme (`meine-stimme`) wird nicht mehr benutzt.
- **Die Zeile `Format:` in SCRIPT.md muss „Deutsch“ nennen.** Ohne eindeutige Sprache startet kein Modell. „Englisch“ (Kokoro, fremde Stimme) und Piper nur auf Armans ausdrücklichen Wunsch.
- Sprechgruppen und Pausen stehen in der Tabelle `## Sprachregie`, nie im Sprechertext. Sie richten sich nach dem Inhalt, nicht nach Kameraschnitten. Richtwert 2 bis 4 Zeilen je Gruppe, sonst kann die Tonhöhe springen.
- Zeitmarken gelten nur mit passendem Siegel. Meldet ein Werkzeug „veraltet“ oder „gehört nicht zu dieser Aufnahme“, wird das behoben, nicht umgangen. Bedienung: [STIMME.md](STIMME.md).
- Tempo: 230 Wörter/min ohne geplante Pausen, höchstens 1,25-fach beschleunigt. `tts.py` macht das nach dem Sprechen, die Tonhöhe bleibt. Pausen innen höchstens 0,14 s. Länger nur, wo Pointe oder Spannung es brauchen: in der Sprachregie eintragen. (Alte Clips: 2,9–3,7 Wörter/s.)
- Warnt `tts.py` vor einem Tonhöhensprung, wird die Gruppe angehört, bevor es weitergeht.

## 6. Formate

| | Short | Langvideo |
|---|---|---|
| Bild | 1080x1920, 30 fps | 1920x1080, 30 fps |
| Länge | meist 45–75 s, bis 90 s, wenn der Inhalt es braucht. Keine feste Grenze, darüber oder darunter entscheidet Arman beim Lesen | 6–12 min |
| Untertitel ([UNTERTITEL.md](UNTERTITEL.md)) | 1 bis 3 Wörter, Mitte bei 77,5 % der Höhe | Zeile bis 7 Wörter, Mitte bei 89 % der Höhe |
| Orte | Richtwert 2–4 dichte Orte, der Inhalt entscheidet | Orte über Kapitel wiederverwenden |

Lautheit: −15 LUFS, Spitze höchstens −1,2 dBTP (`mix_audio.py`). Neue Clips bekommen das Feld `klang` ([KLANG.md](KLANG.md)).

## 7. Technische Mindestanforderungen

- `npm test` ist grün, `npx tsc --noEmit -p .` ohne Fehler.
- `code_check.py` ohne FAIL. NOT_CHECKED heißt: selbst ansehen. Auch ein PASS ist keine Qualitätsfreigabe (Q-14).
- Wortmarken nur mit `beat(einstellung, wort)`, nicht über den ganzen Clip zählen (Q-34).
- Wichtiges liegt innerhalb der Sicherheitszone (`scripts/safezone.py`).
- Animierte Canvas-Flächen nur über `LiveCanvas`.
- Den fertigen Film ansehen, nicht nur Standbilder.

## 8. Bewusst offen

Diese Punkte widersprechen sich in den Quellen. Sie werden in der genannten Phase entschieden, nicht nebenbei:

| Frage | Quelle A | Quelle B | Phase |
|---|---|---|---|
| Kamera im selben Ort | eine Einstellung pro Satz (`WAL_REZEPT` 1) | eine durchgehende Fahrt (`RICK_REZEPT` 5, `TUTORIAL_ANALYSE_2` 3) | entschieden: nach Handlung, ohne Vorgabe ([REGIE.md](REGIE.md)) |
| Arme | gezeichnete Posen (`WAL_REZEPT` 2) | 3D-Arme (`lib/limbs.ts`, `toastrick/puppet.ts`) | 07, 08 |
| Dunst und Korn | keine (`WAL_REZEPT` 4) | ja (`TUTORIAL_ANALYSE`, Politur) | Standard ohne beides, Dunst planbar ([LICHT.md](LICHT.md)); am Bild offen, 10b |
| Sättigung | Wal-Niveau, 41 (`WAL_REZEPT`) | Referenz hell 26–38 (`look_ref.json`) | 10; Orientierung in `QUALITY_STANDARD.md` 4 (andere Messskala) |
