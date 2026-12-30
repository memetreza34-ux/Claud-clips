# Phase 14c: Neue Sprecherstimme (2026-12-30, REVIEW_REQUIRED, Arman wählt F)

**Entscheidung (Arman, 2026-12-30): Stimme F**, gewählt aus den schnellen Fassungen G, A und F (230 Wörter/min). Vorlage: `voice-ref/stimme-f.wav` mit `.txt`, unbeschleunigt, bitgleich mit Aufnahme F_1. **Eingebaut** nach dem Klontest (Abschnitt 10) auf Armans „Ja, F einbauen“: Abschnitt 11.

Armans Urteil zu 14b: „Alle klingen schwach“. Die alte Stimme und seine eigene Stimme sind verworfen. Gesucht ist eine erfundene deutsche KI-Stimme.

**Grenze dieser Prüfung:** Claude kann nicht hören. Alles hier beruht auf Messung, Worterkennung und Textvergleich. Ob eine Stimme echt, sympathisch oder witzig klingt, entscheidet nur Armans Ohr.

## 1. Referenzen

Je Video bis zu 75 s Ton, nur zum Messen geladen, danach gelöscht. Nichts davon wurde geklont oder als Vorlage ins Modell gegeben.

| Kanal | Videos | Tonhöhe Hz | Melodie (Halbtöne) | Wörter/min | Stimme: Beleg |
|---|---|---|---|---|---|
| 70 Sekunden Wiki | 0xpPm_c7YpY, YmULHJgXAP4, s-SjiezLGPg | 108–110 | 4,2–4,4 | 99–119, Short 217 | Moderator Marc Mensing [1]. Dass er selbst spricht, liegt nahe, steht dort aber nicht ausdrücklich. KI laut Beschreibung nur für einzelne Grafiken |
| Jules | 0XjRRKaMnWI, 9Ud8owb1s7U, FHZVYlso4O4 | 85–95 | 2,9–3,8 | 54–147 | kein Beleg gefunden, weder für noch gegen KI |
| Dinge Erklärt – Kurzgesagt | Z0X95l0bHa4, 4ys3Z7_5nn8, SorIEgajNd0 | 108–131 | 4,4–4,6 | 118–139 | **bestätigt Mensch:** Christoph Jablonka [2] |
| „Wissentoons“ | gk76aXom_EI, z98GRo4Ix74, AlbjOZcMEfg | 110–111 | 4,3–4,9 | 139–161 | nur das Handle `@wissentoons` gefunden, der Kanal heißt dort „Zack D Films 🇩🇪“. **Ob Arman diesen meint, ist offen.** KI-Stimme vermutet, nicht belegt |
| Du schon wieder | 0w_wSp3GPKw | 111 | 3,2 | 150 | **bestätigt KI-Stimmen** (Videobeschreibung), Modell nicht genannt |
| visou | 5s9Yyhykeh8, XTJjvOXMTHo | 120 | 3,7–3,9 | 130–142 | Beschreibung: „mithilfe von KI produziert“. Stimme nicht eigens genannt, KI vermutet |
| Strich Erklärt | tBGsliXbIxI, eeU9LzvWEyQ, Qn6at7b0LlY | 105–109 | 3,5–4,4 | 127–144 | KI vermutet, nicht belegt |
| Unmögli | DGWjB5OsncY, P596pw64jks | 118–152 | 4,7–5,1 | 118–152 | KI vermutet, nicht belegt |
| FunkenFlug | BnkKEesiNfA | 163 | 5,7 | 125 | mehrere Rollen, KI vermutet, nicht belegt. Ein zweites Video ließ sich nicht laden |
| KriegsStrich | 1BCUHHzRgNg | 113 | 3,7 | 131 | KI vermutet, nicht belegt |
| Geschichte in Strichen | 84af6xAKxSI | 125 | 4,0 | 130 | KI vermutet, nicht belegt |
| Simplicissimus | QQ--MOktW_U, rOPAk0hD82o | 106–158 | 5,5–5,6 | 82–133 | nach eigener Aussage sprechen die Macher selbst [3], inzwischen mehrere |

**Kein einziger Kanal nennt ein Sprachmodell.** Aussagen wie „die nutzen ElevenLabs“ wären geraten. „Vermutet“ stützt sich nur auf Art und Menge der Videos, nicht auf einen Nachweis.

**Schwächen der Messung:** Musik, Einspieler und mehrere Sprecher verfälschen Tonhöhe, Melodie und Tempo. 54 Wörter/min bei Jules ist eine Montage, kein Sprechtempo. Bei vier Kanälen gibt es nur ein Video.

## 2. Was gute Erzähler gemeinsam haben

Aus den Abschriften und Messwerten:
1. **Haltung vor Schönklang.** 70 Sekunden Wiki redet wie mit Freunden und hat zu allem eine Meinung. Jules übertreibt mit ernster Stimme.
2. **Wechsel statt Dauerlage.** Kurzgesagt und Simplicissimus liegen bei 4,4 bis 5,6 Halbtönen Melodie, die beiden ruhigeren KI-nahen Kanäle (Du schon wieder, visou) bei 3,2 bis 3,9.
3. **Kurze Sätze, dann Pause, dann Pointe.** Bei Unmögli und Du schon wieder trägt der Text den Witz. Die Stimme bleibt trocken.
4. **Spannung durch Zurückhalten.** Simplicissimus stellt eine Frage und wartet.

Übertragen auf die Stimmen: Alle sechs sollen den Ausruf „Dann werden wir eben größer!“ spielen, danach pausieren und den Schlusssatz trocken setzen. Nachgeahmt wird die Haltung, keine bestimmte Person.

## 3. Modell

| Modell | Größe | Lizenz | Ergebnis |
|---|---|---|---|
| Qwen3-TTS 1.7B **VoiceDesign**, 8 Bit | 3,08 GB | Apache 2.0 | **benutzt.** Erfindet Stimmen aus Beschreibung, Deutsch offiziell, läuft mit dem vorhandenen `mlx_audio` 0.6.5 |
| Qwen3-TTS 1.7B CustomVoice, 8 Bit | 3,08 GB | Apache 2.0 | nicht geladen. Neun feste Stimmen, also keine eigene |
| VoxCPM2, 8 Bit | 3,23 GB | Apache 2.0 | nicht geladen. Beste Ausweichmöglichkeit, falls keine Stimme gefällt. Deutsch ungeprüft |
| Chatterbox | 13,87 GB (ganzes Paket) | MIT | nicht geladen. Zu groß für die freie Platte, braucht eine fremde Stimmvorlage |

Mac: M4, 16 GB. Stand des Modells: `f90d617701d9f7f4ca499291e0b57f2b3c2fd2ee`. Kosten: keine.

## 4. Die sechs Stimmen

Beschreibungen im Wortlaut: `mikrotest/stimme/stimmen.json`. Gleiche Passage wie 14b, in einem Stück gesprochen, Voreinstellungen des Modells, keine Musik, kein Schnitt innerhalb der Aufnahme.

| Stimme | Gedacht als | Aufnahme | Länge | Wörter/min | Hz | Melodie | Auffällig |
|---|---|---|---|---|---|---|---|
| A | jung, dynamisch, humorvoll (Mann) | A_3 | 17,6 s | 191 | 178 | 4,8 | sehr hell für einen Mann, kann jungenhaft wirken |
| B | locker, leicht frech (Frau) | B_3 | 17,8 s | 188 | 200 | 3,9 | lange Pause vor dem Schluss |
| C | spannender Erzähler (Mann) | C_3 | 25,0 s | 134 | 98 | 4,0 | langsam, viele Pausen. Für kurze Clips evtl. zu ruhig |
| D | ausdrucksstark, trocken (Mann) | D_3 | 20,5 s | 164 | 173 | 3,8 | heller als beschrieben (geplant 80–155 Hz) |
| E | professionell, klar (Frau) | E_2 | 18,5 s | 182 | 276 | 3,8 | höher als beschrieben (geplant bis 260 Hz). Erkennung hört „Das schafft“ statt „Da schafft“ |
| F | eigene Mischung (Mann) | F_1 | 19,3 s | 174 | 154 | 4,9 | lebhafteste Melodie der sechs |

A, B, C, D und F: Text vollständig und fehlerfrei erkannt. Lautheit aller Proben −20,4 bis −20,6 LUFS, Spitzen höchstens −1,0 dB.

Zum Vergleich: Die alte Stimme lag bei 3,8 Halbtönen. A und F liegen klar darüber, B bis E kaum. Mehr Melodie heißt nicht automatisch besser.

**Auswahl:** je Stimme zuerst richtiger Text, dann Stimmlage, dann Länge, dann Melodie (`stimmprobe.py`, `wahl`). Nicht nach Gehör.

## 5. Fehler beim Sprechen

Geplant war eine Aufnahme je Stimme und ein neuer Versuch nur bei einem Mangel. Die Worterkennung bekam den Ton über eine Pipe und hörte nichts. So galt jede Aufnahme als mangelhaft, und es entstanden **18 statt etwa 6 Aufnahmen** in einem Modellstart. Danach wurde nur die Prüfung repariert und neu gemessen, nicht neu gesprochen. Liefert die Erkennung künftig nichts, hält das Werkzeug an. Alle 18 liegen in `out/stimmen/versuche`.

Die Ausnahme von der Sperre ist verbraucht, ein weiterer Lauf wird abgewiesen (geprüft).

## 6. Dauerhaft dieselbe Stimme

**VoiceDesign allein reicht nicht.** Dieselbe Beschreibung ergab bei F 154, 113 und 110 Hz, bei A 247, 188 und 178 Hz. Jeder Lauf erfindet also eine andere Person.

Der offizielle Weg von Qwen [4]:
1. VoiceDesign spricht einmal eine kurze Referenz. Die gewählte Hörprobe kann das schon sein.
2. Das **Base**-Modell klont diese Referenz für jeden neuen Text. Dieses Modell ist hier schon installiert, `tts.py` arbeitet genau so. Technisch wechselt nur die Datei hinter `--ref`.

Rechtlich unkritischer als eine echte Stimme: Die Referenz stammt von keinem Menschen, das Modell steht unter Apache 2.0.

**Noch nicht bewiesen**, weil dafür neue Aufnahmen nötig wären:
- ob der Klon so lebendig bleibt wie die Probe. In 14b ahmte Base die Melodie der Vorlage nach, das spricht dafür
- ob die Stimme über einen ganzen Text gleich bleibt
- Gefühle: Base nimmt keine Regieanweisung an. Denkbar sind zwei bis drei Referenzen derselben Stimme (erklären, spannend, Ausruf), je Sprechgruppe gewählt. Diese müssen aus der gewählten Stimme entstehen, sonst klingen sie nach verschiedenen Personen

**Vorschlag nach Armans Wahl:** ein kurzer Klontest mit der gewählten Stimme, drei neue Sätze in drei Stimmungen. Erst danach Integration.

## 7. Einschätzung

Nach Messwerten ist **F** der stärkste Kandidat: mittlere Lage, lebhafteste Melodie, klarer Text, Tempo passend für kurze Clips. Danach **A** für schnelle, alberne Themen und **C** für spannende Geschichten. Das ist eine Vermutung aus Zahlen, kein Hörurteil.

## 8. Dateien und Befehle

`out/stimmen/stimme_A.wav` bis `stimme_F.wav`, `alle_stimmen.mp3` (vor A ein Ton, vor B zwei, bis F sechs), `messung.json`. Nicht im Repo, weil `out/` ausgeschlossen ist.

`scripts/stimmprobe.py sprechen | pruefen | bauen`. Produktionsweg (`tts.py`, `words.py`), alte Stimme und fertige Clips sind unverändert.

## 9. Nachtrag: StickRickClips und Stimme G (2026-12-30)

Arman wünschte die Stimme dieses Kanals „1 zu 1“. **Nicht kopiert:** Wem sie gehört und womit sie erzeugt wurde, ist nicht belegt (Beschreibung nennt nur „Sticky Rick“, keine KI). Ohne Erlaubnis wird sie nicht geklont. Nachgebaut ist nur die Sprechweise.

| | Hz | Melodie | Wörter/min | Pausen ab 0,15 s je Minute |
|---|---|---|---|---|
| Kanal, vier ganze Videos (7UQIB-nWuQo, 9YdqzBGVehE, LJBvT9NkM0c, vEoKBFj_eck) | 162–182 | 4,5–4,8 | 223–238 | 0–8 (Musik kann Pausen verdecken) |
| unsere A bis F | 98–276 | 3,8–4,9 | 134–191 | 13–35 |

Der größte messbare Unterschied ist das **Tempo**, nicht die Tonhöhe: A liegt in Höhe und Melodie schon gleichauf.

**Stimme G** (`mikrotest/stimme/stimmen_g.json`): neu entworfen, ein Versuch, Text fehlerfrei. Keine Aufnahme des Kanals ging ins Modell. `stimmprobe.py tempo` kürzt Pausen auf 0,14 s und beschleunigt ohne höhere Stimme auf 230 Wörter/min, höchstens 1,25-fach. Dieselbe Behandlung für A und F. Ergebnis: `out/stimmen_g/schnell_G_A_F.mp3` und drei WAV-Dateien. Ausnahme verbraucht.

## 10. Klontest mit Stimme F (2026-12-30)

Armans Freigabe: „Ja, sprechen“. Drei neue Sätze (`mikrotest/klontest/SCRIPT.md`), Base-Modell mit `voice-ref/stimme-f.wav`, ein Modellstart, je Satz ein Versuch, Seed 1. Danach Pausen gekürzt und beschleunigt wie in Abschnitt 9.

| Satz | Hz (Vorlage 154) | Melodie (Vorlage 4,9) | Ähnlichkeit zur Vorlage | Text |
|---|---|---|---|---|
| 1 erklären | 182 | 3,7 | 0,993 | fehlerfrei |
| 2 Spannung | 148 | 4,0 | 0,996 | fehlerfrei |
| 3 Witz | 187 | 4,5 | 0,992 | fehlerfrei |

Zum Vergleich, ebenfalls zur Vorlage: andere F-Aufnahmen 0,980 und 0,981, A 0,985, D 0,984, C 0,966. Alle drei Sätze liegen näher an der Vorlage als jede andere Aufnahme. Der Abstand ist klein, und der Vergleich stammt aus demselben Modell, das spricht. Er ist ein Hinweis, kein Beweis.

**Auffällig:** Satz 1 und 3 sind etwa drei Halbtöne höher als die Vorlage, Satz 1 ist weniger lebhaft. Bei getrennt gesprochenen Sätzen kann die Tonhöhe also springen. Vor der Integration prüfen: längere Sprechgruppen statt einzelner Sätze, und eine Grenze für Tonhöhensprünge.

Dateien: `out/klontest/klontest_F.mp3`, `1.wav` bis `3.wav`, `messung.json`. Ausnahme verbraucht.

## 11. Einbau in den Produktionsweg (2026-12-30)

- `tts.py` spricht Deutsch mit `voice-ref/stimme-f.wav`. Die alte Vorlage bleibt liegen
- Tempo 230 Wörter/min nach dem Sprechen, ein gemeinsamer Faktor, höchstens 1,25. `roh.wav` bleibt unverändert, Tempo ist ohne Modell änderbar
- Gruppen aus der Sprachregie: Pausen innen höchstens 0,14 s, außer die Tabelle sagt etwas anderes
- Warnung bei mehr als 4 Halbtönen Abstand zur Mitte der Aufnahme
- `script_check.py`: warnt, wenn jede Zeile einzeln gesprochen würde. Längenschätzung für Deutsch jetzt 3,3 bis 3,9 Wörter/s, **gerechnet, nicht an einem Clip gemessen**

**Geprüft ohne neue Aufnahme:** `tts.py` und `words.py` mit den drei Klontest-Aufnahmen anstelle des Modells. 57 von 57 Wörtern mit sicherer Zeit, Text fehlerfrei erkannt, Faktor 1,04, keine Tonhöhenwarnung.

**Nicht geprüft:** ein ganzer Text am Stück. Ob F über 50 bis 70 s gleich bleibt, zeigt erst die nächste freigegebene Aufnahme.

## 12. Erster ganzer Short: „Der See mit dem Stöpsel“ (2026-12-30, von Arman abgenommen)

**Armans Urteil: „Stimme passt“.** Die Auffälligkeiten unten bleiben als Messung stehen, neu gesprochen wird nichts.

Ein Lauf, 13 Sprechgruppen, Seed 2, nichts nachgesprochen. Aufnahme: `projects/peigneur/voice/`, nur Stimme.

| Messung | Wert |
|---|---|
| Dauer | 63,8 s |
| Tempo mit geplanten Pausen | 216 Wörter/min |
| Tempo ohne geplante Pausen | 227 Wörter/min, je Gruppe 193 bis 253 |
| Tempo des Modells vor dem Anpassen | etwa 187 Wörter/min, das wären rund 77 s |
| Beschleunigung nach dem Sprechen | 1,22-fach (Grenze 1,25) |
| Wörter | 230 von 230 erkannt, nichts doppelt oder falsch |
| Wortzeiten | 226 sicher, 4 geschätzt: neunzehnhundertachtzig, vierhundert (2×), fünfzig |
| Übersteuerung | keine, Spitze -3,9 dB |

**Auffällig, bitte anhören:**

| Zeit | Gruppe | Befund |
|---|---|---|
| 0:25 | 6 „Keine Stunde später …“ | 5,8 Halbtöne höher als die Mitte |
| 0:42 | 9 „Drei Stunden später …“ | 6,0 Halbtöne tiefer, schnellste Gruppe |
| 1:01 | 13 „Die Kähne hat …“ | 6,2 Halbtöne tiefer und die leiseste Gruppe, 7 dB unter der lautesten |
| 0:58 | Zeile 22 zu 23 | fast ohne Pause (0,02 s) |

- Das Tempo entsteht zu einem großen Teil durch Beschleunigen. Im Klontest war der Faktor 1,04. Ob das künstlich klingt, kann nur Arman hören. Tempo und Pausen lassen sich ohne neues Sprechen ändern.
- Lautstärke wird zwischen Gruppen bisher nicht angeglichen und in `tts.py` nicht geprüft.
- Whisper über die ganze Datei ließ zwei Stellen aus (0:28 und 0:58), nahe seinen 30-Sekunden-Fenstern. In verschobenen Ausschnitten standen beide vollständig da. Der Abgleich je Gruppe in `words.py` ist davon nicht betroffen.
- Whisper prüft Wörter, nicht Betonung. „Luisiana“ wurde als Louisiana erkannt.

## Quellen

1. https://de.wikipedia.org/wiki/70_Sekunden_Wiki
2. https://de.wikipedia.org/wiki/Kurzgesagt_%E2%80%93_In_a_Nutshell
3. https://germany.mom-gmr.org/en/media/socialmedia/outlet/simplicissimus-115035/
4. https://github.com/QwenLM/Qwen3-TTS, Abschnitt „Voice Design then Clone“
5. Videos: `https://www.youtube.com/watch?v=<Kennung>`, Beschreibungen abgerufen am 2026-12-30
