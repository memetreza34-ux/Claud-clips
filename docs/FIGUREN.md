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

- Drei Figuren (`hausherr`, `moderator`, `gewinner`). Die beiden im Anzug (`hemd`, `tie`, `tuch`, `frisur`) sind im Pokal-Test gerendert, von Arman noch nicht angenommen. Hut und Brille fehlen. Für Lake Peigneur dazu: Schutzhelm (`helm`), Helmlampe (`helmlampe`), Latzhose mit festen Schuhen (`latz`), an Standbildern gesehen.
- Bewegung ist an einem Test gesehen (`mikrotest/`), nicht an einer Folge.
- Gehen passt quer und schräg zur Kamera, nicht direkt auf sie zu.
- Reicht ein Arm nicht bis zum Ding, wird er gestreckt gezeichnet. `gelenke().zug` über 1 zeigt es, gemeldet wird es noch nicht.
- Kaffee und Scherben sind gerechnete Bahnen, keine Simulation. Strahl und Spritzer werfen keinen Schatten.
- `bahn`, `tu` und `straenge` sind Funktionen und gehen nur in Plänen aus Code, nicht in `shots.json`.

## 6. Natürliche Bewegung (2026-12-30, REVIEW_REQUIRED)

Einschalten oben im Plan: `"bewegung": "natuerlich"`. Für neue Clips empfohlen. Ohne das Feld bleibt alles wie bisher, alte Clips ändern sich nicht. Code: `src/lib/schauspiel.ts` (Formeln), `src/lib/spiel.ts` (Anwendung), `tests/schauspiel.test.mjs` (12 Tests).

| Was | Verhalten |
|---|---|
| Reihenfolge | Reaktion: Augen, Kopf, Rumpf, Becken, Hand. Kraft: Becken, Rumpf, Hand, Kopf. Ändert sich am selben Ereignis der `blick`, gilt Reaktion |
| Ausholen | nur bei großen, gewollten Bewegungen ab 9 Bildern. Ein Reflex holt nie aus |
| Nachschwingen | gedämpft, höchstens 9 % über das Ziel, nach etwa einer Sekunde still |
| Kontakte | Hand am Ding und Fuß am Boden federn nie. Zugreifen bleibt auf das Bild genau |
| Füße | wechseln mit echten Schritten, einer nach dem anderen |
| Gewicht | Standbein wechselt alle 3 bis 5 Sekunden, Schwerpunkt bleibt über den Füßen |
| Gesicht | Brauen und Lider zuerst, Mund danach. Blinzeln, auch beim großen Umwenden, nie im Schreck |
| Stillstand | `"still": true` am Wechsel: Danach ruht alles, auch der Atem |

Je Wechsel möglich: `"fuehrt": "blick"` oder `"kraft"`, `"hol": 0` bis `1`, `"still": true`. Eine `kurve` im Plan schaltet die Schicht für diesen Wechsel ab.

**A/B-Vergleich** (`out/figur/bewegung_ab.mp4`, nur lokal, 7,9 s, stumm; Bogen: `mikrotest/figur/vergleich.jpg`). Derselbe Plan, nur die Schicht an oder aus:

| Gerechnet | vorher | nachher |
|---|---|---|
| Fuß rutscht im Stand | bis 15,6 mm je Bild | 0 |
| Ellbogen springt | bis 219 Zeichenmaße je Bild | bis 90, bei der schnellen Schreckhand |
| Hand am Henkel | 0 mm daneben | 0 mm daneben |
| Blinzeln | nie | ja |

**Offen:**
- Beurteilt an Einzelbildern und Zahlen, nicht am laufenden Film. Ob es natürlich wirkt, entscheidet Arman.
- Beim Greifen läuft der Unterarm kurz hinter der Tischkante, in beiden Fassungen. Im Plan die Hand mit `bogen` über die Kante führen.
- Die weiche Ellbogenbewegung verkürzt den Arm für wenige Bilder. Das liest sich wie eine Drehung zur Kamera.
- Gehen bekam nur nachziehende Arme und ein kurzes Ausschwingen am Ende. Das ist gerechnet, nicht gerendert.
- Kein Sprechmund. Lake Peigneur braucht keinen, dort spricht nur der Erzähler.
- Vorbild war der Gedanke von Federn je Körperteil aus `shorts-studio-skills` (MIT). Es wurde kein Code übernommen.

## 7. Sitzen, Körperbau, Kleidung (2026-12-31, REVIEW_REQUIRED)

- **Sitzen:** `"sitz": 1` an einer Marke mit Sitzfläche (`sitz` in Metern, siehe `LIBRARY.md`). Aufstehen ist `"sitz": 0` in `on`: Die Füße bleiben stehen, der Körper beugt sich vor und wandert darüber. Hände werden weiter in Zeichenmaßen angegeben, sitzend also rund 100 bis 150 tiefer als im Stehen.
- **Körperbau:** `statur` {breit, bauch, rumpf, kopf [b, h]} im Eintrag unter `people`.
- **Kleidung:** `schnitt` strickjacke, uniform, trench, pullover (brauchen `hemd`), `haar` scheitel, lang, locken, `koteletten`, `hut` bobby, wollmuetze, `bart` schmal, voll, `brille`, `kopfhoerer`, `handschuh`, `decke`, `pantoffeln`, `leben` {wange, nase}. Beispiele: `projects/bankraub/figuren.json`.
- **Mienen neu:** lauscht, fragt, skeptisch, friert, peinlich.
- **`"raumfest": true`** im Plan: Fährt die Kamera herum, drehen sich die Figuren mit dem Raum.
- **Licht in dunklen Räumen:** `licht.figur` {hell 0,85 bis 0,95, lampen 1}. Mit den Standardwerten waren Uniformen und dunkle Haut kaum lesbar.
- **Reihenfolge vor jedem Bild:** `figurenblatt.mjs`, dann `skizze.mjs`, dann erst rendern.

Grenzen: kein Blick steiler als 38 Grad auf Figuren, keine Sprechbewegung, der Rumpf bleibt eine Fläche. Rückenansicht und Werkzeugspitze: Abschnitte 8 und 10.

## 8. Richtung: dieselbe Figur aus jeder Kamera (2027-01-01, REVIEW_REQUIRED)

`"richtung"` in `cast` und in `on`: wohin der Körper **im Raum** zeigt. Grad (0 = +z, 90 = +x), Punkt, Marke, Ding, Figur oder `"ort.schloss"`.
- Haltungen schreibt man immer so, als sähe man die Figur von vorn. Die Engine dreht sie, auch nach hinten und über Schnitte hinweg.
- Umdrehen in `on` macht echte Schritte, höchstens 60° je Schritt.
- `hand.weit` schiebt eine freie Hand nach vorn, `fuesse[].schritt` einen Fuß vor oder zurück, `neige` beugt vor, `schub` schiebt das Becken.
- Ansehen: `node scripts/rundum.mjs <shots.json> <ziel.svg> [figur[:s]|alle]` zeigt acht Richtungen, `:s` sitzend.
- Ohne `richtung` bleibt alles wie früher.

Grenzen: Hände und gehaltene Dinge sind Flächen zur Kamera. Im Profil ist nur ein Auge zu sehen, Mienen lesen sich schwächer als halb von vorn.

## 9. Reaktionen (2027-01-01, REVIEW_REQUIRED)

Statt jeder Pose schreibt man die Absicht. Daraus werden gewöhnliche Haltungswechsel, vor dem Render einsehbar.

```json
"people": {"wachtmeister": {"wesen": "nervoes"}},
"reaktionen": [{"reaktion": "erschrickt", "wer": "wachtmeister", "ab": "@entdeckt", "ziel": "ort.loch", "staerke": 1.1, "danach": "kommissar.kopf",
  "dann": [{"reaktion": "begreift", "wer": "kommissar", "nach": 6, "ziel": "ort.loch"}]}]
```

- **Sechs Bausteine:** `horcht`, `erschrickt`, `begreift`, `zweifelt`, `gibt_nach`, `schaut_mit` (folgt dem Blick von `ueber`).
- **Wesen:** `ausgeglichen`, `nervoes`, `gelassen`, `steif`, `lebhaft`, `behaebig` oder eigene Werte {tempo, ausdruck, spannung, zuerst}. `zuerst` sagt, ob Augen oder Körper beginnen. Bei Schreck beginnt immer der Körper.
- Abhängig von Wesen, Ausgangspose, gehaltenem Ding, Ziel und davon, wie oft die Figur schon so reagiert hat. Kein Zufall: gleicher Plan, gleiches Bild.
- `staerke` 0,2 bis 1,5, `halten` = bewusst innehalten, `nach` = Bilder Verzögerung, `dann` = Kette.
- Zwei Figuren mit demselben Baustein in 1,5 Sekunden: Hinweis. Wer nicht reagiert, ist oft der Witz.
- Ein Baustein ist ein Anfang. Die eine Geste, die nur diese Figur macht (Hand an die Stirn), steht weiter von Hand in `on`.

## 10. Werkzeugspitze und Kontakt (2027-01-01, REVIEW_REQUIRED)

`"rechts": {"an": "ort.schloss", "mit": "schluesselbund.bart"}`: Die **Spitze** trifft das Ziel, die Hand weicht um den Hebel aus.
Punkte am Ding stehen in `REQUISITEN`, feste Punkte am Ort in `PlaceDef.punkte`. Vorhanden: Stift `spitze`, Schlüssel `bart`, Hörer `ohr` und `mund`, Schaufel `blatt`, Tasse `rand` und `henkel`, Funkgerät `mikro`. Hammer und Hebel gibt es noch nicht; wer sie baut, gibt ihnen `kopf` oder `griff`.
Jede Hand mit `mit` wird von selbst geprüft, auch ohne `handlungen`. Hält eine Hand ein Werkzeug, greift ans Ziel und nennt kein `mit`, steht dort **UNGEPRÜFT**. In Bankraub v1 und Peigneur war keine einzige Handlung geprüft, obwohl „0 Fehler“ dastand.

### Vereinfachte Zeichnung
`"schlicht": true` unter `people`: ohne Falten, Rippen, Taschen und Wangen, kräftigere Kontur und Brauen, größere Augen, Fäustlinge. Nur zum Vergleich, kein Standard ([VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md)).

## 11. Dinge mit Zustand (2026-12-31, REVIEW_REQUIRED)

Ein Requisit kann sich verändern, ohne dass dafür ein neues gebaut wird: `stand` nennt den Anfang, `lauf` die Änderungen.

```json
{"was": "block_liegt", "stand": {"zu": 0}, "lauf": [{"was": "zu", "ab": "@zuklappt", "auf": 1, "dauer": 7, "kurve": "anlauf"}]}
```

Beispiele: Schrift entsteht unter der Feder, der Block klappt zu, der Handschuh greift. Welche Zustände ein Ding kennt, steht bei ihm in `requisiten_tat.ts`.

## 12. Variante C, Alternative und Bestand (2027-01-01)
Neue Pläne nehmen E (14). Bestehende Pläne mit C bleiben C. Reichweite, Gefühle und Handregeln unten gelten auch für E.

- **Ein Schalter:** `"figuren": "C"` im Plan. Kopf, Frisur, Hände und Körper aus A, größere Augen, klare Brauen, einfache Nase und ruhige Kleidung aus B. Ohne das Feld bleibt alles wie bisher.
- **Reichweite:** Schulter, Rumpf und Becken gehen beim Greifen mit, der Arm wird nie länger. Liegt das Ziel zu weit weg, ist das ein Fehler: Figur näher stellen.
- **Gefühle:** `reaktion`: `ueberrascht`, `erschrickt`, `misstraut`, `konzentriert`, `neugierig`, `verlegen`, `freut_sich`, `aergert_sich`, `fuerchtet_sich`, `erleichtert`. Das Wesen bestimmt Größe, Tempo und Hände (eng, knapp, weit). Ansehen: `node scripts/gefuehle.mjs <shots.json> <ziel.svg>`.
- **Hände:** Freie Hände weichen dem eigenen Gesicht aus (`gesicht: true` erlaubt es). Geste und Halten brauchen nichts. Werkzeug ohne `mit` ist ein Fehler, außer `nebenbei: true`. Was unter `handlungen` steht, ist entscheidend und stoppt bei jeder fehlenden oder falschen Angabe.
- **Grenze:** Unterarme vor dem Gesicht erkennt die Prüfung nicht.

## 13. Variante D, abgelehnt (2027-01-01)
**Nicht für neue Pläne verwenden.** Der Code bleibt nur, damit die Vergleichsbilder nachvollziehbar sind. Bilder und Bewertung: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), dritter und vierter Teil.

- **Schalter:** `"figuren": "D"` im Plan. Jeder vorhandene Anzug wird umgerechnet (`alsD`), es braucht keine neuen Angaben.
- **Zeichnung:** `src/lib/figur_d.ts`. Gelenke, Reichweite, Griffe, Gang, Reaktionen, Figurenlicht und Prüfungen sind dieselben wie in C.
- **Grundform** je Schnitt: Pullover Fass, Uniform Rechteck, Mantel Glocke, Jackett Birne.
- **Bogen ohne Render:** `node scripts/figurenbogen.mjs <shots.json> <ziel.svg> <figur,figur> [C|D]`

## 14. Variante E, Standard für neue Clips (entschieden 2027-01-01)
**Entscheidung von Arman und ChatGPT, das Figurendesign ist damit abgeschlossen.** (Seit 2027-01-02 wieder offen, E gilt vorläufig: [FIGUREN_URSACHEN.md](FIGUREN_URSACHEN.md).) `new_short.py` trägt E in jeden neuen Plan ein. Ein Plan ohne das Feld oder mit C zeichnet wie bisher. C bleibt als vollständige Alternative. Spielregeln: [director.md](../.agents/skills/neuer-clip/roles/director.md). Bewertung mit Bewegungstest: [VERGLEICH_FIGUREN.md](VERGLEICH_FIGUREN.md), sechster Teil.

- **Schalter:** `"figuren": "E"` im Plan. Jeder vorhandene Anzug wird umgerechnet (`alsE`).
- **Zeichnung:** `src/lib/figur_e.ts`. Gelenke, Griffe, Gang, Reaktionen und Prüfungen sind dieselben wie in C. Die Lichtkante ist für E aus.
- **Gesicht in Ruhe:** `zug` am Anzug (`lid`, `braue`, `winkel`, `pupille`, `schief`, `tropfen`) wird auf jede Miene addiert. Zusammen mit `wesen` unterscheidet das die Personen.
- **Ton der Glieder:** `TON`, für Arme und Beine gleich. Er liegt unter der Schwelle, ab der das Figurenlicht aufhellt. Wichtige Hände brauchen deshalb einen deutlich helleren Hintergrund. Das misst keine Prüfung: Die Skizze lag beim Versuch bis zum Vierfachen neben dem Film (3,7 statt 1,0), also am Standbild ansehen.
- **Nachschwingen:** `nachhaengen` in `auftritt.ts` vergleicht mit den Bildern davor. Bauch und Ärmel folgen verzögert, der Armbogen klappt nicht um. Nur für E, jedes Bild bleibt einzeln berechenbar.
- **Rückweg der Hand:** Löst sie sich von einem Ding, liegt der Arm wieder auf dem Körper, sobald er sonst dahinter verschwände.
- **Ansehen ohne Render:** `node studien/persoenlichkeit.mjs <ziel.svg>`
