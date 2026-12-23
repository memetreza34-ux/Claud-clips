# Architektur

Stand 2026-12-22, Commit-Basis `c1ab5e4`. Regeln: [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md). Mängel `Q-xx`: [QUALITY_ISSUES.md](QUALITY_ISSUES.md).

## 1. Datenfluss

```
SCRIPT.md ──tts.py──> voice/neu ──words.py──> voice.wav, lines.json, words.json, takes.json (Siegel, siehe STIMME.md)
                                  │                          │
             new_short.py --shots └──> shots.json ───────────┤
                                                             v
   src/lib/regie.ts (neu) | timing.ts (alt) ──> src/videos/<clip>/ ──> CodeShort ──> Remotion ──> MP4
mix_audio.py: voice + shots.json (mood, ambience) + cues.json ──> mix.wav ──┘             └─> repair_frames, short_qa
```

Einstellungen für Render und QA liest `scripts/export_shots.mjs` aus dem Clip-Code (`PSHOTS`). Welches Wort zu welcher Einstellung gehört,
steht in `src/lib/timing.ts`, gespiegelt in `scripts/shot_timing.py`; die Tests vergleichen beide.

**Neue Clips** (`"fassung": 2`, [REGIE.md](REGIE.md)): `regie.ts` rechnet Ereignisse, Einstellungen, Blenden, Töne und Länge. Python rechnet nichts nach, `mix_audio.py` und `code_check.py`
lesen das Ergebnis von `export_shots.mjs`. `kamera.ts` macht aus dem Plan die Kamera, `schnitt.ts` bestimmt, was wann zu sehen ist, `bildfeld.ts` und `kamera_pruefen.mjs` rechnen Motive ins Bild.
Einstellungen im selben Ort ohne Blende teilen sich Bühne und Zeichenfläche (Q-16).

Ob Ton und Zeiten zusammengehören, entscheidet nur `scripts/aufnahme.py`; alle Werkzeuge fragen dort nach. Sprachaufbau: [STIMME.md](STIMME.md).

## 2. Schichten

| Schicht | Ort | Aufgabe |
|---|---|---|
| Render-Kern | `src/videos/pigeon/` (`ink`, `lensblur`, `grade`, `shade`, `cardshade`, `cast`, `build`, `paint`, `toon`, `lights`, `props`, `ptex`) | Tintenlinien, Unschärfe, Farbkurve, Zwei-Ton-Licht, Figuren |
| Gemeinsame Engine | `src/lib/` | `CodeShort` (Komposition, Effektkette), `room` (Orte, Kamera, Licht), `flight` (Fahrten), `timing`, `Captions`, `lamps`, `dress`, `limbs`, `atmos`, `pool`, `whip` |
| Set-Bibliothek | `src/sets/` | 5 Orte (labor, bruecke, kueche, schwimmbad, buehne), gesteuert über `shots.json` |
| Clips | `src/videos/<clip>/` | Orte, Einstellungen, Komposition |

**Der Render-Kern liegt aus historischen Gründen im Ordner des Tauben-Clips.** `src/lib` und `src/sets` importieren ihn in 14 Dateien.
`src/videos/pigeon/` darf deshalb nie als „alter Clip“ gelöscht oder nebenbei geändert werden.

Effektkette in `CodeShort`: Tinte → Dunst → Unschärfe → Whip → Bloom → Tonemapping → Farbkurve → Lichtpool → Sättigung → Vignette → Korn.

## 3. Status der Verzeichnisse

| Verzeichnis | Status | Hinweis |
|---|---|---|
| `src/lib`, `src/sets`, Render-Kern in `pigeon` | **produktiv** | Basis neuer Clips |
| `rattenwal` | **in Arbeit** | Umbau auf Wal-Bauweise, lokal ungesicherte Änderungen |
| `whalefull` | **Look-Referenz** | fertig, eigene Kopie der Engine; `toastprobe` und `toastrick` importieren `whalefull/kitchen` |
| `rattenschwanz`, `toastrick` | fertig, gemeinsame Engine | `toastrick/puppet.ts` und `toastprobe/toast.ts` werden von späteren Clips importiert |
| `gestank`, `ratten`, `millenium` | fertig, gemeinsame Engine | Orte pro Clip gebaut |
| `toast`, `toastlang`, `gertie` | Bibliotheks-Clips, Blender-Strecke | Experiment |
| `kprobe`, `looktest`, `bibtest`, `toastprobe` | Proben | keine Vorlage |
| `whalecode` | historisch | Vorstufe von `whalefull`, `room.ts` fast gleich |
| `whale` | historisch (KI-Standbilder) | **`whale/draw.ts`, `timing.ts`, `Captions.tsx` werden von `whalefull` gebraucht** |
| `bats`, `bats3d`, `batsp` | historisch | hängen untereinander zusammen; `whale` importiert `batsp/kit` |
| `bridge` | historisch (Vorlage des Submoduls) | 8 von 12 Kern-Dateien identisch mit `pigeon` |
| `vendor/claude-animated-shorts` | Fremdcode (MIT) | Referenzmessungen; `mix_audio.py` nutzt dessen Audio-Bausteine |

„Historisch“ heißt: bleibt lauffähig, wird nicht gelöscht, dient nicht als Vorlage.

Mehrfach vorhanden: `room.ts` fünfmal (`lib`, `pigeon`, `whalecode`, `whalefull`, sowie `bats3d/broom.ts`), Untertitel viermal,
Render-Kern zweimal (`bridge`, `pigeon`), Audio-Mischung viermal (`mix_audio`, `pigeon_mix`, `bats_audio`, `whale_audio`),
`rattenschwanz` und `rattenwal` (dieselben vier Orte).

## 4. WhaleFullShort oder gemeinsame Engine?

| Bereich | `whalefull` | `src/lib` | Vorteil |
|---|---|---|---|
| Effektkette | Tinte, Unschärfe, Bloom, Ton, Farbe, Sättigung, Vignette | dieselbe plus Dunst, Whip, Lichtpool, Korn | lib |
| Farbe | Kurve fest auf `day`, Sättigung +0,12, Materialfaktor ×1,1 | Kurve je Licht, Innenräume dunkler, Sättigung +0,08 | **Wal** (kräftiger) |
| Licht WARM, Schatten | `[.30 .27 .48]`, heller | `[.21 .20 .42]`, innen `[.10 .075 .13]` | **Wal** (lesbarer) |
| Sonne | frei, Voreinstellung je Licht | `seedSun` begrenzt auf ±105° | Wal freier, lib bequemer |
| Schatten | 2048, fester Radius 7 m | 3072, Radius 7–36 m nach Abstand | lib (große Orte) |
| Himmel, Nebel | pro Ort von Hand | `addSkyDome`, `setFog` | lib |
| Lampen | keine Punktlichter | `lamps.ts`, `uLampK` | lib |
| Kamera | Bild wie geplant, Zoom höchstens 6 % | automatische Drehung (`direct`), Punch 14 % | **Wal** (planbar) |
| Schnittmittel | Gleiten, Kurve | dazu `cut`, `whip`, Fokuspunkt, `flight` | lib |
| Figuren | gezeichnete Arme, Seitenansicht nur von Hand (`parking`, `truck`), Kopf wippt im Leerlauf | dazu `personSide`, Höhe, Spiegeln, bessere Lidschläge, `charLook` | lib, Leerlauf besser im Wal |
| Leerlauf | Atmen 1,2 %, Wiegen 0,02 rad, Kopf ±2° | 0,4 %, 0,006 rad, Kopf 0 | **Wal** (lebendiger) |
| Format | fest 1080x1920, feste Tonspur | jedes Format, Requisiten je Clip, Plates | lib |
| Wiederverwendung | Shot-Tabelle fest importiert | Tabelle als Parameter | lib |
| Tempo | ein Canvas je Einstellung, Ort wird je Einstellung neu gebaut | gleich, dazu mehr Durchgänge | etwa gleich, nicht gemessen |

**Empfehlung:** `src/lib` ist die technische Basis, `whalefull` ist das Look-Ziel. `whalefull` selbst weiterzubauen wäre ein Rückschritt.
Der Wal-Look hängt an wenigen Zahlen (Licht, Farbe, Leerlauf, Kamera) und lässt sich als Profil übernehmen.

**Umgesetzt in 10a:** Licht, Farbe und Nachbearbeitung des Wals sind ein Profil in `src/lib/look.ts` ([LICHT.md](LICHT.md)). Am Bild ungeprüft. Leerlauf gehört zu 08.

**Der alte Schalter `wal` in `CodeShort` leistet das nicht.** Er bleibt nur für alte Clips. Er ändert nur die Nachbearbeitung: Sättigung +0,32 statt +0,12, Belichtung 1,3 statt 1,0.
Lichtwerte, Innenraum-Abdunklung, Punch, `direct` und Leerlauf bleiben die der neuen Engine. Er gleicht dunkles Licht also mit Farbe aus (Q-05).

Was `whalefull` hat und der Engine fehlt (beim Weiterbau verloren gegangen): die hellen Lichtwerte, das Zoom-Limit von 6 %, der lebendige Leerlauf
und Bildausschnitte, die genau so ankommen wie geplant. Blitz und Orange-Schein beim Knall sind schon übernommen (`flashes`, `glowAt`).
Bewusst ersetzt wurde der alte Ruck (`kicks`), weil er flackerte.

## 5. Geplante Umbauten (nicht in Phase 01)

| Schritt | Phase | Risiko |
|---|---|---|
| Look-Profil in `src/lib`, Wal-Werte als erstes Profil: Licht und Farbe erledigt (10a), Leerlauf offen | 08 | mittel, alte Clips behalten ihr Verhalten |
| Sonne ohne 105°-Grenze: im Plan erledigt (10a), drei Orte der Bibliothek offen | 10b | niedrig |
| Orte pro Clip nur einmal bauen (Q-16): neue Clips im selben Ort erledigt, Rückkehr nach einem Ortswechsel offen | 17 | hoch |
| Render-Kern aus `pigeon/` nach `src/engine/` mit Weiterleitungen | 19 | mittel, rein mechanisch |
| `toastrick/puppet.ts` und `toastprobe/toast.ts` nach `src/lib` | 07/19 | niedrig |
