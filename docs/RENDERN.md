# Rendern und prüfen

Stand 2026-12-30, REVIEW_REQUIRED. Mit künstlichen Mini-Filmen und vorhandenen Videos geprüft, **noch kein echter Clip auf diesem Weg gerendert**.
Gilt für Clips mit Regieplan. Alte Clips nehmen weiter den alten Weg in `render_short.py`, jetzt aber auch hinter der Produktionssperre.

## 1. Ablauf eines Clips

```bash
python3 scripts/make_clip.py <name> sheet            # Codeprüfung, ein kleines Standbild je Einstellung
python3 scripts/make_clip.py <name> final --draft --als v1   # Ton mischen, halbe Größe, alle Prüfungen
python3 scripts/make_clip.py <name> final            # volle Größe
```

1. **Sperre:** Offen ist sie ganz oder nur für einen Clip. Dafür steht in [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) Abschnitt 0 die Zeile `Renderfreigabe: <name>, Arman, <JJJJ-MM-TT>`. Eintragen nur auf Armans Ansage.
2. **Vorprüfung ohne Render:** Aufnahme gültig, Mischung passt zum aktuellen Plan und zur Filmlänge, mindestens 2 GB frei, `code_check.py`, `kamera_pruefen.mjs`, `plan_pruefen.mjs` (Stillstand, Hände und Werkzeuge, Kamerabahnen, versprochene Schrift halten auf; Gesichter vor dem Hintergrund und Blickwinkel sind Hinweise).
3. **Paket:** nur dieser Clip (`src/videos/<name>/index.tsx`), einmal für alle Teile.
4. **Teilstücke** zu 300 Bildern, stumm, ein Browserfenster. Jedes wird geprüft: Bildzahl aus dem Plan, keine zerstörten Kacheln. Ein kaputtes Teil wird einmal wiederholt, danach ist Schluss.
5. **Abbruch:** derselbe Befehl macht beim nächsten fehlenden Teil weiter. Hat sich Code oder Plan geändert, entstehen alle Teile neu, alte mischen sich nicht darunter.
6. **Zusammenfügen:** Bilder unverändert, Ton einmal am Stück aus `mix.wav`. Deshalb knackt nichts an den Nähten.
7. **Strenge QA** am fertigen Film. Erst danach bekommt er den richtigen Namen, sonst `.FEHLER.mp4`. Vorhandene Filme werden nie überschrieben.

## 2. Was den Film aufhält

| Prüfung | Grenze |
|---|---|
| Größe, Bildrate, Länge | nach Plan |
| zerstörte Kacheln | keine |
| schwarze Bilder, stehendes Bild ab 12 Bildern | keine, außer geplant |
| Lautheit | −15 LUFS, höchstens 1 daneben |
| Spitze | höchstens −0,5 dBTP nach dem Kodieren (Mischung: −1,2) |
| Ton gegen `mix.wav` | höchstens 20 ms verschoben |

Alles andere in `report.md` (Sprünge, Flackern, ruhige Stellen) sind Hinweise zum Ansehen.
Gewollte Ruhe: `ruhe` im Plan ([REGIE.md](REGIE.md) Abschnitt 4). Vor- und Endprüfung lesen dasselbe Feld.
Geplantes Schwarz, oder ein Standbild in alten Clips: `"planned": [[a, b]]` in `projects/<name>/shots_render.json`, zusammen mit den aktuellen Einstellungen.

**Das prüft kein Werkzeug:** ob es gut aussieht, ob etwas verdeckt ist, ob die Geschichte trägt. Dafür Kontaktbögen und den ganzen Film ansehen. Schrift aus `lesen` am ersten Standbild mit `schrift_messen.py` messen.

## 3. Belege

- `pokal_bewegung.mp4`: alle 16 bekannten zerstörten Bilder gefunden. `pokal_bewegung_2.mp4` und der fertige Wal (1893 Bilder): kein Fehlalarm.
- QA am ganzen Wal: 33 s, 1,3 GB Speicher.
- Paket nur mit einem Clip: 93 MB.
- `tests/test_renderweg.py`: guter Film, Weitermachen, kaputtes Teil, alte Mischung, zu leiser Ton, verschobener Ton, Sperre.

**Erster echter Lauf** (Lake Peigneur, halbe Größe, 2026-12-30): 1962 Bilder in 29,2 Minuten, etwa 0,9 s je Bild. **Offen:** Zeit in voller Größe.
**Zweiter Lauf** (Bankraub, halbe Größe, 2026-12-31): 2568 Bilder in 22,0 Minuten samt Prüfung, 0,3 bis 0,7 s je Bild. Die QA hat ein stehendes Bild (16 Bilder) gefunden, der Film heißt deshalb `.FEHLER.mp4`. Die Vorprüfung hatte die Stelle gemeldet, lief aber nur von Hand und hielt nichts auf. Seit der Gegenprüfung ist sie Teil des Renderwegs.
