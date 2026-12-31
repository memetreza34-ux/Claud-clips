# Skript-Handbuch

Stand 2026-12-31. Verbindlich für das Schreiben, für Shorts und Langvideos. Das Thema kommt aus [THEMEN.md](THEMEN.md).
Warum es so ist, mit Belegen aus 54 fremden Videos und unseren eigenen Fehlern: [SKRIPT_ANALYSE.md](SKRIPT_ANALYSE.md). Ganzes Beispiel: [beispiel-skript](beispiel-skript/SCRIPT.md).

**Der wichtigste Satz:** Wir machen etwas verständlich, und zwar so, dass man dranbleiben will. Mal mit einer Geschichte, mal mit einer Frage, einem Brauch, einem Gerät oder einer verrückten Annahme. Wir halten keinen Vortrag.
Zuerst wird die **Videoart** gewählt (2). Sie bestimmt, was der Text braucht. Keine Art muss eine Hauptfigur, einen Konflikt oder eine Pointe haben, wenn das Thema sie nicht hergibt.
Verbindlich ist der Arbeitsweg. Pflichtwörter, Pflichtstellen und feste Zeiten gibt es nicht.

## 1. Arbeitsweg

Erst der Text, dann das Bild. Eine Rolle nach der anderen, jede macht nur ihre Sache.
**Pro Skript genau eine Datei:** `projects/<name>/SCRIPT.md` (Vorlage 3), angelegt mit `new_short.py <name> --text`. Keine Zusatzdokumente, keine Berichte. Verworfene Fassungen löschen, Git kennt sie.
**Schritte A bis J brauchen keine Freigabe.** Stimme, Bild und Video schon.

| | Rolle | Ergebnis | Weiter erst, wenn |
|---|---|---|---|
| A | Themenredaktion | Karte in `IDEAS.md` ([THEMEN.md](THEMEN.md)) | Arman hat das Thema gewählt |
| B | Recherche | Fakten mit Fundstelle, Widersprüche, offene Punkte (9) | Kern an einer Hauptquelle gelesen |
| C | Dramaturgie | `Videoart:` (2), `## Kern` und Grobfassung von `## Faden` (7) | der Kern passt in **einen** Satz |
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

## 2. Videoarten und Erzählformen

Die Videoart steht im Skriptkopf (`Videoart:`). Fehlt sie, meldet der Prüfer FAIL. Nur Skripte vor Vorlage 3 kommen ohne aus. Mischungen sind normal, eingetragen wird, **was am Ende hängen bleiben soll**.

| Videoart | Kern in einem Satz | Braucht unbedingt | Nicht erzwingen | Bricht, wenn |
|---|---|---|---|---|
| **Geschichte** | Jemand will etwas, aber etwas steht im Weg, deshalb …, und am Ende … | Entwicklung: Danach ist etwas anders | eine Lehre | es ein Bericht mit Datum wird |
| **Erklärung** | Alle kennen es, aber warum ist es so? Weil …, also … | eine Ausgangsfrage, eine Herleitung ohne Lücke, **eine** Antwort | Bösewicht, Gefahr, Pointe | die Antwort nur ein Fachwort ist |
| **Kultur** | Von außen wirkt es seltsam, von innen ergibt es Sinn, weil … | wer genau, wo, seit wann, warum. Eine Stimme von dort | Exotik, „verrückt“ | ein ganzes Volk zur Figur wird |
| **Wissenschaft, Funktionsweise** | Eigentlich müsste …, trotzdem …, weil … | ein sichtbarer Vorgang, jeder Schritt gezeigt | ein genialer Erfinder | man nur glaubt statt sieht |
| **Gedankenexperiment** | Wir ändern genau eine Regel, dann …, und deshalb … | klare Annahme, Folgen, die auseinander folgen | Weltuntergang | es eine Liste beliebiger Folgen wird |
| **Humor** | Jemand macht etwas völlig Normales, und dabei merkt man, dass … | eine Lage, die man wiedererkennt, und eine echte Erkenntnis | ein Witz je Satz | man lacht und nichts bleibt |

**Kultur, zusätzlich:**
- „In vielen Familien in …“, „in dieser Gegend“, „seit den Sechzigern“ statt „die Japaner“. Wer macht es nicht, oder nicht mehr?
- Mindestens eine Quelle aus dem Land oder von Leuten, die es leben. Herkunftslegenden sind fast immer `umstritten` und klingen im Text auch so.
- Unsere Figuren dürfen sich wundern. Der Witz gilt dem, der sich wundert, nie dem Brauch.
- Probe: Würde jemand von dort nicken?

**Gedankenexperiment, zusätzlich:** Die Annahme fällt in den ersten zwei Sätzen. Alles andere bleibt, wie es ist. Erst kommt die Folge, die jeder erwartet, dann die, an die keiner denkt. Eine Schlussfrage ist hier gut, wenn man sie jetzt selbst beantworten kann.

**Was die Figuren tun,** wenn niemand einen Kampf austrägt: vorführen, ausprobieren, beobachten, vergleichen, sich irren, dem Zuschauer die nächste Frage abnehmen. Reagieren reicht oft.

**Erzählformen** sind Werkzeuge zum Kombinieren, keine Pflichtauswahl. Hilft nur, wenn C stockt.

| Form | Passt zu | Trägt durch | Bricht, wenn |
|---|---|---|---|
| Figurengeschichte | Ereignissen mit einem Menschen, der etwas will | jemand will etwas und zahlt dafür | die Figur nur Fakten vorträgt |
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

- **Bei Geschichten erst wer, dann was.** Ein Gegenstand, der verschwindet, ist seltsam. Ein Mensch, dem dabei etwas passieren kann, ist spannend.
- **Bei Erklärungen erst die Beobachtung, dann die Frage.** Zeig etwas, das nicht sein dürfte: Glücksspiel ist verboten, aber an jeder Ecke steht eine Halle. Die Frage stellt sich dann von selbst. „Wie funktioniert eigentlich …?“ ist nur gut, wenn man sich das wirklich schon gefragt hat.
- **Die Frage öffnen, nicht beantworten.** Verrät der erste Satz den Trick, bleibt danach nur die Erklärung.
- **Weder nebelig noch fertig.** „Du glaubst nicht, was dann geschah“ sagt nichts. Der ganze Ausgang im ersten Satz sagt zu viel.
- Eine Frage ist ein guter Einstieg, wenn der Zuschauer sie wirklich haben will. Nur nicht aus Gewohnheit bei jedem Clip.
- Findet sich kein guter Einstieg, ist meistens das Thema oder der Kern schwach. Dann zurück zu C.

## 4. Sprache

Erzähl es einem Freund, der nebenbei Kaffee macht. Mit Haltung, trocken, ohne Vortrag.

**Szene statt Bericht, Vorführen statt Vortragen.** Das war unser größter Fehler:
> Bericht: „Louisiana, 1980: Die Arbeiter haben sich gerade noch gerettet. Ihr Bohrer steckte fest, fast vierhundert Meter tief.“
> Szene: „Der Bohrer steckt fest. Sie ziehen, und statt dass der Bohrer hochkommt, kippt der Turm.“

- **Ort, Jahr, Name, Zahl, Fachwort: rein, wenn sie helfen.** Ein Jahr macht glaubhaft oder erklärt, warum niemand anrufen konnte. Ein Name hilft, wenn zwei Leute vorkommen oder er selbst komisch ist. Ein Fachwort darf fallen, wenn man es gerade gesehen hat. Was nur vollständig klingt, kommt in die Beschreibung.
- **Maße zum Anfassen:** „eine Münze passt durch“, „so lange wie eine Schulstunde“.
- **Sätze dürfen lang sein**, wenn sie eine Bewegung erzählen: „Er wartet, bis die Tür zufällt, zieht den Schein aus dem Müll und steckt ihn ein, als wäre es immer seiner gewesen.“ Kurz ist der Aufprall. Fünf kurze Sätze am Stück klingen nach Schlagzeilen.
- **Zusammenhang hörbar machen:** weil, also, nur, trotzdem, bis, während. Nicht jeder Satz braucht so ein Wort, aber jeder Schritt einen Grund.
- **Erklärung, wenn man sie wissen will**, dann mit etwas aus der Küche oder vom Schulweg.
- **Wörtliche Rede** ist stark, wenn sie Haltung zeigt. Echte Menschen bekommen kein erfundenes Zitat als Tatsache.
- **Bezüge:** Bei „er“, „sie“, „das“ gibt es genau einen Kandidaten.
- **Eine Zeitform** durchhalten, meistens Gegenwart.

**Erklären für jemanden ohne Vorwissen.** Gilt in jeder Videoart. So lange umbauen, bis alles stimmt:
1. Erst zeigen, was passiert. Dann, warum. Dann, was daraus folgt.
2. Pro Satz nur ein neuer Gedanke. Ein Fachwort kommt nach der Sache, nie davor. Braucht man es nicht, fällt es weg.
3. Jede nötige Ursache aussprechen. „Das weiß man doch“ ist fast immer falsch.
4. **Ein Vergleich, und der trägt bis zum Ende.** Nicht drei angefangene. Prüfen, wo er schief ist: Führt das zu einem falschen Bild, nimm einen anderen.
5. **Den Einwand vorwegnehmen.** An welcher Stelle denkt man „Moment, aber dann müsste doch …“? Genau dort kommt die Antwort.
6. Nur so viel, wie die Ausgangsfrage braucht. Der zweitbeste Fakt gehört in die Beschreibung.
7. Vereinfachen ja, falsch werden nein. Was wegfällt, steht in der Faktentabelle.
8. **Die Probe:** Kann jemand die Ausgangsfrage nach einmal Hören selbst beantworten, mit „weil … also …“? Das prüft der Redakteur aus dem Kopf (`Selbst beantwortet`).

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

**Länge folgt dem Inhalt.** Ist er nach 45 Sekunden erzählt, ist der Clip fertig. Fehlt etwas zum Verstehen, kommt es hinein. Meist sind es 45 bis 75 Sekunden, eine einzelne Erklärung darf auch kürzer sein (`Länge:` im Kopf). **Bis 90 ist in Ordnung, wenn jeder Abschnitt die Streichprobe besteht** (7). Nie kürzen, bis die Erklärung unklar wird.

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

**Zeigen, was man nicht sehen kann.** Bei Erklärungen ist das Bild der halbe Text:

| Mittel | Wofür | Achtung |
|---|---|---|
| Querschnitt | Körper, Haus, Maschine, Erde | außen beginnen, dann aufschneiden, damit man weiß, wo man ist |
| Größenvergleich | winzig, riesig, sehr viele | ein bekanntes Ding daneben, immer dasselbe |
| Perspektivwechsel | die Pille, der Tropfen, der Fahrer im Stau | ein Wechsel, der etwas zeigt, nicht drei zur Zierde |
| Vergleich als Ort | der Körper als Haus mit Rauchmeldern | die Figur geht wirklich hinein |
| früh hinlegen, spät brauchen | die Limodose steht schon da, bevor der Text sie braucht | nicht ankündigen |
| zweimal dasselbe | einmal mit, einmal ohne die Ursache | nur **ein** Unterschied |

**Heldengegenstand:** Schreib seine Zustände als Kette auf. Wal: „heil → gesprengt → überall“. Auto: „neu → Schatten → platt“. Kommt er nur einmal vor, ist er Dekoration.

**Stummtest:** Lies nur die Felder „Handlung“ hintereinander. Erkennt man die Geschichte, oder bei einer Erklärung, was wovon abhängt?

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

**Vor dem Schreiben steht `## Kern`:** Kern in einem Satz, Frage des Zuschauers, Nötig zu wissen, stärkster Moment, was hängen bleibt.
Die Bauart des Satzes hängt an der Videoart (2). Steht da nur „Ein See läuft aus“ oder „Wie Kühlschränke funktionieren“, fehlt noch, warum man dranbleibt.
Dazu kommt je Art ein Feld: **Antwort** (Erklärung, Wissenschaft), **Gilt für** (Kultur), **Annahme** (Gedankenexperiment), **Erkenntnis** (Humor). Eine Geschichte braucht keins.

**Dann `## Faden`:** eine Zeile je Abschnitt, mit Funktion, Ereignis, Auslöser und offener Frage.

| Funktion | In einer Geschichte | In einer Erklärung |
|---|---|---|
| Hook | Warum bleibe ich? | Was stimmt hier nicht? (auch `Frage`, `Annahme`) |
| Einleitung | Wer will was, und was droht? Nur das Nötigste | Was denken alle, wie es ist? |
| Hauptteil | Was versucht er, und was geht dabei schief? | Schritt für Schritt vom Bekannten zum Neuen (`Herleitung`, `Vorführung`) |
| Steigerung | Warum wird es schlimmer oder enger? | Der Einwand oder der Fall, der nicht passt |
| Höhepunkt | Jetzt entscheidet es sich | Das Bild, bei dem es Klick macht. Darf fehlen |
| Auflösung | Die Frage vom Anfang ist beantwortet | Die `Antwort`, angewendet auf den Anfang |
| Schluss | Was sehe ich jetzt anders? | Wo begegnet mir das morgen? |

Das sind Funktionen, keine Reihenfolge und keine Dauer. Ein Abschnitt darf zwei haben, eine darf fehlen, wenn du weißt, warum.

**Prüfungen, der Reihe nach:**
1. **Deshalb oder aber.** Zwischen zwei Abschnitten passt „deshalb“, „aber“, „nur dass“ oder, bei Erklärungen, „weil“. Passt nur „und dann“, streichen oder umbauen.
2. **Vertauschen.** Kannst du zwei Abschnitte tauschen, ohne dass etwas kaputtgeht? Dann ist es eine Faktenkette.
3. **Streichen.** Lass einen Abschnitt weg. Fehlt nichts? Dann bleibt er weg, auch wenn der Fakt schön ist.
4. **Nie ohne offene Frage.** Wird eine beantwortet, ist die nächste schon da. Die größte bleibt bis zum Höhepunkt.
5. **Kein neues Thema am Ende.** Eine Frage am Schluss ist gut, wenn sie aus der Geschichte wächst. Sie schadet, wenn sie eine neue aufmacht. Beim Gedankenexperiment darf sie an den Zuschauer gehen.
6. **Der letzte Satz** löst ein, dreht etwas um oder zeigt ein Bild. Er fasst nicht zusammen und bettelt nicht um ein Abo.

Sind mehrere Handlungen oder Gründe wahr, tragen wir **einen** durch. Der Rest gehört in die Beschreibung oder in einen anderen Clip.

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
Unsere Vorbilder erfinden oft mehr und sagen es nicht. Der Stachel am Lenkrad war zum Beispiel nur ein Gedankenexperiment, bei Rick baut ihn jemand ein. Das übernehmen wir nicht.
**Studien:** Eine einzelne Studie ist ein Hinweis. Vor dem Schreiben suchen, ob jemand sie wiederholt hat, und wenn das Ergebnis nicht hielt, erzählen wir genau das.

- **Hauptquelle:** Akte, Studie, Augenzeuge, Originalaufnahme oder die maßgebliche Facharbeit, die solche Quellen auswertet. Wikipedia ist ein Wegweiser und zählt als Nebenquelle.
- Mindestens eine Hauptquelle, außer bei Fiktion. **Trägt eine Aussage die Pointe, braucht sie selbst eine.** Sonst sagst du es Arman, wenn er den Text bekommt.
- „Geprüft: ja“ heißt: Fundstelle gelesen, nicht nur gefunden.
- Nur eintragen, was falsch sein kann. „Ratten haben Schwänze“ braucht keine Zeile.

## 10. Was das Werkzeug kann und was nicht

`script_check.py` trennt drei Dinge:
- **FAIL:** kaputt oder Pflichtteil fehlt. Blockiert.
- **WARN:** fällt auf. Darf richtig sein. Kein Skript wird nur wegen einer WARN geändert.
- **REVIEW:** die dreizehn Fragen des Redakteurs, ohne Geschichte eine bis zwei mehr. Sechs Antworten (sonst sieben) stehen im Skript, die übrigen liest er mit und notiert nur Probleme.

**Ein Lauf ohne FAIL sagt nichts über die Qualität.** Lake Peigneur hatte keinen FAIL und war trotzdem schwach.
Der Prüfer sieht, ob die Kritik zu genau diesem Text gehört und einen Satz wörtlich nennt. Er sieht nicht, ob sie ehrlich ist.

**Greift von selbst:** Neue Skripte ohne Vorlage 3 sind FAIL. Vor der Stimme verlangt `tts.py` Kern, fünf Einstiege, Faden, eine Redaktion zu genau diesem Text und Armans Freigabe. `npm test` prüft, dass jedes neue Projekt Vorlage 3 benutzt.
