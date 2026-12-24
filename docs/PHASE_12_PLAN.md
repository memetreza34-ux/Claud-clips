# Plan Phase 12: Bewegung, die man wiederverwenden kann

Stand 2026-12-23. **A bis F umgesetzt, REVIEW_REQUIRED.** A bis F als Arbeitsgrundlage angenommen (`b807468`). G wurde einmal gerendert, Ergebnis in Abschnitt 10. Die Produktionssperre bleibt aktiv. Der Plan unten ist der Stand vor der Umsetzung, Ergebnis und Abweichungen stehen in Abschnitt 9.

## 1. Kurzfassung

- Der Körper aus dem Mikrotest ist allgemein. Die Bewegung der Dinge ist es nicht: Fast alles an Tasse und Kaffee sind feste Zahlen.
- Es fehlen zwei Grundlagen: **Füße, die im Raum stehen**, und **Dinge, die den Besitzer wechseln**. Gehen, Tragen, Ablegen und Übergeben bauen darauf auf.
- Empfehlung: zwei kleine Bausteine in der vorhandenen Engine, keine neue Bibliothek.
- Beweis: ein zweiter Mikrotest, dessen Handlung **nur in `shots.json`** steht. Braucht er eigenen Bewegungscode, ist die Wiederverwendung nicht bewiesen.

## 2. Was ist wiederverwendbar?

| Teil | Urteil | Grund |
|---|---|---|
| `figur.ts`: Gelenke, Mienen, Griffe | allgemein | kennt weder Ort noch Ding. Ausnahme: `fleck` ist ein Kaffeefleck |
| `spiel.ts`: Raumziele, einzeln getaktete Körperteile, Handbogen, Lidschlag | allgemein | nur Daten, geht in JSON |
| Saum hängt nach, Verlaufskurven | allgemein | rechnet sich selbst |
| `fluessig.ts`: Zeichnen von Flüssigkeit | allgemein | bekommt nur Stränge |
| `requisiten.ts`: Griffpunkte, `ab`/`bis` | allgemein | jedes neue Ding braucht nur Form und Punkte |
| `bahn`, `tu`, `straenge` | nur aus Code | sind Funktionen |
| `mikrotest/ablauf.ts`: Heben, Kippen, Fallen, Scherben, Strahl, Lache, Tropfen | nur Tasse | feste Orte, Zeiten und Maße |
| `mikrotest/plan.ts`: rund 60 Haltungsschritte | nur diese Szene | Regeln darin sind übertragbar (Augen, Kopf, Rumpf, Arm), Zahlen nicht |
| Gehen mit `haltung` | fehlt | `walk` verschiebt die Figur, die Beine bleiben stehen |
| Hand oder Blick zu einer anderen Figur | fehlt | Ziele sind nur Raumpunkte und Requisiten |
| Ding aus fremder Hand nehmen | fehlt | gehaltene Dinge haben keinen Punkt, `requisitPunkt` bricht ab |

## 3. Nachgestellte Fehler

| Fehler | Ergebnis |
|---|---|
| `lache()` zeigt Kaffee zu früh | **bestätigt.** Lache ab Bild 92, erster Tropfen auf dem Tisch erst Bild 95 |
| Kurvenname | **bestätigt, breiter als gemeldet.** `toString` ergibt eine ungültige Haltung, `constructor` läuft falsch durch, `__proto__` stürzt ab. Die Ladeprüfung meldet nichts. Bei der Kamera fehlt dieselbe Prüfung |
| dieselbe Lücke bei Namen | `constructor` geht auch als Ort und Marke durch, `toString` als Person |
| `bahn` als Text oder Objekt | Ladeprüfung meldet nichts, Absturz erst beim Rendern |
| `tu`, `straenge` als Text oder Liste, `fluessig` ganz ohne `straenge` | Ladeprüfung meldet nichts |
| `bei: ["a", 0]`, `dreh: "90"`, unbekanntes Feld, zwei Dinge mit gleichem Namen | Ladeprüfung meldet nichts (neu gefunden) |
| Fuß rutscht beim `walk` | 40 mm je Bild bei Gehtempo. Auch im Stand wandert er: 2 bis 10 cm, wenn die Kamera schwenkt (neu gefunden) |

**Widerspruch bei `lache()`:** Nur `p.f <= f` zu ergänzen reicht nicht. Die Größe zählt ab Bild 91. Die Lache erschiene dann auf Bild 95 sofort mit 1,5 cm Radius. Die Uhr muss beim ersten Aufprall starten. Das fertige Video zeigt weiter den alten Stand, ein neuer Render lohnt dafür nicht.

## 4. Lösung

### 4.1 Füße gehören dem Raum (`src/lib/gang.ts`, neu, etwa 100 Zeilen)

Heute steht der Körper fest und die Füße hängen an ihm. Künftig stehen die Füße auf festen Raumpunkten und der Körper folgt.

- Das vorhandene Feld `walk` bekommt für Figuren mit `haltung` echte Schritte. Alte Figuren laufen unverändert.
- Aus Start, Ziel und Dauer entsteht eine Liste fester Tritte. Der Standfuß bekommt in jedem Bild denselben Raumpunkt.
- `aufKarte` rechnet ihn durch die Kamera. **Vorab gerechnet: Abweichung unter 0,001 mm, auch bei fahrender Kamera.** Nichts muss nachkorrigiert werden.
- Das Becken geht über den Standfuß, bevor der andere abhebt. Beim Aufsetzen ist es am tiefsten. Der Oberkörper neigt sich je Schritt leicht.
- Ein Schritt dauert 11 Bilder, mit Last 14 bis 16. Referenz: 9 bis 12.
- Beine reichen: 45 cm Schritt mit 10 Einheiten Kniebeuge streckt das Bein auf 98 %. Mehr als 100 % meldet die Prüfung.
- Der Kontaktschatten liegt am Tritt und wird schwächer, wenn der Fuß abhebt.
- **Grenze:** seitlich und schräg. Auf die Kamera zu fehlt eine Beinzeichnung von vorn. Das bleibt draußen.

### 4.2 Das Ding führt, die Hände folgen (`requisiten.ts`)

Ein Ding bekommt eine Folge von Stationen statt mehrerer Einträge:

```json
{ "was": "pokal", "traegt": "laudator", "weg": [
  { "ab": "@loslassen", "traegt": "preistraeger", "dauer": 10 },
  { "ab": "@abstellen", "bei": [-0.15, 0.6, -1.5], "dauer": 16 } ] }
```

- Greifen, Tragen, Übergeben und Ablegen sind damit derselbe Vorgang: Station wechseln.
- Beim Tragen hängt das Ding vor dem Körper (`trage` in der Haltung). Beide Hände gehen an seine Griffpunkte (`pokal.griff_l`, `pokal.griff_r`). Kein Kreisbezug.
- Der Wechsel beginnt an der echten Lage im selben Bild, also ohne Sprung. Beim Übergeben halten kurz beide.
- Ablegen endet mit Tempo null auf der Fläche. Ein Ding, das man fallen lässt, trifft mit Tempo auf.
- `bahn` bleibt als Ausweg für Sonderfälle aus Code.

### 4.3 Figuren kennen einander

- Ziele wie `preistraeger.kopf` für Blick und Zeigen. Erst werden alle Körper gerechnet, dann Blicke und Hände.
- Hand zu fremder Hand geht nur über ein Ding. Händeschütteln und Umarmen bleiben draußen.
- Neuer Griff `zeig`: Zeigefinger, Arm richtet sich selbst zum Ziel.

### 4.4 Gewicht

`schwer` von 0 bis 1 am Ding ändert die Grundhaltung des Trägers: Oberkörper lehnt dagegen, Knie tiefer, Schritte kürzer, Anspannen vor dem Heben. Wer loslässt, federt hoch. Wer übernimmt, sackt ein. Das sind Startwerte, der Plan darf jedes Feld überschreiben. **Gewicht liest man am Körper, nicht am Ding.**

### 4.5 Prüfung beim Laden

- Eine gemeinsame Prüfung „eigener Name“ für Kurven (Figur und Kamera), Orte, Winkel, Marken, Personen und Punkte
- `bahn`, `tu`, `straenge` müssen Funktionen sein. In `shots.json` heißt die Meldung: „geht nur in Plänen aus Code, nimm `weg`“
- Requisiten: bekannte Felder, gültige Zahlen, eindeutige Namen. Gerechnete Bahnen je Bild auf gültige Zahlen
- Alle Fehler oben werden Testfälle

## 5. Skills, Tutorials, Bibliotheken

| Quelle | Nutzen | Entscheidung |
|---|---|---|
| WinkLore/ricksclips-style-shorts (MIT, Stand 22.12.2026) | `caminar()`: feste Tritte im Raum, 10,6 Bilder je Schritt. Gleicher Gedanke wie 4.1. Seine Hüfte läuft gleichmäßig, ohne Gewicht auf dem Standfuß | Idee nutzen, selbst schreiben, Quelle nennen. Der Rest ist für 3D-Puppen |
| Dasselbe, `contactos.ts` | Kontakte messen statt schätzen | Prinzip übernehmen: Abstand Hand zu Griff als Test |
| claude-animated-shorts, `motion.md` (vorhanden) | Schrittdauer, Wippen 3 bis 7 %, Neigung 1 bis 7°, Fuß steht | als Startwerte |
| `bodySide` in `toon.ts` (vorhanden) | Standfuß und Hüfthöhe schon richtig gerechnet | Formel übernehmen |
| Remotion-Skills (installiert) | nichts zu Figuren, Tritten oder Kontakten | kein Nutzen für Phase 12 |
| three.js `CCDIKSolver` (liegt bei) | für 3D-Skelette | nein, unser Zweigelenk ist exakt und kleiner |
| Rapier, Ammo, Jolt | Kollisionen vieler Körper | nein. Schrittweise Simulation widerspricht „jedes Bild für sich“, und wir haben ein Ding |
| Animationslehre zu Gewicht ([Animation Mentor](https://www.animationmentor.com/?p=89314), [ozz foot_ik](https://guillaumeblanc.github.io/ozz-animation/samples/foot_ik)) | Anspannen vor dem Heben; Becken anpassen, damit Füße den Boden erreichen | bestätigt 4.1 und 4.4. Nur Suchauszüge gelesen |

Keine Installation nötig.

## 6. Zweiter Mikrotest: „Der Pokal“

Ort `buehne`, zwei Figuren, etwa 8 s, ohne Stimme. Idee: **Der Preis ist schwerer als die Freude.**

| Bild (etwa) | Handlung | Beweist |
|---|---|---|
| 0–14 | Preisträger am Pult zeigt stolz auf sich | Zeigen |
| 10–85 | Laudator kommt mit goldenem Pokal, nach hinten gelehnt, fünf kurze schwere Schritte | Gehen, Tragen |
| 85–112 | Er reicht ihn hin, der andere greift beidhändig zu, strahlt | Greifen, zwei Figuren |
| 112 | Laudator lässt los und federt hoch. Der Preisträger sackt ein. Schnitt auf den Pokal, tief und nah | Gewicht wechselt |
| 112–155 | Er kämpft und stellt ihn auf den Boden, dumpfer Schlag | Ablegen |
| 160–190 | Laudator zeigt freundlich **oben auf das Pult** | Zeigen mit Sinn |
| 190–240 | Preisträger schaut zum Pokal, zum Pult, zu uns | Pointe ohne Ton |

Zwei Einstellungen: seitliche Totale zum Gehen, dann nah und tief. Der Schnitt liegt auf dem Loslassen, die Bühne läuft weiter.

**Neu nötig:** Pokal mit zwei Griffen, zwei Marken auf der Bühne, zweite Kleidung (Jackett statt Morgenmantel) und ein anderer Kopf (Haar oder Schnurrbart). Ohne diese kleine Ergänzung aus Phase 07 sieht man Zwillinge.

**Bestanden, wenn:**
1. Handlung nur in `shots.json`, kein Code nur für diesen Test
2. Standfuß im Bild unter 1 Pixel Bewegung gegenüber dem Boden
3. Hand am Griff unter 1 cm, kein Arm und kein Bein über 100 % gestreckt
4. Pokal springt an keinem Wechsel und sinkt nicht in Boden oder Pult
5. Arman versteht die Geschichte ohne Erklärung und ohne Ton

Punkt 5 zählt am meisten. 1 bis 4 verhindern nur Fehler.

## 7. Schritte, Aufwand, Risiko

| Schritt | Inhalt | Aufwand | Risiko |
|---|---|---|---|
| A | `lache()` und Ladeprüfung, mit Regressionstests | klein | niedrig. Alte Pläne laufen im Test mit |
| B | Tritte und Gehen | mittel | **hoch.** Technisch richtig ist nicht gleich lebendig |
| C | Stationen für Dinge | mittel | mittel: Übergang zwischen zwei Trägern |
| D | Figurenziele, `zeig`, `schwer` | klein bis mittel | mittel |
| E | Pokal, Marken, zweite Figur | klein | mittel: Jackett ist nie gezeichnet worden |
| F | `shots.json` und Strichfiguren-Bogen | mittel | niedrig |
| G | Ein Render mit vorhandenen Geräuschen | klein | nur mit Freigabe |

Meine Arbeitszeit für A bis F schätze ich auf ein bis zwei Stunden, vor allem für Nachbessern an B. Der Tassen-Render dauerte 72 s. Zwei Figuren werden länger brauchen, nicht gemessen. Kosten: keine.

**Weitere Risiken**
- Knie klappen um, wenn sich die Figur durch die Frontansicht dreht. Lösung: Knieauslenkung mit der Drehung auslaufen lassen.
- Zwei Karten können sich an der Übergabe falsch überdecken. Eigene Handkarten gibt es schon, mit zwei Figuren ist es ungeprüft.
- `buehne` wurde mit dem neuen Look noch nie gerendert. Sie kann schlicht wirken. Ausbau gehört in Phase 09.

**Schutz:** Neues gilt nur für `haltung` mit Fassung 2 und Look. Bestehende Tests für alte Clips müssen gleich bleiben. `room.ts`, `rattenwal` und `vendor` werden nicht angefasst.

## 8. Empfehlungen, abweichend von ChatGPT

1. **Strichfiguren vor dem Render (neu).** Die Gelenke lassen sich ohne Grafikkarte als Bildbogen zeichnen, in Sekunden. Timing, Schritte und Übergabe sieht man dort schon. Der echte Render kommt erst, wenn der Bogen stimmt.
2. **Allgemeine Physik kleiner halten.** Dieser Test braucht Tragen und Abstellen, kein Fallen und keine Flüssigkeit. Der Fall aus `ablauf.ts` wird erst verallgemeinert, wenn ihn eine Geschichte braucht.
3. **Kaffee nicht nach JSON bringen.** Er ist Einzelanfertigung und darf Code bleiben.
4. **Zweite Figur gehört dazu**, obwohl sie formal Phase 07 ist.
5. **Gehen zuerst.** Scheitert B am Bogen, lohnen sich C bis G noch nicht.

## 9. Freigabe

Vorschlag: A bis F ohne Render freigeben. Danach zeige ich den Strichfiguren-Bogen. G braucht ein eigenes Ja.

## 9. Ergebnis A bis F

![Bewegungsbogen](../mikrotest/pokal/bogen.png)

Strichfiguren, gerechnet mit der echten Bühne und Kamera. Kein Remotion-Bild, kein Video. Neu erzeugen: `node scripts/bewegungsbogen.mjs mikrotest/pokal/shots.json out/bogen.svg`, mit `.html` zum Durchblättern.

| Schritt | Umgesetzt | Wo |
|---|---|---|
| A | Lache startet beim ersten echten Aufprall (Bild 95). Ladeprüfung mit eigenen Schlüsseln, Typen, Zahlen, eindeutigen Namen | `ablauf.ts`, `kamera.ts`, `clip.ts`, `requisiten.ts` |
| B | Schritte auf festen Tritten, Länge und Takt aus Bein, Strecke, Last | `src/lib/gang.ts` |
| C | `traegt`, `weg`: Übergang beginnt immer an der aktuellen Lage | `requisiten.ts` |
| D | Figurenziele, `zeig`, `schwer`. Reihenfolge Körper, Ding, Hände, Blick | `src/sets/auftritt.ts` |
| E | `pokal`, drei Marken, `moderator` und `gewinner` | `requisiten.ts`, `buehne.ts`, `place.ts`, `figur.ts` |
| F | Handlung nur in JSON, Bogen, Tests | `mikrotest/pokal/`, `tests/bewegung.test.mjs` |

**Am Bogen gefunden und an der Ursache behoben**
- Der Schuh hob beim Abrollen die Zehen statt der Ferse. Jetzt rollt er über den Ballen.
- Gehen ohne Last sah nach Schleichen aus: Hüfte zu tief, Arme pendelten symmetrisch. Die Hüfte richtet sich jetzt nach der Reichweite der Beine.
- Der Zeigende stach dem anderen in den Hals. Die Szene ist gespiegelt: Das Pult steht jetzt hinter ihm.
- Der Pokal verdeckte Gesichter, die ferne Hand reichte beim Abstellen nicht hin (111 %). Jetzt fasst er vorher um.

**Abweichungen vom Plan:** 270 statt 240 Bilder, sechs statt fünf Schritte, Laudator kommt von rechts.

**Offen, nicht beschönigt**
- Kleidung, Pokal und Überdeckung waren zu diesem Zeitpunkt noch nicht gerendert, siehe Abschnitt 10.
- Gehen ist für quer zur Kamera gebaut. Auf die Kamera zu wird es nicht überzeugen.
- Der abgewandte Arm muss im Plan `hinten` heißen, automatisch geschieht es nicht.
- Beim Aufrichten kommt der Kopf des Gewinners dem Laudator nah (Bild 190), in Abschnitt 10 behoben.
- Im Tassen-Test stehen die Füße jetzt fest, Schuh und Knie sind leicht anders als in der gesehenen MP4.
- Ob es sich lebendig anfühlt, entscheiden erst Bewegtbild und Augen, nicht diese Tests.

## 10. Ergebnis G: Pokal-Test (2026-12-24)

![Bilder aus dem Render](../mikrotest/pokal/bilder.jpg)

Acht unversehrte Bilder und vier zerstörte (rechts).

**Nicht bestanden.** Ein Render, 270 Bilder, 1080×1920, 30 Bilder/s, 9 s, nur lokal: `out/mikrotest/pokal_bewegung.mp4`. 16 Bilder sind zerstört: 73–76, 78, 80, 91, 93, 95, 122, 123, 132, 135, 145, 167, 236. Dort wiederholt sich eine Bildkachel. Im Lauf blitzt das Bild. Handlung und Aussehen sind an den übrigen 254 Bildern beurteilbar.

- **Ursache:** nicht bewiesen. In 47 einzeln erzeugten Kontrollbildern trat es nicht auf, im Tassen-Video auch nicht. Während der Arbeit lief der Rechner durch andere Programme zeitweise mit Last über 50. Verdacht: der Browser mit drei Tabs unter Last.
- **Vorsorge:** `film.mjs` rendert mit einem Tab und prüft danach jedes Bild (`scripts/bildfehler.py`). Ob das reicht, zeigt erst ein neuer Render. Der braucht eine neue Freigabe.

**Vor dem Render geändert**
- Stationen werden beim Laden mit derselben Uhr geprüft wie im Bild (`einsatz`), Regressionstest dazu.
- Köpfe nicht mehr angeschnitten (Bild 136, 158), Abstand beim Bücken (190), Kamera 11 bis 18 cm höher ausgerichtet.
- Leerfläche oben: Schabracke, Scheinwerfer, Schild. Unten: Bühnenkante und Publikum.
- Bühne für Clips mit Look neu ausgestattet (`ausbau` in `buehne.ts`). Clips ohne Look behalten die alte.
- Jackett mit Schößen, Hemd, Krawatte, Einstecktuch, Nadelstreifen, Haarkranz. Pokal mit Medaille.
- Schlusshaltung: Hand am Rücken. Vorher sah es aus, als stecke sie im Pokal.
- Ton: Aufnahmen von Kenney, Beifall und Raum aus den vorhandenen Bausteinen (`mikrotest/pokal/ton.mjs`). Schritte folgen dem Aufsetzen der Füße.

**Schwächen im Bild**
- Der Laudator schaut fast durchgehend gleich mürrisch, seine „Vorfreude“ verschwindet unter dem Schnurrbart.
- Bild 196 bis 202: Die Hand zieht dicht über den Pokalrand.
- Das Publikum sitzt starr und reagiert nicht.
- Die Kamera steht von Bild 128 bis 188 still.
- Ton nur gemessen (-20,6 LUFS, Spitze -1,5 dB), nicht gehört.

## 11. Ergebnis G2: erneuter Pokal-Test (2026-12-24, REVIEW_REQUIRED)

![Bilder aus dem zweiten Render](../mikrotest/pokal/bilder_2.jpg)

Ein Render, ein Tab, kein weiterer Render parallel, 59 s: `out/mikrotest/pokal_bewegung_2.mp4`, nur lokal. 270 Bilder, 1080×1920, 30 Bilder/s, 9,0 s. Das erste Video ist unverändert erhalten.

**Renderabnahme (Q-46):** `scripts/renderpruefung.mjs` wertet Startfehler, Abbruch durch Signal, jeden Code ungleich 0, falsche Bildzahl und eine Prüfung ohne Ergebnis als Fehler. Vor dem Render wird geprüft, ob die Prüfung laufen kann. Der Export heißt bis zur Abnahme `.ungeprueft`, bei Fehlern `.FEHLER`. Vorhandene Dateien werden nie überschrieben.

**Im Bild geändert:** vier neue Mienen (`angestrengt`, `strahlt`, `erstaunt`, `genervt`), der Schnurrbart folgt dem Mund. Hand geht beim Aufrichten außen um den Pokal. Gewinner schaut erst zum Pult, dann zum Moderator, der es merkt. Publikum zuckt beim Aufsetzen und steckt die Köpfe zusammen (Effekt `publikum`). Der abgewandte Arm verschwindet hinter den Schößen statt davor. Kamera unverändert.

1. **Kachelfehler:** keiner in 270 Bildern, zusätzlich alle Bilder als Übersicht gesichtet. Die Ursache des ersten Fehlers bleibt unbewiesen: Ein sauberer Lauf mit einem Tab ist kein Beweis.
2. **Übergabe, Gewicht, Abstellen:** nachvollziehbar, Hände bleiben am Pokal, kein Durchgriff mehr. Schwächer: Der Pokal verdeckt bei der Übergabe kurz den Mund des Moderators. Das Gewicht steckt in Haltung und Gesicht, die Schritte davor sind dafür recht leicht.
3. **Pointe:** Schwerer Pokal und genervter Blick sind ohne Erklärung lesbar. Dass das Pult die ganze Zeit frei daneben stand, ist nur halb klar: Es ist angeschnitten, und der Pokal steht am Ende klein am Rand.
4. **Gegenüber dem Kaffeevideo schwächer:** flacheres, grelleres Licht ohne klare Lichtquelle, weniger Tiefe und Materialwirkung, durchgehend Halbtotale statt Nähe zum Gesicht. Der Schnitt bei Bild 128 wechselt den Ausschnitt kaum und wirkt wie ein Sprung. Publikum nur als Kuppen am Rand sichtbar. Zwei ruhige Stellen (Bild 16 bis 24 und die letzten 0,5 s).
5. **Was für Erklärvideos wirklich fehlt:** Sprechen der neuen Figuren am Bild mit echter Stimme geprüft, Nahaufnahmen und Gegenschnitte mit ihnen, Licht mit Tiefe je Ort, Erklärbilder (Schnitt, Pfeil, Vergleich) im selben Look. Mehr Bewegungstechnik fehlt dafür nicht.
6. **Vorschlag nächste Phase:** 09 und 10b zusammen, begrenzt auf einen Ort: Licht, Tiefe, Material und Bildausschnitt. Begründung: Bewegung trägt inzwischen, der sichtbare Abstand liegt in Punkt 4. Entscheidung bei Arman und ChatGPT.

Ton: gemessen (-20,6 LUFS, Spitze -1,5 dB), nicht gehört.
