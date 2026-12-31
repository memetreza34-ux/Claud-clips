# Skript-Handbuch

Stand 2026-12-31. Verbindlich für das Schreiben, für Shorts und Langvideos. Das Thema kommt aus [THEMEN.md](THEMEN.md).
Warum es so ist, mit Belegen aus 26 fremden Videos und unseren eigenen Fehlern: [SKRIPT_ANALYSE.md](SKRIPT_ANALYSE.md). Ganzes Beispiel: [beispiel-skript](beispiel-skript/SCRIPT.md).

**Der wichtigste Satz:** Wir erzählen eine Geschichte, in der jemand etwas will. Wir berichten nicht über ein Ereignis.
Verbindlich ist der Arbeitsweg. Pflichtwörter, Pflichtstellen und feste Zeiten gibt es nicht.

## 1. Arbeitsweg

Erst der Text, dann das Bild. Eine Rolle nach der anderen, jede macht nur ihre Sache.
**Pro Skript genau eine Datei:** `projects/<name>/SCRIPT.md` (Vorlage 3), angelegt mit `new_short.py <name> --text`. Keine Zusatzdokumente, keine Berichte. Verworfene Fassungen löschen, Git kennt sie.
**Schritte A bis J brauchen keine Freigabe.** Stimme, Bild und Video schon.

| | Rolle | Ergebnis | Weiter erst, wenn |
|---|---|---|---|
| A | Themenredaktion | Karte in `IDEAS.md` ([THEMEN.md](THEMEN.md)) | Arman hat das Thema gewählt |
| B | Recherche | Fakten mit Fundstelle, Widersprüche, offene Punkte (9) | Kern an einer Hauptquelle gelesen |
| C | Dramaturgie | `## Kern` und Grobfassung von `## Faden` (7) | die Geschichte passt in **einen** Satz |
| D | Hook | fünf Ideen in `## Einstiege` (3) | eine gewählt und begründet |
| E | Autor | Sprechtext am Stück (4) | einmal ohne Absetzen vorgelesen |
| F | Kritischer Redakteur | `## Redaktion`, liest **nur** den Text ([Rolle](../.agents/skills/neuer-clip/roles/script-editor.md)) | Schwächen stehen da |
| G | Überarbeitung | zweite Fassung. Umbauen, nicht nur Wörter tauschen | Redakteur sagt „vorlegen“ |
| H | Sprechprobe | `script_check.py projects/<name> --lesen`, laut als Fließtext | nichts stolpert |
| J | **Arman liest** | nur den Fließtext, vor allem anderen | sein Ja im Chat, dann `Freigabe:` und `Freigabe-Text:` |
| I | Visuelle Regie | `## Szenen`, `## Welt` (5, 6, 8) | Stummtest bestanden, dann Stimme |

- **Über Machbarkeit redet bis H niemand.** Der Autor schreibt das Bild mit, das er braucht. Ob es teuer wird, entscheidet Arman danach.
- **Arman kommt vor der Regie** (J vor I). Szenen zu einem Text, den er ablehnt, wären verlorene Arbeit. Braucht das Bild später andere Worte, liest er noch einmal.
- **Der Autor bewertet sich nicht selbst.** Am besten liest F ein neuer Chat, der nur den Fließtext bekommt. Geht das nicht, steht in `Gelesen von:` ehrlich „gleicher Chat“. Der Prüfer weist dann darauf hin.
- **Nicht endlos polieren.** Meist reichen zwei Fassungen. Nach der dritten ohne „vorlegen“ liegt es am Kern oder am Thema.
- **Zurückgehen ist normal.** Fällt der Redakteur beim Kern durch, wird nicht poliert, sondern bei C neu angefangen. Trägt das Thema nicht, zurück zu A.

## 2. Erzählformen

Werkzeuge zum Kombinieren, keine Pflichtauswahl. Hilft nur, wenn C stockt.

| Form | Passt zu | Trägt durch | Bricht, wenn |
|---|---|---|---|
| Figurengeschichte | fast allem | jemand will etwas und zahlt dafür | die Figur nur Fakten vorträgt |
| Rätsel | Spuren, Betrug, Natur | eine Vermutung nach der anderen fällt | die Antwort langweiliger ist als die Frage |
| Eskalation | Notlösungen, Sturheit, Fehlanreiz | jede Lösung macht das nächste Problem | die Schritte nichts miteinander zu tun haben |
| Vom Ende her | absurden Folgen | jeder Schritt zurück macht den Rest seltsamer | das Ende die einzige Überraschung war |
| Perspektive | Arbeit, Körper, Tier, „du“ | wir wissen nur, was die Figur weiß | „du“ keinen Grund hat |
| Gedankenexperiment | Physik, Gesellschaft | harmlos, unbequem, unerwartet | es nur größer statt klüger wird |
| Vorführung | Tricks, Mechanismen | jeder Handgriff zeigt ein Teil | es eine Bedienungsanleitung wird |
| Erwartungsbruch | Irrtümern | die Annahme klappt, bis sie nicht mehr klappt | kaum jemand sie teilt |

## 3. Einstiege

**Mindestens fünf Ideen.** Eine andere Idee heißt: ein anderer Moment, eine andere Figur oder eine andere Frage. Umstellen der Wörter zählt nicht.

| Art | Was sie tut | Gefahr |
|---|---|---|
| seltsame Tat | jemand tut etwas, das keinen Sinn ergibt | Grund kommt nie |
| laufende Handlung | wirft mitten hinein | niemand weiß, wer warum |
| absurde Entscheidung | „Warum macht man das?“ | Figur wirkt nur dumm |
| überraschende Behauptung | ein Satz, den man nicht glaubt | hält der Prüfung nicht stand |
| scheinbarer Widerspruch | zwei wahre Dinge, die nicht zusammengehen | Wortspiel statt Sache |
| Folge vor der Ursache | zeigt das Ergebnis | verschießt den stärksten Moment |
| unmittelbare Gefahr | gleich passiert es | Dramatik ohne Menschen |
| du bist dran | stellt den Zuschauer in die Lage | „Stell dir vor“ aus Gewohnheit |
| ungelöstes Rätsel | eine Beobachtung, die nicht stimmen kann | es fehlt, warum das wichtig ist |
| unmögliches Problem | wie soll das gehen? | Lösung ist langweilig |
| Beobachtung aus dem Alltag | jeder kennt es, keiner fragt | Schulstunde |
| ungewöhnliches Bild | das Bild fragt, der Satz schweigt dazu | zu abstrakt |

Jede Idee an sieben Fragen messen, mit Worten, ohne Punkte: beim ersten Hören verstanden? Neugierig? Schon oft gehört? Bild im Kopf? Glaubhaft und wahr? Führt sie zur Auflösung? Würde das ein Mensch so sagen?

- **Erst wer, dann was.** Ein Gegenstand, der verschwindet, ist seltsam. Ein Mensch, dem dabei etwas passieren kann, ist spannend.
- **Die Frage öffnen, nicht beantworten.** Verrät der erste Satz den Trick, bleibt danach nur die Erklärung.
- **Weder nebelig noch fertig.** „Du glaubst nicht, was dann geschah“ sagt nichts. Der ganze Ausgang im ersten Satz sagt zu viel.
- Eine Frage ist ein guter Einstieg, wenn der Zuschauer sie wirklich haben will. Nur nicht aus Gewohnheit bei jedem Clip.
- Findet sich kein guter Einstieg, ist meistens das Thema oder der Kern schwach. Dann zurück zu C.

## 4. Sprache

Erzähl es einem Freund, der nebenbei Kaffee macht. Mit Haltung, trocken, ohne Vortrag.

**Szene statt Bericht.** Das war unser größter Fehler:
> Bericht: „Louisiana, 1980: Die Arbeiter haben sich gerade noch gerettet. Ihr Bohrer steckte fest, fast vierhundert Meter tief.“
> Szene: „Der Bohrer steckt fest. Sie ziehen, und statt dass der Bohrer hochkommt, kippt der Turm.“

- **Ort, Jahr, Name, Zahl, Fachwort: rein, wenn sie helfen.** Ein Jahr macht glaubhaft oder erklärt, warum niemand anrufen konnte. Ein Name hilft, wenn zwei Leute vorkommen oder er selbst komisch ist. Ein Fachwort darf fallen, wenn man es gerade gesehen hat. Was nur vollständig klingt, kommt in die Beschreibung.
- **Maße zum Anfassen:** „eine Münze passt durch“, „so lange wie eine Schulstunde“.
- **Sätze dürfen lang sein**, wenn sie eine Bewegung erzählen: „Er wartet, bis die Tür zufällt, zieht den Schein aus dem Müll und steckt ihn ein, als wäre es immer seiner gewesen.“ Kurz ist der Aufprall. Fünf kurze Sätze am Stück klingen nach Schlagzeilen.
- **Zusammenhang hörbar machen:** weil, also, nur, trotzdem, bis, während. Nicht jeder Satz braucht so ein Wort, aber jeder Schritt einen Grund.
- **Erklärung, wenn man sie wissen will**, dann kurz und mit etwas aus der Küche oder vom Schulweg.
- **Wörtliche Rede** ist stark, wenn sie Haltung zeigt. Echte Menschen bekommen kein erfundenes Zitat als Tatsache.
- **Bezüge:** Bei „er“, „sie“, „das“ gibt es genau einen Kandidaten.
- **Eine Zeitform** durchhalten, meistens Gegenwart.

**Technik für jemanden ohne Vorwissen.** So lange umbauen, bis alle vier Punkte stimmen:
1. Erst zeigen, was passiert. Dann, warum. Dann, was daraus folgt.
2. Pro Satz nur ein neuer Gedanke. Ein Fachwort kommt nach der Sache, nie davor.
3. Jeden Zwischenschritt aussprechen. „Das weiß man doch“ ist fast immer falsch.
4. Danach die Probe: Kann jemand mit „weil … also …“ wiederholen, was los ist?

> Schwer: „Süßwasser löst Salz, dadurch vergrößert sich die Öffnung.“ Woraus ist das Bergwerk? Was für ein Wasser? Wer vergrößert was?
> Leicht: „Das ganze Bergwerk ist aus Salz. Und jetzt läuft da Seewasser rein. Du weißt, was mit Salz im Nudelwasser passiert. Hier sind es die Wände.“

**Gesprochen statt geschrieben:** „weil“ statt „aufgrund“, „hat gemerkt“ statt „bemerkte“, „da kommt keiner mehr raus“ statt „eine Rettung war unmöglich“. Kleine Wörter wie „halt“, „eben“, „mal“ sparsam, dort, wo man sie wirklich sagen würde. Liest sich ein Satz gut, aber du würdest ihn nie sagen, sag ihn laut und schreib auf, was herauskam.

| Weg damit | Weil |
|---|---|
| „Kein Witz“, „Die Sache ist die“, „Es stellt sich heraus“ | Ansage statt Inhalt |
| „Was dann geschah …“, „Niemand ahnte …“ | leere Spannung |
| „regelrecht“, „gigantisch“, „unfassbar“ | Beobachtung fehlt |
| „nicht nur …, sondern auch“, „Es ist nicht X. Es ist Y.“ als Dauermuster | klingt nach KI |
| „die Trennung von Abwasser und Trinkwasser“ | Verwaltungsdeutsch. „Das Abwasser fließt jetzt woanders hin“ |
| „abgekackt“, „sneaky“ | Verkleidung |
| Frage, die gerade niemand hat | nur fragen, wenn der Zuschauer genau das denkt |
| Pointensatz, der sich selbst feiert | das letzte Bild reicht oft |

**Für Stimme F:** Sie erzählt gut am Stück und trocken. Also Gruppen aus zwei bis vier Zeilen, Wechsel im Satzbau, keine Zungenbrecher, keine Klammern, keine Abkürzungen, Zahlen so, wie man sie spricht. Ausrufe und gespielte Aufregung sind nicht belegt gut. Pausen stehen in `## Sprachregie` ([STIMME.md](STIMME.md)) und haben einen Grund: jemand begreift etwas, oder ein Bild braucht Platz.

**Länge folgt der Geschichte.** Ist sie nach 45 Sekunden fertig, ist sie fertig. Fehlt etwas zum Verstehen, kommt es hinein. Meist sind es 45 bis 75 Sekunden. **Bis 90 ist in Ordnung, wenn jeder Abschnitt die Streichprobe besteht** (7). Nie kürzen, bis die Erklärung unklar wird.

## 5. Visuelles Schreiben

Beginnt nach Armans Ja zum Text. Trägt das Bild einen Satz schon ganz, schlägst du die Streichung vor, denn jede Änderung braucht ein neues Ja.

**Eine Szene ist eine Veränderung, kein Ort.** Sie darf mehrere Sätze umfassen, ein Satz darf mehrere Bilder haben, und eine Szene darf ohne Text sein („### Szene 4 · ohne Text“).

> Schwach: „Eine Ratte steht in einer Gasse.“
> Stark: „Die Ratte stemmt beide Pfoten gegen die Wand, zieht am Schwanz und rutscht langsam zurück.“

| Feld | Inhalt |
|---|---|
| Handlung | wer tut was womit, mit Widerstand. Mehrere Bilder mit a), b), c) |
| Vorher / Nachher | der sichtbare Unterschied |
| Blick | das Eine, das man gesehen haben muss |
| Bild zum Ton | siehe unten |
| Reaktion (freiwillig) | wer reagiert, wie klein? |

Wozu die Szene da ist und was sie auslöst, steht schon in `## Faden`.

**Bild zum Ton:**
1. **demonstriert:** Man sieht, was gesagt wird. Gut für Mechanismen.
2. **ergänzt:** Das Bild weiß mehr. Sprache: „Er hat einen Plan.“ Bild: zwanzig Kisten Dynamit.
3. **Kontrast:** Das Bild widerspricht. Sprache: „Es lief genau richtig.“ Bild: das zerdrückte Auto.
4. **trägt allein:** Niemand spricht.
5. **Zusatzwitz:** Kleines Detail am Rand, das die Hauptsache nicht stört.

**Nicht aufkrampfen** (Arman, 2026-12-13): Nicht jeder Halbsatz braucht eine Aktion. Eine klare Handlung schlägt drei kleine.

**Heldengegenstand:** Schreib seine Zustände als Kette auf. Wal: „heil → gesprengt → überall“. Auto: „neu → Schatten → platt“. Kommt er nur einmal vor, ist er Dekoration.

**Stummtest:** Lies nur die Felder „Handlung“ hintereinander. Erkennt man die Geschichte?

Einstellungen, Kamera und Schnitt legt erst die Regie fest (Phase 06). Hier steht nur, **was** passiert.

## 6. Humor

Zuerst fragen, ob die Stelle Humor braucht. Es gibt keine Quote.

| Mittel | Kurz |
|---|---|
| Situationskomik | Zwei vernünftige Ziele passen nicht zusammen |
| trocken | Ungeheures in normalem Ton. Einmal, nicht jeden Satz |
| visuelle Übertreibung | nur vergrößern, was schon stimmt |
| unerwartete Reaktion | Alle rennen, einer isst weiter |
| Selbstüberschätzung, Fehlentscheidung | Der Plan ist aus Sicht der Figur logisch |
| Sprecher gegen Bild | Der Sprecher bleibt sachlich, das Bild nicht |
| Hintergrundwitz | erst beim zweiten Ansehen, nie auf dem wichtigsten Wort |
| verspätete Erkenntnis | Wir sehen es vor der Figur |
| Rückbezug | Ein Gegenstand kehrt mit neuer Bedeutung zurück |
| absurde Folge | Jeder Schritt folgt aus dem vorigen |

**So findest du Bildwitze:** Nimm den ernstesten Satz und frag: Wer im Raum hat gerade ein ganz anderes Problem? Was macht der Gegenstand, während alle reden? Was hat jemand vergessen? Was sieht der Zuschauer, das die Figur nicht sieht?
Plane pro Clip höchstens einen Gegenstand, der wiederkehrt, und gib ihm beim letzten Mal eine neue Bedeutung.

- **Den Bildwitz nicht aussprechen.** Danach still bleiben oder weitererzählen.
- **Klein reagieren.** Ein ruhiges Blinzeln nach der Explosion ist oft stärker als Panik.
- Ein Witz, der die Erklärung verdeckt, fliegt raus.
- Bei Tod, Krankheit und Gewalt gilt der Humor der Entscheidung, nie den Opfern. Im Zweifel keiner.
- Erfundene Sätze und Gags stehen als `Spielszene` oder `Gag` in der Faktentabelle. Echten Personen kein erfundenes Zitat als Tatsache in den Mund legen.

## 7. Der rote Faden

**Vor dem Schreiben steht `## Kern`:** Geschichte in einem Satz, Frage des Zuschauers, Nötig zu wissen, stärkster Moment, was hängen bleibt.
Der eine Satz hat diese Bauart: **Jemand will etwas, aber etwas steht im Weg, deshalb tut er etwas, und am Ende ist etwas anders.** Steht da nur „Ein See läuft aus“, fehlt die Geschichte.

**Dann `## Faden`:** eine Zeile je Abschnitt, mit Funktion, Ereignis, Auslöser und offener Frage.

| Funktion | Frage, die sie beantwortet |
|---|---|
| Hook | Warum bleibe ich? |
| Einleitung | Wer will was, und was droht? Nur das Nötigste |
| Hauptteil | Was versucht er, und was geht dabei schief? |
| Steigerung | Warum wird es schlimmer oder enger? |
| Höhepunkt | Jetzt entscheidet es sich |
| Auflösung | Die Frage vom Anfang ist beantwortet |
| Schluss | Was sehe ich jetzt anders? |

Das sind Funktionen, keine Reihenfolge und keine Dauer. Ein Abschnitt darf zwei haben, eine darf fehlen, wenn du weißt, warum.

**Prüfungen, der Reihe nach:**
1. **Deshalb oder aber.** Zwischen zwei Abschnitten passt „deshalb“, „aber“ oder „nur dass“. Passt nur „und dann“, streichen oder umbauen.
2. **Vertauschen.** Kannst du zwei Abschnitte tauschen, ohne dass etwas kaputtgeht? Dann ist es eine Faktenkette.
3. **Streichen.** Lass einen Abschnitt weg. Fehlt nichts? Dann bleibt er weg, auch wenn der Fakt schön ist.
4. **Nie ohne offene Frage.** Wird eine beantwortet, ist die nächste schon da. Die größte bleibt bis zum Höhepunkt.
5. **Kein neues Thema am Ende.** Eine Frage am Schluss ist gut, wenn sie aus der Geschichte wächst. Sie schadet, wenn sie eine neue aufmacht.
6. **Der letzte Satz** löst ein, dreht etwas um oder zeigt ein Bild. Er fasst nicht zusammen und bettelt nicht um ein Abo.

Sind mehrere Handlungen wahr, erzählen wir **eine**. Der Rest gehört in die Beschreibung oder in einen anderen Clip.

**Langvideo:** Eine Hauptfrage trägt das Ganze, jedes Kapitel hat eine eigene und verändert die Lage. Kapitel dürfen ruhig enden und verschieden erzählt sein.

## 8. Eine gemeinsame Welt

Verbindend sind Figurenstil, Erzählhaltung und Regeln, nicht das Thema.

- **Rollen statt Namen:** wiederkehrende Haltungen, zum Beispiel jemand Überzeugtes, jemand Vorsichtiges, ein stiller Zeuge. Noch keine feste Besetzung.
- **Eine Figur, ein Wille:** Persönlichkeit zeigt sich daran, wie sie dasselbe Problem angeht.
- **Physik gilt.** Dinge haben Gewicht und gehen kaputt. Eine Ausnahme ist genau **eine**, wird gezeigt und bleibt dann bestehen.
- **Epochen** erkennt man an Werkzeug, Kleidung und Licht. Moderne Gegenstände in alten Szenen nur als erkennbarer Gag.
- **Maßstab:** Bei Riesigem und Winzigem immer ein bekanntes Ding daneben. Innenansichten beginnen außen.
- **Vorführungen** finden in der Welt statt, mit Gegenständen. Eine Tafel nur, wenn jemand in der Szene sie benutzt.

Der Abschnitt `## Welt` im Skript liefert dafür: Figuren (Rolle, Wille, Eigenart), Gegenstände mit Zuständen, Orte und Zeit, Maßstab und Ausnahmen von den Regeln. Daraus wächst später die Bibliothek (Phasen 07–09).

## 9. Fakten

Kopfzeile `Wahrheit:` **wahr** (Geschichte ist belegt), **erklärt** (Sachverhalt ist belegt, Szene ist gestellt), **hypothetisch** (Annahme erfunden, Folgen begründet) oder **fiktional** (offen erfunden).

Tabelle `| Zeile | Aussage | Art | Quelle und Fundstelle | Typ | Geprüft |`

| Art | Verlangt |
|---|---|
| Tatsache, Zahl | Quelle, die **genau diese** Aussage trägt |
| Zitat | Wortlaut oder sinngetreue Übersetzung mit Fundstelle |
| umstritten | Quelle, und der Text lässt es hören („angeblich“, „man erzählt“) |
| vereinfacht | Quelle, dazu in der Aussage, was wegfällt |
| hypothetisch | Annahme benennen, Folgen als Tatsache eigens belegen |
| Spielszene, Gag | keine Quelle. Im Bild oder Ton als Inszenierung erkennbar |

**Gestellte Szene, wahrer Kern.** Mit `Wahrheit: erklärt` darf eine namenlose Figur etwas erleben, das so typisch ist, aber nicht genau so belegt. Dann gilt: Der Mechanismus ist belegt, die Figur ist erkennbar niemand Bestimmtes, und der Text sagt an einer Stelle, was es wirklich gab.
Unsere Vorbilder erfinden oft mehr und sagen es nicht. Das übernehmen wir nicht.

- **Hauptquelle:** Akte, Studie, Augenzeuge, Originalaufnahme oder die maßgebliche Facharbeit, die solche Quellen auswertet. Wikipedia ist ein Wegweiser und zählt als Nebenquelle.
- Mindestens eine Hauptquelle, außer bei Fiktion. **Trägt eine Aussage die Pointe, braucht sie selbst eine.** Sonst sagst du es Arman, wenn er den Text bekommt.
- „Geprüft: ja“ heißt: Fundstelle gelesen, nicht nur gefunden.
- Nur eintragen, was falsch sein kann. „Ratten haben Schwänze“ braucht keine Zeile.

## 10. Was das Werkzeug kann und was nicht

`script_check.py` trennt drei Dinge:
- **FAIL:** kaputt oder Pflichtteil fehlt. Blockiert.
- **WARN:** fällt auf. Darf richtig sein. Kein Skript wird nur wegen einer WARN geändert.
- **REVIEW:** die dreizehn Fragen des Redakteurs. Sechs Antworten stehen im Skript, die übrigen liest er mit und notiert nur Probleme.

**Ein Lauf ohne FAIL sagt nichts über die Qualität.** Lake Peigneur hatte keinen FAIL und war trotzdem schwach.
Der Prüfer sieht, ob die Kritik zu genau diesem Text gehört und einen Satz wörtlich nennt. Er sieht nicht, ob sie ehrlich ist.

**Greift von selbst:** Neue Skripte ohne Vorlage 3 sind FAIL. Vor der Stimme verlangt `tts.py` Kern, fünf Einstiege, Faden, eine Redaktion zu genau diesem Text und Armans Freigabe. `npm test` prüft, dass jedes neue Projekt Vorlage 3 benutzt.
