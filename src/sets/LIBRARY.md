# Set-Bibliothek

Erzeugt von `node scripts/library_md.mjs` aus `src/sets/`. Nicht von Hand ändern.

Ein Clip schreibt nur `projects/<name>/shots.json`. Pro Shot:
- `place`: ein Ort unten
- `kamera`: Schritte, der erste nennt den Winkel: `[{"von": "winkel"}, {"vor": 0.3}]`. Alles dazu in `docs/REGIE.md`
  (alte Pläne ohne `"fassung": 2`: `cam`, `punch`, `kick`)
- `word` und Effekte: ein Wort der Einstellung oder `"@ereignis"`
- `cast`: `{"who": Person, "at": Marke, "expr", "arms": [links, rechts], "look", "facing", "hold", "on": [{"word", "expr", "arms", "walk": Marke, "hold"}]}`
- `crowd`: Anzahl Passanten (nur Orte mit Menge)
- `text`: `{"tafel": "..."}` für die Schrift-Flächen des Orts, `\n` = neue Zeile

Personen: forscher, assistent, passant, chef, reporter, arbeiter, dame, kind. Eigene Personen unter `"people"` oben in shots.json anlegen.
Gesichter (`expr`): neutral, stern, grin, laugh, smile, smile_closed, nervous, shock, relief, dazed, pained, whistle.
Arme: hang, point, up, wave, hip, belly, temple, lift, reach, cross, cheek, thumb.
In der Hand (`hold`, rechte Hand, `""` = weglegen): clipboard, mug, paper, phone, book, wrench, toast.
Eigene Person (`"people"`): `{"jacket", "pants", "boots", "skin", "hat", "hair", "cap", "coat", "glasses", "beard", "moustache", "tie", "belt", "dress", "build", "hold"}` (Farben als #hex).
Hüte (`hat`): hair, bald, cap, beanie, fedora, hardhat, tophat, bonnet (Farbe in `hair` bzw. `cap`). Körper (`build`): adult, thin, round, stout, kid.
Fehler (unbekannter Winkel, Marke, Person oder Wort) stoppen das Rendern mit einer klaren Liste.

## labor
Versuchslabor: hohe Stahlfenster, Messpult mit Monitor, Prüfstand auf Schienen, Werkbank mit Maschine, Regale. Für Forscher, Erfinder, Experimente, Messungen.

**Winkel**
- `weit`: ganzer Raum schräg von rechts vorn, Prüfstand in der Mitte
- `pult_total`: ganze Figur am Pult mitten im Bild, Raum drumherum (Rick-Totale)
- `pult`: Person am Messpult, Monitor und Fenster dahinter
- `pult_nah`: nah auf Monitor und Gesicht am Pult
- `kante`: tief und nah an der Pultkante: Dinge fallen vom Pult zu Boden, Insert
- `pruefstand`: tief auf den Prüfstand, Insert
- `werkbank`: von oben auf die hintere Werkbank, Plan an der Wand
- `maschine`: nah auf die Maschine mit Kolben, Insert
- `ueberblick`: Totale: Rollwagen angeschnitten links vorn, Figur auf Marke mitte, Prüfstand und Wand mit Lichtfleck dahinter (nur mit Look)
- `versuch`: Totale mit Handlung: Figur auf Marke versuch hinter der Werkbank, Schauzylinder rechts davor (nur mit Look)
- `gesicht`: Nahaufnahme Kopf und Schultern auf Marke mitte (nur mit Look)
- `schnittbild`: Objektaufnahme Schauzylinder, hochkant, mit Schild hinweis (nur mit Look)
- `vergleich`: Objektaufnahme: zwei gleiche Gläser nebeneinander (nur mit Look)

**Marken**
- `pult`: vor dem Messpult (Winkel pult, pult_nah)
- `nachbar_l`: links neben dem Messpult, Kollege (Winkel pult_total)
- `nachbar_r`: rechts neben dem Messpult, Kollege (Winkel pult_total)
- `mitte`: vor dem Prüfstand (Winkel weit)
- `pruefstand_l`: auf dem Prüfstand links
- `pruefstand_r`: auf dem Prüfstand rechts
- `werkbank`: an der hinteren Werkbank (Winkel weit, werkbank)
- `versuch`: hinter der vorderen Werkbank, links vom Schauzylinder (Winkel versuch)
- `fenster`: hinten links am Fenster

**Schrift-Flächen**: monitor (sonst "MESSUNG  /  ZEIT"), schild (sonst "VERSUCHSRAUM"), plan (sonst "VERSUCH 1")

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `toast`: Butterbrot rutscht vom Messpult, halbe Drehung, landet auf der Butterseite (Winkel pult, kante)
- `toast_zeitlupe`: dasselbe in Zeitlupe, über gut 2 Sekunden (Winkel kante)
- `schnitt`: Abdeckung des Schauzylinders gleitet weg, Schnittkanten und Kolben sichtbar (Winkel schnittbild, nur mit Look)
- `waerme`: Gas wird heiß, Teilchen werden schneller, Kolben samt Gewicht steigt, Pfeil erscheint (Winkel schnittbild, versuch, nur mit Look)
- `vergleich`: rechtes Glas füllt sich, linkes bleibt (Winkel vergleich, nur mit Look)

## bruecke
Moderne Fußgängerbrücke über einen breiten Stadtfluss, Uferpromenade mit Laternen, Häuserzeilen, Kuppelkirche dahinter. Für Stadt, Menschenmengen, Brücken, Ufer, draußen.

**Winkel**
- `totale`: ganze Brücke über dem Fluss, Stadt und Kuppel, langsamer Flug
- `totale_links`: Gegenschuss der Totale von links
- `deck_hoch`: von oben über das Deck, gut für Menge
- `deck`: Augenhöhe längs über das Deck
- `deck_nah`: nah auf Person vorne am Deck
- `deck_tief`: ganz tief auf Fußhöhe, Insert Füße/Boden
- `gelaender`: nah aufs Geländer rechts, Fluss dahinter, Insert Hand
- `unter_deck`: unter der Brücke: Pfeiler, Stahlarme, Fluss

**Marken**
- `vorne`: vorne auf dem Deck (deck_nah, deck)
- `vorne_links`: links daneben
- `gelaender`: am rechten Geländer (gelaender)
- `mitte`: Mitte des Decks, weiter hinten
- `hinten`: weit hinten auf dem Deck

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `welle`: Fahrbahn wellt sich auf und ab (wie ein Teppich), wird stärker
- `verdrehen`: Fahrbahn verdreht sich seitlich, immer heftiger
- `reissen`: Mittelstück reißt und stürzt in den Fluss (danach bleibt es weg)

**Menge**: ja (`"crowd": 6-16`)

## kueche
Helle Frühstücksküche in Morgensonne: Fenster über der Spüle, Fliesen, Küchenzeile mit Herd, Kühlschrank, Frühstückstisch mit Teller, Toast und Kaffee. Für Alltag, Zuhause, Frühstück, Essen.

**Winkel**
- `weit`: ganze Küche von vorn rechts, Tisch in der Mitte, Fenster links
- `tisch_total`: ganze Figur am Tisch mitten im Bild, Küche drumherum (Rick-Totale)
- `tisch`: Person am Frühstückstisch, Fenster und Theke dahinter
- `tisch_nah`: nah auf das Gesicht hinter dem Tisch
- `teller`: tief und nah auf Teller und Toast an der Tischkante, Insert
- `boden`: ganz tief auf den Boden vor dem Tisch: hier landet der Toast, Insert
- `theke`: Küchenzeile und Fenster mit Sonne, Person an der Spüle

**Marken**
- `tisch`: hinter dem Frühstückstisch, Blick zur Kamera (Winkel tisch, tisch_nah, weit)
- `tisch_rechts`: rechts am Tisch (Winkel weit, tisch)
- `spuele`: an der Spüle unter dem Fenster (Winkel theke, weit)
- `mitte`: frei neben dem Tisch, ganze Figur (Winkel weit)
- `herd`: am Herd (Winkel theke, weit)
- `vorne`: vorne links im Raum (Winkel weit)

**Schrift-Flächen**: kalender (sonst "MAI 1995")

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `toast`: Toast rutscht vom Teller über die Tischkante, halbe Drehung, landet auf der Butterseite (Winkel teller, boden, tisch)
- `toast_zeitlupe`: dasselbe in Zeitlupe, gut 2 Sekunden (Winkel boden, teller)

## schwimmbad
Helles Hallenbad: Sprungturm mit 3-m-Brett links über dem Becken, Bahnen mit Leinen, große Fenster, Bademeisterstuhl. Für Sport, Sprung, Fallen, Wasser.

**Winkel**
- `weit`: ganze Halle vom Beckenrand rechts, Turm und Brett links
- `turm`: tief vom Beckenrand hoch auf das Brett und den Springer (ganze Figur)
- `wasser`: tief über dem Wasser, wo der Springer eintaucht, Insert

**Marken**
- `brett`: vorn auf dem 3-m-Brett (Winkel turm, weit)
- `wasser`: unter Wasser: Ziel für walk mit mode fall vom Brett
- `rand`: vorn am Beckenrand, ganze Figur (Winkel weit)

**Schrift-Flächen**: schild (sonst "3 m")

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `platsch`: Spritzer, wo der Springer eintaucht (Winkel wasser, turm)

## buehne
Festliche Bühne einer Preisverleihung: rote Vorhänge, Rednerpult mit Mikrofon, großes Banner über der Bühne, Scheinwerfer, rote Sitzreihen. Für Preis, Auszeichnung, Vortrag, Ehrung.

**Winkel**
- `saal`: aus dem Publikum auf die ganze Bühne, Banner oben, Sitzreihen vorn
- `pult`: nah auf die Person neben dem Pult, Banner dahinter
- `buehne_total`: ganze Figur am Pult mittig, Banner darüber (Rick-Totale)
- `banner`: hoch auf das Banner über der Bühne, Insert

**Marken**
- `pult`: auf der Bühne links neben dem Pult, ganze Figur (Winkel saal, pult)
- `buehne_links`: links auf der Bühne (Winkel saal)
- `auftritt_rechts`: am rechten Bühnenrand, vor dem Pult vorbei zur Mitte gehen
- `vor_pult`: vor dem Pult, links daneben: Pult bleibt hinter der Person sichtbar und in Zeigeweite
- `mitte_links`: gegenüber der Marke vor_pult, Abstand für eine Übergabe
- `saal_links`: in der ersten Reihe links, sitzend (mode sit, Winkel saal)
- `saal_rechts`: in der ersten Reihe rechts, sitzend (mode sit, Winkel saal)

**Schrift-Flächen**: banner (sonst "PREISVERLEIHUNG"), banner (sonst "IG-NOBELPREIS\nPHYSIK 1996")

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `flieger`: Papierflieger segeln auf die Bühne (Winkel saal, pult)
- `publikum`: das Publikum zuckt einmal zusammen und steckt dann kurz die Köpfe zusammen (nur Clips mit Look)

## see
See mit Wald, Steg, Schilf und einem flachen Lastkahn mit rotem Streifen. Wasser mit Wellen, Schaum und Spiegelung, auf Wunsch breiter, flacher Wirbel oder wechselnder Pegel. Für Geschichten an Seen und ruhigen Ufern.

**Winkel**
- `weit`: von oben über den ganzen See, Steg links vorn, Wald gegenüber
- `kahn`: tief über dem Wasser auf den Kahn
- `steg`: vom Ufer auf den Steg

**Marken**
- `steg`: auf dem Steg
- `stegende`: vorn am Ende des Stegs
- `ufer`: am nahen Ufer im Gras

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `wirbel`: breiter, flacher Wirbel wächst in vier Sekunden, der Kahn treibt mit
- `sinkt`: Pegel fällt in acht Sekunden um 2,6 m
- `steigt`: Pegel steigt von -2,6 m zurück
- `platsch`: Spritzer am Kahn

## bohrsee
See mit Bohrturm, Arbeitsdeck, zwei Lastkähnen, Ruderboot, Reiher, Kanal mit Wasserfall und Krater unter dem Wasser. Kann leer laufen und sich wieder füllen. Gebaut für Lake Peigneur.

**Winkel**
- `turm`: vom flachen Ufer: Reiher vorn, Bohrturm dahinter
- `wirbel`: von oben auf den Wirbel
- `krater`: über die Kante in den leeren See
- `kanal`: aus dem Krater auf den Kanal, der hineinfällt
- `ufer`: Leute am Ufer, See dahinter

**Marken**
- `boot_l`: im Boot links
- `boot_r`: im Boot rechts
- `ufer_1`: am Ufer im Gras
- `ufer_2`: am Ufer im Gras
- `ufer_3`: am Ufer im Gras
- `ufer_4`: am Ufer im Gras
- `ufer_5`: am Ufer im Gras
- `ufer_6`: am Ufer im Gras
- `ufer_7`: am Ufer im Gras
- `vorn_1`: am Ufer, näher
- `vorn_2`: am Ufer, näher

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `turm`: Bohrturm kippt und versinkt in zwei Sekunden
- `turm_steht`: Bohrturm steht
- `turm_wackelt`: Bohrturm ruckt und neigt sich
- `blasen`: Blasen und Ringe, wo der Turm war
- `boot`: Ruderboot liegt im Wasser
- `flotte`: Arbeitsdeck und zwei Lastkähne
- `ufer`: Uferstück mit Haus ist da
- `wirbel`: Wirbel wächst
- `wirbel_voll`: Wirbel ist von Anfang an da
- `deck_weg`: Arbeitsdeck strudelt hinein
- `kahn_weg`: Lastkähne strudeln hinein
- `ufer_weg`: Uferstück rutscht hinein
- `leert`: der See läuft leer
- `leer`: leerer Krater
- `kanal`: Kanal stürzt in den Krater
- `fuellt`: der See füllt sich
- `taucht_auf`: Kahn schießt hoch
- `kahn_da`: Kahn mit rotem Streifen schwimmt
- `treibt`: Kahn treibt vorbei
- `reiher`: Reiher steht im flachen Wasser
- `schaut`: Reiher schaut zur leeren Stelle
- `beine`: Reiher schaut auf seine Beine
- `landet`: Reiher landet auf dem Kahn
- `papier`: Bohrprotokolle liegen im Krater
- `tropfen`: ein Tropfen fällt ins Wasser

## salzbergwerk
Stollen aus Salz mit Lampenkette, Schaltkasten, Förderkorb und tiefer Strecke, durch die Schlamm mit Fässern strömen kann. Gebaut für Lake Peigneur, Look „lampen“.

**Winkel**
- `stollen`: ganzer Stollen mit Absatz, Korb links, Kasten rechts
- `kasten`: Schaltkasten halbnah
- `strom`: über die Kante auf den Schlammstrom
- `korb`: Förderkorb

**Marken**
- `strecke_1`: unten in der Strecke
- `strecke_2`: unten in der Strecke
- `strecke_3`: unten in der Strecke
- `strecke_4`: unten in der Strecke
- `strecke_5`: unten in der Strecke
- `strecke_6`: unten in der Strecke
- `strecke_7`: unten in der Strecke
- `absatz_l`: auf dem Absatz links
- `absatz_m`: auf dem Absatz Mitte
- `kasten`: links vor dem Schaltkasten
- `korb_vor`: vor dem Korb
- `korb_1`: im Korb
- `korb_2`: im Korb
- `korb_3`: im Korb
- `rechts`: rechts am Rand

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `schlamm`: Schlamm mit Fässern strömt durch die Strecke
- `schlamm_kommt`: Schlamm steigt
- `schaltet`: Hebel wird dreimal umgelegt
- `korb_faehrt`: Förderkorb fährt hoch

## schnitt
Aufgeschnittener Boden: See mit Bohrturm, Erde, Fels, Salzstock mit erleuchteten Kammern und kleinen Menschen. Das Loch wächst, das Wasser stürzt hinein. Nicht maßstäblich.

**Winkel**
- `oben`: See, Turm und dünner Boden
- `kopf`: Bohrkopf im Salz
- `kammern`: Kammern mit Menschen
- `loch`: Loch im Salz
- `ganz`: alles: See oben, Kammern unten

**Marken**
- `mitte`: nur der Vollständigkeit halber

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `turm`: Turm steht oben
- `klemmt`: Bohrgestänge ruckt fest
- `leer`: keine Menschen mehr unten
- `geflutet`: alle Kammern stehen voll Wasser
- `laeuft`: dünner Strahl fließt in die Kammer
- `waechst`: Loch wächst ruckweise, Salz bricht ab

## funkwohnung
Wohnzimmer eines Funkamateurs, London 1971, nachts oder am Morgen (light day): Tisch für das Funkgerät, Sitzplätze, Schiebefenster zu den Dächern, Funkkarten, Stehlampe, Tischlampe, Gasofen. Look „lampen“.

**Winkel**
- `runde`: alle um das Funkgerät, Fenster dahinter
- `skala`: nah auf Skala und Knopf
- `schulter`: über die Schulter von vorn_rechts auf Stuhl, Funkgerät und hinter_tisch
- `fenster`: Fenster mit den Dächern, Anfang der Fahrt nach draußen

**Marken**
- `stuhl`: Roberts Stuhl links am Tisch, sitzen
- `hocker`: Hocker hinter dem Tisch, sitzen
- `rechts`: steht rechts hinter dem Tisch
- `fussbank`: steht auf der Fußbank, reicht bis zur Antenne
- `tuer`: links vorn, kommt herein
- `vorn_rechts`: vor dem Tisch rechts, für den Blick über die Schulter
- `hinter_tisch`: steht hinter dem Tisch neben dem Hocker

## daecher
Dächer von London bei Nacht: Dach mit Brüstung, Schornstein, Oberlicht, Sitzkiste und Taube, darunter die Straße, dahinter die Stadt mit Post Office Tower und Kuppel. Look „lampen“.

**Winkel**
- `wache`: der Mann auf der Kiste, Stadt dahinter
- `weit`: Dach und Straßenschlucht
- `ankunft`: von der Stadt her auf das Dach, Ende der Fahrt aus Roberts Fenster

**Marken**
- `kiste`: sitzt auf der Kiste
- `bruestung`: steht an der Brüstung

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `morgen`: Fensterlicht und Laternen aus, Rauch hell (dazu light golden oder day)
- `taube_weg`: die Taube fliegt auf und davon
- `taube_da`: die Taube landet auf der Brüstung

## unterwelt
Bank von unten: Tresorgang mit Stahltür und Zeitschloss, Tresorraum mit aufgebrochenen Schließfächern, Loch im Beton, Tunnel mit Bahnschwellen, Ladenkeller, Straße. Mit `schnitt` als aufgeschnittenes Modell. Look „lampen“.

**Winkel**
- `tuer`: Menschen vor der geschlossenen Tür
- `schloss`: nah auf das Zeitschloss
- `blick`: durch die offene Tür in den Tresorraum (fx offen)
- `schnitt`: Raum, Beton, Tunnel übereinander (fx schnitt)
- `schluessel`: von der Seite an der Tür entlang: Hand, Schloss und Gesicht in einem Bild (Marken am_schloss, schloss_warten)
- `loch_seite`: im Tresorraum neben dem Loch, Loch vorn, Gesichter in die Tiefe gestaffelt (fx offen; Marken loch_ecke, loch_rand)
- `ganz`: Bank, Lokal, Laden und Tunnel (fx schnitt)

**Marken**
- `tuer_links`: vor der Tür links
- `tuer_mitte`: vor der Tür, etwas näher
- `tuer_rechts`: vor der Tür rechts
- `gang`: im Gang
- `loch_links`: links am Loch
- `loch_rechts`: rechts am Loch
- `loch_hinten`: hinter dem Loch
- `am_schloss`: nah an der Tür, die Hand reicht zum Schlüsselloch
- `schloss_warten`: schräg hinter dem am Schloss, schaut zu
- `loch_nah`: rechts vorn am Loch, für den Vordergrund
- `loch_rand`: dicht hinter dem Loch
- `loch_ecke`: links hinten am Loch
- `lokal_links`: Gast im Hähnchenlokal (fx schnitt)
- `lokal_rechts`: Gast im Hähnchenlokal (fx schnitt)

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `offen`: Tresortür schwingt auf
- `schnitt`: alles vor der Schnittebene verschwindet, Tunnel wird sichtbar
- `uhr`: die Uhr im Schloss läuft von Sonntag halb vier bis Montag neun
- `montag`: die Uhr steht schon auf Montag neun

## stadtmodell
London als Tischmodell mit Themse, Parks, Wahrzeichen und genau 750 Bankfähnchen, die aufploppen. Kleines Haus mit Antenne und die eine goldene Fahne, dazwischen ein gestrichelter Weg.

**Winkel**
- `ganz`: die ganze Stadt
- `nah`: Roberts Haus und die Bank

**Marken**
- `mitte`: Mitte des Modells, nur für Dinge

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `faehnchen`: 750 Fähnchen ploppen von der Mitte nach außen auf (45 Bilder)
- `banken`: alle Fähnchen stehen schon
- `weg`: gestrichelter Weg von Roberts Haus zur Bank, danach das Schild unter 1 km

## banktueren
Drei Bankeingänge im gleichen Ausschnitt (Säulen, Backstein mit Blumen, Glasfront) für schnelle Schnitte: Tür geht auf, Haken, nächste.

**Winkel**
- `bank1`: Eingang 1
- `bank2`: Eingang 2
- `bank3`: Eingang 3

**Marken**
- `leiter1`: wer Bank 1 aufschließt
- `polizei1`: wer bei Bank 1 den Haken macht
- `leiter2`: wer Bank 2 aufschließt
- `polizei2`: wer bei Bank 2 den Haken macht
- `leiter3`: wer Bank 3 aufschließt
- `polizei3`: wer bei Bank 3 den Haken macht

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `auf1`: Tür 1 geht auf
- `auf2`: Tür 2 geht auf
- `auf3`: Tür 3 geht auf

## bakerstrasse
Londoner Häuserzeile am Nachmittag: Bank, Hähnchenlokal, Taschenladen mit Rollo, Telefonzelle, Briefkasten, Streifenwagen, vorbeifahrender Doppeldecker.

**Winkel**
- `zeile`: Bank, Lokal und Laden nebeneinander
- `tuer`: Eingang der Bank

**Marken**
- `tuer_l`: links vor der Bank
- `tuer_m`: an der Tür
- `tuer_r`: rechts vor der Bank

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `bus`: Doppeldecker fährt nach rechts durchs Bild und gibt die Häuser frei (55 Bilder)

## wache
Polizeiwache um 1970: Tresen, Aktenschränke, Plakat „Augen und Ohren offen halten“, müdes grünliches Deckenlicht. Der Tresen dient auch als Ablage von oben. Look „lampen“.

**Winkel**
- `tresen`: wer hinter dem Tresen sitzt oder steht
- `oben`: Tresen von oben: Akten, Stempel

**Marken**
- `hinter`: steht hinter dem Tresen (auf dem Podest)

## pausenkiste
Eine Holzkiste irgendwo im Dunkeln, nur im Schein einer Taschenlampe, von oben. Verrät bewusst nicht, wo sie steht. Look „lampen“, night.

**Winkel**
- `oben`: Hände und Dinge auf der Kiste
- `schraeg`: flach über die Kiste

**Marken**
- `hinter`: dahinter, im Dunkeln

## ladentisch
Theke im gemieteten Taschenladen mit grüner Unterlage, dahinter Regale voller Taschen und Berge von Erde. Für Dinge von oben und den Mietvertrag. Look „lampen“.

**Winkel**
- `oben`: Theke von oben
- `laden`: Theke, dahinter Taschen und Erde

**Marken**
- `hinter`: steht hinter der Theke

## tuerschnitt
Tresortür von der Seite aufgeschnitten: rechts der Gang, links der Tresorraum mit gestrichelten Umrissen, in der Tür Riegel und Uhrwerk. Look „lampen“.

**Winkel**
- `mitte`: beide Seiten der Tür
- `tresor`: nur die Tresorseite

**Marken**
- `aussen`: steht im Gang vor der Tür
- `aussen2`: dahinter im Gang

**Effekte** (`"fx": {"name": "Wort"}`, "" = ab Shot-Start)
- `umrisse`: gestrichelte Umrisse erscheinen nacheinander
