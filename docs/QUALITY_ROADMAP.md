# Qualitäts-Roadmap

Status: `OPEN`, `IN_PROGRESS`, `IMPLEMENTED`, `REVIEW_REQUIRED`, `CHANGES_REQUIRED`, `VERIFIED`.
Claude setzt höchstens `REVIEW_REQUIRED`. `VERIFIED` kommt erst nach Prüfung durch ChatGPT oder durch Arman.
Die Produktionssperre steht in [PRODUCTION_STANDARD.md](PRODUCTION_STANDARD.md) Abschnitt 0.

| Phase | Inhalt | Status | Bekannte Punkte |
|---|---|---|---|
| 01 | Projektstruktur und widersprüchliche Regeln | VERIFIED (ChatGPT, Commit `f3e3747`) | Q-25, Q-26; Schutz aus Q-01 in Phase 14 |
| 02 | Referenzanalyse und Qualitätsstandards | VERIFIED (ChatGPT, Commit `684fb88`) | [Referenz](REFERENCE_ANALYSIS.md), [Maßstab](QUALITY_STANDARD.md), [Lücken](QUALITY_GAP_ANALYSIS.md); Q-27 bis Q-29 |
| 03 | Themenauswahl und Ideenfindung | REVIEW_REQUIRED (zweite Fassung 2026-12-31; die erste war VERIFIED, `0d70b73`) | Q-52, [THEMEN.md](THEMEN.md), `IDEAS.md` |
| 04 | Skriptsystem und Storytelling | REVIEW_REQUIRED (zweite Fassung 2026-12-31; die erste war VERIFIED, `b57688d`, und reichte bei Peigneur nicht) | Q-02, Q-52 bis Q-54, [SKRIPT_HANDBUCH.md](SKRIPT_HANDBUCH.md), [Analyse](SKRIPT_ANALYSE.md) |
| 05 | Humor, Spannung und Zuschauerbindung | REVIEW_REQUIRED (zweite Fassung 2026-12-31) | Handbuch Abschnitte 3 bis 8 |
| 06 | Storyboard und visuelle Regie | VERIFIED (ChatGPT, Technik, Commit `cd62b98`; am Bild ungeprüft) | Q-11, Q-34, Q-38, [REGIE.md](REGIE.md) |
| 07 | Charakterdesign | Abgeschlossen (Arman und ChatGPT, 2027-01-01): Variante E ist Standard, C Alternative | Q-17, [FIGUREN.md](FIGUREN.md) |
| 08 | Mimik, Gestik und Körperanimation | REVIEW_REQUIRED, visuelle Arbeitsgrundlage angenommen (ChatGPT, `252a637`); Klang, Gehen und mehrere Figuren offen | Q-12, Q-13, [FIGUREN.md](FIGUREN.md) |
| 09 | 3D-Welten und Objektdetails | Labor als visuelle Arbeitsgrundlage abgeschlossen (ChatGPT, `dc137f9`). Andere Orte nach Bedarf je Geschichte. Bewegung im Labor ungeprüft | Q-23, Q-48 bis Q-50, [Plan](PHASE_09_10B_PLAN.md) |
| 10 | Beleuchtung, Materialien und Farben | 10a REVIEW_REQUIRED (Sichtprobe nachgebessert, Urteil offen), 10b für das Labor als visuelle Arbeitsgrundlage abgeschlossen (ChatGPT, `dc137f9`) | Q-05, Q-06, Q-08, Q-17, Q-27, [LICHT.md](LICHT.md) |
| 11 | Kameraführung und Perspektiven | VERIFIED (ChatGPT, Technik, Commit `cd62b98`; am Bild ungeprüft) | Q-07, Q-09, Q-33, [REGIE.md](REGIE.md) 5 |
| 12 | Bewegung, Physik und Animation | REVIEW_REQUIRED, technische Arbeitsgrundlage angenommen (ChatGPT, `5137040`); Bewegtbild und Ton nur teilweise beurteilt | Q-40 bis Q-47, [Plan](PHASE_12_PLAN.md) |
| 13 | Schnitt, Übergänge und Timing | VERIFIED (ChatGPT, Technik, Commit `cd62b98`; am Bild ungeprüft) | Q-10, Q-16 teilweise, Q-37, [REGIE.md](REGIE.md) 6 |
| 14 | Stimme und Sprachqualität | 14a VERIFIED (ChatGPT, Technik, Commit `ea89bd5`; Klang ungeprüft), 14b REVIEW_REQUIRED (Armans Urteil: alle klingen schwach, Stimme verworfen), 14c REVIEW_REQUIRED (Stimme F gewählt und eingebaut, als technische Arbeitsgrundlage angenommen, ganzer Short gesprochen und von Arman abgenommen) | Q-01, Q-03, Q-04, Q-24, Q-35, Q-36, Q-51, [Plan 14b](PHASE_14B_PLAN.md), [Stimmen 14c](PHASE_14C_STIMMEN.md), [Aufbau](STIMME.md), [Ausgangsanalyse](PHASE_14A_ANALYSE.md) |
| 15 | Sounddesign und Musik | REVIEW_REQUIRED, Hörprobe von Arman abgenommen | Q-18, Q-19, Q-32 |
| 16 | Untertitel und Typografie | REVIEW_REQUIRED, am Bild offen | Q-30 |
| 17 | Rendergeschwindigkeit und Creditverbrauch | REVIEW_REQUIRED, Renderweg gebaut ([RENDERN.md](RENDERN.md)); Zeit je Bild zeigt der erste echte Lauf | Q-16, Q-45 |
| 18 | Automatische Qualitätskontrolle | 18a VERIFIED (ChatGPT, Commit `860850a`), 18b REVIEW_REQUIRED (strenge QA im Renderweg, [RENDERN.md](RENDERN.md)); Bildwirkung bleibt Menschensache | Q-14, Q-15, Q-20, Q-22, Q-31 |
| 19 | Integration des Gesamtsystems | OPEN | Q-21 |
| 20 | Erstes vollständiges Testvideo | IN_PROGRESS | Lake Peigneur v1 und Bankraub v1 als Entwürfe. Vorschlag: Bankraub v2 bis zur vollen Größe |
| 21 | Videoanalyse und Nachbesserung | OPEN | |

**Vorschlag für den Rest, noch nicht angenommen:** [BESTANDSAUFNAHME.md](BESTANDSAUFNAHME.md), Abschnitt 3.

## Reihenfolge (von ChatGPT angenommen, 2026-12-22)

01 → 02 → **18a** → 03 + 04 + 05 → **14a** → **06 + 11 + 13** → **10a** → 07 + 08 → 12 → 09 → 10b → 14b → 14c → **Stimmtest** → **Werkzeugrecherche** → 15 → 16 → 17 → 18b → 19 → 20 → 21

**Nächste Schritte (Arman, 2026-12-30):**

1. **Stimmtest: erledigt.** Arman hat Stimme F am ganzen Short abgenommen ([Messung](PHASE_14C_STIMMEN.md), Abschnitt 12).
2. **Werkzeugrecherche: als Grundlage abgenommen** ([WERKZEUG_RECHERCHE.md](WERKZEUG_RECHERCHE.md)). Stimme F ist die feste Stimme. Erster Baustein: **Wassersystem**, REVIEW_REQUIRED ([WASSER.md](WASSER.md)), drei Standbilder liegen vor (A, B, B V2). Von Arman als vorläufige Arbeitsgrundlage angenommen, keine weiteren Einzeltests; die letzten zwei Korrekturen werden in Lake Peigneur geprüft. Zweiter Baustein: **natürliche Figurenbewegung**, REVIEW_REQUIRED ([FIGUREN.md](FIGUREN.md) 6), A/B-Vergleich liegt vor.
3. **Vor einer Veröffentlichung von Lake Peigneur:** offene Aussagen im Original des Behördenberichts prüfen.

**Danach, in dieser Reihenfolge (Arman, 2026-12-30), ohne neue Entwicklungsphasen:** Licht und Kontaktschatten (gebaut, zwei Bilder gesehen, letzte Korrekturen in Lake Peigneur prüfen) → Sounddesign und Musik → Untertitel und Typografie → Render- und Qualitätsprüfungen → **vollständige Produktion von Lake Peigneur**.

**Ziel: keine endlose Testphase.** Sobald die Bausteine ausreichend gut sind, werden sie zusammengesetzt und der erste vollständige Short entsteht.

**Vorgemerkt aus `shorts-studio-skills` (MIT):**

| Baustein | Inhalt | Phase |
|---|---|---|
| Nachschwingen und Ausholen | gedämpfte Federn je Körperteil, versetzter Start vom Becken zum Kopf, kurzes Ausholen. Feste Kontakte federn nicht (Q-42) | **gebaut** |
| Gewicht und natürliche Bewegung | Standbein wechselt etwa alle drei Sekunden, Atem, Füße bleiben stehen | **gebaut** |
| Storyboard ohne Ton | ein Bild je Satzteil: Versteht man die Geschichte stumm? | vor dem Bau jedes Clips |
| Ton trifft Bild | die lauteste Stelle des Geräuschs liegt auf dem Bild des Kontakts, nicht der Dateianfang | 15 |
| Effektprüfung | Effekt an und aus muss Bildpunkte ändern | 18b |
| N8AO-Vergleich | **ersetzt** durch eigene Eckenschatten ohne Figurenkarten ([LICHT.md](LICHT.md) 8) | gebaut |

**Korrektur am Vorschlag aus Phase 01:** Dort stand das Licht (10) ganz vorn. Rattenwal v1 bekam mehr Farbe und mehr Schnitte und gefiel trotzdem nicht. Das ist ein Hinweis, kein Beweis.
Text und Regie kommen deshalb früher. Damit liegt die ursprüngliche Reihenfolge 03 → 06 näher am Befund als mein alter Vorschlag.

- **18a, klein halten:** zehn Testbereiche, siehe [PHASE_18A_PLAN.md](PHASE_18A_PLAN.md). Umgesetzt und geprüft. Absicherung vor jeder Engine-Änderung.
- **03 + 04 + 05 zusammen:** reine Textarbeit, kostet kein Rendern. Humor lässt sich nicht getrennt vom Skript planen.
- **14a, Entscheidung zur Stimme:** Satzweise sprechen, Pausen, Tempo. Alle Bildzeiten hängen daran. Braucht Armans Freigabe für wenige Hörproben. 14b ist der Ausbau.
- **06 + 11 + 13 zusammen:** Ausschnitt, Fahrt und Schnitt sind eine Entscheidung (Q-07, Q-09, Q-10, Q-11).
- **10a vor 07 + 08:** nur Look-Profil und Licht pro Szene (Q-05, Q-06). Figuren sind sonst nicht beurteilbar. 10b ist der Feinschliff.
- **Prüfpunkt nach 10a:** vier Standbilder, von Arman freigegeben. Erste Runde zeigte sechs Fehler, die zweite Runde ist nachgebessert. Annahme durch Arman und ChatGPT offen.

### Vorschlag für den Prüfpunkt (nicht gerendert, keine Freigabe)

| Bild | Erwarteter Unterschied | Frage |
|---|---|---|
| 1. Außen, `wal`, `day`: Figur neben einem Gegenstand | helle violette Schatten, kein ausgeblichener Himmel | Ist das der Wal-Look? Vergleich mit einem vorhandenen Wal-Bild |
| 2. Küche, `warm`: Figur, Tisch, Kontaktschatten; einmal `wal`, einmal `lampen` | `wal` deutlich hellere Schatten, `lampen` dunkel mit Lampenlicht auf dem Gesicht | Wirkt die Figur im Raum oder aufgeklebt? Taugt `lampen`? |
| 3. Mitte einer Blende Tag zu Nacht | Tagbühne bleibt taghell, Nachtbühne nachtblau | Ist Q-06 auch im echten Browser weg? |

Aufwand: vier Bilder auf dem Mac, keine Kosten, ein kleiner Probeplan. Renderzeit nicht gemessen.

## Entscheidungen nach Phase 02 (ChatGPT, 2026-12-22)

- Drei Bewertungsebenen gelten. Automatisch blockieren dürfen nur nachgewiesene harte technische Fehler, Kreatives wird redaktionell beurteilt.
- Keine festen Schnittquoten. ChatGPT nimmt „pauschal mehr harte Schnitte“ zurück. Kameraentscheidungen folgen der Handlung.
- Three.js und Remotion bleiben. Sättigung 24–34 ist nur Orientierung.
- Weitere Referenzvideos sind sinnvoll. Weder sie noch Zuschauerzahlen sind Voraussetzung für die nächste Phase.
- Keine Standbilder und Hörproben freigegeben, Produktionssperre bleibt aktiv.
