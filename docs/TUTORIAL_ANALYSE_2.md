# Tutorial-Analyse 2: Wie kommt man an den Rick-Look? (2026-12-21)

Neu ausgewertet wurden 14 YouTube-Transkripte. Teil 1 steht in `TUTORIAL_ANALYSE.md`.
Alles hier sind Behauptungen der Macher. Geprüft habe ich sie nur dort, wo „geprüft“ steht.

| Video | Kanal | Warum wichtig |
|---|---|---|
| MnT_RcKIZdk „I've finally nailed the exact look“ | Caffeinated Blogger | 26 Rick-Shorts vermessen, 14 Vergleichsrunden, Figuren-Licht |
| oFrI46kUDNA „Rick's Clips Style … Step by step“ (von Version 1 zu Version 69) | Alex AI Studio | 12 Schritte, beste Arbeitsweise |
| OtbLL6OBNE4 „Viral Animated Shorts Using Claude“ (1,9 Mio Aufrufe) | Mr omi | Bild für Bild gemessen, 7 Vergleichs-Prüfer |
| xMT1hNrmeew „Videos Like Ricks Clips“ | Nicole AI | Story-Formel in 6 Schritten, Schnitt-Takt |
| 1HvkLxXR0uo „How to Make It Premium“ | Version Six | three.js gegen Blender, 3 Regeln |
| YB5Jp9_WN78 „The NEW Way To Use AI For 3D Artists“ | Brandon Lerry | 3D-Render plus KI-Look darüber |
| GqyohMi8Dvg „Seedance … video modification“ | re4ee | KI-Restyle von 3D-Videos im Vergleich |
| dazu: X0vtup_Wlo0, gFsTR2Ok7ro, KrD2pcBrzII, Iyg_0vJxnSc, _7Qx019FaRA, -fgNFJCQZGk, wE_JCZjTvrY | verschiedene | nur Kleinigkeiten, meist Werbung für eigene Skills |

---

## Die 8 Hebel, nach Wirkung sortiert

### 1. Die Figuren müssen vom Licht der Szene getroffen werden (Caffeinated, Mr omi)
Das ist der größte Unterschied, den beide unabhängig gefunden haben. Wörtlich bei Caffeinated: Nach 14 Runden sah es „sehr nah“ aus, aber die Figuren wirkten wie aufgeklebte Sticker. Die Ursache war nicht die Farbe, sondern: **Die Figuren waren nicht beleuchtet.**
- Bei Rick wechseln die Gesichter ihre Farbe mit dem Raum: bläulich in einer grauen Halle, rosa in einer rosa Zelle, warm in der Sonne.
- **Die Schatten der Szene fallen über die Figuren**, zum Beispiel Gitterstäbe übers Gesicht.
- Eine warme Seite zur Sonne, eine kühle lavendelfarbene Seite weg von ihr.
- Mr omi: Die Figuren sind flach, „aber beleuchtet, als stünden sie wirklich in der Welt“. Sie fangen das Hauptlicht und werfen echte Schatten.

**Bei uns (geprüft):** Die Figurenkarten bekommen nur eine Tönung und einen Verlauf (`charTint`, `charShade`). Schatten aus der Szene wirken auf ihnen nur schwach. (Berichtigt 2026-12-22: `receiveShadow` ist in `src/videos/pigeon/cast.ts` gesetzt, aber `charShade` dunkelt nur um 12–24 % ab, siehe Q-17 in `QUALITY_ISSUES.md`.) Im Wal-Look sind die Köpfe fast reinweiß.

### 2. Kamera tief und nah, Vordergrund, kein leerer Boden (Alex AI Studio, Mr omi)
- Eine Prüfung gegen 10 Rick-Shorts fand bei Alex: Die Kamera steht zu hoch und schaut herab, deshalb ist unten im Bild leerer Boden. Die Figuren stehen flach nebeneinander, ohne etwas davor.
- Die Lösung dort: Die Kamera steht tief und nah, mit Dingen im Vordergrund (Steine, Kanister). Wege führen zur Figur.
- Bei jeder Aktion fährt die Kamera nah ans Gesicht.
- **Hintergrund unscharf** (Mr omi, Version Six), damit das Auge sofort bei der Figur ist.
- Mr omi: Körper sind 3,5 Köpfe hoch, Beine und Arme dünn.

**Bei uns (Kontaktbogen v1):** Viele Bilder zeigen viel leeren Boden. Die Figuren stehen frontal und steif nebeneinander. Die Kamera ist oft zu weit weg.

### 3. Schnitt-Takt: neuer Bildausschnitt alle 2–3 s, aber am selben Ort fahren statt schneiden
Die Quellen widersprechen sich nur scheinbar:
- Nicole: 27 Einstellungen in 65 s, also alle 2,5 s ein neues Bild. Caffeinated: alle 1,5 s ein neuer Moment, 15–20 Kamerabewegungen pro Minute.
- Mr omi und CB: Die Kamera schneidet fast nie.
- Alex hat genau das erlebt: Am selben Ort zur selben Zeit sprang das Bild hin und her. Seine Entscheidung war, **nicht zu schneiden, sondern die Kamera fahren zu lassen** (eine Fahrt ganz nach unten, an jeden Mann heran und wieder zurück).
- **Regel daraus:** Ein harter Schnitt nur beim Ortswechsel. Innerhalb eines Ortes wird der neue Ausschnitt angefahren.
- Auf fast jedem Schnitt liegt ein Geräusch (Whoosh, Klirren, Lachen). Untertitel erscheinen Wort für Wort in der Mitte.

**Bei uns:** v1 schneidet bei jedem Satz hart, auch am selben Ort. Das ist genau der Sprung, den Alex wieder entfernt hat.

### 4. Die Hauptfigur macht die Aktion, keine Neben-Gags (Alex AI Studio)
- Alex wörtlich: Tagsüber fährt ein Mann Auto, nachts reden zwei Männer, „und nichts passiert“. Die erste Ideenliste brachte nur Dinge um die Figuren herum (Geier, Schildkröte), und das wirkte wie Rauschen.
- Die Lösung: **Die Hauptaktion selbst wird spannender.** Das Rad rutscht über den Abhang, der Alte untersucht das Auto wie ein Arzt, er steht plötzlich Nase an Nase vor dem anderen.
- Jede Pose wird einzeln gebaut. Ein Beispiel: Beim Rückwärtsfahren dreht sich der Fahrer mit Kopf und Brust, ein Arm liegt über der Lehne. Als Vorlage diente ein Screenshot von einem echten Fahrer.
- Mr omi: 14 verschiedene Gesichter (lachen, pfeifen, nervös, geschockt).

### 5. „Nicht bauen, herunterladen“: echte Materialien und Modelle (Version Six, Alex, Caffeinated)
- Version Six, Regel 1: „Never say build. Say download.“ Echte Modelle und Texturen kommen von Poly Haven und Sketchfab (Lizenz CC0 oder CC-BY, unter 100.000 Dreiecke).
- Bei Alex: Leder mit Knöpfen, Holz, Messing, unterschiedliche Steine, eine echte Felswand mit Schichten, ein echter Himmel. Die Himmel-Auswahl wurde **als Bilder in der eigenen Szene** gezeigt, nicht als Text.
- Lampen haben einen kleinen heißen Kern und einen weichen Schein, keine flachen Scheiben.
- **Helle Kanten nur dort, wo das Auge hin soll.** Bei Alex waren sie zuerst überall, und das wirkte unruhig.

**Bei uns:** Die meisten Dinge sind selbst gebaute Kästen mit gemalten Texturen. `ph()` für Poly-Haven-Modelle gibt es schon, wird aber kaum genutzt.

### 6. Licht folgt der Geschichte (Mr omi, CB)
- Kräftige Farben, **lange blaue Schatten, tiefe Dunkelheiten**.
- Warmes Licht, weiche Schatten in den Ecken, eine helle Kante an dem, was wichtig ist (Alex, Schritt 8).
- Das Licht wechselt, wenn die Geschichte kippt.

### 7. Arbeitsweise: messen, nebeneinanderlegen, eine Sache pro Runde
- **Messen statt fragen** (Caffeinated): „Eine Meinung kann man nicht kopieren, eine Zahl schon.“
- Mr omi hat 7 Prüfer gebaut, einen für jeden Punkt: Farbe, Linien, Licht und Schatten, Texturen, Figuren, Tiefe und Bildausschnitt, Bewegung. Jeder legt Original und eigenes Bild nebeneinander und misst den Abstand.
- Alex hat 69 Versionen gebaut. Er sagt nie einfach „mach es besser“, sondern nimmt sich einen Punkt nach dem anderen vor. „Eine Anweisung, ein Gelenk.“
- **Bei einem Fehler nach der Ursache fragen, nicht nach einem Flicken.**
- Version Six: erst Standbilder, dann eine schnelle Vorschau, dann das Video. Pro Runde nur eine Änderung, sonst repariert man 2 Dinge und macht 3 kaputt.
- Ein Kontaktbogen pro Einstellung, dazu die automatische Prüfung auf abgeschnittene Köpfe und Untertitel über Gesichtern.

### 8. Premium-Stufe: Blender-Render oder KI-Look über den 3D-Render (kostet Geld)
- **Blender** bringt echte Spiegelungen, weiche Schatten, Dunst und Tiefenunschärfe. Für 69 s brauchte es 1 Stunde auf einem MacBook. Mit gemieteter Grafikkarte waren es 23 Minuten für **etwa 0,57 $** (Caffeinated).
- **KI-Look über den eigenen 3D-Render** (Brandon Lerry, re4ee):
  1. Den 3D-Render ohne Feinschliff erzeugen, mit Kamera und Timing.
  2. Das erste Bild nehmen und daraus ein Zielbild machen (Nano Banana / Flux).
  3. Render und Zielbild zusammen an Luma Modify, Kling O1 Edit oder Seedance geben.

  Das klappt gut bei ruhiger Kamera und schlecht bei schnellen Schwenks. Seedance war im Vergleich am besten.
- Hinweis aus Teil 1: Ein Video behauptet, Rick selbst nutze so einen KI-Restyle (Magnific). Seit dem 20.12. hast du KI-Nachbearbeitung erlaubt. Sie kostet aber Geld, zum Beispiel bei Higgsfield 5–80 Credits pro 5 s.

---

## Story-Formel (Caffeinated, Nicole, AI Century), gegen unser Skript gehalten
- Formel: Eine verrückte Tat ganz am Anfang. Die Leute lachen. Es wird immer größer. Dann sagt der Sprecher „Die Sache ist…“ oder „You see“, und der wahre Grund kommt, mit einem einfachen Vergleich. Am Ende bekommen die Spötter genau das, worüber sie gelacht haben. Der letzte Satz soll zum Streiten in den Kommentaren reizen.
- Wahre Geschichten sollen etwa 4× mehr Aufrufe bringen. Es sind etwa 219 Wörter pro Minute (3,5 Wörter/s) ohne Pausen.
- **Rattenschwanz (geprüft):** 191 Wörter in 56,8 s, also 3,4 Wörter/s. Das passt. Die verrückte Tat steht am Anfang, „Die Sache ist“ ist da. **Es fehlt der Lach-Moment:** Niemand lacht über irgendwen. Die Wendung am Ende (die Pest) trifft den Beamten, der sich über die vielen Schwänze freute. Das passt nur halb.

---

## Was das für Rattenwal konkret heißt (Reihenfolge nach Wirkung)
1. **Figuren in die Szene beleuchten:** Die Karten empfangen Schatten der Szene (`receiveShadow` mit Schattenfarbe), haben eine warme Sonnenseite und eine kühle Schattenseite. Die Köpfe bekommen die Raumfarbe ab.
2. **Ein Ort = eine fahrende Kamera.** Ein harter Schnitt nur beim Ortswechsel, innerhalb des Ortes wird jeder Satz angefahren. Die Kamera bleibt tief und nah, mit Vordergrund, ohne leeren Boden, und der Hintergrund ist unscharf.
3. **Hauptaktion pro Satz schärfen:** Wer etwas tut, tut es groß, mit eigener Pose und eigenem Gesicht. Keine Neben-Gags.
4. **Echte Modelle und Texturen** von Poly Haven (CC0) für die Helden-Gegenstände: Eimer, Körbe, Tisch, Toilette, Käfige.
5. **Ein Geräusch auf jedem Schnitt und jeder Aktion.**
6. **Messen:** pro Ort ein Vergleichsbogen mit 4 eigenen Bildern gegen 4 Vorbild-Bilder, nur lokal, nichts hochladen. Gemessen werden 7 Punkte (Farbe, Linien, Licht, Textur, Figuren, Tiefe, Bewegung).
7. Danach optional die Premium-Stufe (Blender auf Mietgrafikkarte oder KI-Restyle), nur mit deinem OK zum Preis.

Was wir nicht machen: keine fremden Skill-Pakete oder bezahlten Communities kaufen oder laden, und keine Rick-Bilder hochladen.
