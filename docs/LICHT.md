# Licht und Look neuer Clips

Stand Phase 10a (2026-12-23). An vier Standbildern geprüft und nachgebessert (Brücke Tag, Küche Tag, Küche Nacht, Blende). **Von Arman noch nicht angenommen.** Code: `src/lib/look.ts`. Alte Clips laufen unverändert.

## 1. Reihenfolge der Entscheidung

Später gewinnt:

1. **Look-Profil:** `"look": "wal"` oben im Plan. Eine Einstellung darf ein anderes nennen (`"look": "lampen"`).
2. **Stimmung:** `light` = `day`, `warm`, `golden` oder `night`.
3. **Sonne des Orts:** wenn der Ort in der Bibliothek eine eigene hat.
4. **Abweichung:** `licht` an der Einstellung, darin `wechsel`.

Ob ein Ort innen liegt, ändert nichts mehr. Dunkle Räume wählt man bewusst.
Eigene Orte dürfen unter einem Look kein `ownLight`, `charLook`, `grade`, `poolLook`, `ink`, `bloom` oder `atmos` setzen. Das bricht mit einer Meldung ab.

## 2. Profile

| Profil | Bild | Stand |
|---|---|---|
| `wal` (Standard neuer Clips) | hell, kräftig, freundlich, violette Schatten, drinnen wie draußen | Lichtwerte und Nachbearbeitung aus dem Wal-Video. Himmel und Wolken je Stimmung aus der neuen Engine, denn der Wal hatte keinen gemeinsamen Himmel |
| `lampen` | dunkler Raum, den sichtbare Lampen ausleuchten, auch auf Gesichtern | Vorschlag. Nur `night` am Bild geprüft: schwaches blaues Mondlicht, warm ist allein die Lampe |

Beide: Belichtung 1,0, Sättigung +0,12, Bloom 0,5. Kein Dunst, kein Korn. Diese drei Regler gibt es im Plan nicht: Sie ersetzen kein Licht.

## 3. Welche Entscheidung für welches Bild

| Das Bild soll … | So |
|---|---|
| freundlich und klar sein (Wal am Kai) | `wal`, `day` oder `warm`, sonst nichts |
| Form und Tiefe zeigen | Sonne von der Seite: `sonne: [60, 30]`. Über 105° liegt alles flach im Licht |
| Abend, Abschied, Pointe mit langem Schatten | `golden`, `sonne: [40, 12]` |
| bedrohlich wirken (Ratten im Keller) | `look: "lampen"`, `night`, eine sichtbare Lampe am Ort |
| eine Figur in den Schatten stellen | `figur: {"schattenhell": 0.52}` (Wert aus dem Ratten-Amt; Profil: 0,82–0,88) |
| eine Figur insgesamt dunkler zeigen | `figur: {"hell": 0.8}`. `staerke` allein ändert Figuren nicht |
| Vorn und hinten trennen | zuerst Farbe und Licht am Ort, dann `dunst: {"ab": 12, "bis": 60, "max": 0.3}` |
| eine Wendung zeigen (Strom fällt aus) | `wechsel` am Ereignis |

Kontrast entsteht durch `schattenhell` unter 1, nicht durch weniger Licht. Weiße Köpfe bleiben weiß: Die hellste Farbe einer Figur unter Lampen ist begrenzt.

## 4. Im Plan

```json
{
  "fassung": 2, "look": "wal",
  "ereignisse": { "stromweg": { "ab": { "zeile": 0, "wort": "los" } } },
  "shots": [
    { "place": "kueche", "light": "warm", "zweck": "alles gut",
      "licht": { "sonne": [60, 30], "wechsel": [{ "ab": "stromweg", "dauer": 6, "auf": "night", "look": "lampen" }] } },
    { "weiter": true, "place": "kueche", "ab": { "zeile": 1 }, "zweck": "Reaktion, Licht bleibt dunkel" },
    { "place": "kueche", "ab": { "zeile": 2 }, "light": "night", "look": "lampen", "zweck": "Figur im Schatten", "licht": { "figur": { "schattenhell": 0.52 } } }
  ]
}
```

| Feld in `licht` | Bedeutung | Bereich |
|---|---|---|
| `sonne` | [Seite, Höhe] in Grad. 0 = Gegenlicht, 90 = rechts, -90 = links, 180 = hinter der Kamera | -180–180, 3–88 |
| `staerke`, `schattenhell` | Hauptlicht und Schatten der Welt, 1 = Profil | 0,1–2 und 0,1–3 |
| `lampen` | Lampen auf Wänden und Dingen, unter 1 dimmt auch Birne und Schirm, 0 = Lampe aus | 0–4 |
| `kontakt` | Schatten, wo sich etwas berührt (Abschnitt 8), 1 = Profil, 0 = keine | 0–1,5 |
| `dunst` | `ab`, `bis` in Metern, `max` als Anteil | |
| `figur` | `hell` 0,3–1,2 · `schattenhell` 0,2–1 · `verlauf` 0–4 · `lampen` 0–2 · `wirft` ja/nein | |
| `wechsel` | Liste: `ab`, dazu `dauer` oder `bis`, dann `auf` (Stimmung), `look` oder Werte von oben | |

- Die Sonne richtet sich nach der **ersten** Einstellung am Ort. Fahrten und Schnitte bewegen sie nicht. Ausnahme: Orte mit eigener `sonne` (Labor), dort steht sie fest im Raum, damit das Licht durch die Fenster passt.
- Licht ändert sich nur an einem Schnitt mit neuer Angabe oder in einem `wechsel`.
- Mit `weiter` läuft das Licht durch.
- Falsche Namen, Zahlen außerhalb des Bereichs und überlappende Wechsel brechen ab. Es wird nichts still angepasst.
- Hinweis bei Sonnensprung am Schnitt: Ist er Absicht, `"bewusst": ["licht"]`.
- `node scripts/export_shots.mjs <name>` zeigt unter `regie.licht`, was gilt.

## 5. Technik: jede Zeichenfläche hat ihr eigenes Licht

Bei einer Blende laufen zwei Bühnen gleichzeitig. Früher schrieben beide in dieselben Lichtwerte, die spätere gewann (Q-06).
Jetzt meldet `CodeShort` jede Zeichenfläche mit `eigenesLicht(renderer)` an. three.js hält Materialwerte ohnehin je Renderer getrennt und übergibt ihn an `onBeforeCompile`.
Gemeinsame Materialien und Zwischenspeicher bleiben deshalb nutzbar. Es gibt keine Kopien und keinen neuen Shader je Bild.

Regel für neue Materialien: Lichtwerte nur über `satzVon(renderer)` binden, nie direkt `TONE` oder `CHAR`.

## 6. Schärfe und Schatten der Figuren

- **Schärfe (nur mit `look`):** Nennt ein Winkel der Bibliothek keinen Schärfepunkt, ist das **erste** `motive` scharf. Eigener Punkt: `focus` im Bild oder Schritt `schaerfe`.
- **Schatten:** Jede Figur wirft einen, in voller Breite und zur Sonne passend. Aus mit `figur: {"wirft": false}`.
- **Orte mit Ausbau:** `PlaceWorld.neu` ist nur mit Look wahr. Neue Ausstattung alter Orte gehört dahinter, sonst ändern sich alte Clips.

## 7. Grenzen

- Alte Clips mit Blenden behalten den Fehler Q-06, damit ihr Bild gleich bleibt.
- Fenster folgen der Stimmung nur, wenn der Ort sie anmeldet (`userData.fenster`, `addLamp(… fenster: true)`). Das kann bisher nur `kueche`.
- Lampen direkt an einem Schirm brennen ihn weiß aus. Lösung für neue Orte: `twoTone(material, 1, false)` und `leuchtet()` wie in `kueche`.
- Lampen werfen nur Schatten von Figuren (Abschnitt 8), nicht von Möbeln. Unter einem Tisch dunkelt nur der Rand an den Beinen ab.
- `lampen: 0` schaltet auch das Tageslicht durchs Fenster ab, nicht die Sonne.
- Während eines Sonnenwechsels springt die gemalte Schattenseite runder Teile in Stufen von 45°.
- `kueche`, `schwimmbad` und `buehne` geben eine Sonne über 105° an. Gerechnet wird wie bisher mit 105°, jetzt mit Hinweis.

## 8. Kontaktschatten (2026-12-30, REVIEW_REQUIRED)

Gilt für jeden Clip mit `look`. Clips ohne Look bleiben unverändert. Ein schon fertiger Clip mit Look sähe bei neuem Rendern anders aus; `"licht": {"kontakt": 0}` schaltet diese Schatten ab.

| Schatten | Was er tut | Code |
|---|---|---|
| Kern und Hof | dunkler Kern je Fuß, weicher Hof unter dem Körper. Gehobener Fuß verliert den Kern, in der Luft wird der Hof blasser | `src/lib/kontakt.ts` |
| Lampe | Figur wirft einen Schatten von der stärksten Lampe weg. Je heller die Sonne, desto schwächer. Fensterlicht zählt nicht als Lampe | `src/lib/kontakt.ts` |
| Dinge | gemalter Schatten unter einem beweglichen Ding an seinem Standplatz, verblasst beim Hochheben. Nicht für Dinge mit `bahn` | `src/lib/kontakt.ts` |
| Ecken | Möbel, feste Dinge und Wände dunkeln dort ab, wo sie sich nahe kommen | `src/lib/ecken.ts` |

Die Schattenfarbe wird aus dem Licht des Bildes gerechnet. Vorher war sie eine feste Zahl.

**Warum nicht N8AO:** Es rechnet mit der Tiefe des ganzen Bildes, also auch mit unseren Figurenkarten, und kann dunkle Ränder um sie ziehen. Der Tuschepass zeichnet die Welt ohnehin schon ohne Figuren. Die Eckenschatten nutzen genau das. Keine neue Abhängigkeit.

**Geprüft** (`tests/schatten.test.mjs`, 7 Tests): Der Shader läuft in echtem Chrome an einer Probeszene aus Kisten, ausgegeben werden nur Zahlen. Wandecke 15 % dunkler, Fuß der Kiste 49 %, dünnes Bein 27 %, freie Fläche, Himmel, Figur und die Fläche daneben unverändert, zweimal gerechnet gleich.

**Zwei Standbilder** (Küche am Tag, Küche nachts mit Lampe, von Arman freigegeben; `mikrotest/licht/*.jpg`):

- Gut: Die Figur steht in beiden Bildern fest am Boden. Nachts fällt ihr Schatten von der Lampe weg. Die Farbe passt zum Licht, kein Rand um die Figur.
- Feines Webmuster an Wand und Regal, unter der Tasse kein Schatten, am Tischbein kaum einer. **Alle drei danach behoben**: weicher ausgemittelt (gemessen 0,0066 → 0,0013), eigener Schatten für bewegliche Dinge, zweiter enger Messradius. In diesen Bildern noch nicht zu sehen.

**Offen:** die drei Korrekturen im Bild. Zusammen mit den gemalten Schatten im Labor (`kontakt()` in `raumbild.ts`) könnte es dort zu dunkel werden. Mehraufwand beim Rendern nicht gemessen.

## 9. Lesefläche und ruhiger Grund (2027-01-01, REVIEW_REQUIRED)

**Schrift, die man lesen soll:** `"lesen": [{"was": "block", "ab": "@zeigt", "dauer": 60, "woerter": 2}]` in der Einstellung.
- Das Papier bleibt im Licht des Raums, seine Helligkeit wird aber begrenzt (0,55 bis 0,86), damit das Leuchten die Schrift nicht überstrahlt. Gilt nur für dieses Ding in diesem Clip.
- Vor dem Render hält auf: Großbuchstaben unter 2,5 % der Bildhöhe, unscharf, zu schräg, Hand davor, am Rand, unter dem Untertitel, kürzer als 1 s + 0,3 s je Wort.
- Dekoration: `"wichtig": false`. Das Ding bekommt die Lesefläche, geprüft wird nichts.
- **Kontrast erst am echten Bild:** `python3 scripts/schrift_messen.py <bild> x0 y0 x1 y1`, Ziel 4,5 : 1. Block am Funkgerät: 1,5 bis 1,8 : 1 vorher, 10 : 1 jetzt.
- Selbstleuchtende Flächen (Skalen, Bildschirme) begrenzt die Lesefläche nicht. Die kleinen Zahlen der Funkskala haben 3,5 : 1.

**Gesichter vor dem Raum:** `node scripts/bild_pruefen.mjs <name>` schätzt Helligkeit, Farbe, Unruhe und grelles Licht hinter jedem wichtigen Kopf, dazu Schärfe und Anschnitt. Nur Hinweise. Abhilfe in dieser Reihenfolge:
1. Figur oder Kamera so versetzen, dass Lampe, Antenne oder Regalkante nicht am Kopf liegt
2. `blur` erhöhen und `focus` auf das Gesicht, solange alle Spielenden scharf bleiben
3. `licht.lampen` 0,6 bis 0,8 (Raum dunkler), dafür `licht.figur` {hell 1, lampen 1}
4. zuletzt Farbe oder Muster des Orts ändern, der Raum bleibt detailreich

## 10. Figurenlicht (2027-01-01, REVIEW_REQUIRED)

Ursache der dunklen Gesichter: wenig Grundlicht, und die Bildkurve drückt tiefe Töne fast auf Schwarz. Mit `"figuren": "C"` oder `"E"` (bei E ohne Lichtkante) bekommt nur die Figur weiches Fülllicht und eine Lichtkante in der Farbe ihres Raums, der Raum bleibt dunkel. Helligkeit nach Rolle: `gewicht` `haupt`, `neben`, `hinten` (sonst aus `motive`). Feinregler: `licht.figur.fuell`, `licht.figur.kante`. Die Skizze rechnet dieses Licht mit. Noch zu viel: Dunkle Uniformen und Hosen wirken im Bild ausgewaschen.
