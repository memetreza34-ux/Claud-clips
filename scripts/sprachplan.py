"""Sprachregie: welche Zeilen zusammen gesprochen werden und wo eine Pause kommt. Steht als Tabelle „## Sprachregie“ in SCRIPT.md,
getrennt vom Sprechertext, damit nie eine Anweisung vorgelesen oder als Wort gezählt wird. Handbuch: docs/STIMME.md.

| Zeilen | Pause danach | Reaktion in der Pause |
|---|---|---|
| 1-2 | 0,5 s | Er schaut nach oben |
| 3 | | |

Jede Tabellenzeile ist eine Sprechgruppe. Zeilen zählen ab 1 wie in den anderen Tabellen des Skripts, jede genau einmal, der Reihe nach.
Pflicht ist nur die Spalte „Zeilen“. Ohne Tabelle ist jede Zeile ihre eigene Gruppe wie bisher.
"""
from __future__ import annotations

import re

TECHNISCH = ("Zeilen", "Pause danach", "Pausen innen")  # A: tts.py setzt das um
SPAETER = ("Tempo",)  # B: ginge nur durch eine spätere Audiobearbeitung, heute gibt es keine
HINWEIS = ("Stimmung", "Wichtige Wörter", "Dynamik", "Reaktion in der Pause", "Anschluss")  # C: nur für Menschen und Bildplanung
PAUSEN = {"keine": 0.0, "kurz": 0.15, "mittel": 0.35, "lang": 0.7}  # Startwerte, noch an keiner Aufnahme angehört
INNEN = 0.14  # Gruppen aus der Sprachregie ohne Angabe: so kurz sind die Pausen in Stimme F, wie Arman sie gewählt hat
BISHER = 0.10  # so stark kürzt tts.py Pausen in Zeilen ohne Sprachregie


def sekunden(wert: str) -> float | None:
    if wert.lower() in PAUSEN:
        return PAUSEN[wert.lower()]
    m = re.fullmatch(r"(\d+(?:[.,]\d+)?)\s*(?:s|Sekunden?)?", wert)
    return float(m[1].replace(",", ".")) if m else None


def einzeln(n: int) -> list[dict]:
    return [{"zeilen": [i], "innen": BISHER, "danach": None, "hinweise": {}} for i in range(n)]


def lesen(text: str, zeilen: list[str]) -> tuple[list[dict], list[str], list[str]]:
    """(Sprechgruppen, Fehler, Auffälligkeiten). Eine Gruppe: zeilen ab 0, innen = längste Pause in Sekunden oder None für
    natürlich, danach = geplante Pause in Sekunden oder None für den bisherigen Abstand."""
    n, teile = len(zeilen), re.findall(r"^## Sprachregie[^\n]*\n(.*?)(?=^## |\Z)", text.split("## Voice-over", 1)[0], re.M | re.S)
    tab = [[c.strip() for c in z.strip().strip("|").split("|")] for t in teile for z in t.splitlines() if z.strip().startswith("|")]
    if len(teile) > 1:
        return einzeln(n), ["Abschnitt „## Sprachregie“ steht mehrmals im Skript"], []
    if len(tab) < 3:
        return einzeln(n), [], []
    kopf, fehler, warn, gruppen = tab[0], [], [], []
    fremd = [k for k in kopf if k not in TECHNISCH + SPAETER + HINWEIS]
    if fremd or "Zeilen" not in kopf or len(set(kopf)) < len(kopf):
        return einzeln(n), [f"Spalten nicht lesbar ({', '.join(fremd) or 'Zeilen fehlt oder Spalte doppelt'}), erlaubt: {', '.join(TECHNISCH + SPAETER + HINWEIS)}"], []
    for z in tab[2:]:
        if len(z) != len(kopf):
            fehler.append(f"Tabellenzeile hat {len(z)} statt {len(kopf)} Spalten: {' | '.join(z)[:60]}")
            continue
        f = dict(zip(kopf, z))
        m = re.fullmatch(r"(\d+)(?:\s*[-–]\s*(\d+))?", f["Zeilen"])
        a, b = (int(m[1]), int(m[2] or m[1])) if m else (0, 0)
        if not 1 <= a <= b <= n:
            fehler.append(f"Zeilen „{f['Zeilen']}“ gibt es nicht, erwartet zum Beispiel „1-2“ (Voice-over hat {n} Zeilen)")
            continue
        name, innen, danach = f"Zeilen {f['Zeilen']}", f.get("Pausen innen", ""), f.get("Pause danach", "")
        g = {"zeilen": list(range(a - 1, b)), "innen": INNEN, "danach": None, "hinweise": {k: v for k, v in f.items() if v and k not in TECHNISCH}}
        if innen.lower() == "natürlich":
            g["innen"] = None
        elif innen:
            g["innen"] = sekunden(re.sub(r"^höchstens\s+", "", innen, flags=re.I))
            if g["innen"] is None or g["innen"] < 0.04:
                fehler.append(f"{name}: „Pausen innen: {innen}“ nicht lesbar, erlaubt: natürlich oder „höchstens 0,25 s“ (mindestens 0,04)")
        if danach:
            g["danach"] = sekunden(danach)
            if g["danach"] is None or g["danach"] > 5:
                fehler.append(f"{name}: „Pause danach: {danach}“ nicht lesbar, erlaubt: {', '.join(PAUSEN)} oder Sekunden bis 5 („0,4 s“)")
            elif b == n:
                fehler.append(f"{name}: nach der letzten Zeile gibt es keine Pause, das Schlussbild gehört in die Einstellungen")
        if "Reaktion in der Pause" in g["hinweise"] and not (g["danach"] or 0) >= 0.2:
            warn.append(f"{name}: Reaktion geplant, aber die Pause danach ist kürzer als 0,2 s")
        gesagt = " ".join(zeilen[a - 1:b]).lower()
        fehlt = [w.strip() for w in g["hinweise"].get("Wichtige Wörter", "").split(",") if w.strip() and w.strip().lower() not in gesagt]
        if fehlt:
            warn.append(f"{name}: wichtige Wörter stehen nicht im Text: {', '.join(fehlt)}")
        if sum(len(zeilen[i].split()) for i in g["zeilen"]) > 70:
            warn.append(f"{name}: über 70 Wörter am Stück. Die Worterkennung arbeitet in Fenstern von 30 s, danach werden Zeitmarken unsicher")
        gruppen.append(g)
    folge = [i for g in gruppen for i in g["zeilen"]]
    if not fehler and folge != list(range(n)):
        fehlt, doppelt = [i + 1 for i in range(n) if i not in folge], sorted({i + 1 for i in folge if folge.count(i) > 1})
        fehler.append("jede Zeile muss genau einmal vorkommen, der Reihe nach" + (f"; fehlt: {fehlt}" if fehlt else "") + (f"; doppelt: {doppelt}" if doppelt else ""))
    return (einzeln(n) if fehler else gruppen), fehler, warn
