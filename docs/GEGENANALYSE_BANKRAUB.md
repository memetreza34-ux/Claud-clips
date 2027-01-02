# Gegenanalyse Bankraub v1 und Verbesserungsplan

Stand 2026-12-31, REVIEW_REQUIRED. Antwort auf die Gegenprüfung durch ChatGPT. Kein Render, keine Aufnahme, kein Umbau an Figuren oder Clips.
**Beleg:** `gemessen` = am Film v1 oder am Plan gerechnet, `gesehen` = an Einzelbildern, `Urteil` = Einschätzung. Über Bewegung bei Rick.clips sagen unsere Referenzen wenig, es sind Einzelbilder.

## 1. Kurz: die zehn Antworten

1. **Figuren behalten?** Ja. Im Pokal und im Kaffeevideo spielt dieselbe Figur deutlich stärker. Das Design ist nicht die Bremse.
2. **Was unterscheidet sie von Rick.clips?** Unsere haben mehr Einzelteile (Finger, Knollennase, Wangen, Falten, Knöpfe), Hautfarbe statt Weiß und dicke farbige Arme und Beine. Wichtiger: Bei Rick ist der Kopf die hellste Fläche im Bild und steht vor ruhigem Grund, und man sieht Figuren auch schräg, von hinten, winzig oder riesig.
3. **Die drei größten Gewinne:** (a) Schauspiel mit Pausen und starken Wechseln, (b) andere Kamerapositionen samt Figur von hinten, (c) Gesichter und Schrift vor ruhigem Grund mit genug Kontrast.
4. **Zu wenig genutzt:** Drehung bis 90°, Gewicht (`becken`), Ausholen, `still`, Reihenfolge der Körperteile, Sicht aus den Augen, Kreisfahrt, Folgen. Zahlen in Abschnitt 3.
5. **Engine oder Regie?** Überwiegend Regie. Echte Engine-Lücken: Rückenansicht, Werkzeugspitze als Ziel, helle Blätter unter Lampen. Tabelle in Abschnitt 9.
6. **Wo ChatGPT aus meiner Sicht falsch liegt:** Abschnitt 10.
7. **Schneller produzieren:** Fehler vor dem Render finden (jetzt Sekunden statt 22 Minuten), gespielte Reaktionen als Bausteine speichern, zuerst einen Bogen aus Strichfiguren freigeben, Orte und Dinge wiederverwenden.
8. **Allgemein wiederverwendbar:** `plan_pruefen.mjs`, `handlungen`, `ruhe`, Reaktionsbausteine, Rückenansicht, Lesefläche, Querschnitt, Funkwellen.
9. **Zwei Varianten:** A = heutige Figur, besser gespielt. B = dieselbe Figur, sparsam vereinfacht. Abschnitt 2.
10. **Kontrollbilder:** drei Szenen, je einmal A und B, also **sechs Bilder**. Vorher kostenlos als gezeichneter Bogen ohne Render.

## 2. Figurendesign

| Merkmal | Rick-Referenz | Unsere | Ursache des Problems |
|---|---|---|---|
| Kopf zu Körper | etwa 3,5 Köpfe hoch | ähnlich, Kopf etwas kleiner im Bild | kein Problem |
| Augen | halb geschlossen als Normalzustand, im Schreck große weiße Kreise | 57 % der Figurenbilder mit Lid ab 0,30 | **Schauspiel:** Der Wechsel fehlt, nicht das offene Auge |
| Brauen | kräftig, oft ungleich | können ungleich, sind dünner | beides, Braue etwas kräftiger |
| Mund | wenige klare Formen | viele Formen, klein im Bild | Bildgröße |
| Nase, Ohren | von vorn keine Nase | Knollennase | Design, erkennbar unsere: **behalten** |
| Arme, Beine | dünne Tuschestriche | dicke farbige Ärmel und Hosen | Design, erkennbar unsere: **behalten** |
| Hände | schwarze Punkte | Finger, Griffe | Finger nötig fürs Greifen, in der Totale zu klein |
| Kleidung | wenige Flächen | Falten, Knöpfe, Taschen | Design: auf dem Handy nur Unruhe |
| Kontur | etwa 5 % der Kopfbreite, unten dicker | gleichmäßiger | klein, lohnt in B |
| Kopf gegen Umfeld | hellste Fläche im Bild | siehe Messung | **Licht und Hintergrund** |
| Haltung | schräg, angelehnt, hängend | Vorbeugen im Mittel 7° | **Schauspiel** |
| Wiedererkennbarkeit | Haar und Requisit | Haar, Hut, Bart, Statur | gut, keine Baustelle |

**Messung Gesicht gegen Umfeld** (Helligkeit 0 bis 255, jeweils Mitte aller Köpfe, gemessen):

| | Gesicht | Umfeld | Unterschied je Kopf | Unruhe im Umfeld |
|---|---|---|---|---|
| Bankraub (81 Köpfe) | 155 | 165 | 4 | **11,5** |
| Pokal (18 Köpfe) | 226 | 211 | 14 | **2,6** |

Hinter den Köpfen ist der Bankraub rund viermal so unruhig, und die Köpfe heben sich kaum ab. Dasselbe Design wirkt deshalb hier schwächer als im Pokal. Die Stichprobe vom Pokal ist klein.

### Vergleichsplan A gegen B
- **A:** Zeichnung unverändert. Neue Posen, neue Reihenfolge, Gesicht heller, Hintergrund ruhiger.
- **B:** wie A, dazu nur: Falten, Knöpfe und Taschen weg, sobald der Kopf unter 25 % der Bildhöhe hat; Brauen 30 % kräftiger; größere Schreckaugen; Kontur unten dicker. Nase, Ärmel, Hautfarben und Finger bleiben. Weiße Köpfe und Strichbeine übernehmen wir nicht, das wäre Ricks Figur und nicht unsere.
- **Meine Wahl: A zuerst, B als Zusatz.** Gewinnt B nicht sichtbar in der Totale, bleibt A.
- **Ablauf:** erst `figurenblatt.mjs` (SVG, kein Render), dann nur auf Freigabe sechs Bilder in 540 × 960:
  1. **Loch, 64 s:** drei verschiedene Reaktionen. Prüft Silhouette und Kontrast in der Totale.
  2. **Robert hört etwas, 9,7 s:** nah. Prüft Augen, Brauen, stoppende Hand.
  3. **Wohnung über Roberts Schulter:** Prüft die Figur von hinten.
- **Entscheidung:** jedes Bild auf Handygröße. Wer ist wer, was fühlt die Person, was tut sie, in einer Sekunde? Mehr Bilder braucht es nicht.

## 3. Schauspiel

**Warum sie müde wirken** (gemessen am Plan, 55 Auftritte):

| Möglichkeit | Engine kann | Bankraub nutzt |
|---|---|---|
| Körperdrehung | ±90° | höchstens 38°, Mitte 26° |
| Vorbeugen | weit mehr | Mitte 7°, nur 10 von 58 über 12° |
| Kopfneigung | frei | Mitte 4° |
| Gewicht (`becken`) | ja | **0-mal** |
| Ausholen (`hol`) | ja | 8 von 91 Wechseln |
| Reihenfolge ausdrücklich (`fuehrt`) | ja | 1-mal, sonst Automatik |
| Stillhalten (`still`) | ja | 3-mal |
| Miene | 13 benannte, dazu frei einstellbar | `lauscht` und `skeptisch` machen 29 % aus |
| Versatz zwischen Figuren | frei | 16-mal reagieren mehrere am selben Ereignis |

Augen, Kopf, Rumpf und Hand laufen seit Phase 07/08 schon nacheinander, sobald sich am selben Ereignis der Blick ändert. Es fehlt also keine Bewegungstechnik. Es fehlen **Denkpausen, Größe und Reihenfolge zwischen Personen**.

**Vorschlag: Reaktionsbausteine.** Eine Zeile im Plan, daraus entstehen gewöhnliche `on`-Wechsel. Alles bleibt pro Bild berechenbar, nichts wackelt ohne Grund.

```json
{"reaktion": "horcht", "ab": "geraeusch", "wer": "robert", "ziel": "funkgeraet.mitte", "staerke": 0.8, "dann": {"wer": "kommissar", "nach": 9, "auf": "robert.kopf"}}
```

| Baustein | Ablauf in Bildern (30 je Sekunde, Startwerte) |
|---|---|
| horcht | Hand stoppt 0, Augen 2, Kopf 6, Rumpf 10, dann 12 halten |
| erschrickt | alles zugleich in 3, Gewicht nach hinten, 10 halten, dann Blick zum Nächsten |
| begreift | Augen weg 0, Lid 4, 14 halten, Brauen 18, Kopf 20 |
| zweifelt | nur eine Braue 0, Kopf neigt 6, Gewicht aufs andere Bein 14 |
| gibt nach | Schultern 0, Rumpf 5, Kopf 9, Blick zuletzt |
| schaut mit | zweite Figur sieht zuerst die **erste** an, dann das Ziel |

Regeln: Bei Überlegung führen die Augen, bei Schreck und Stoß nicht. Zwei Personen reagieren nie mit demselben Baustein im selben Bild, außer es ist der Witz. Nach jeder großen Reaktion steht die Pose lange genug zum Lesen. Eine Geste, die im selben Clip schon da war, braucht einen Grund.

## 4. Perspektiven

**Heute:** Eine Figur ist eine gezeichnete Karte, die sich zur Kamera dreht. Kopf, Haar und Ohr sind schon über Längengrade gezeichnet, der Körper dreht bis 90°.

| Ansicht | Heute | Weg |
|---|---|---|
| Front, Dreiviertel, Profil | ja | mehr benutzen |
| Dreiviertel von hinten, Rücken | nein | bestehende Zeichenlogik erweitern: Gesicht ausblenden, Hinterkopf, Rückseite der Kleidung, Reihenfolge der Arme und Beine umkehren |
| leichte Aufsicht und Untersicht | ja, bis 38° | kein neuer Aufbau nötig |

- **Mehrere fertig gemalte Ansichten:** viel Arbeit je Figur, sichtbarer Sprung beim Wechsel. Nein.
- **2,5D-Rig:** Das haben wir im Kern schon. Ein veröffentlichtes Verfahren dazu ist patentiert ([US 8,791,942](https://patents.google.com/patent/US8791942)), also nicht nachbauen, ohne das zu klären. Wir bleiben bei der eigenen Zeichnung.
- **Echte 3D-Körper:** nur für Hände und Arme in Nahaufnahme, wie jetzt beim Block. Für ganze Figuren wäre es ein Stilbruch. (Berichtigt 2027-01-02: nie getestet, siehe [FIGUREN_URSACHEN.md](FIGUREN_URSACHEN.md).)
- **Blender oder andere Engine:** kein belegter Vorteil. Das Problem liegt zuerst in der Kameraposition.

**Heute gemieden** wegen der Figuren: Umkreisen, Blick über die Schulter, Verfolgung von hinten, steile Aufsicht, Gang direkt auf die Kamera. Die Rückenansicht öffnet die ersten drei. Sie ist noch nicht erprobt.

## 5. Hände und Gegenstände

**Fall 53,2 bis 53,8 s:** Die Prüfung fragte nur, ob die Hand den Punkt erreicht. Sie tat es, nur ohne Schlüssel.

**Neu im Plan** (gebaut und getestet): `handlungen` je Einstellung, Beschreibung in [REGIE.md](REGIE.md) Abschnitt 4. Geprüft werden Figur, Hand, gehaltenes Ding, Kontaktpunkt am Ding, Ziel, Zeitraum, Richtung, im Bild oder nicht, Zustand davor und danach. Auch ohne Angabe ist ein Fehler, wenn eine leere Hand spitz an einen nackten Punkt greift, während die andere Hand etwas hält.

| Test am echten Plan | Ergebnis |
|---|---|
| v1: Schlüssel links, rechte Hand am Schloss | Fehler, zweifach erkannt |
| Schlüssel nach rechts gelegt, sonst nichts | **immer noch Fehler:** Der Bart ist etwa 15 cm neben dem Schloss |
| Hand um die Schlüssellänge versetzt | bestanden |

Daraus folgt eine Engine-Lücke: Der Plan steuert die Hand, nicht die Spitze des Werkzeugs. Gebraucht wird `"rechts": {"mit": "schluesselbund.bart", "an": "tuer.schloss"}`, die Handposition rechnet das Programm. Dazu benannte Punkte an Orten statt nackter Zahlen. Das hilft genauso bei Stift, Hörer, Tasse und Schaufel.
**Grenze:** Gemessen wird im Bild, nicht in der Tiefe. Ob eine Hand den Kontakt verdeckt, sieht man erst am Bild.

## 6. Kamera: alle 38 Einstellungen

**Der wichtigste Befund (gemessen):** In allen 26 Einstellungen mit Figuren schaut die Kamera höchstens **20° zur Seite** und höchstens **8° nach oben oder unten**. Weitere 8 schauen fast senkrecht auf einen Tisch, 4 sind Fahrten ohne Figuren. Der Film hat also praktisch zwei Kamerapositionen: frontal auf Augenhöhe und von oben. Darum wirkt er wie eine Theaterbühne. Mehr Fahrten ändern daran nichts, andere Standpunkte schon.

Kopf = Kopfhöhe in Prozent der Bildhöhe, kleinster bis größter Wert, 0 = noch nicht im Bild. W = Wohnung.

| Nr | Größe | Kopf % | Perspektive | Kamera | Motiv | Funktion | sichtbare Handlung | Blick | Wiederholung |
|---|---|---|---|---|---|---|---|---|---|
| 1 | nah → halbtotal | 0–32 | frontal | fährt zurück | Skala, dann drei Gesichter | Hook | Luft anhalten | zum Radio | – |
| 2 | Detail | – | von oben | langsam vor | leere Adresse | Problem | Stift wartet | – | Block 1 |
| 3 | halbnah | 20–22 | leicht seitlich | vor, seitlich | Kommissar, Robert | Ratlosigkeit | Schulterzucken | zueinander | W zu dritt |
| 4 | halbnah | 16–30 | frontal | fährt heran | Robert | Rückblende | dreht am Knopf | Radio | W allein |
| 5 | groß | 47–53 | leicht seitlich | vor | Robert | Entdeckung | Augen werden groß | Radio, dann vorn | stark |
| 6 | Fahrt | – | frontal | durchs Fenster | Weg des Funks | Ort wechselt | Fahrt | – | einmalig |
| 7 | Totale → nah | 0–25 | frontal | lange Fahrt | Mann auf dem Dach | Wache | spricht ins Gerät | über die Stadt | Dach 1 |
| 8 | Detail | – | von oben | vor | Butterbrote | Pause | Hände packen aus | – | Kiste 1 |
| 9 | halbnah | 17–18 | frontal | vor | Dachmann, Taube | Streit | schimpft | Gerät, Taube | Dach 2 |
| 10 | halbnah | 23–24 | frontal | Schwenk, Wischer | Robert, Hörer | Anruf | wählt, hält Hörer hin | Telefon | W allein |
| 11 | halbnah | 19–22 | frontal | vor | Beamter | Unglaube | tunkt Keks | Tasse | einmalig |
| 12 | halbnah | 17–23 | frontal | seitlich | Band, Robert | Nacht vergeht | Band läuft | Band, Kommissar | W zu zweit |
| 13 | halbnah | 18 | leicht seitlich | Kreis | alle drei | zurück zum Hook | hören mit | Radio | W zu dritt |
| 14 | halbtotal | 13–15 | frontal | hoch | Dachmann | Feierabend | steht steif auf | Ferne | Dach 3 |
| 15 | halbnah | 22–24 | frontal | vor | alle drei | Hoffnung | Gesichter hellen auf | Radio, zueinander | W zu dritt |
| 16 | Detail | – | von oben | seitlich, heran | Nachmittag | halbe Lösung | schreibt, wartet | – | Block 2 |
| 17 | nah | 25–26 | leicht seitlich | vor | alle drei | Spannung | rücken näher | Radio | W zu dritt |
| 18 | Detail | – | von oben | Rolle | Kanalknopf | Funk endet | dreht | – | Kiste 2 |
| 19 | nah → halbnah | 0–27 | frontal | fährt zurück | Nadel, dann alle | Verlust | Nadel fällt, klopft | Radio | W zu dritt |
| 20 | Überblick | – | schräg von oben | Kreis | 750 Banken | Ausmaß | Fähnchen kommen | – | stark |
| 21 | halbnah | 16–18 | frontal | vor | Leiter 1 | Suche | öffnet müde | zueinander | Reihe |
| 22 | halbnah | 16–17 | frontal | vor | Leiter 2 | Suche | öffnet müde | zueinander | Reihe |
| 23 | halbnah | 16–17 | frontal | vor | Leiter 3 | Suche | öffnet müde | zueinander | Reihe |
| 24 | Totale | 4 | leicht seitlich | Schwenk | Straße | Ort der Lösung | Bus gibt frei | zur Bank | einmalig |
| 25 | Überblick | – | flach | seitlich | Haus und Bank | Nähe | Linie | – | Modell 2 |
| 26 | halbtotal | 12–14 | frontal | heran | Tür | Hindernis | streicht über Rand | Tür | Tür frontal |
| 27 | nah | 27–28 | frontal | vor | Schlüssel | geht nicht | dreht, falsche Hand | Schloss | Tür frontal |
| 28 | nah → halbnah | 0–35 | frontal | heran | Schild MONTAG | Grund | zeigt, klopft | Schild, Tür | Tür frontal |
| 29 | nah | 29–31 | frontal | vor | Liste | falsche Ruhe | Haken | Liste | Tür frontal |
| 30 | Fahrt | – | frontal | hinein | Tür | Enthüllung | Tür schwingt auf | – | stark |
| 31 | halbtotal | 11–12 | frontal | vor, heran | Loch | Schock | alle starren | ins Loch | zu klein |
| 32 | Querschnitt | 0–5 | frontal | seitlich | Häuserzeile | Erklärung | Schnitt öffnet | – | stark |
| 33 | Querschnitt | 0–5 | frontal | Fahrt | Tunnel | Erklärung | Weg entlang | – | stark |
| 34 | Querschnitt | 0–9 | frontal | heran | Tür von zwei Seiten | Ironie | horcht | zur Tür | stark |
| 35 | Detail | – | von oben | Stoß | vier Stempel | Festnahme | Stempel | – | Tisch 1 |
| 36 | Detail | – | von oben | Stöße | Beweise | Aufzählung | Dinge landen | – | Tisch 2 |
| 37 | Detail | – | von oben | heran | Vertrag | Pointe | unterschreibt | – | Tisch 3 |
| 38 | Detail | – | von oben | zurück | Block | Schluss | schreibt Adresse | – | Block 3 |

**Wiederholt:** W frontal zu dritt 3, 13, 15, 17 (dazu Ende 1 und 19). Block von oben 2, 16, 38. Tür frontal 26, 27, 28, 29. Die drei Bankleiter 21 bis 23 sind eine gewollte Reihe und funktionieren.

### Welche Mittel wann
| Mittel | Wofür hier |
|---|---|
| über die Schulter | wir hören mit Robert mit; der Kommissar sieht den Block |
| Gegenschuss | Robert und Kommissar bei „glaubt ihm“ |
| Sicht aus den Augen | durch den Türspalt, ins Loch |
| extrem nah | nur ein Auge und die Nadel, sobald es still wird |
| Match Cut | runde Skala zu rundem Loch, Stempel zu Fähnchen |
| Querschnitt | jede räumliche Erklärung |
| stehende Kamera | wenn die Figur gerade stark spielt |
| Fokuswechsel | sparsam: auf dem Handy sieht man ihn nur bei großem Abstand |

Keine Quoten. Jede Kamerabewegung beantwortet eine Frage: Was erfährt man, wessen Reaktion trägt sie, wohin soll das Auge? Gibt es keine Antwort, steht die Kamera.

## 7. Erzählen ohne Ton und Humor

Je wichtige Szene, in Stichworten und nur wo es passt (steht jetzt in [REGIE.md](REGIE.md) Abschnitt 8): Was will die Person, was weiß sie, was wissen wir, was ändert sich sichtbar, wer reagiert wie, was erzählt das Bild zusätzlich. Bei Erklärungen: Frage, Ursache, Vorgang, sichtbare Folge.

- **Hook:** Das erste Bild zeigt den Widerspruch, nicht ein Detail davon.
- **Nebengeschichte:** höchstens eine, ohne Text verständlich, mit eigenem Ende. Die Taube auf dem Dach ist ein guter Ansatz.
- **Gegenstand mit Rolle:** führt man ihn ein, verändert er sich, und er zahlt sich aus. Block und Schlüsselbund können das, Tasse und Decke tun es noch nicht.
- **Witz:** entsteht aus dem, was die Person ernst meint. Fällt keiner ein, bleibt es ohne.
- **Schluss:** Das letzte Bild beantwortet den letzten Satz. Kein Rückgriff auf etwas, das man längst weiß.

## 8. Fallstudien am Film

| Stelle | Ursache | Vorschlag |
|---|---|---|
| 0 bis 6 s | Eine Funkskala erklärt keinen Bankraub | Erstes Bild: drei Helme dicht am kleinen Radio, dahinter eine Stadtkarte voller Bankfähnchen. Aus dem Lautsprecher kommt Bohren. Ein Finger wandert ratlos über die Karte. Vom Tunnel ist nichts zu sehen |
| 12 bis 16 s | Funk bleibt unsichtbar | Vom Dach laufen Ringe über die Häuser und treffen mehrere Antennen. Nur ein Fenster geht an: Roberts. Etwa zwei Sekunden, danach wiederverwendbar |
| 20 bis 40 s | sechs der zehn Einstellungen zeigen Figuren in der Wohnung, alle fast frontal | Einstellung 13 über Roberts Schulter, 15 nur der Kommissar mit wachsender Freude, 17 extrem nah auf Augen und Skala, 19 lange stehend: Nadel fällt, alle halten still, einer klopft aufs Gerät |
| 40 bis 46 s | 750 kleine Fähnchen, viele Kanten | In vier bis fünf Wellen von innen nach außen, hinten größer zusammengefasst und dunkler. Zahl bleibt, nur ein Viertel leuchtet zugleich |
| 53,2 bis 53,8 s | Abschnitt 5 | nah: Bart dreht im Schloss, nichts passiert, Blick zum Schild MONTAG |
| 56 s | Hand und Papier sind gleich hell | dunkleres Klemmbrett, Daumen auf dem Brett statt auf dem Papier |
| 63 bis 65 s | Start im selben Bild, gleiche Startmiene, Kopf nur 11 bis 12 % der Bildhöhe | Wachtmeister schaut sofort und weicht zurück. Kommissar bleibt stehen, nur die Augen, dann langsam die Hand zur Stirn. Filialleiter schaut zuerst die beiden an, dann ins Loch, der Schlüsselbund rutscht ihm weg. Kamera tiefer und näher, am Ende aus dem Loch nach oben |
| 65 bis 73 s | Stärke | Querschnitt als feste Erklärtechnik behalten |
| 75 bis 77 s | Der Tisch ist leer, bis das erste Ding fällt | Das erste Ding liegt schon, Kamera beginnt nah und macht mit jedem weiteren Platz |
| 82,6 bis 83,2 s | nach dem i-Punkt passiert nichts | nächste Zeile |
| 83,2 bis 85,6 s | Der Satz endet beim echten Namen, das Bild bei der Adresse | **Neuer Schluss:** Die Hand im Handschuh unterschreibt schwungvoll. Dann wischt sie sorgfältig ihre Fingerabdrücke von Stift und Papier und geht zufrieden. Die riesige Unterschrift bleibt stehen. Der Kommissar legt den Block daneben und kreist sie ein. Das spielt genau den Satz „an fast alles gedacht, nur …“, füllt den Stillstand und ist ohne Ton lustig. Die Unterschrift bleibt unleserlich, das Wischen ist als freie Szene markiert |

### Licht und Schrift
Auf dem Mietvertrag ist die Schrift tiefschwarz (**11,8 : 1**), auf dem Block mit derselben Tinte blass (**1,8 : 1** und **1,5 : 1**, gemessen am fertigen Bild). Die Farbe ist also richtig. Die Lampe hebt das helle Papier über die Leuchtgrenze, der Schein liegt dann über der Schrift.

**Allgemeine Lösung (noch nicht gebaut):** ein Material „Lesefläche“ für Papier, Schilder und Anzeigen, dessen Helligkeit unter der Leuchtgrenze bleibt, egal wie nah die Lampe steht. Dazu eine Angabe `lesen` im Plan (welcher Text, wie lange) und diese Grenzen am fertigen Bild:
Kontrast ab 4,5 : 1, Großbuchstaben ab 2,5 % der Bildhöhe, volle Schärfe, keine Hand davor, mindestens 1 s plus 0,3 s je Wort, frei von Untertitel und App-Knöpfen. Geprüft wird in halber Auflösung. Die Werte sind Startwerte.

## 9. Engine oder Regie

| Problem | Engine | Regie |
|---|---|---|
| müde, ähnliche Figuren | | **X** |
| Bühnenwirkung | Rückenansicht fehlt | **X** überwiegend |
| falscher Schlüssel | Werkzeugspitze nicht steuerbar | **X** |
| blasse Schrift | **X** Lampe und Schein | |
| unruhiger Grund hinter Köpfen | | **X** Ort und Licht |
| gleiche Reaktionen am Loch | | **X** |
| Stillstand trotz Meldung | **X** Prüfer nicht eingebunden | **X** ich habe die Meldung falsch gedeutet |
| Schluss passt nicht zum Satz | | **X** |

## 10. Widerspruch gegen ChatGPT

1. **„Ein System entwickeln“ für Nachschwingen, Gewicht, Reihenfolge:** gibt es größtenteils schon. Ein zweites System daneben wäre Verschwendung. Nötig sind Bausteine darüber.
2. **Vereinfachtes Design als gleichwertige Richtung:** Der Vergleich mit dem Pokal spricht dagegen. Zuerst Spiel, Licht und Kamera, sonst lösen wir das falsche Problem.
3. **Augen immer zuerst:** richtig beim Horchen, falsch beim Schreck und bei äußerer Kraft ([Lasseter 1987](https://courses.cs.washington.edu/courses/cse457/03au/misc/p45-lasseter-tricks.pdf)).
4. **Auf- und Untersicht als eigene Ansichten:** unnötig, das geht heute bis 38°.
5. **Die lange Liste an Kameramitteln:** als Angebot gut, als Aufgabe gefährlich. Drei neue Standpunkte in der Wohnung bringen mehr als elf Techniken im ganzen Film.
6. **Jeden Stillstand mit Handlung füllen:** nicht immer. Eine halbe Sekunde Ruhe nach einer Pointe kann richtig sein. Sie muss nur vorher geplant und begründet sein. Hier war sie es nicht.
7. **Reaktionen am Loch „zu ähnlich“:** stimmt im Ergebnis, aber nur halb als Ursache. Die Endmienen sind verschieden. Man sieht es nicht, weil die Köpfe klein sind und alle im selben Bild starten.

Recht hat ChatGPT aus meiner Sicht beim Schlüssel, beim Schluss, beim ersten Bild, bei der Wohnung und beim Renderweg.

## 11. Renderprüfung

| Frage | Vorher | Jetzt |
|---|---|---|
| Werden die Prüfungen ausgeführt? | nein, Stillstand, Hände und Bahnen liefen nur von Hand | `renderweg.py` startet `plan_pruefen.mjs` vor jedem Paket |
| Werden Fehler verschluckt? | ja, in zwei Prüfern | nein, ein Fehler in der Szene oder im Prüfer hält auf |
| Kann ein bekannter Fehler den Render starten? | ja, der Prüfer endete immer mit 0 | nein. v1 würde heute zweimal gestoppt: Einstellung 27 und 37 |
| Stimmen Vor- und Endprüfung überein? | nein. Bei Peigneur meldete die alte Prüfung sechs Stellen, mindestens fünf davon bewegen sich im Film deutlich | gleiche Grenze von 12 Bildern. Bankraub: dieselbe Stelle, auf ein Bild genau. Peigneur: keine Meldung, wie die Endprüfung |
| Bewusste Ruhe? | musste von Hand in eine zweite Datei | `ruhe` mit Pflichtgrund im Plan, beide Prüfungen lesen sie. Entschuldigt nur das stehende Bild, sonst nichts |

Verglichen wurden zwei Filme, mehr gibt es auf diesem Weg noch nicht. Untertitel zählen vorher absichtlich nicht als Bewegung. Tempo und Drehung der Kamera sind Hinweise, denn Peigneur hat zwei gewollte schnelle Fahrten.

## 12. Vorhandene Lösungen und Quellen

| Thema | Ergebnis |
|---|---|
| klassische Animation | [Lasseter](https://courses.cs.washington.edu/courses/cse457/03au/misc/p45-lasseter-tricks.pdf), [Animation Mentor zum Ausholen](https://animationmentor.com/blog/anticipation-the-12-basic-principles-of-animation/): Reihenfolge und Denkpause übernommen, dazu die Warnung vor immer gleichem Ausholen |
| Schauspiel | [Ed Hooks](https://www.routledge.com/Acting-for-Animators/Hooks/p/book/9781003289753): Reagieren ist Handeln. Buch nicht gelesen, nur Beschreibungen |
| Kamera | [ASC: Where Do You Put the Camera?](https://theasc.com/blog/shot-craft/where-do-you-put-the-camera): zuerst der Standpunkt, passt zu Abschnitt 6 |
| Hand und Ding | [three.js-Forum](https://discourse.threejs.org/t/threejs-scooter/97660): Greifpunkte gehören ans Ding. Übernehmen |
| IK in three.js | [CCDIKSolver](https://threejs.org/docs/pages/CCDIKSolver.html) braucht ein Skelettmodell. Unsere eigene Rechnung mit zwei Knochen reicht |
| Rive, Spine | [Rive](https://rive.app/rive-vs-spine), [Spine-Lizenz](https://en.esotericsoftware.com/spine-editor-license): eigener Editor, zweite Figurenwelt, bildgenaues Rechnen nicht belegt. Nein |
| Remotion-Skills | behandeln Aufbau und Render, nicht Schauspiel. Nichts zu holen |
| frühere Auswertungen | [TUTORIAL_ANALYSE.md](TUTORIAL_ANALYSE.md), [TUTORIAL_ANALYSE_2.md](TUTORIAL_ANALYSE_2.md), [WERKZEUG_RECHERCHE.md](WERKZEUG_RECHERCHE.md) gelten weiter |

Gelesen wurden meist nur Suchauszüge, keine ganzen Seiten. Nichts installiert.

## 13. Plan nach Nutzen

Aufwand: S klein, M mittel, L groß. Alles ab 2 wartet auf eine Entscheidung.

| Nr | Schritt | Aufwand | Gewinn | Fertig, wenn |
|---|---|---|---|---|
| 1 | Prüfer scharf schalten, Hände, Ruhe | erledigt | keine 22 Minuten umsonst | Tests bestehen |
| 2 | Sechs Reaktionsbausteine über der vorhandenen Bewegung | M | sehr hoch | Loch-Szene als Strichfiguren: drei klar verschiedene Reaktionen |
| 3 | Rückenansicht und Dreiviertel von hinten | M bis L | hoch | Figurenbogen mit acht Richtungen ohne Sprung |
| 4 | Lesefläche und Schriftprüfung | S | hoch | Block über 4,5 : 1 |
| 5 | Werkzeugspitze als Ziel (`mit`), benannte Punkte an Orten | S bis M | mittel | Schlüssel besteht ohne Handrechnung |
| 6 | Gesicht gegen Hintergrund messen, vor dem Render | S | hoch | Zahl je Einstellung |
| 7 | Sechs Kontrollbilder A und B | S, **braucht Freigabe** | entscheidet Design | Arman und ChatGPT wählen |
| 8 | Bankraub v2: nur Einstellungen aus Abschnitt 8 | M, **braucht Freigabe** | sehr hoch | ganzer Entwurf |

**Empfehlung:** 2 bis 6 in einem Auftrag ohne Render, danach 7, danach direkt 8. Keine weiteren Einzelproben dazwischen.
