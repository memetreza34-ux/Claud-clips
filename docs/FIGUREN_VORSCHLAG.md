# Letzte Designuntersuchung: Ergebnis und Vorschlag

Status: REVIEW_REQUIRED · 2027-01-02 · kein Render, `src/` unverändert, nichts installiert.

## 1. Ergebnis
**Keine neue Figur. Für neue Clips zurück zur Kaffeefigur.** Ich habe die naheliegende Verbesserung ausprobiert: Ärmel, helle Hände, Mantel und Nase der Kaffeefigur, kleineres Gesicht, alles auf dem räumlichen Körper. Die Skizze überzeugt nicht. Sie wirkt glatt wie eine Puppe und verliert genau das, was die Kaffeefigur gut macht.

![Kaffeefigur, C, E und räumliche Kombination in denselben fünf Haltungen](../studien/bilder/figuren_vorschlag.jpg)

Alle vier Reihen sind Prozessorskizzen mit derselben Haltungsvorlage, derselben Küche und demselben Kostüm. C und E passen die Haltung beim Greifen selbst an. Farben und Licht sind nur angenähert. Die Bewertung ist mein Urteil am Bild, keine Messung.

## 2. Blindtest aufgelöst
| Paar | 1 Stehen | 2 Greifen | 3 Beugen | 4 Rücken | 5 von oben | 6 Hut |
|---|---|---|---|---|---|---|
| A | E | E | 3D | 3D | E | 3D |
| B | 3D | 3D | E | E | 3D | E |
| ChatGPTs Wahl | **E** | **3D** | **3D** | **3D** | **3D** | **E** |

3D gewinnt vier von sechs. Die zweite Bedingung ist nicht erfüllt: Beim Stehen verliert es. Gewählt hat ChatGPT, eine eigene Wahl von Arman liegt nicht vor.

## 3. Die acht Fragen
1. **Gesicht:** Die Gesichtsteile von E und 3D sind zu groß, nicht zu klein. Rick zeigt in Ruhe meist kleine dunkle Ovale mit Lidstrich, oft ohne Augenweiß.

   | grob am Raster abgelesen, Anteil der Kopfbreite | Rick | Kaffee | E | 3D |
   |---|---|---|---|---|
   | Auge oder Lidstrich | 17–20 % | 19 % | 23 % | 27 % |
   | Mund | 9–17 % | 20 % | 26 % | 28 % |
   | Kontur | 4 % | 4,5 % | 4,5 % | nicht abgelesen |

2. **Kontur:** Die Stärke passt. Der Unterschied liegt in der Form: Die Kaffeefigur hat Ecken, Zacken, Saum und Knick, 3D nur gleichmäßige Rundungen.
3. **Proportionen:** kein Grund für neue Maße. Ausschlag gibt die Masse der Glieder: Ärmel und Hosenbeine lesen sich, Drahtglieder kaum.
4. **Haar und Kleidung:** eine Haarform und ein Kostüm mit klarem Umriss genügen. Mehr Locken oder Falten helfen nicht.
5. **Haltung:** Gebeugte Knie, Hüfte, Hand in der Seite. Dieselbe Haltung wirkt in 3D steifer, weil der Mantelschoß die Beine gerade abdeckt und die Knie weniger sichtbar knicken.
6. **Licht und Umgebung:** Ricks Haut nimmt den Raum an. Gemessen: (241, 213, 189) im Keller, (206, 213, 223) im Büro. E liegt in zwei geprüften Bildern derselben Küche fast gleich bei (244, 233, 225) und (245, 235, 227). Ob E sich in anderen Räumen stärker färbt, ist hier nicht gemessen. Dazu kommt Farbtrennung: roter Mantel vor Türkis trägt, gelber Pullover vor gelber Wand nicht.
7. **Abstand zu Rick:** Bei Rick tun die Figuren in den angesehenen Bildern fast immer etwas mit einem Ding, sitzen, lehnen oder sind verdeckt. Unsere stehen oft frei. Das ist Regie, nicht Design.
8. **Warum die Kaffeefigur besser wirkte:** helle Hände mit Linien, Ärmel als Fläche, Kostüm mit Umriss, Nase als Blickzeiger und eine genau gespielte Handlung. E hat Ärmel, helle Hände und die farbige Nase gestrichen.

**Farbunterschied E gegen 3D:** wahrscheinlich der Schleier im Figurenlicht ([figurlicht.ts](../src/lib/figurlicht.ts)). Er hellt dunkle Farben auf, im Prototyp fehlt er. Gerechnet für das Haar: (61, 17, 3) ohne, (88, 47, 29) mit vollem Schleier. Die Richtung passt zum Bild, der ganze Betrag ist damit nicht bewiesen.

## 4. Professionelle Techniken
| Technik | Beleg | Nutzen für uns |
|---|---|---|
| Schatten über bearbeitete Normalen und Eckpunktfarben | [Guilty Gear Xrd, Vortrag](https://www.ggxrd.com/Motomura_Junya_GuiltyGearXrd.pdf) | saubere Schatten in 3D. Löst weder Hände noch Haltung |
| umgestülpte Hülle als Kontur | [Arc System Works](https://docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng) | nutzt der Prototyp schon |
| gezeichnete Linien im Gesicht als steuerbare Textur | [Peanuts, SIGGRAPH 2015](https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Heller_Head-Shoulders-Knees-and-Toes-Interpreting-Schulz-in-3D.pdf) | Gezeichnete Figuren direkt nach 3D zu übertragen ergab auch dort unpassende Formen. Die Lösung war viel Arbeit je Ansicht |
| Steuerung über Posenraster und Verformer | [Toon Boom, Master Controller](https://learn.toonboom.com/modules/master-controllers/topic/introduction-to-master-controllers) | dieselbe Idee wie unsere berechneten Karten, Kopfdrehungen und Mienen. Kein Wechsel nötig |

Gelesen wurden Suchauszüge, nicht die ganzen Vorträge. **Folgerung:** Professionelles 3D kann gut aussehen, braucht aber Handarbeit je Figur und Ansicht. Unser Engpass ist das Spiel, und dafür haben wir die Mittel schon.

## 5. Der eine Vorschlag
**Die Kaffeefigur wird Standard für neue Clips, E und 3D ruhen.** Sie ist vorhanden, in Bewegung erprobt, eigenständig und braucht keine neue Zeichnung.

- **Umstellung nach Freigabe:** `new_short.py` trägt kein `"figuren": "E"` mehr ein. Ohne das Feld zeichnet die Engine die Kaffeefigur. Bestehende Clips bleiben, wie sie sind.
- **Regeln statt Umbau:** jede Hauptfigur mit einem Kostüm, das sich von der Wand abhebt, Ärmel und helle Hände. Kein freies Herumstehen ohne Ding oder Aufgabe.
- **Bekannte Lücke:** Ohne das Feld fehlt das Zusatzlicht, nachts versinken Gesichter leichter. Für Nachtszenen muss das vor der ersten Produktion gelöst werden. Das ist Licht, kein Design.
- **Was wir aufgeben:** Aufsicht, tiefe Drehung und echte Schatten kann 3D besser. Solche Einstellungen sparsam planen.

**Danach** geht die Arbeit in Animation, Geschichte, Kamera und Humor. Die Designsuche ist beendet.

## 6. Grenzen
Die Kombination war ein einziger Versuch als Skizze. Ein Modellierer käme weiter. Ein Render würde Farbe und Licht ändern, aber nicht Hände, Haltung und Umriss, deshalb schlage ich keinen vor.

Nachrechnen: `node studien/koerper3d/skizze.mjs <ordner> 1,2,3,4,5 kombi`, mit `C` oder `E` dahinter nur die Karte.
