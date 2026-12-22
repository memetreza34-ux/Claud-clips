# Tutorial-Analyse: Wie machen es die anderen besser? (2026-12-20)

Ausgewertet: 11 Transkripte von YouTube-Tutorials und Making-ofs.
- **Rick-Stil-Nachbauten:** „AI with CB“ (Rick's-Clips-Code mit Claude + Blender), „Version Six“ (Rick-Stil für 0 $, nur Code), „Ben Explains“ (Rick-Skill benutzen), zwei Antigravity-Sammelvideos.
- **Profi-Workflows für 2D-Figuren in 3D-Welten:** Toniko Pantoja, Stay Tooned (2×), Pierrick Picaut, Joey Carlino.
- Die Aussagen in den Videos sind Behauptungen der Macher, nicht von mir geprüft.

## 1. Was alle Guten gemeinsam haben

### A. Zwei Stufen: erst Film, dann Politur (AI with CB, Ben Explains)
- **Stufe 1:** Die ganze Szene wird schnell im Browser gebaut (three.js), mit Orten, Figuren und Kamera auf die Stimme getimt. Das entspricht unserem jetzigen Stand.
- **Stufe 2:** Erst wenn der Film als Film funktioniert, kommt er in Blender zur Politur:
  - echte Materialien;
  - tiefe Sonne mit langen weichen Schatten;
  - **Lichtstrahlen und Dunst (Volumen-Licht)**;
  - Leuchten, **Tiefenschärfe**, Staub, Funken, Rauch;
  - danach Geräusche auf jede Aktion.
- Zitat CB, sinngemäß: Flache Figuren in leeren Räumen wirken billig, die Welt entsteht erst in Stufe 2.
- Bei uns fehlt Stufe 2 komplett. Wir haben nur Bloom, Linse und Grade, aber keinen Dunst, keine Lichtstrahlen, keine Partikel und keine weichen Schatten.

### B. Gemessene Filmsprache statt Bauchgefühl (AI with CB, an 24 Filmen gemessen)
- Sehr wenige harte Schnitte (unter einem pro 20 s), eine Einstellung läuft im Schnitt 17,5 s.
- Die Kamera bewegt sich etwa 2/3 der Zeit, langsam, mit weitem Objektiv nah an den Figuren.
- **Die Kamera fährt in den nächsten Moment, landet, und das wichtige Wort fällt, während sie steht.**
- Figuren frieren nach einer Bewegung ein: kein Nachwippen, kein Dauer-Atmen, kein Blinzeln beim Reden.
- Ein Gefühl pro Satz. Das große Meme-Gesicht gibt es nur am Höhepunkt.
- Licht: tiefe Sonne, lange Schatten, blau im Schatten, Dunst am Horizont. **Das Licht ändert sich, wenn die Geschichte kippt.**
- Rund 42 automatische Prüfungen vor jedem Render, zum Beispiel:
  - Ist früh ein Gesicht zu sehen?
  - Ist jedes genannte Ding im Bild, wenn es gesagt wird?
  - Geht ein Körper durch einen Tisch?

### C. Figuren (Version Six, Ben Explains, Pierrick Picaut)
- **Dicke Außenlinie, dünne Innenlinien.** Bei uns sind alle Linien gleich dick.
- Ein weicher Schatten auf einer Gesichtsseite. Das haben wir seit v3.
- Wer nach links oder rechts geht, wird im **Profil mit echtem Kniegelenk** gezeigt. Bei uns laufen alle frontal.
- **Wer spricht, bewegt den Mund (Lippen-Sync).** Bei uns gibt es keine Mundbewegung.
- Flache Figuren nur von vorn oder von der Seite und mit tiefer Kamera zeigen. Von oben werden sie zu Pappe.
- Größen in Metern vorgeben: Mensch 1,7 m, Tür 2,3 m, Stockwerk 3,5 m.

### D. Welt (Stay Tooned, Pierrick Picaut, Toniko Pantoja)
- 3D-Sets werden **übermalt**, also mit handgemalten Texturen statt reiner Farbflächen. Die Kamera kann trotzdem frei fahren.
- Toon-Shader mit harter Schattenkante, Linien mit Abstands-Abfall: Weiter weg wird die Linie dünner.
- Figuren sind Bildflächen, die Schatten werfen und auf Licht reagieren. Das machen wir schon so.
- Zum Schluss: leichtes Korn, Vignette, etwas Weichzeichnung. Animation „auf Zweien“ wirkt handgemachter.

### E. Arbeitsweise
- Vor dem Render ein Standbild von jeder Einstellung zeigen. Ein Fix dort kostet Minuten, nach dem Render Stunden.
- Kontaktbogen: alle 0,5 s ein Bild auf einer Seite, so fallen abgeschnittene Köpfe sofort auf.
- In Stücken rendern.
- Laut CB/Ben bringt der Skill einen nur 60–70 % des Weges, der Rest ist Feinarbeit pro Einstellung.

## 2. Was wir NICHT übernehmen
- Ein Video (Goretska AI) behauptet, Ricks neuester Look sei 3D plus ein KI-Video-Generator darüber (Magnific). Das ist gegen deine Regel „keine KI-Bilder/Videos“, also tabu.
- Fremde Skill-Pakete (Gumroad-ZIP, „Rick's Clip Skill“) laden wir nicht ungefragt herunter.
- Wir übernehmen nur die Filmsprache, nie Ricks Figuren, Geschichten oder Bildausschnitte.

## 3. Vergleich mit unserem Clip (v6)

| Punkt | Vorbilder | Wir |
|---|---|---|
| Durchgehende Kamera | ja | ja (nur 2 harte Schnitte gemessen) |
| Wort im Bild, wenn gesagt | ja, geprüft | meistens, ungeprüft |
| Dunst / Lichtstrahlen / Partikel | ja | nein |
| Weiche Schatten, Tiefenschärfe | ja | teilweise (Linse) |
| Gemalte Texturen | ja | nein, glatte Farbflächen |
| Linien außen dick, innen dünn | ja | nein |
| Profil-Gang mit Knie | ja | nein, nur frontal |
| Mundbewegung beim Sprechen | ja | nein |
| Licht kippt mit der Geschichte | ja | teilweise (Pest-Nacht) |
| Automatische Prüfungen | ~42 | 4 (schwarz, weiß, eingefroren, Sprünge) |

## 4. Nachbau-Plan (Vorschlag)

**Stufe 2 „Politur“ in unserem three.js** (weiter ohne Blender, so wie du es entschieden hast):
1. Höhennebel und Dunst in der Tiefe, Lichtstrahlen (God Rays) aus Fenstern und Lampen, Staubteilchen im Licht.
2. Weichere, längere Schatten durch tiefe Sonne; im Schatten bläulich.
3. Tiefenschärfe, die auf die sprechende Figur scharf stellt (Fokus-Wechsel).
4. Gemalte Texturen für Wände, Böden und Stoffe: Pinselstruktur statt glatter Fläche.
5. Leichtes Korn und Vignette im Grade.

**Figuren:**
1. Linienstärke: außen dick, innen dünn.
2. Mund-Animation, wenn eine Figur spricht.
3. Profil-Gang mit Kniegelenk für Seitwärts-Laufen.
4. Nach jeder Bewegung einfrieren, kein Wippen.

**Prüfungen automatisch vor dem Render:**
- Gesicht in den ersten 2 s?
- Jedes genannte Ding im Bild?
- Kopf abgeschnitten?
- Kamera steht beim Schlüsselwort?
- Dazu ein Kontaktbogen alle 0,5 s.

**Alternative:** Stufe 2 in Blender (EEVEE), wie CB. Die Politur ist dort fertig eingebaut (Volumen-Licht, Partikel, Materialien). Dafür ist der Render viel langsamer, und Blender liegt auf der T7.
