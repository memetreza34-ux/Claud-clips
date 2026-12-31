# Geräusche und Musik

Stand 2026-12-30. Hörprobe **von Arman abgenommen** („Passt, weiter“), Technik REVIEW_REQUIRED.
Code: `scripts/klang.py`, aufgerufen von `scripts/mix_audio.py`. Gilt nur für Clips mit Regieplan und dem Feld `klang`. Alle anderen laufen über den alten Weg.

## 1. Im Plan

```json
"klang": { "tempo": 100, "grund": "D", "moll": true, "stille": [{ "vor": "knall", "dauer": 0.5 }], "schluss": "offen" },
"ereignisse": { "knall": { "ab": { "zeile": 0, "wort": "Bohrturm" }, "ton": { "sfx": "turm_kippt", "raum": "aussen" } } }
```

| Feld in `klang` | Werte | ohne Angabe |
|---|---|---|
| `stil` | `puls` (neu) oder `schelm` (bisherige Musik, 112 Schläge, F-Dur) | `puls` |
| `tempo` | 60 bis 160 | 100 |
| `grund`, `moll` | Grundton C bis B, Moll ja oder nein | D, ja |
| `musik` | LU neben der Stimme, nach dem Absenken gemessen | −12 |
| `geraeusche` | LU neben der Stimme, je Geräusch | −2 |
| `stille` | Musik setzt vor einem Ereignis aus und ist mit ihm wieder da | keine |
| `schluss` | `offen` (Frage bleibt), `zu`, `keiner` | `offen` |

| Feld in `ton` | Bedeutung |
|---|---|
| `sfx` | Klang aus Abschnitt 3 oder `aufnahme:<Dateiname>` |
| `gain`, `pan`, `plus` | lauter oder leiser in dB, Seite −1 bis 1, Versatz in Bildern |
| `raum` | Hall: `aussen`, `zimmer`, `halle`, `bergwerk` |
| `trifft` | `spitze`: lauteste Stelle liegt auf dem Bild. `anfang`: Klang beginnt mit dem Bild |
| `dauer` | Sekunden, nur bei Klängen mit freier Länge |

## 2. Regeln

- **Treffer:** Die lauteste Stelle liegt auf dem Bild des Kontakts. Ein kippender Turm beginnt deshalb 1,4 s vor dem Aufschlag zu ächzen.
- **Musik:** leiser Puls. Die `mood` jeder Einstellung bestimmt, wie dicht er ist: `silent`, `night`, `hook` und `deadpan`, `suspense` und `groove`, `escalate`, `action`. Der Wechsel sitzt höchstens einen Schlag neben dem Schnitt.
- **Vor dem Knall:** `stille` setzen, 0,3 bis 0,6 s.
- **Unter der Stimme:** Musik geht 4 dB zurück, im Bereich der Verständlichkeit weitere 6 dB. Sie sinkt vor dem ersten Laut und kommt in Pausen weich zurück.
- **Klangbett** (`ambience`): `see`, `bergwerk`, `abfluss`, `stroemung`, `leer`. Gleiche Nachbarn laufen durch, sonst weicher Übergang.
- **Kein stiller Ersatz:** Fehlt eine Aufnahme, bricht der neue Weg ab. Der alte warnt.
- Der Mix nennt jedes Wort, das weniger als 3 dB über Musik und Geräuschen liegt. Diese Stellen anhören.

## 3. Klänge

- Wasser: `platsch`, `platsch_klein`, `tropfen`, `blubbern`, `gurgeln`, `schluck`, `sog`, `flut`, `auftauchen`
- Stahl und Bergwerk: `stahl_aechzt`, `turm_kippt`, `scheppern`, `fass`, `schalter`, `strom_an`, `geroell`, `salz`, `knacks`, `knall`
- Kleines: `schritt`, `schritt_holz`, `stoff`, `papier`, `stempel`, `wusch`, `wusch_tief`, `plopp`, `glas`, `holz`

- Funk und Büro: `funk_suche`, `funk_stimme` (absichtlich ohne verstehbare Wörter), `funk_aus`, `klick`, `taste`, `bandlauf`, `waehlscheibe`, `hoerer`, `stift`, `stift_tipp`, `porzellan`, `keks`, `biss`, `block_zu`, `karte`
- Stadt: `wind`, `flattern`, `bus`, `schluessel_tuer`, `haken`, `plopps`, `strichel`
- Tresor und Tunnel: `bohren`, `tief`, `schluessel`, `schluessel_klemmt`, `schluessel_unten`, `uhrwerk`, `uhr_schnell`, `klopf_blech`, `klopf_stahl`, `riegel`, `tresortuer`, `schritte_fern`, `stein`, `graben`, `zeichnet`, `streicht`
- Schläge auf den Tisch: `schlag_holz`, `schlag_metall`, `schlag_papier`
- Räume dazu: `tunnel`. Betten dazu: `zimmer`, `zimmer_nacht`, `wache`, `gang`, `stadt`, `stadt_morgen`, `stadt_tag`, `tunnel`

Wasser, Sog und Stahlächzen sind berechnet, Schläge kommen aus den 282 Kenney-Aufnahmen (CC0). Sie liegen jetzt auf dem Mac in `~/claud-clips-work/assets/kenney-audio`. Anderer Ordner: Variable `CLIPS_KLANG`.
Nichts heruntergeladen. Klingt das berechnete Wasser beim Anhören künstlich, sind echte CC0-Aufnahmen der nächste Schritt.

## 4. Vorschlag für Lake Peigneur

| Zeilen | Bild | Geräusch | Bett | Musik |
|---|---|---|---|---|
| 1–2 | Turm kippt und rutscht weg, Reiher | `turm_kippt`, danach `blubbern` | `see` | `hook` |
| 3–6 | Flucht aufs Boot, Blick nach unten | `platsch_klein`, `stahl_aechzt`, `papier` | `see`, dann `bergwerk` | `suspense` |
| 7–10 | Fässer, Schalter dreimal, Förderkorb | `scheppern`, `fass`, dreimal `schalter` mit `strom_an`, `schritt` | `bergwerk` | `escalate` |
| 11–13 | Loch im Salz wächst | `schluck`, `salz`, `gurgeln` | `abfluss` | `groove` |
| 14–16 | Wirbel, Kähne, Ufer, leerer See | `sog`, `platsch`, `geroell`. Letzter Schluck, dann Stille | `stroemung`, dann `leer` | `action`, dann `silent` |
| 17–19 | Kanal rückwärts, Kahn schießt hoch | `flut`, `stille` davor, `auftauchen` | `stroemung` | `groove` |
| 20–24 | Leere Mappe, Blick ins Wasser | `papier`, zuletzt `tropfen` | `see` | `deadpan`, Schluss `offen` |

## 5. Gemessen

Probemischung nur im Speicher: Sprachaufnahme von Peigneur, sieben Abschnitte, elf Geräusche.

| Wert | Ergebnis |
|---|---|
| Lautheit, Spitze | −15,2 LUFS, −1,2 dBTP |
| Abstand der Stimme zu allem anderen, mittleres Wort | 16 dB |
| Engste Wörter | „zu.“ −4 dB, „Was“ −2 dB, „sie“ −2 dB: leise Wörter unter `flut` und `stahl_aechzt`. Im echten Plan kürzer setzen |
| Musik im Stillefenster | 0 |
| Alter Weg vorher und nachher (`toast`, `rattenschwanz`) | alle sechs Tondateien gleich |

**Hörprobe** (`mikrotest/hoerprobe.py`, 2026-12-30, eine Fassung, 65,4 s): vorhandene Stimme mit dem Plan aus Abschnitt 4, Musik auf −12. Mittlerer Abstand der Stimme 18 dB, enger als 3 dB nur „Was“, „Es sind“ und „zu“. Arman: „Passt, weiter“. Deshalb ist −12 jetzt der Standard. Danach behoben: Der Schluss riss ab, jetzt klingt er aus.

**Offen:** Alte Clips nehmen ihre Tongrenzen weiter aus `shots.json` (Q-32), damit ihre Mischung gleich bleibt.
