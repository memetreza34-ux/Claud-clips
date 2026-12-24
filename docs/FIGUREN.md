# Spielende Figuren

Stand Phase 07 + 08 (2026-12-23), REVIEW_REQUIRED. Drei Standbilder und ein Bewegungstest in der Küche. **Als visuelle Arbeitsgrundlage angenommen** (`252a637`). Gehen, Übergeben und zwei Figuren sind im Pokal-Test einmal gerendert, siehe [Phase 12](PHASE_12_PLAN.md).
Code: `src/lib/figur.ts` (Gelenke, Zeichnung), `src/lib/spiel.ts` (Raum, Griff, Blick), `src/sets/requisiten.ts` (Dinge). Alte Clips laufen unverändert.

## 1. Befund an den Bildern

Verglichen: zehn vorhandene Referenzbilder, das Wal-Video, unsere drei Bilder aus 10a. Aus Standbildern folgt nichts über Bewegung.

| Frage | Referenz | Wal-Video | 10a-Bilder |
|---|---|---|---|
| Körper | Kopf gedreht und versetzt, Beuge aus der Hüfte, Knie gebeugt | meist aufrecht, frontal | aufrecht, symmetrisch |
| Hände | liegen am Ding, ein Arm vor dem Rumpf | oft neben dem Ding | hinter dem Tisch, Tasse unbenutzt |
| Blick | zum Ding, Lider arbeiten mit | teils zur Kamera | zur Kamera |
| Ausschnitt | Figur neben oder hinter Möbeln, Raum über Eck | klare Vordergründe | Mitte, frontale Totale |
| Farbe | ein bis zwei Farbfamilien, ein Akzent | ruhig | zu viele kräftige Farben |

Die Körpermaße passten schon. Der Abstand kam von Haltung und Handlung, nicht von Proportionen.

## 2. Was die Engine konnte

| Fähigkeit | Vorher | Jetzt |
|---|---|---|
| Seitenansicht | nur zum Laufen, in Orten nie im Stand | `dreh` stufenlos |
| Kopf neigen | nur Leerlauf ±2° | drehen, nicken, neigen, vorschieben |
| Oberkörper neigen | im Code, vom Plan nicht erreichbar | `beuge`, `rund`, `schulter`, `becken` |
| Arme | 12 feste Posen | jede Hand frei, Ellbogen wird gerechnet |
| Greifen | Ding auf die Hand gemalt | Handfläche dahinter, Finger davor |
| Blick | drei Stufen, nur waagrecht | zu einem Punkt im Raum |
| Gesicht | 14 feste | Lider, Brauen, Mund einzeln, acht fertige `miene` |
| Dinge | fest im Ort verbaut | stehen, gehalten, zerbrochen |

3D-Arme (`limbs.ts`) bleiben unbenutzt: Gezeichnete Arme passen zur gezeichneten Figur. Blender ist nicht nötig.

## 3. Im Plan

Braucht `"fassung": 2` und `"look"`. Winkel in Grad, minus = Bild-links. Zeichenmaße: Boden y = 975, Mitte x = 300.

```json
"requisiten": [{ "was": "tasse", "bei": [-0.6, 0.79, -0.62] }],
"cast": [{ "who": "hausherr", "at": "tisch_rechts", "haltung": {
  "dreh": -48, "beuge": -20, "becken": [20, 12],
  "kopf": { "dreh": -46, "nick": 16 }, "blick": { "an": "tasse.rand" }, "miene": "vorfreude",
  "links": { "an": "tasse.henkel", "griff": "henkel", "finger": 180, "hinten": true } },
  "on": [{ "word": "@bricht", "haltung": { "miene": "schreck", "beuge": 7 }, "dauer": 5 }] }]
```

- `links` und `rechts` meinen die Bildseite. `an` = Punkt im Raum, `zu` = Zeichenmaß.
- `griff`: `locker`, `flach`, `offen`, `henkel`, `spitz`, `zeig` (Arm und Finger richten sich auf `an`). `hinten: true` für den abgewandten Arm.
- Ein Wechsel ersetzt ganze Felder: Wer `kopf` nennt, nennt ihn vollständig.
- `dauer`: ganze Bilder ab 1, sonst 7. Sofort wechseln: 1. Fällt ein Wechsel in einen laufenden, geht es vom Zwischenstand weiter, ohne Sprung.
- Gehaltenes Ding: `"hand": "hausherr.links"` statt `bei`. Es verschwindet mit seiner Figur. Austausch bei einem Ereignis: `bis` am alten, `ab` am neuen Ding.
- `requisiten` und `haltung` ohne `look` werden abgewiesen. Tippfehler, unbekannte Dinge und fehlende Hände melden sich beim Laden.

### Gehen, Tragen, Übergeben

```json
"requisiten": [{ "was": "pokal", "traegt": "moderator", "schwer": 0.8, "weg": [
  { "ab": "@nimmt", "traegt": "gewinner", "dauer": 14 },
  { "ab": "@senkt", "bei": [-0.27, 0.6, -1.12], "dauer": 24 }] }],
"cast": [{ "who": "moderator", "on": [{ "word": "@kommt", "walk": "vor_pult" }] }]
```

- `walk` geht mit echten Schritten. Ohne `dur` ergibt sich die Dauer aus Bein, Strecke und Last. Zu kurze `dur` wird abgewiesen.
- `weg`: Stationen eines Dings, je `bei` (mit `dreh`) oder `traegt`, dazu `dauer`, `kurve`, `bogen`. Der Besitz wechselt mit dem Beginn der Station.
- `trage` in der Haltung sagt, wo die Figur Dinge hält: `{ "zu": [rechts, unten], "vor": Meter, "kipp": Grad }` ab Brust.
- Hände greifen nicht von selbst: `"links": { "an": "pokal.griff_l", "griff": "henkel" }`.
- `schwer` 0 bis 1: Träger lehnt sich zurück, geht in die Knie und macht kürzere, langsamere Schritte.
- Ziele für `blick` und Hände: Dinge, Raumpunkte, `wer.kopf`, `wer.brust`, `wer.fuss`.
- Hängende Hand: `zu` etwa y 742. Aufrecht stehen: `becken` etwa [0, -18].

Vor jedem Render: `node scripts/bewegungsbogen.mjs <shots.json> out/bogen.svg` ansehen.

## 4. Regeln

1. Zuerst die Handlung, dann die Pose. Mindestens eine Hand hat eine Aufgabe.
2. Kopf und Augen zeigen auf das, worum es geht.
3. Reaktion mit Gesicht **und** Körper: zurückweichen, Schultern hängen lassen.
4. Kein Zappeln. Eine Haltung darf stehen.
5. Die Tasse ist die einzige blaue Fläche. Der Held bekommt die Farbe, der Raum nicht.

## 5. Grenzen

- Drei Figuren (`hausherr`, `moderator`, `gewinner`). Die beiden im Anzug (`hemd`, `tie`, `tuch`, `frisur`) sind im Pokal-Test gerendert, von Arman noch nicht angenommen. Hut und Brille fehlen.
- Bewegung ist an einem Test gesehen (`mikrotest/`), nicht an einer Folge.
- Gehen passt quer und schräg zur Kamera, nicht direkt auf sie zu.
- Reicht ein Arm nicht bis zum Ding, wird er gestreckt gezeichnet. `gelenke().zug` über 1 zeigt es, gemeldet wird es noch nicht.
- Kaffee und Scherben sind gerechnete Bahnen, keine Simulation. Strahl und Spritzer werfen keinen Schatten.
- `bahn`, `tu` und `straenge` sind Funktionen und gehen nur in Plänen aus Code, nicht in `shots.json`.
