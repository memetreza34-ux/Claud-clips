# Skript-Handbuch

Stand 2026-12-22, Phasen 04 und 05. Verbindlich für das Schreiben, für Shorts und Langvideos. Das Thema kommt aus [THEMEN.md](THEMEN.md).
Warum es so ist und was an den alten Skripten auffiel: [SKRIPT_ANALYSE.md](SKRIPT_ANALYSE.md).

**Verbindlich ist der Arbeitsweg, nicht die Form des Textes.** Es gibt keine Pflichtwörter, keine Pflichtstellen und keine feste Dramaturgie.

## 1. Arbeitsweg

Alles steht in `projects/<name>/SCRIPT.md` (Vorlage 2):

1. **Thema** aus der Ideenkarte.
2. **Szenen grob:** Was passiert nacheinander? Erst Handlung, noch kein Sprechtext.
3. **Erzählweg:** Form wählen, begründen und eine verworfene Form nennen (Abschnitt 2).
4. **Drei Einstiege** mit verschiedenen Mechanismen, einen wählen (Abschnitt 3).
5. **Sprechtext** schreiben, laut lesen, kürzen (Abschnitt 4). Dabei Gruppen und Pausen in die Sprachregie eintragen.
6. **Szenen genau** ausfüllen (Abschnitt 5). Trägt das Bild schon alles, fliegt der Satz raus.
7. **Fakten** Zeile für Zeile (Abschnitt 9).
8. `python3 scripts/script_check.py projects/<name>`: FAIL beheben, WARN ansehen.
9. **Gegenlesen** mit den REVIEW-Fragen. Ehrliche Notizen, auch „schwach“.
10. **Arman gibt frei.** Erst nach seinem Ja im Chat `Freigabe:` und `Freigabe-Text:` eintragen. Ändert sich danach ein Wort oder eine benutzte Aussprache, gilt die Freigabe nicht mehr.

## 2. Erzählformen

Werkzeuge zum Kombinieren. Die Reihenfolge der Liste bedeutet nichts.

**So wählst du:** Welches ist der stärkste Moment? Kommt er zuerst (A), wird er gesucht (B, G), wächst er (C, E), wird er erlebt (D, H) oder gezeigt (F)?
Dann eine zweite Form ernsthaft prüfen und in `Verworfen:` schreiben, warum sie schlechter passt. „Passt immer“ ist keine Begründung.

### A · Vom Ende her
- **Passt zu:** Folgen, die ohne Ursache absurd wirken. **Einstieg:** die Folge, mitten im Bild.
- **Spannung:** Jeder Schritt zurück erklärt einen Teil und macht den Rest seltsamer.
- **Bild:** Endzustand zuerst, dann derselbe Gegenstand heil. **Auflösung:** Der Anfang kehrt zurück, jetzt verständlich.
- **Schwäche:** Das Ende ist verschossen, danach folgt nur Bericht. **Nicht, wenn** der Ausgang die einzige Überraschung ist.

### B · Rätsel
- **Passt zu:** Spuren, Fehlern, Betrug, Naturphänomenen. **Einstieg:** eine Beobachtung, die nicht stimmen kann.
- **Spannung:** Vermutung, Prüfung, Vermutung fällt. **Bild:** Hinweise liegen sichtbar im Raum, bevor sie wichtig werden.
- **Auflösung:** Ein Hinweis bekommt eine neue Bedeutung.
- **Schwäche:** künstlich zurückgehaltene Auskunft. **Nicht, wenn** die Antwort langweiliger ist als die Frage.

### C · Eskalation
- **Passt zu:** Fehlanreizen, Notlösungen, Sturheit. **Einstieg:** die erste, noch vernünftige Entscheidung oder schon der dritte Schritt.
- **Spannung:** „Deshalb“, nicht „und dann“. Jede Lösung erzeugt das nächste Problem.
- **Bild:** Derselbe Gegenstand wird mehr, größer oder kaputter. **Auflösung:** Zusammenbruch, Rückzug oder jemand gewöhnt sich daran.
- **Schwäche:** Aufzählung ohne Ursache. **Nicht, wenn** die Schritte unabhängig voneinander sind.

### D · Perspektive
- **Passt zu:** Arbeitsalltag, Körper, Tieren, Augenzeugen, Epochen. **Einstieg:** eine Wahrnehmung oder ein kleines Problem.
- **Spannung:** Wir wissen nur, was die Figur weiß. **Bild:** Blick aus ihrer Höhe, ihr Werkzeug, ihre Hände.
- **Auflösung:** Sie versteht etwas, oder nur wir verstehen es.
- **Schwäche:** „Du“ ohne Grund, erfundene Gefühle echter Personen. **Nicht, wenn** der Überblick wichtiger ist als das Erleben.

### E · Gedankenexperiment
- **Passt zu:** Physik, Gesellschaft, Größe, Zeit. **Einstieg:** genau eine geänderte Bedingung.
- **Spannung:** erste Folge harmlos, zweite unbequem, dritte unerwartet. **Bild:** gleicher Ort, eine Sache anders.
- **Auflösung:** Rückkehr in unsere Welt mit neuem Blick.
- **Schwäche:** immer größer statt immer klüger. **Nicht, wenn** Annahme und Tatsache nicht zu trennen sind.

### F · Vorführung
- **Passt zu:** Mechanismen, Gegenständen, Tricks. **Einstieg:** Das Ding tut etwas.
- **Spannung:** Was passiert, wenn ich hier ziehe? Jeder Handgriff zeigt ein Teil. **Bild:** Schnitt, Innenansicht, Hand, falsche Bedienung.
- **Auflösung:** Alle Teile laufen zusammen, oder der Haken wird sichtbar.
- **Schwäche:** Bedienungsanleitung. **Nicht, wenn** man den Vorgang nur beschreiben kann.

### G · Erwartungsbruch
- **Passt zu:** Irrtümern und Gegenintuitivem. **Einstieg:** die plausible Annahme, ernst genommen und gern vorgeführt.
- **Spannung:** Die Annahme funktioniert, bis sie es nicht mehr tut. **Bild:** zwei gleiche Versuche, ein Unterschied.
- **Auflösung:** Man versteht, **warum** man falsch lag.
- **Schwäche:** Strohmann, Belehrung. **Nicht, wenn** kaum jemand die Annahme teilt.

### H · Figurengeschichte
- **Passt zu:** Unterhaltung, Biografien, Berufen. **Einstieg:** Eine Figur will jetzt etwas Bestimmtes.
- **Spannung:** Hindernis, Entscheidung, Preis. **Bild:** Ziel und Hindernis im selben Bild, Reaktion nach der Tat.
- **Auflösung:** Sie bekommt es, bekommt es falsch oder will es nicht mehr.
- **Schwäche:** Eigenschaften statt Handlungen. **Nicht, wenn** die Figur nur Fakten vorträgt.

Der alte Aufbau aus [RICK_REZEPT.md](RICK_REZEPT.md) (Held, Spott, Tiefpunkt, Triumph) ist eine Mischung aus C und G. Er bleibt erlaubt, wenn es den Spott wirklich gab.

## 3. Einstiege

| Mechanismus | Was er tut | Gefahr |
|---|---|---|
| unerwartete Folge | zeigt das Ergebnis vor der Ursache | verrät die Pointe |
| laufende Handlung | wirft mitten hinein | man weiß nicht, wer warum |
| rätselhafter Gegenstand | Bild fragt, Sprache schweigt dazu | zu abstrakt |
| Größenvergleich | macht eine Zahl sichtbar | Zahl ohne Bedeutung |
| scheinbarer Widerspruch | zwei wahre Dinge, die nicht zusammenpassen | Wortspiel statt Sache |
| ungewöhnliche Entscheidung | „Warum tut man das?“ | Motiv kommt nie |
| Gefahr | Folge steht unmittelbar bevor | künstliche Dramatik |
| einfache Frage | jeder glaubt, die Antwort zu kennen | Schulstunde |
| unmögliches Bild | muss später erklärt werden | Trick ohne Auflösung |
| fremde Perspektive | Bekanntes von ungewohnter Stelle | dauert zu lange |

Frag bei jedem Einstieg: Versteht man die Lage? Ist **eine** Frage offen? Würde das Bild auch ohne Ton neugierig machen? Sagt die Sprache etwas anderes als das Bild? Stimmt der Satz wörtlich? Wird er eingelöst?

**Drei Einstiege heißt drei Zugänge**, nicht dreimal derselbe Satz. Der Vergleich bleibt im Skript stehen. Eine Hook-Länge gibt es nicht.

## 4. Sprache

Erzähl es einem Freund, der nebenbei Kaffee macht. Verständlich, ohne Vortrag, mit eigener trockener Haltung.

| Statt | Besser |
|---|---|
| Ansage: „Kein Witz:“, „Die Sache ist die:“ | den Satz dahinter einfach sagen |
| Verstärker: „regelrecht“, „gigantisch“ | was man sieht: „so hoch, dass ein Pferd hineinpasst“, nur wenn belegt |
| Beiwörter zum Auffüllen: „ihre eigenen hohen Fenster“ | „ihre Fenster“ |
| Hauptwortstil: „die Trennung von Abwasser und Trinkwasser“ | „Das Abwasser fließt jetzt woanders hin“ |
| übersetztes Englisch: „Es stellt sich heraus“, „Aber hier ist der Haken“ | normales Deutsch |
| künstliche Jugendsprache | gar nicht |
| Frage, die niemand hat: „Moment, warum …?“ | nur fragen, wenn der Zuschauer genau das gerade denkt |
| Vergleich, der auch erklärt werden muss | weglassen, das Bild zeigt es |
| Erklärung nach dem Bild noch einmal | Pause oder nächster Schritt |

- **Durchgehend erzählen**, keine Kette von Schlagzeilen (Arman, 2026-12-13). Ein Satz führt zum nächsten.
- **Verben tragen.** „Er sägt“ schlägt „Er führt eine Maßnahme durch“.
- **Rhythmus folgt dem Inhalt.** Kurz beim Aufprall, länger beim Anlauf. Gleich lange Sätze klingen vorgelesen.
- **Eine Zahl** pro Gedanke, und nur, wenn sie etwas bedeutet. Namen nur, wenn die Person wiederkommt.
- **Bezüge:** Bei „er“, „sie“, „das“ muss es genau einen Kandidaten geben. Ein Rätsel-„er“ am Anfang ist erlaubt, wenn das Bild ihn zeigt.
- **Laut lesen.** Wo du stolperst, umschreiben. Wo du etwas anderes sagst als dasteht, gilt das Gesagte.
- **Pausen und Zusammenhang planst du in `## Sprachregie`**, nicht im Text: welche Zeilen in einem Atemzug kommen, wo jemand reagiert, wo die Pointe Luft braucht ([STIMME.md](STIMME.md)). Wie gut das klingt, ist noch nicht angehört. Eine Pointe, die nur mit Pause funktioniert, bleibt ein Risiko.

## 5. Visuelles Schreiben

**Eine Szene ist eine Veränderung, kein Ort.** Sie darf mehrere Sätze umfassen, ein Satz darf mehrere Bilder haben, und eine Szene darf ohne Text sein („### Szene 4 · ohne Text“).

> Schwach: „Eine Ratte steht in einer Gasse.“
> Stark: „Die Ratte stemmt beide Pfoten gegen die Wand, zieht am Schwanz und rutscht langsam zurück.“

| Feld | Inhalt |
|---|---|
| Funktion | wozu die Szene da ist: Frage stellen, Hindernis, Teilantwort, Wendung, Atempause |
| Handlung | wer tut was womit, mit Widerstand. Mehrere Bilder mit a), b), c) |
| Wer | handelnde Figur oder Gegenstand |
| Vorher / Nachher | der sichtbare Unterschied |
| Blick | das Eine, das man gesehen haben muss |
| Bild zum Ton | siehe unten |
| Reaktion (freiwillig) | wer reagiert, wie klein? |
| Anschluss | „deshalb“ oder „aber“ zur vorigen Szene. „Und dann“ heißt: Szene prüfen |
| Frage | welche offen ist, welche beantwortet wird |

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

- **Den Bildwitz nicht aussprechen.** Danach still bleiben oder weitererzählen.
- **Klein reagieren.** Ein ruhiges Blinzeln nach der Explosion ist oft stärker als Panik.
- Ein Witz, der die Erklärung verdeckt, fliegt raus.
- Bei Tod, Krankheit und Gewalt gilt der Humor der Entscheidung, nie den Opfern. Im Zweifel keiner.
- Erfundene Sätze und Gags stehen als `Spielszene` oder `Gag` in der Faktentabelle. Echten Personen kein erfundenes Zitat als Tatsache in den Mund legen.

## 7. Dranbleiben

Geh den Text Zeile für Zeile durch und notiere **die Frage im Kopf des Zuschauers**. Drei Befunde sind wichtig:
- **Leerlauf:** Zwei Szenen lang keine neue Auskunft und keine Veränderung → kürzen oder zusammenlegen.
- **Zu früh:** Eine Erklärung kommt, bevor jemand danach fragt → nach hinten.
- **Zu spät:** Die Antwort liegt vor, aber der Text zögert → sagen.

Außerdem: Bekommt man unterwegs Teilantworten? Unterbricht ein Gag eine Erklärung? Löst das Ende genau das Versprechen des Einstiegs ein? Gibt es ein Detail für das zweite Ansehen?

Kein Zeittakt, keine erzwungene Schleife zum Anfang, kein automatischer Aufruf zum Abonnieren.

**Langvideo:** Der große Bogen trägt eine Hauptfrage, jedes Kapitel eine eigene. Kapitel dürfen verschiedene Erzählformen haben und auch ruhig enden. Eine Teilfrage darf erst im nächsten Kapitel beantwortet werden, aber nicht jedes Kapitel muss so schließen. Tempo und Tiefe dürfen wechseln, und eine Erklärung darf länger dauern als im Short.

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

- **Hauptquelle:** Akte, Studie, Augenzeuge, Originalaufnahme oder die maßgebliche Facharbeit, die solche Quellen auswertet. Wikipedia ist ein Wegweiser und zählt als Nebenquelle.
- Mindestens eine Hauptquelle, außer bei Fiktion. **Trägt eine Aussage die Pointe, braucht sie selbst eine.** Sonst steht das im Gegenlesen unter „Fakten“.
- „Geprüft: ja“ heißt: Fundstelle gelesen, nicht nur gefunden.
- Nur eintragen, was falsch sein kann. „Ratten haben Schwänze“ braucht keine Zeile.

## 10. Was das Werkzeug kann und was nicht

`script_check.py` meldet **FAIL** (kaputt oder Pflichtteil fehlt), **WARN** (auffällig, darf bleiben) und **REVIEW** (muss ein Mensch beurteilen).
Null WARN heißt nicht gut, viele WARN heißen nicht schlecht. Ein Skript wird **nie** umgeschrieben, nur um eine WARN loszuwerden.
