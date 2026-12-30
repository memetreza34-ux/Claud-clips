# Werkzeugrecherche für das Gesamtsystem (2026-12-30, als Grundlage abgenommen)

Nur gelesen. Nichts installiert, nichts gerendert, keine Zeile fremder Code übernommen. Arman wählt aus.

**Grundlage:** GitHub-Suche, Beschreibungen, Lizenzen und bei fünf Projekten der Quelltext (unten mit „Code" markiert). Alles andere ist nur nach Beschreibung beurteilt. Kein Werkzeug wurde ausprobiert, über Bildwirkung ist also nichts bewiesen.

## 1. Ergebnis

**Kein Wechsel der Engine, keine große neue Bibliothek.** Die meisten Treffer sind für Spiele und Webseiten gebaut. Sie rechnen von Bild zu Bild weiter. Remotion rechnet Bilder aber einzeln und auf mehrere Browserkacheln verteilt. Dafür muss jedes Bild allein aus seiner Nummer entstehen.

Der größte Hebel sind vier Bausteine, in dieser Reihenfolge:

| Rang | Baustein | Warum | Neue Abhängigkeit | Mängel |
|---|---|---|---|---|
| 1 | **Eigenes Wasser und eigene Spritzer**, als Formel | Ohne Wasser gibt es Lake Peigneur nicht. Wir haben nur eine flache Fläche und eine kleine Flüssigkeit für Kaffee | keine | Q-23 |
| 2 | **Nachschwingen der Figuren** nach dem Vorbild `rig.ts` | Körperteile starten versetzt, Augen zuerst, Hände ziehen nach. Wirkt in jedem Video | keine | Q-12, Q-13 |
| 3 | **Echte Geräusche mit eigener Bibliothek** | Unser Bestand sind 282 Kenney-Dateien, dem Namen nach kein Wasser. Alles hängt an der T7 | keine | Q-18 |
| 4 | **Kontaktschatten in Ecken (N8AO)** testen | Dinge stehen fester im Raum. Das Paket liegt schon in `node_modules` | keine | Q-17 teilweise |

## 2. Wichtigster Fund: Weiterentwicklung unserer eigenen Vorlage

[fahniazz/shorts-studio-skills](https://github.com/fahniazz/shorts-studio-skills) (MIT, Stand `63b9d9f`, Code) baut auf derselben Vorlage auf wie wir, [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts). Diese hat seit dem 2026-11-01 keinen neuen Stand, die Weiterentwicklung schon.

| Dort | Bei uns | Urteil |
|---|---|---|
| `rig.ts`: gedämpfte Federn je Körperteil, versetzter Start, Ausholen vor großen Bewegungen, Gewicht wechselt das Bein | `figur.ts` hat Gelenke, feste Füße und versetzte Felder, aber keine Federn und kein Atmen | **Prinzip übernehmen**, auf unsere `Haltung` umgeschrieben |
| Gesicht aus Reglern, 41 Namen, gleitender Wechsel | haben wir seit Phase 08, mit 8 Mienen | nur weitere Mienen, wenn eine Geschichte sie braucht |
| `beat_sheet.py`: ein Bild je Satzteil, ohne Ton lesbar? | fehlt | **übernehmen**, billig und genau unser Ziel „jedes Wort spielen" |
| `fx_gate.mjs`: beweist, dass jeder Effekt das Bild verändert | fehlt | **übernehmen in 18b** |
| `cam_speed.mjs`, `frame_check.mjs` | `kamera_pruefen.mjs`, `bildfeld.ts` | nicht doppelt bauen, nur Grenzwerte vergleichen |
| `AUDIO.md`: lauteste Stelle des Geräuschs trifft das Bild, nicht der Dateianfang | in `mix_audio.py` nichts dergleichen gefunden | **Regel für Phase 15** |
| ganze Vorlagen, 5 Looks, ElevenLabs-Stimme | eigener Look, eigene Stimme | **nicht übernehmen** |

**Vorsicht:** Das Projekt sagt selbst, dass noch kein Video seine eigene Erfolgsmarke bestanden hat (`gold/LESSONS.md` ist leer). Die Klickzahlen in der Beschreibung betreffen vor allem Minecraft-Videos und sind nicht nachgeprüft. Außerdem widersprechen sich die Regeln: Dort darf niemand stillstehen, unsere Messung der Referenz zeigt eingefrorene Figuren (Q-13). Das entscheidet nur ein Vergleich im Bild.

## 3. Wasser, Wirbel, Partikel

| Kandidat | Lizenz | Befund | Urteil |
|---|---|---|---|
| [threejs-particle-fluids](https://github.com/dgreenheck/threejs-particle-fluids) | MIT | braucht WebGPU und three r184, wir haben WebGL und r175; rechnet fortlaufend | lassen |
| [jeantimex/threejs-water](https://github.com/jeantimex/threejs-water) (Code) | MIT | Wellen werden aus dem vorigen Bild berechnet; fotorealistisch, passt nicht zum Look | lassen |
| [three.quarks](https://github.com/Alchemist0823/three.quarks) (Code) | MIT | verlangt three ab 0.182, nutzt an 80 Stellen Zufall | lassen |
| [00GameDevs-VFX-Library](https://github.com/00vchannel/00GameDevs-VFX-Library) (Code) | MIT | 109 Effekte ohne `Math.random`, feste Startwerte, aber `update(delta)`. Ob Bilder einzeln springen können, ist ungeprüft. Stil: Zauberspiel | nur als Anschauung für Wirbel und Dampf |

**Empfehlung, selbst bauen:** Die Höhe des Wassers ist eine Formel aus Ort und Zeit: wenige Wellen, eine drehende Mulde, ein sinkender Pegel. Dieselbe Formel sagt den Kähnen, wie hoch sie schwimmen und wie sie kippen. Dazu wenige Farbstufen, gezeichnete Schaumlinien und Tropfen auf Wurfbahnen mit festem Startwert. Jedes Bild ist damit einzeln berechenbar. Wellen als Formel im Shader sind ein üblicher Weg ([Beispiel](https://discourse.threejs.org/t/classic-ocean-shader-example-with-gestner-waves/29227)), Schaum an Kanten ebenso ([Anleitung](https://code.tutsplus.com/creating-toon-water-for-the-web-part-1--cms-30447t)).

Für Peigneur gilt weiter: **flache drehende Mulde, kein tiefer Trichter** (Skript, Bericht S. 38).

**Stärkstes Gegenargument:** Eigenes Wasser kann billig aussehen, und wir merken es erst im Bild. Darum zuerst nur ein Standbild, keine Kähne, keine Geschichte.

## 4. Figuren

| Kandidat | Befund | Urteil |
|---|---|---|
| `rig.ts` (siehe 2) | rechnet die Federn von Bild 0 bis zum gefragten Bild nach, ist also bildgenau; kostet bei langen Einstellungen Rechenzeit | **Prinzip testen** |
| [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) (MIT) | Mundformen aus Ton. In unseren Geschichten spricht ein Erzähler, die Figuren haben keine Dialoge | jetzt lassen; später zuerst Wortzeiten nutzen |
| [Spine](https://github.com/EsotericSoftware/spine-runtimes), [Rive](https://github.com/rive-app/rive-runtime) | eigenes Zeichenprogramm, Figuren müssten neu entstehen (nur Beschreibung) | lassen |
| [mixamo-llm-mocap](https://github.com/squall01337/mixamo-llm-mocap) | Bewegung aus Videos für 3D-Figuren über Blender, Lizenz unklar | lassen |
| fremde Bibliotheken für Gelenke | `figur.ts` löst Arme und Beine schon | lassen |

**Test:** dieselbe kurze Handlung einmal wie heute, einmal mit Nachschwingen, nebeneinander und ohne Ton. Feste Kontakte (Hand am Hebel, Fuß am Boden) dürfen nicht federn, sonst kommt Q-42 zurück.

## 5. Kamera

- [camera-controls](https://github.com/yomotsu/camera-controls) ist für Maus und Finger gedacht: lassen.
- [Theatre.js](https://github.com/theatre-js/theatre) ist ein Zeitachsen-Editor, letzter Stand August 2024: lassen. `kamera.ts` kann Fahrten, Kurven, Schärfe und Prüfungen schon.
- [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) (Apache-2.0) hat 124 Rezepte, aber für Produktwerbung mit Bildschirmfotos: höchstens zum Nachschlagen.
- **Übernehmen als Prüfwert, nicht als Zwang:** aus dem Fund in 2 höchstens 25 Bildpunkte je Bild (bei 720 Breite), bei großem Sprung schneiden statt fahren.

Unsere Kamera braucht kein Werkzeug, sondern bessere Regie pro Geschichte.

## 6. Licht, Material, Effekte

| Kandidat | Lizenz | Befund | Urteil |
|---|---|---|---|
| [N8AO](https://github.com/N8python/n8ao) (Code) | CC0 | Version 1.10.3 kam mit `@react-three/postprocessing` mit und passt zu unseren Versionen. Die Uhrzeit wird übergeben, in der geprüften Quelle aber im Shader nicht verwendet | **testen** |
| [three-good-godrays](https://github.com/Ameobea/three-good-godrays) | frei, auch gewerblich | Lichtstrahlen aus dem Schattenbild, unterstützt unsere three-Version | später; `atmos.ts` hat schon Lichtkegel und Staub |
| [LYGIA](https://github.com/patriciogonzalezvivo/lygia) | Prosperity | gewerblich nur 30 Tage zum Ausprobieren | **nicht benutzen** |
| [Poly Haven](https://polyhaven.com/license), [ambientCG](https://docs.ambientcg.com/license) | CC0 | Poly Haven nutzen wir schon | weiter, nach Bedarf je Ort |
| Remotion-Pakete `noise`, `motion-blur` | MIT | Weiches Rauschen für Bewegung fehlt uns, `noise` gibt es passend als 4.0.290; Bewegungsunschärfe rechnet jedes Bild mehrfach | `noise` nur, falls das Wasser es braucht; `motion-blur` lassen |

**Risiko bei N8AO:** Unsere Figuren sind Karten. Der Effekt kann dunkle Ränder um sie ziehen, und Ruß in allen Ecken würde den ruhigen, knalligen Look zerstören. Die Weiterentwicklung aus 2 berichtet, dass er dort lange unbemerkt gar nichts tat, weil die Reihenfolge der Effekte falsch war. Deshalb: ein Bild mit und eines ohne, dazu Differenz.

## 7. Geräusche und Musik

| Quelle | Bedingungen | Urteil |
|---|---|---|
| [Sonniss GDC-Pakete](https://sonniss.com/gdc-bundle-license/) | gewerblich frei, ohne Namensnennung. Einzeldateien nicht weitergeben, kein KI-Training | **erste Wahl** für Wasser, Metall, Holz, Maschinen |
| [Freesound](https://freesound.org/help/faq), nur CC0 | Lizenz gilt je Datei, Konto nötig | **Ergänzung**, Lizenz je Datei notieren |
| [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) | CC0, echte Instrumente | in Phase 15 gegen unser vorhandenes SoundFont vergleichen |
| [soundza](https://github.com/soundza/free-sound-effects-api) | eigene Lizenz, Schlüssel nötig, sehr jung | lassen |
| Stable Audio, AudioCraft | erzeugen Ton mit KI, großer Speicherbedarf, Modellrechte eigens zu prüfen | lassen |

**Wichtig:** Unser GitHub-Projekt ist **öffentlich**. Sonniss-Dateien dürfen dort nicht hinein. Ins Projekt kommt nur eine Liste mit Name, Quelle, Lizenz und Prüfsumme. Die Pakete sind groß, auf dem Mac sind nur 4,2 GB frei: Archiv auf die T7, nur benutzte Dateien lokal. Fehlt eine Datei, muss der Mix anhalten statt still zu ersetzen (Q-18).

## 8. Skills und MCP-Server

**Keinen fremden Skill als Ganzes installieren.** Sie bringen eigene Regeln mit, die unseren widersprechen, und füllen jedes Gespräch. Besser: gute Regeln in unseren Skill `neuer-clip` übernehmen.

| Kandidat | Urteil |
|---|---|
| [explainer-video](https://github.com/doorlessai/explainer-video), [claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) (MIT) | bauen fremde Stile nach. Wir wollen eine eigene Welt: lassen |
| [video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft) | Lizenz erlaubt keine gewerbliche Nutzung: nicht benutzen |
| [3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max) (MIT), [Three.js-WebGPU-Skills](https://github.com/linegel/threejs-complete-set-of-skill) (ISC) | allgemeines 3D bzw. andere Technik: lassen |
| [threejs-devtools-mcp](https://github.com/DmitriyGolub/threejs-devtools-mcp) (MIT) | sieht in eine laufende Szene, 69 Werkzeuge. Nützlich nur bei Fehlersuche: zurückstellen |
| [sfx-mcp](https://github.com/sandraschi/sfx-mcp) (MIT) | sucht in Freesound, braucht Schlüssel, kaum verbreitet. Die Webseite reicht: lassen |

**Remotion:** Wir haben 4.0.290, aktuell ist 4.0.552. Ohne konkreten Grund nicht aktualisieren, das gefährdet den geprüften Look. Die Nutzung ist für Einzelpersonen und bis zu drei Leute [auch gewerblich kostenlos](https://www.remotion.dev/docs/license/faq).

## 9. Vorgeschlagene Reihenfolge

Jeder Schritt ist einzeln freizugeben. Standbilder und Bewegungstest brauchen je eine Ausnahme von der Sperre.

1. **Wasserprobe:** Formel, Tests, danach höchstens zwei Standbilder (ruhiger See, flacher Wirbel).
2. **Bewegungsprobe:** Nachschwingen aus und an, ein kurzer stummer Vergleich.
3. **Tonprobe (Phase 15):** Liste von etwa 15 Geräuschen für Peigneur, Arman gibt den Download frei, dann hören.
4. **N8AO:** ein Bild mit, eines ohne, im fertigen Labor.
5. **Prüfer (18b):** Satzteil-Bogen und Effektprüfung.

Wird ein Baustein im Bild nicht klar besser, fliegt er wieder raus.

## 10. Was offen bleibt

- Kein Werkzeug ausgeführt, keine Beispielvideos angesehen, keine Tonprobe gehört.
- Laufzeit von Wasser, Federn und N8AO auf dem Mac nicht gemessen.
- Übernehmen wir Code aus MIT-Projekten, muss der Lizenztext mit ins Projekt.
