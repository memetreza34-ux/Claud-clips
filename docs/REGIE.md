# Regie: Handlung, Kamera, Schnitt

Gilt für neue Clips (`"fassung": 2` in `projects/<name>/shots.json`). Pläne ohne `fassung` laufen unverändert weiter und werden nicht umgeschrieben.
Stand: gerechnet und getestet, **am Bild noch nicht geprüft** (Produktionssperre).

## 1. Die Begriffe

| Begriff | Bedeutung | Feld |
|---|---|---|
| Szene | was erzählt wird, aus `## Szenen` im Skript | `szenen` |
| Ereignis | etwas passiert, mit Beginn und Dauer | `ereignisse` |
| Einstellung | was die Kamera zeigt, bis zur nächsten | `shots` |
| Sprecherzeile | Zeile in `lines.json`, zählt ab 0 | `zeile` |
| Sprechgruppe | was am Stück gesprochen wurde ([STIMME.md](STIMME.md)) | `gruppe` |

Reihenfolge der Rechnung: Sprachzeiten → Ereignisse → Einstellungen. Eine zweite Uhr gibt es nicht. Ton, Untertitel, Länge und QA lesen dasselbe Ergebnis
(`scripts/export_shots.mjs`). Intervalle sind `[a, b)`: Bild `b` gehört schon zur nächsten Einstellung.

Mehrere Einstellungen in einem Satz, ein Satz über mehrere Einstellungen und eine Einstellung über mehrere Sätze sind gleichwertig. Es gibt **keine** Vorgabe, wie oft geschnitten wird.

## 2. Beispiel

```json
{
  "fassung": 2,
  "ende": { "nach": "faellt", "plus": 75 },
  "zustaende": { "toast": "ganz" },
  "ereignisse": {
    "faellt": { "ab": { "zeile": 0, "wort": "fällt" }, "dauer": 30, "treffer": true, "setzt": { "toast": "platt" }, "ton": { "sfx": "thud" } },
    "merkt": { "ab": { "nach": "faellt", "plus": 12 }, "dauer": 10, "was": "er begreift es zu spät" }
  },
  "shots": [
    { "lines": [0], "place": "labor", "zweck": "Erwartung", "kamera": [{ "von": "pult" }, { "vor": 0.3 }],
      "motive": ["chef.kopf"], "fx": { "toast": "@faellt" },
      "cast": [{ "who": "chef", "at": "pult", "on": [{ "word": "@merkt", "expr": "shock" }] }] },
    { "ab": { "nach": "faellt" }, "place": "labor", "weiter": true, "zweck": "Folge, dann Reaktion ohne Text", "zustand": { "toast": "platt" },
      "kamera": [{ "von": "kante" }] }
  ]
}
```

`python3 scripts/new_short.py <name> --shots` legt aus den Szenen eine erste Fassung an und prüft danach nur noch. Einen bearbeiteten Plan überschreibt es nicht.

## 3. Zeitpunkte

Überall, wo ein Zeitpunkt steht (`ab`, `bis`, `ende`), geht:

| Angabe | Zeitpunkt |
|---|---|
| `"faellt"` | Beginn dieses Ereignisses |
| `{"nach": "faellt"}` | sein Ende |
| `{"zeile": 2}`, mit `"ende": true` | Anfang, Ende der Zeile |
| `{"zeile": 2, "wort": "das", "nr": 2}` | das zweite „das“ in Zeile 2 |
| `{"szene": "3", "wort": "Auto"}` | das Wort in dieser Szene |
| `{"gruppe": 2}`, `{"pause": 2}`, mit `"ende": true` | Sprechgruppe von Zeile 2, Pause nach Zeile 2 |
| `{"sekunde": 4.2}`, `{"bild": 126}` | feste Stelle, gilt nur für diese Aufnahme |

`"plus": -3` verschiebt um Bilder. So liegen Aktionen vor, auf oder nach einem Wort oder in der Stille.

- Steht ein Wort mehrfach da, ist `nr` Pflicht. Über den ganzen Clip wird nie gezählt.
- Fehlende Wörter, Kreise und unbekannte Namen brechen ab, alle Fehler auf einmal.
- Bei unsicherer Wortzeit (`unsicher`) gilt: Verzierung ist ein Hinweis, Schnitt, Treffer und Ton sind ein Fehler. Dann `"ersatz": {"zeile": 2}` angeben, eine Stelle, die jemand angehört hat.
- Beginn und Ende eines Ereignisses zählen getrennt: `"x"` prüft den Beginn, `{"nach": "x"}` das Ende. Ohne `bis` ist das Ende so unsicher wie der Beginn. Ton und Treffer hängen am Beginn.
- Zeilenende und Pausenbeginn innerhalb einer Sprechgruppe sind so unsicher wie das letzte Wort. Am Ende einer Gruppe sind sie sicher. Ein Kamerastoß zählt als Treffer.
- In `cast`, `fx` und `text` heißt `"@faellt"` Beginn und `"@faellt.ende"` Ende des Ereignisses. Diese Bilder sind genau. Ein Wort ohne `@` setzt wie bisher 2 Bilder früher ein.

## 4. Stille, Pausen, Ende

- Eine Pause gehört zur Einstellung davor.
- Ohne `ende` hört der Film 10 Bilder nach dem letzten Wort auf. Für eine stumme Schlussreaktion `ende` setzen.
- `vorlauf` (Bilder) zeigt ein Bild, bevor gesprochen wird. Stimme, Untertitel und Musik rücken mit.
- Untertitel verschwinden 0,4 s nach dem Wort und bleiben in der Stille nicht stehen.
- Töne stehen am Ereignis (`ton`). `cues.json` kennt hier nur noch `ereignis` und `frame`.

**Gewollte Ruhe:** `"ruhe": [{"ab": "ereignis", "dauer": 20, "grund": "man soll die Unterschrift lesen"}]` in der Einstellung. Der Grund ist Pflicht. Ohne diese Angabe hält ein stehendes Bild ab 12 Bildern den Render auf. Keine Kamerabewegung einbauen, nur damit die Prüfung schweigt.

**Wichtige Griffe:** `handlungen` in der Einstellung. Eintragen, wenn der Zuschauer sehen muss, **womit** jemand **was** tut (Schlüssel im Schloss, Stift auf Papier, Hörer am Ohr, Hand am Regler).

```json
"handlungen": [{"wer": "filialleiter", "hand": "rechts", "mit": "schluesselbund.bart", "an": [0.34, 1.66, 0.24], "ab": "dreht", "dauer": 12, "richtung": [1, 0, 0]}]
```

`mit` ist der Kontaktpunkt am gehaltenen Ding, ohne `mit` berührt die Hand selbst. `an` ist ein Ding, ein Körperteil oder ein Punkt. Freiwillig: `weit` (Meter, sonst 0,04), `richtung` (vom Griff zum Kontaktpunkt), `vorher` und `nachher` (`{"vertrag.zug": 1}`), `unsichtbar: true`.

## 5. Kamera

Nur was in `kamera` steht, bewegt sich. Es gibt keine Drehtabelle, keinen automatischen Zoom, kein Wackeln und keinen Zufall. Der erste Schritt nennt mit `von` das Ausgangsbild:
ein Winkel aus `src/sets/LIBRARY.md` oder `{"pos": [x,y,z], "look": Punkt, "fov": Grad, "roll", "focus", "blur"}`.

| Schritt | Wirkung |
|---|---|
| `vor`, `seit`, `hoch` | Fahrt in Metern (minus = zurück, links, runter) |
| `schwenk`, `neigen` | Drehen auf der Stelle, Grad |
| `kreis`, `heben` | um den Blickpunkt herum, Grad |
| `zu` | zu einem anderen Bild fahren |
| `zoom`, `rolle` | Zielwert für Bildwinkel und Schräglage |
| `schaerfe`, `unschaerfe` | Schärfe auf einen Punkt ziehen, Stärke |
| `folgen`, dazu `mit: true` | Blick folgt einem Punkt, die Kamera fährt mit |
| `stoss` | kurzer Stoß, 1 = deutlich |
| `wisch: true` | Bewegungsunschärfe für einen Reißschwenk |

Jeder Schritt hat `ab`, `dauer` oder `bis` und `kurve`: `weich` (Standard), `linear`, `ausklang`, `anlauf`, `feder` (schwingt einmal über), `impuls` (hin und zurück).
Schritte dürfen sich überlagern. Halten = kein Schritt.

| Wirkung | So geplant |
|---|---|
| Blick aus den Augen (POV) | `pos` auf Augenhöhe der Figur, `look` auf das, was sie sieht. Die Figur in dieser Einstellung nicht in `cast` |
| Enthüllung | nah oder verdeckt beginnen, dann `vor` negativ, `hoch` oder `seit` |
| Crash-Zoom | `zoom` auf 20–25, `dauer` 6–8, `kurve: "ausklang"` |
| Dolly-Zoom | `vor` und `zoom` gleichzeitig, gegenläufig |

**Punkte** sind `[x, y, z]`, ein Name aus `punkte` im Plan (fest mit `pos` oder bewegt mit `weg`) oder ein Körperpunkt: `chef.kopf`, `.brust`, `.hand_l`, `.hand_r`, `.fuss`.
Bewegt sich der Boden eines Orts, macht `folgen` das nicht mit.

Abgewiesen werden ungültige Zahlen, Bildwinkel außerhalb 6–90°, Blick fast senkrecht und eine Kamera, die ihren Blickpunkt erreicht oder durchfährt.

Winkel kommen genau so an, wie sie in der Bibliothek stehen. Alte Pläne rechnen Winkel über 42° um und drehen sie; dieselben Namen zeigen dort einen anderen Ausschnitt.

**Eigene Orte:** `planKameras(plan, T, "ort")` aus `src/sets/clip.ts` liefert `cam` und `dof` für jeden `RoomWorld`-Ort. Ein `flight` geht weiter, mit `streng = true` als fünftem Wert:
Ein Schnitt, der nicht auf sein Bild passt, bricht dann ab. Ohne `streng` steht er in `verworfen`.

## 5a. Von wo wird erzählt? (2027-01-01, REVIEW_REQUIRED)

**Befund:** Bankraub v1 zeigte alle 26 Figureneinstellungen fast gerade von vorn. Vier Ursachen, keine war eine Entscheidung: 62 von 78 Bibliothekswinkeln stehen höchstens 25° zur Seite, bei 16 von 19 Orten auch der erste, den die Automatik nimmt, wenn `kamera` fehlt. Die Projektvorlage setzte überall dieselbe Übersicht. Und Figuren hatten keine Rückseite.

Jede Einstellung mit Figuren bekommt `blickwinkel`: ein Satz, warum genau von hier. Fehlt er, meldet es `plan_pruefen.mjs`. Keine Quote: Gerade von vorn ist richtig, wenn eine Figur uns oder den Raum konfrontiert.

| Frage an den Moment | Perspektive | So geplant |
|---|---|---|
| Wer glaubt es noch nicht, wer weiß mehr? | über die Schulter | vordere Figur mit `richtung` von der Kamera weg, nah an der Kamera, angeschnitten |
| Was sieht sie gerade? | aus ihren Augen | `pos` auf Augenhöhe, Figur nicht in `cast` |
| Trifft die Hand wirklich? | von der Seite, an der Wand entlang | Kamera quer zur Linie Hand–Ziel, `mit` und `an` |
| Zwei gegeneinander | Schuss und Gegenschuss | zwei Einstellungen auf derselben Seite der Achse, zweite mit `weiter`. `richtung` bleibt, nur die Kamera wechselt |
| Wer ist klein, wer hat die Macht? | Auf- oder Untersicht | bis 38° Neigung auf Figuren, darüber Dinge statt Gesichter |
| Was wissen wir noch nicht? | Enthüllung | Vordergrund verdeckt, dann `seit`, `vor` negativ oder `hoch` |
| Wie groß ist das? | Loch, Abgrund, Modell im Vordergrund | Kamera dahinter, Gesichter in die Tiefe gestaffelt |
| Worauf kommt es an? | Nahaufnahme der Handlung | `fov` 28–36, `focus` auf den Kontakt |

Eine Fahrt braucht einen Anlass: Jemand geht, schaut, entdeckt, oder wir erfahren etwas. Sonst steht die Kamera.
Reicht eine Figur im Vordergrund nur als Rahmen, darf sie dunkel und weich sein. **Spielt sie mit, braucht sie Gesicht, Licht und Schärfe:** Im Vergleichsbild am Loch ist genau das misslungen.

Neue Seitenwinkel: `unterwelt.schluessel`, `unterwelt.loch_seite`, `funkwohnung.schulter`. Neue Orte liefern mindestens zwei Winkel, die nicht von vorn sind.

### Bildaufbau, vor jedem Render geprüft (Figuren C)

Fehler: Motiv nicht im Bild oder abgeschnitten, Ding oder Hand vor dem Gesicht eines Motivs, handelnde Hand verdeckt, Spielende unscharf, Gesicht im Streifen der Untertitel. Gewollt? `bewusst`: `anschnitt`, `verdeckt`, `unschaerfe`, `leere`. Nur Hinweise: dunkles Gesicht, fast geschlossene Augen, viel leere Fläche, unruhiger Grund.

## 6. Schnitt

- Standard ist der harte Schnitt, auch beim Ortswechsel.
- Überblendung nur auf Wunsch: `"uebergang": {"blende": 12}` (1–60 Bilder). Sie liegt vor dem Beginn der neuen Einstellung. Das kommende Bild steht währenddessen auf seinem ersten Bild.
- `"weiter": true`: dieselbe Bühne wie davor, nur eine andere Kamera. Figuren, Effekte und Licht laufen durch. `cast`, `crowd`, `fx`, `text` und `light` dann weglassen.
- Folgen Einstellungen im selben Ort hart aufeinander, wird der Ort nicht neu aufgebaut.
- Blenden zwischen verschieden beleuchteten Orten sind erlaubt: Jede Bühne hat ihr eigenes Licht.
- `look`, `light`, `licht` und geplante Lichtwechsel: [LICHT.md](LICHT.md).
- `klang`, `ton`, `mood`, `ambience`: [KLANG.md](KLANG.md). `schreibweise`: [UNTERTITEL.md](UNTERTITEL.md).
- Match Cut, Reaktionsschnitt und Schnitt in der Bewegung sind Entscheidungen der Regie, kein Schalter.

**Anschluss:** Mit `setzt`, `zustand`, `blick` und `richtung` (`links`, `rechts`) prüft das Programm, ob ein zerdrücktes Auto zerdrückt bleibt und ob Blick und Laufrichtung zusammenpassen.
Es prüft nur, was im Plan steht. Was gezeichnet wird, muss der Clip selbst nach dem Ereignis richten: `T.zustand(ding, bild)`, `T.seit(name, bild)`, `T.lauf(name, bild)`. Das ist auch der Anschluss für Schauspiel und Physik.

Pflicht bei Figuren: `blickwinkel` (Abschnitt 5a). Freiwillige Notizen: `zweck`, `motiv`, `handlung`, `vorher`, `nachher`, `schwerpunkt`, `frage`, `reaktion`, `bildton`, `anschluss`, `notiz`. Leere Felder weglassen.

## 7. Prüfen

- `node scripts/kamera_pruefen.mjs <name>` rechnet jedes Bild mit der Kamera, die three.js wirklich bekommt: Liegen die `motive` im Bild, frei von Untertitel und Bedienelementen? Dazu Blickraum, Achsensprung, fast gleiche Bilder, zu schnelle Drehung.
- `python3 scripts/code_check.py <name>` enthält diese Prüfung.
- Hinweise ändern nichts am Bild. Was Absicht ist, kommt in `bewusst`: `achse`, `anschnitt`, `sprung`, `zustand`, `bewegung`, `kurz`, `blende`, `drehung`, `naehe`, `licht`.
- `node scripts/plan_pruefen.mjs <name>` prüft Stillstand, Hände und Werkzeuge, Kamerabahnen, Gesichter vor dem Hintergrund, versprochene Schrift und `blickwinkel` und läuft vor jedem Render von selbst.
- **Nicht prüfbar:** ob etwas davor steht, ob es gut aussieht, ob der Witz sitzt.

## 8. Welche Darstellung wofür

**Fragen je wichtiger Szene** (nur was passt, keine Liste zum Abhaken): Was will die Person? Was weiß sie, was wissen wir? Was ändert sich sichtbar? Wer reagiert, wie und wie viel später? Was erzählt das Bild, das der Text nicht sagt? Gibt es einen Witz, der aus der Sache kommt? Bei Erklärungen: Ausgangsfrage, Ursache, Vorgang, sichtbare Folge.

- **Erstes Bild:** zeigt den Widerspruch, nicht ein Detail davon. **Letztes Bild:** beantwortet den letzten Satz, nicht einen früheren.
- **Standpunkt vor Fahrt:** Drei Einstellungen am selben Ort brauchen verschiedene Blickrichtungen, sonst wirkt es wie eine Bühne. Eine Fahrt zeigt etwas Neues, trägt eine Reaktion oder führt den Blick. Sonst steht die Kamera.
- **Mehrere Personen** reagieren nicht im selben Bild gleich, außer das ist der Witz.
- **Ein eingeführter Gegenstand** verändert sich und zahlt sich später aus, oder er bleibt weg.

Zuerst: Welche **sichtbare Handlung** erzählt den Satz? Dann erst die Kamera. Alles spielt in derselben Zeichentrickwelt.

| Mittel | Hilft, wenn | Lenkt ab, wenn | Technik und Grenze |
|---|---|---|---|
| Figur handelt | jemand etwas will und dafür etwas tut | sie nur dasteht und redet | `cast` mit `on`, `walk`, `hold`. Nur vorhandene Posen, Ausbau in 07 + 08 |
| Gegenstand vorführen | das Ding selbst die Geschichte ist | niemand weiß, wozu | `motive`, `folgen`, eigener Punkt |
| Ursache und Wirkung | der Zusammenhang der Witz oder die Erklärung ist | beides gleichzeitig zu sehen ist | zwei Ereignisse, das zweite mit `nach` |
| Kettenreaktion | jeder Schritt den nächsten auslöst | so viele Glieder, dass keins lesbar ist | Kette aus `nach`. Bewegung von Hand, keine Physik |
| Vorher/Nachher | der Unterschied auf einen Blick da ist | sich auch die Kamera ändert | zweimal dasselbe `von`, dazwischen `setzt`; `bewusst: ["sprung"]` |
| Größenvergleich | eine Zahl sonst nichts sagt | der Maßstab unbekannt ist | Bekanntes daneben, flache Kamera, langer Bildwinkel |
| Blick aus den Augen | wir wissen sollen, was die Figur sieht | unklar ist, wessen Augen | erst Gesicht, dann POV, dann wieder Gesicht |
| Enthüllung | das Publikum etwas Falsches erwartet | schon vorher alles zu sehen ist | Fahrt zurück oder `seit` hinter einem Hindernis. Verdeckung am Bild prüfen |
| Makro | ein Detail entscheidet | es nur hübsch ist | naher `pos`, kleiner `fov`, `blur`. Details müssen am Modell da sein |
| Schnittansicht | das Innere die Erklärung ist | die Außenansicht fehlt | eigener Ort mit offenem Modell, außen und innen denselben Punkt halten |
| Zeitraffer | Dauer selbst die Pointe ist | nur Zeit gefüllt wird | Ort liest `T.lauf`. Kein fertiger Schalter |
| Zeitlupe | ein Augenblick lesbar werden muss | der Treffer an Wucht verliert | längere `dauer` des Ereignisses, Sprache läuft normal weiter |
| Reaktion | die Folge jemandem etwas ausmacht | nach jedem Satz eine kommt | eigenes Ereignis mit `nach` und etwas Abstand, gern stumm |
| Witz im Hintergrund | der Vordergrund ruhig ist | er zur wichtigen Stelle passiert | `extend` am Ort. Nicht auf ein Trefferwort legen |
| Rückbezug | das Erste noch erinnert wird | es erklärt werden muss | gleiches `von` oder gleicher Gegenstand wie am Anfang |

Vorbereitung, Erwartung, Aktion, Folge, späte Erkenntnis, Reaktion und Ruhe sind Bausteine, keine Pflichtfolge.
