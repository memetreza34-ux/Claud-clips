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

Stand 2027-01-01, REVIEW_REQUIRED. **Keine Variante ist endgültig.** Kamera, Raum, Licht, Ausschnitt und Haltung sind gleich, geändert sind nur die Figuren und Roberts Pullover (in C eine Strickjacke). C wurde nicht neu gerendert.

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
