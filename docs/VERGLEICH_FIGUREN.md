# Figurenvergleich A und B, Auswertung der Schritte 2 bis 7

Stand 2027-01-01, REVIEW_REQUIRED. Auftrag nach der Gegenprüfung von `bba115d`. Sechs Renderaufrufe, keiner wiederholt, 1080 × 1920.
Quelle: [vergleich.json](../projects/bankraub/vergleich.json), `src/videos/bankraub/vergleich.tsx`. Kamera, Licht, Pose, Raum und Bildnummer sind je Paar gleich, nur `schlicht` unterscheidet sich.

| Szene | A: unsere Figuren | B: vereinfacht |
|---|---|---|
| Funkgerät, Bild 80 | [A](../projects/bankraub/bilder/vergleich_funk_A.jpg) | [B](../projects/bankraub/bilder/vergleich_funk_B.jpg) |
| Tresortür, Bild 160 | [A](../projects/bankraub/bilder/vergleich_schloss_A.jpg) | [B](../projects/bankraub/bilder/vergleich_schloss_B.jpg) |
| Loch, Bild 254 | [A](../projects/bankraub/bilder/vergleich_loch_A.jpg) | [B](../projects/bankraub/bilder/vergleich_loch_B.jpg) |

**Nach den Bildern geändert:** Im Bild der Tresortür fehlt dem Filialleiter die Pupille (A und B). Das Auge im Profil ist danach in der Engine behoben und nur in der Skizze geprüft, nicht gerendert.

## Die zehn Fragen

**1. Welche Variante?** A als Grundlage, mit drei Dingen aus B: kräftigere Brauen, etwas größere Augen, ruhigere Kleidung ohne Rippen und Falten. Nicht übernehmen: die Fäustlinge. Am Loch sagen gespreizte Finger „Schreck“, der Fäustling sagt nichts. Auch Wangen und Glanzpunkt im Auge bleiben, ohne sie wirken die Gesichter leerer. Der Unterschied zwischen A und B ist viel kleiner als der zwischen v1 und diesen Bildern. Das Design war nicht unser Hauptproblem. Diese Mischung ist ein Vorschlag und nicht gebaut.

**2. Was fehlt zu Rick.clips?** Gesichter tragen bei ihm das Bild, bei uns oft noch der Raum. Unsere Schatten auf Figuren in dunklen Räumen sind zu tief: Der Kommissar am Funkgerät und der Wachtmeister am Loch liegen fast im Schwarz. Übergänge in der Bewegung sind nur als Skizzenfolge gesehen, nicht als Film. Die Körper bleiben Flächen.

**3. Was hat die Rückenansicht ermöglicht?** Über die Schulter (Bild 1), die Kamera quer an der Tür entlang (Bild 2), der Blick über das Loch in die Tiefe (Bild 3). Dazu rechnerisch: Schuss und Gegenschuss ohne Neustellen der Figuren, Umkreisen, jemand geht von uns weg. Diese vier sind nicht gerendert. Nicht möglich bleibt: steiler als 38° auf Figuren.

**4. Welche Bewegungsprobleme bleiben?** Keine Sprechbewegung. Hände sind Flächen zur Kamera. Zwei Figuren berühren sich nicht wirklich. Stoff und Haar schwingen kaum nach. Beim Umdrehen wechselt die Zeichnung am schnellsten im Sitzen (größter Schritt 33 % der Fläche je 3°, im Mittel 16 %). Ob das im Film stört, zeigt erst ein Film.

**5. Größter sichtbarer Unterschied?** Die Kameraposition, mit Abstand. Danach die gestaffelten Reaktionen, danach die Schrift. Das Figurendesign kommt zuletzt.

**6. Welche Empfehlungen waren falsch?**
- Meine: „Alle Figuren sind frontal.“ Die *Kamera* stand vorn, die Figuren waren oft 15 bis 35° gedreht. Das Problem war der Ort der Kamera.
- Meine: Mehr Unschärfe löst den unruhigen Grund. Am Loch hat sie den mitspielenden Wachtmeister mit weichgezeichnet. Versetzen ist besser als Verwischen.
- Meine: Die Handprüfung sei brauchbar. Sie hatte in v1 keine einzige Handlung geprüft.
- Eure: Vereinfachte Hände. Im Vergleich verlieren sie Ausdruck.
- Eure: 4,5 : 1 für alle technischen Beschriftungen. Für Schrift, die man lesen soll, ja. Die Zahlen auf der Funkskala (3,5 : 1) sind Dekoration.

**7. Aufwand je Video?** Die Prüfung vor dem Render dauert bei 38 Einstellungen etwa eine Minute länger. Im Plan kommen je Einstellung ein Satz `blickwinkel` und oft eine Zeile `reaktionen` dazu. Dafür entfallen viele Posen von Hand. Neue Orte brauchen zwei Seitenwinkel und Kontaktpunkte.

**8. Was greift von selbst?**

| Automatisch | Braucht eine Entscheidung |
|---|---|
| Figur stimmt aus jeder Richtung, sobald `richtung` gesetzt ist | wohin sie schaut und wo die Kamera steht |
| Reaktion passt sich Wesen, Pose, Ding und Wiederholung an | wer reagiert, wer nicht, wie stark |
| jede Hand mit `mit` wird geprüft, fehlendes `mit` als UNGEPRÜFT gemeldet | die Geste selbst |
| `lesen` begrenzt das Licht; zu kleine, unscharfe, verdeckte Schrift hält den Render auf | was gelesen werden soll |
| Hinweis bei fehlendem `blickwinkel`, lauter Frontalen, unruhigem Grund, grellem Licht, unscharfen oder angeschnittenen Spielenden | ob der Hinweis recht hat |
| neue Projekte starten mit natürlicher Bewegung, raumfesten Figuren und leerem `blickwinkel` | Ort, Licht, Stimmung |
| | Kontrast am echten Bild messen (`schrift_messen.py`), nicht im Renderweg |

**9. Welche Grenzen bleiben?** Flache Hände und Dinge. Kein Kontakt zwischen Figuren. Keine Lippen. Die Skizze kennt weder Schatten auf Figuren noch Leuchten: Deshalb sah der Wachtmeister dort gut aus und im Render nicht. Die Bildprüfung sieht keine Gegenstände vor oder hinter Köpfen, die Antenne an der Wange des langen Polizisten hat sie nicht gemeldet.

**10. Was als Nächstes?** Die Helligkeit spielender Gesichter: Schatten auf Figuren in der Skizze mitrechnen und eine Untergrenze für Gesichter, die mitspielen. Dann ein kurzer Bewegungstest einer Reaktion, damit wir Übergänge sehen und nicht nur Standbilder. Erst danach die Mischung aus A und B.

## Messwerte

| | v1 | jetzt |
|---|---|---|
| Kontrast Schrift auf dem Block, Endbild | 1,5 bis 1,8 : 1 | 10,3 und 9,9 : 1 |
| geprüfte Handlungen im Plan | 0 | 2 in den drei Szenen, beide bestanden |
| Kamera zum Hauptgesicht | fast immer gerade davor | 35° (Robert), 65° (Filialleiter); im Lochbild stehen zwei Gesichter weiter fast frontal, die Kamera aber seitlich im Raum |
| Gesichtshelligkeit 0 bis 255 | | Robert 162, Filialleiter 177 und 208, Kommissar am Funkgerät 28, Wachtmeister am Loch 36 |

Kein Vergleich im Film: Alle Aussagen zur Bewegung stammen aus Skizzenfolgen.

# Variante C, drei Bilder und ein Bewegungstest

Stand 2027-01-01, REVIEW_REQUIRED. Plan: [shots.json](../projects/bewegungstest/shots.json). Bilder: [Funk](../projects/bewegungstest/bilder/c_funk.jpg), [Tür](../projects/bewegungstest/bilder/c_tuer.jpg), [Loch](../projects/bewegungstest/bilder/c_loch.jpg), [Film als Bogen](../projects/bewegungstest/bilder/film_bogen.jpg), [Film](../projects/bewegungstest/bilder/bewegungstest_c.mp4). Der Film ist bisher nur an Bildfolgen beurteilt (rund 100 Einzelbilder, teils jedes zweite Bild), nicht in Bewegung angesehen.

1. **Besser als A und B?** Ja: Gesichter sind in allen drei Räumen lesbar, Hände behalten ihren Ausdruck. Ein Teil des Gewinns kommt von Licht und Kamera. Schlechter: dunkle Kleidung ist ausgewaschen.
2. **Was wirkt noch künstlich?** Am Loch halten alle ihre Endpose zu lange. Der Schreck des Wachtmeisters friert mit erhobenen Händen ein. Roberts freie Hand ist in sechs Bildern oben (mit Bogen und Nachschwingen), wirkt von der Hüfte aus aber hart und sieht danach wie Winken aus. Beine stehen fast still.
3. **Grenzen flacher Figuren?** Hände drehen sich nicht räumlich, Unterarme kreuzen im Profil den Körper, keine Lippen, kaum Stoff.
4. **Miteinander?** Blick und versetzte Reaktion ja. Berühren, geben, schieben ist nicht gezeigt. Die Hand des Wachtmeisters am Mantel des Kommissars ist Überlappung, kein Kontakt.
5. **Größter nächster Unterschied?** Nach der Reaktion weiterspielen (zweite kleine Handlung), dann Kleidung im Dunkeln, dann Gewicht in den Beinen.
6. **Technik oder Regie?** Vor allem Regie. Technisch fehlen die Kleidung im Figurenlicht und Lippen, falls jemand spricht.
7. **Weniger Aufwand?** Orte mit geprüften Dreiergruppen und Winkeln, Gefühle statt Handposen, erst Skizze, dann ein Render. Dieser Test brauchte keine Wiederholung.
8. **Kritik an den Empfehlungen?** Zehn Gefühle auf einmal sind mehr, als ein Short braucht; gerendert sind fünf. Drei Situationen in zehn Sekunden lassen zu wenig Zeit für Pausen. Das hohe Schloss war ein Problem des Orts, nicht der Körper.

# Variante C gegen Variante D (Strichfiguren), drei Bilder

Stand 2027-01-01, REVIEW_REQUIRED. **Entscheidung danach: D ist abgelehnt, siehe vierter Teil.** Die Bewertung unten ist der damalige Stand. Kamera, Raum, Licht, Ausschnitt und Haltung sind gleich, geändert sind nur die Figuren und Roberts Pullover (in C eine Strickjacke). C wurde nicht neu gerendert.

- [Figurenbogen D](../projects/variante_d/bilder/figurenbogen_d.jpg): vier Personen, je zehn Situationen, gezeichnet
- [Funkgerät](../projects/variante_d/bilder/vergleich_funk.jpg) · [Tresortür](../projects/variante_d/bilder/vergleich_tuer.jpg) · [Loch](../projects/variante_d/bilder/vergleich_loch.jpg) · [alle sechs in Handygröße](../projects/variante_d/bilder/handy.png) (je Paar links C, rechts D)

**Das Funkbild ist einen Schritt älter.** Es zeigte zwei Fehler, die danach behoben wurden: heller Saum zu stark (Beine wirken wie Röhren), Brauen des Polizisten unter dem Helm. Die Freigabe ließ kein viertes Bild zu. Der Bogen zeigt den neuen Stand.

## Was die Referenz zeigt (38 Einzelbilder aus 20 Shorts, selbst angesehen)
| Merkmal | Referenz | C | D |
|---|---|---|---|
| Kopf | fast weiß, hellste Fläche im Bild | Hautton | cremeweiß, dunkle Haut bleibt dunkel |
| Arme, Beine | ein Tuschestrich | Ärmel und Hosen mit zwei Konturen | ein Strich, dazu Bündchen in Kleiderfarbe |
| Hände | schwarze Punkte | Finger | Fäustling mit Daumen, Finger nur zum Zeigen, Abwehren, Greifen |
| Augen | Punkt mit schwerem Lid, in Ruhe müde | weißes Auge mit Pupille | wacher Punkt, erst bei Schreck weiß |
| Rumpf | bei fast allen dieselbe Bohne | Kleidung mit Falten, Knöpfen | je Person eine Grundform: Fass, Rechteck, Glocke, Birne |
| Raum | sehr detailliert | ebenso | ebenso |

Eigen an D sind Bündchen, Fäustlinge, Grundformen und wache Augen. Kopf, Strichglieder und schwere Lider beim Zweifeln bleiben nah an der Referenz.

## Die zehn Fragen
1. **Kanal:** D, knapp. Ernste Räume mit schlichten Figuren erzeugen Komik von selbst, und D passt zu Erklärthemen besser als zu Kriminalfällen allein. Preis: C ist unverwechselbarer, weiße Strichfiguren haben viele Kanäle.
2. **Minimalistisch:** D, eindeutig. 39 bis 48 gezeichnete Teile je Figur statt 105 bis 142.
3. **Smartphone:** D bei Köpfen und Gefühlen, an der Handyansicht sofort zu sehen. C bei der Blickrichtung: Am Loch schaut der Kommissar in C hinunter, in D zu uns.
4. **Schauspiel:** heute C. Weiße Augen zeigen den Blick, die Nase zeigt die Richtung. D ist stark bei Schreck, Lachen, Zweifel und bei Armhaltungen, schwach bei leisen Blicken und im Profil.
5. **Animation:** gleich schnell, beide benutzen dieselben Gelenke, Griffe und Reaktionen. Schneller ist D nur beim Entwerfen neuer Personen.
6. **Hochwertiger:** im Standbild C an der Tür, D am Funkgerät. D lebt davon, dass der Raum die Arbeit macht. In leeren Räumen würde es billig wirken.
7. **Viele Themen und Epochen:** D. Hut, Grundform und eine Farbe genügen für eine neue Figur. Ausnahme: Geht es um die Kleidung selbst, hat C mehr zu zeigen.
8. **Probleme der Stricharme:** verschwinden vor dunklem Grund und dunkler Kleidung, der helle Saum rettet das und stört zugleich. Das Kantenlicht der Engine malt auf so schmale Glieder eine zweite Linie. Zwei Arme vor dem Körper verwirren (Robert). Arme wirken ohne Kraft, schweres Heben braucht Körperhaltung. Die Schatten der Beine sind dünn.
9. **Meine Wahl:** D als Richtung, aber nicht in diesem Zustand. Vorher drei Korrekturen: weißes Auge, sobald jemand etwas Bestimmtes ansieht; kleiner Nasenansatz nur in Seitenansicht; Kantenlicht auf Armen und Beinen aus. Gelingt der Blick damit nicht, nehme ich C.
10. **Ablehnen würde ich:** „keine Nase“ als feste Regel, denn im Profil fehlt sonst die Richtung. Punktaugen immer. Weiße Köpfe für alle: Der Wachtmeister bleibt dunkelhäutig (in D zu hell geraten). Und die Annahme, einfachere Figuren seien automatisch schneller animiert.

## Offene Fehler in D
Blick nach unten zu schwach · halb geschlossenes Auge an der Tür wird ein schwarzer Block · Lichtlinien auf den Beinen · Hautton des Wachtmeisters zu hell · Schnurrbart und offener Mund verschmelzen.

# Referenzvergleich und Entwurf Variante E

Stand 2027-01-01, REVIEW_REQUIRED. D ist von Arman und ChatGPT abgelehnt. **C bleibt Standard.** E ist nur gezeichnet: kein Render, kein Schalter im Plan, keine Änderung an der Engine.

- [C, D und E in denselben fünf Haltungen](../studien/bilder/bogen_c_d_e.jpg) · [E allein](../studien/bilder/bogen_e.jpg) · [nah: neutral und Skepsis](../studien/bilder/nah_c_d_e.jpg)
- Das Blatt mit den acht Referenzausschnitten liegt nur lokal (`out/studie_e/`), fremde Bilder kommen nicht ins Repo.
- Neu zeichnen: `node studien/bogen_cde.mjs <ziel.svg> [C,D,E] [figur,…] [haltung,…]`

## Gemessen und gesehen
Referenz: Messbericht der Vorlage, dazu eigene Ablesung mit Raster an vier Figuren. C, D, E: an Robert im Bogen abgelesen, Genauigkeit etwa 5 %. Alles in Kopfbreiten, außer wo anders genannt.

| Merkmal | Referenz | C | D | E |
|---|---|---|---|---|
| Rumpfbreite | 0,80 (0,58 bis 0,97) | 0,71 | 0,67 | 0,69 |
| Kinn bis Rumpfende, in Kopfhöhen | 1,1 | 0,98 | 0,96 | 1,03 |
| Armstärke | 0,05 | etwa 0,18 mit Kontur | 0,066 und Saum | 0,053 |
| Augenabstand | 0,26 | 0,30 | 0,29 | 0,25 |
| Hand | dunkler Punkt, 0,11 | Finger, hell | Fäustling, hell | dunkler Punkt, 0,12 |

**Die Maße erklären den Unterschied nicht.** C, D und E haben fast gleiche Proportionen. Die Wirkung kommt aus dem, was man nur sieht:

| Gesehen | Referenz | D |
|---|---|---|
| Rumpf | Bohne, unten voll rund, kippt als Ganzes mit der Haltung | gerader Boden mit Ecken, wirkt wie ein Brett |
| Schultern, Armansatz | keine Schulter, Strich beginnt am oder im Rumpf | dicker Strich beginnt sichtbar auf der Brust |
| Arme, Beine | ein Schwung, oft leicht schief | Knick am Ellbogen, Lichtlinie |
| Hände | gehören zum Arm, fallen nicht auf | hellster Fleck neben dem Kopf, durch Bündchen abgetrennt |
| Augen, Lider | Lidstrich über halber Scheibe, Ruhe wirkt müde | wache Punkte, halb zu wird ein schwarzer Block |
| Licht | Kopf fast flach, Rumpf mit breitem Verlauf und Glanzstreif | Kopf plastisch, Rumpf flach: genau umgekehrt |
| Kleidung | drei bis fünf Teile, folgen der Rundung | flache Flächen mit geraden Linien |
| Umgebung | Figur fasst etwas an oder lehnt daran, Raumfarbe liegt auf ihr | steht davor, weißer Kopf und weiße Hände fallen heraus |
| Silhouette | Hut, Haarspitze oder Haube macht die Person | vier Körperformen, aber kaum Kopfform |

## Die fünf Antworten
1. **Warum wirkt D schlechter?** D hat die Details von C weggenommen und nichts dafür gegeben. Übrig blieben eckige Flächen, helle Handschuhe und leere Augen.
2. **Was macht die Referenz besser?** Wenige Formen, aber jede weich, schief und in Haltung. Der Körper spielt als ein Stück, das Lid spielt den Witz, und fast jede Figur hat gerade etwas zu tun.
3. **Was haben wir übersehen?** Die Bohne stand in unserer eigenen Tabelle und wurde trotzdem durch Rechteck und Glocke ersetzt. Der Messbericht der Vorlage lag vor und wurde für D nur zum Teil gelesen. Bündchen, Fäustlinge und wache Augen waren eigene Entscheidungen, um Abstand zur Referenz zu schaffen. Alle drei haben das Bild verschlechtert. Auch die Empfehlung für D war falsch.
4. **Welche Variante für einen professionellen Kanal?** **C, in der Form des Kaffeevideos.** E ist die bessere Strichfigur und schlägt D in jeder Haltung. Aber E ist nah an der Referenz und wäre schwer als eigener Kanal zu erkennen. E ist außerdem weder im Raum noch in Bewegung geprüft. Der Bogen von D sah auch besser aus als seine Render.
5. **War das Kaffeevideo schon die bessere Richtung?** Ja. Es ist dieselbe Figurenfamilie wie C, nur ruhiger angezogen: helle Haut ohne rote Wangen, ein langes Kleidungsstück in einer kräftigen Farbe, heller Gürtel, heller Raum, Figur groß im Bild, eine klare Handlung. In Bankraub C kamen dunklere Haut, Wangen, Taschen, Knöpfe und gedämpfte Farben dazu. Das nahm Wirkung weg.

## Empfehlung
C behalten und die Suche nach Varianten beenden. Aus dem Kaffeevideo übernehmen: eine kräftige Hauptfarbe je Figur, keine Wangen, höchstens fünf Kleidungsteile. Aus E übernehmen: unten runder Rumpf statt gerader Kante, Glanzstreif auf dem Stoff. Das sind Anpassungen an C, keine neue Variante. Nichts davon ist umgesetzt.

## Schwächen von E
Dunkle Arme verschwinden vor dunkler Kleidung und dunklem Grund · zwei Arme vor dem Körper verwirren beim Vorbeugen · Gesten sind kleiner, weil die Hand ein Punkt ist · Wachtmeister mit dunkler Haut nicht gezeichnet · Licht und Raum ungeprüft.

# Fünfter Teil: C gegen E in unserer Welt (2027-01-01, REVIEW_REQUIRED)

E ist an die Engine angeschlossen und in denselben drei Szenen gerendert. Orte, Kameras, Lichter und Standpunkte sind gleich, das prüft `tests/variante_e.test.mjs`.

**Der Vergleich ist nicht ganz fair:** E hat neues Spiel bekommen (Haltung, Blick, Gesten, Wesen) und kräftigere Kleiderfarben, C wurde nicht neu gerendert. Ein Teil des Vorsprungs bei Persönlichkeit kommt daher und wäre auch in C möglich.

| | C und E | E groß |
|---|---|---|
| Funkgerät | [Vergleich](../projects/variante_e/bilder/vergleich_funk.jpg) | [Bild](../projects/variante_e/bilder/e_funk.jpg) |
| Tresortür | [Vergleich](../projects/variante_e/bilder/vergleich_tuer.jpg) | [Bild](../projects/variante_e/bilder/e_tuer.jpg) |
| Loch | [Vergleich](../projects/variante_e/bilder/vergleich_loch.jpg) | [Bild](../projects/variante_e/bilder/e_loch.jpg) |

Dazu: [Handygröße](../projects/variante_e/bilder/handy.png) · [Kaffeevideo und E](../projects/variante_e/bilder/kaffee_e.jpg) · [vier Persönlichkeiten, gezeichnet](../studien/bilder/persoenlichkeit_e.jpg). Das Blatt mit den Referenzen liegt nur lokal.

## Die sieben Fragen
1. **Hochwertiger?** E. Die Form ist klarer, der Stoff wirkt rund, nichts ist überladen. C ist nur bei Händen und Kleidung feiner.
2. **Passt besser in unsere Welt?** E. Unsere Räume sind dicht und bunt, die einfache Figur hebt sich besser ab. In C verschwimmen Jacke, Taschen und Falten mit dem Hintergrund.
3. **Mehr Persönlichkeit?** E. Am Loch erkennt man auch in Handygröße drei verschiedene Menschen. Ein Teil davon ist das neue Spiel, siehe oben.
4. **Humorvolle Erklärvideos?** E. Lid, Blick und Körperform tragen den Witz ohne Text.
5. **Geschichte, Wissenschaft, Kultur, Gedankenexperimente?** E für fast alles, weil eine neue Person nur Kopfform, Haar und ein Kleidungsstück braucht. C ist im Vorteil, wenn die Tracht oder eine Handarbeit selbst das Thema ist. Geprüft ist das nur an Bankraub-Szenen.
6. **Was bleibt zu den Referenzen?** Dort sind die Räume heller und ruhiger, die Posen schräger, die Augen kleiner und müder, die Arme gleichmäßig schwarz. Unsere Augen sind groß und weiß. Das ist auch unser wichtigster eigener Zug, zusammen mit den Körperformen und dem Raumlicht. Die Nähe zur Referenz bleibt trotzdem sichtbar.
7. **Langfristig?** **E.** Meine frühere Empfehlung für C nehme ich zurück: Im Raum hält E, was die Zeichnung versprach. Bedingung ist ein kurzer Bewegungstest, denn E wurde noch nie in Bewegung gesehen.

## Fehler in den drei Bildern
- **Funkgerät:** Arme und Beine sind zu hell und graubraun. Das Figurenlicht hebt dunkle Töne stärker als die Skizze zeigt. Für die Bilder 2 und 3 ist der Ton korrigiert (`TON` in `figur_e.ts`), Bild 1 wurde wegen der Grenze von drei Rendern nicht wiederholt.
- **Tresortür:** Die Hand am Schlüssel ist ein dunkler Klumpen, der Griff ist schlecht lesbar. Hier ist C besser.
- **Loch:** Der Kommissar schaut eher nach vorn als ins Loch. Die Brauen des Wachtmeisters verschwinden im Haar. Die Haare des Filialleiters sind am Rand angeschnitten.
- **Arme:** Vor den dunklen Fächern sind die Hände des Wachtmeisters erkennbar, aber schwach.

# Sechster Teil: E in Bewegung (2027-01-01, REVIEW_REQUIRED)

Ein Render, 9,9 s, halbe Auflösung, stumm, 297 Bilder, kein defektes Bild. Dieselben drei Szenen und Zeitpunkte wie Test C.

[C und E nebeneinander](../projects/bewegungstest_e/bilder/vergleich_c_e.mp4) · [Test E](../projects/bewegungstest_e/bilder/bewegungstest_e.mp4) · [Test C](../projects/bewegungstest/bilder/bewegungstest_c.mp4) · [Bogen](../projects/bewegungstest_e/bilder/vergleich_bogen.jpg)

**Zwei Einschränkungen.** Der Vergleich misst nicht nur das Design: E ist neu inszeniert, C nicht, und am Loch steht eine neue Kamera. Und ich habe Einzelbilder und Messwerte geprüft, kein laufendes Video. Rhythmus und Fluss muss ein Mensch beurteilen.

## Die sechs Fragen
1. **Welche Figuren wirken lebendiger?** E. Robert lässt los, weicht zurück und greift wieder zu. Der Filialleiter zielt daneben, erschrickt und stemmt sich dagegen. Am Loch reagieren drei Personen nacheinander. In C bleibt Robert am Knopf und der Kommissar steht fast still. Viel davon ist Spiel, das auch C könnte. Vom Design kommen der biegsame Körper, die Lider und der Blick.
2. **Was wirkt künstlich?** Der Wachtmeister schiebt seine Hand in zwei Bildern hoch, das ist sehr schnell. Der Filialleiter hält den Schreck am Loch fast nur mit dem Gesicht, der Körper bleibt steif. Langers Zeigen ist eine Geste ohne klares Ziel. Die Füße stehen in allen drei Szenen fest, niemand macht einen Schritt.
3. **Sind die Hände verständlich?** Am Drehknopf ja, am Schlüssel besser als im Standbild, aber weiter klein und dunkel. Langers Zeigehand ist nur ein Punkt neben der Antenne. Die stützende Hand an der Tür ist ebenfalls nur ein Punkt. Bei feiner Handarbeit bleibt C besser.
4. **Sind die Strichglieder jederzeit sichtbar?** **Nein.** Vor hellen Flächen sehr gut. Im dunklen Tresorraum gehen die Hände des Wachtmeisters unter: Kontrast zur Umgebung unter 1,5 in 80 % (links) und 57 % (rechts) der gemessenen Bilder, in C 2 % und 0 %. Außerdem ist Roberts Arm beim Zurückzucken kurz verdeckt. Das ist der Preis der gleichmäßig dunklen Glieder.
5. **Überzeugend im Raum?** Ja, am Loch deutlich besser als C: vorn, Mitte und hinten sind klar, alle schauen auf denselben Punkt. Der Wachtmeister ist rechts zeitweise angeschnitten.
6. **Langfristig?** **E.** Die Figur trägt Witz und Gefühl auch klein auf dem Handy, und neue Personen sind schnell gebaut. C bleibt vollständig erhalten.

## Was E für jede Produktion verlangt
- Hände vor dunklem Grund brauchen eine helle Fläche dahinter: Licht, Wand oder Kleidung. Das löst die Szene, nicht eine neue Figur.
- Wichtige Gesten bekommen Finger, kein nackter Punkt.
- Große Gefühle gehen durch den ganzen Körper, auch durch die Füße.

Damit ist die Figurendesign-Phase aus meiner Sicht abgeschlossen. Die Entscheidung liegt bei Arman und ChatGPT.

Messweise: Helligkeit an der berechneten Handmitte gegen einen Ring von 13 bis 18 Bildpunkten, jedes zweite Bild. Bei greifenden Händen trifft die Stelle nicht immer die Hand, deshalb stehen hier nur die freien Hände des Wachtmeisters.
