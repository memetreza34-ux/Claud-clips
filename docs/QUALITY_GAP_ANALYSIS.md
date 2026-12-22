# Lückenanalyse: eigene Clips gegen Referenz

Stand 2026-12-22. Belege und Kennzeichnung (A/B/C/D): [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md). Q-Nummern: [QUALITY_ISSUES.md](QUALITY_ISSUES.md).

## 1. Geprüfte Grundlage

| Clip | Video | Szenenplan | Code |
|---|---|---|---|
| Wal, Pigeon, Bats, Millenium, Gestank, Ratten v2 | gemessen, Wal auch angesehen | ja | ja |
| Rattenschwanz v7, Rattenwal v1 | gemessen und angesehen | ja | ja |
| Gertie, kprobe, toastprobe v2 | gemessen, nur Proben | – | ja |
| Toastrick, Toastlang | **Film nicht gefunden** | ja | ja |

„Angesehen“ heißt Bögen mit 60 Bildern, nicht der Film mit Ton.

## 2. Warum der Wal vermutlich besser wirkt

| Merkmal | Wal | Rattenclips | Beleg |
|---|---|---|---|
| Bild zeigt die Aussage | fast jedes Bild: Zünder, Knall, Glühbirne, Tafel, zerdrücktes Auto, Ei in der Mikrowelle | mehrere Bilder zeigen Mauer, Boden oder Platz, während vom Handeln erzählt wird | A, gesehen |
| Orte und Situationen | viele, klar unterscheidbar | dieselbe Straße und derselbe Kanal kehren oft fast gleich wieder | A, gesehen |
| Formen | ein riesiger dunkler Wal auf hellem Sand, sofort lesbar | viele mittelgroße Teile ähnlicher Helligkeit | A, gesehen |
| Größenwechsel | Totale, Büro, Nahaufnahme, Zeitung | meist halbnah, Figuren frontal nebeneinander, oft angeschnitten | A, gesehen |
| Helligkeitsspanne | 63 | 46 und 52 | A |
| Ursache und Folge im Bild | Knopf, Knall, fallende Stücke, Auto | wird überwiegend erzählt | A, gesehen |

**Der aufschlussreichste Vergleich:** Rattenwal v1 übernimmt Text und weitgehend die Bildideen von Rattenschwanz v7. Verändert wurden vor allem Farbe (Sättigung 17 → 26), harte Schnitte (geplant 0 → 16), der Figurenbau und einzelne Einstellungen. Arman gefiel es trotzdem nicht.
Mehr Farbe und mehr Schnitte reichten hier nicht. **Arbeitshypothese (D):** Inszenierung ist derzeit unser größter Engpass.
Ein einzelner Vergleich, bei dem sich mehrere Dinge zugleich änderten, beweist keine Ursache. Widerlegt wäre sie, wenn ein Clip mit gleichem Text und neuer Regie nicht besser ankommt.

Nicht trennbar: Der Wal hat auch das anschaulichere Thema. Ein explodierender Wal ist von selbst ein Bild, eine Kopfprämie nicht.

## 3. Was beim Umbau auf die gemeinsame Engine verloren ging

| Wal (`whalefull`) | Heute (`src/lib`) | Entscheidung |
|---|---|---|
| helle Lichtwerte `WARM`, `EVENING` | dunkler, `wal` ändert nur die Nachbearbeitung (Q-05) | **zurückholen** als Look-Profil |
| exakt geplante Ausschnitte | `direct()` dreht ungefragt (Q-07) | **zurückholen** |
| kleiner Punch (6 %) | fest 14 % (Q-09) | pro Einstellung wählbar |
| mehr Leerlauf | fast aus (Q-13) | **nicht** pauschal zurückholen, Referenz friert ein (B) |
| ein Shot pro Zeile | übernommen (Q-11) | weiterentwickeln: an Wörter binden wie `rattenwal/shots.ts` |
| gezeichnete Arme | teils 3D-Arme | am Standbild entscheiden, Phase 07 |

Behalten: Zwei-Ton-Licht, Zeichenfiguren, Zeitsteuerung nach Wörtern, `flight`, Zwischenspeicher beim Rendern.

## 4. ChatGPTs Annahmen

| Annahme | Urteil | Begründung |
|---|---|---|
| Skripte sind zu formelhaft | **bestätigt** | „Moment, …?“, „Die Sache ist“ und „Kennst du das“ stehen in Wal, Bats, Ratten und Gestank, „Kein Witz“ in dreien davon (A). Der Prüfer belohnt es (Q-02) |
| Ein Shot pro Sprachzeile begrenzt | **teilweise** | Als Automatik ja. Aber der Wal arbeitet genau so und gefällt. Schädlich ist die Zeile als **Ersatz für eine Entscheidung** |
| 14 Blenden bei 19 Wal-Shots sind zu viele | **nicht belegt** | Blenden beim Ortswechsel sind auch bei Rick sichtbar (A). Der Wal ist unser bestes Beispiel. Mangel ist die fehlende Auswahl (Q-10) |
| Mehr sichtbare Handlung hilft | **teilweise** | Ja, wenn die Handlung den Satz trägt. Mehr Nebenaktionen nein: Arman will nichts aufgekrampft |
| Reaktionen wichtiger als Umgebungsdetails | **teilweise** | Sichtbefund spricht dafür. Arman bemängelte aber Figuren **und** Gegenstände |
| 30–40 Einstellungen pro min | **nicht hinreichend belegt** | Aus den Bildbögen lässt sich keine Schnitt- oder Einstellungszahl ablesen. Die alte Doku nennt wenige harte Schnitte (B). Bekannt ist nur: 56 % der Nachbarbilder unterscheiden sich deutlich (A) |
| Mehr direkte Schnitte verbessern den Rhythmus | **nicht belegt**, von ChatGPT zurückgenommen | Rick: 0–1 harter Schnitt in 12 von 20 (B). Rattenwal mit 16 geplanten Schnitten gefiel nicht, Ursache offen. Einzelne Schnitte für einen Knall bleiben sinnvoll (C) |

## 5. Die fünf größten Qualitätsprobleme (Einschätzung, Reihenfolge D)

1. **Regie:** Einstellungen entstehen aus Textzeilen, nicht aus Handlungen (Q-11, Q-07, Q-09).
2. **Schauspiel:** feste Gesichter und Posen, keine Übergänge, Figuren stehen meist frontal (Q-12).
3. **Text, Thema, Stimme:** gleiche Formeln, Prüfer mit falschen Anreizen, Stimme zweimal bemängelt (Q-02, Q-03, Q-24).
4. **Licht:** wenig Wechsel über die Geschichte, Figuren wirken aufgeklebt (Q-05, Q-17, Q-27).
5. **Kein Lernkreislauf:** keine Zuschauerdaten, und pro Clip ändert sich alles gleichzeitig (Q-28).

## 6. Maßnahmen, nach Nutzen und Aufwand

Alle Noten sind **geschätzt**, nicht gemessen. 3 = hoch. Credits = laufender Verbrauch pro Clip durch KI-Arbeit.

| # | Maßnahme | sichtbar | Verständnis | Spannung | Aufwand | Credits | Renderkosten | hängt ab von | wiederverwendbar | Risiko |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Bildplan mit Handlung und Stummtest vor dem Bau | 3 | 3 | 3 | S | sinken | sinken | – | 3 | niedrig |
| 2 | Floskelverbot, Prüfer auf harte Fehler begrenzen | 1 | 2 | 3 | S | gleich | 0 | – | 3 | niedrig |
| 3 | Kamera dreht nicht mehr ungefragt | 2 | 2 | 1 | S | sinken | 0 | alte Clips absichern | 3 | niedrig |
| 4 | Einstellungen an Wörter binden, Übergang wählbar | 2 | 2 | 3 | M | gleich | leicht höher (Q-16) | 3 | 3 | mittel |
| 5 | Look-Profil mit echten Wal-Werten, Lichtplan pro Clip | 3 | 1 | 2 | M | sinken | 0 | Standbildfreigabe | 3 | mittel |
| 6 | Mimik und Arme mit Übergängen | 3 | 2 | 3 | L | sinken später | leicht höher | 5 zum Beurteilen | 3 | mittel |
| 7 | Figuren stärker vom Raumlicht treffen | 3 | 1 | 1 | M | gleich | gering | 5, Q-06 | 3 | mittel |
| 8 | Stimme: Sätze zusammen sprechen, Pausen steuerbar | 1 | 2 | 3 | M | gleich | 0 | Freigabe für Hörprobe | 3 | mittel |
| 9 | Kurze Wörter im Untertitel zusammenfassen | 1 | 2 | 1 | S | 0 | 0 | – | 3 | niedrig |
| 10 | Wal-Orte in die Bibliothek | 2 | 1 | 1 | L | sinken später | 0 | 5 | 2 | mittel |

**Effizienteste fünf:** 1, 2, 3, 5, 9. **Danach größter Hebel:** 6, trotz Aufwand.

**Drei wichtigste technische Grundlagen:**
1. Zeitachse aus Wörtern mit gewollter Kamera und wählbarem Übergang (Q-07, Q-10, Q-11)
2. Look-Profil mit Licht pro Szene (Q-05, Q-06, Q-17)
3. Figurensteuerung mit Übergängen (Q-12)

**Überschätzt oder unnötig:** Blender-Strecke, feste Schnittquote, mehr Orte pro Clip, Unschärfe in jedem Bild, höhere Renderauflösung, mehr Leerlauf, weitere Prüfregeln mit Grenzwerten.

## 7. Was fehlt, um sicherer zu urteilen

- 3–5 Rick-Originalvideos lokal, darunter **mindestens zwei schwächere**. Beschaffung entscheidet Arman.
- Aufrufe und Haltekurven der eigenen veröffentlichten Clips.
- Armans kurzes Urteil je Clip, getrennt nach Thema, Text, Stimme, Bild, Figuren.
- Ein sauberer Vergleich: gleicher Text, nur **eine** Änderung. Erst nach Aufhebung der Sperre.
