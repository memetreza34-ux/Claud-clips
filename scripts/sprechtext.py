"""Vom geschriebenen zum gesprochenen Text. Einzige Stelle dafür: script_check.py (Freigabe), tts.py (Stimme) und words.py (Zeitmarken) nutzen dieselbe Fassung."""
from __future__ import annotations

import re

ONES = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"]
TEENS = ["zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]


def de_two(n: int) -> str:
    if n < 10:
        return ONES[n] + ("s" if n == 1 else "")
    if n < 20:
        return TEENS[n - 10]
    o, t = n % 10, n // 10
    return (ONES[o] + "und" if o else "") + TENS[t]


def jahr(m: re.Match) -> str:
    """1100-1999 as spoken years; espeak would read 1943 as 'eintausendneunhundert...'"""
    n = int(m.group(0))
    return de_two(n // 100) + "hundert" + (de_two(n % 100) if n % 100 else "")


def pronunciation(script: str) -> dict[str, str]:
    """'## Pronunciation' lines like 'Lytle = Leitel': spoken spelling only, captions keep the script's spelling"""
    m = re.search(r"^## Pronunciation.*?$(.*?)(?=^## |\Z)", script, re.M | re.S)
    pairs = [line.lstrip("- ").split("=", 1) for line in (m.group(1) if m else "").splitlines() if "=" in line]
    return {a.strip(): b.strip() for a, b in pairs if a.strip()}


def zuordnung(line: str, say: dict[str, str], sprache: str) -> list[tuple[list[str], list[str]]]:
    """[(geschriebene Wörter, gesprochene Wörter), ...] der Reihe nach. Meist 1:1, sonst was zusammengehört: „New York = Nju Jork“,
    „Kap = Kap der Hoffnung“. Jedes Zeichen merkt sich, aus welchem geschriebenen Wort es kommt."""
    text, von = "", []
    for i, w in enumerate(line.split()):
        text, von = text + w + " ", von + [(i, i)] * (len(w) + 1)
    if sprache == "de":
        regeln = [(rf"\b{re.escape(a)}\b", lambda _, b=b: b) for a, b in say.items()] + [(r"\b1[1-9]\d\d\b", jahr)]
        for muster, ersatz in regeln:
            neu, neu_von, k = "", [], 0
            for m in re.finditer(muster, text):
                laut, spanne = ersatz(m), von[m.start():m.end()]
                neu += text[k:m.start()] + laut
                neu_von += von[k:m.start()] + [(min(a for a, _ in spanne), max(b for _, b in spanne))] * len(laut)
                k = m.end()
            text, von = neu + text[k:], neu_von + von[k:]
    gruppen: list[list] = []  # [erstes, letztes geschriebenes Wort, gesprochene Wörter]
    for m in re.finditer(r"\S+", text):
        a, b = min(x for x, _ in von[m.start():m.end()]), max(x for _, x in von[m.start():m.end()])
        if gruppen and a <= gruppen[-1][1]:
            gruppen[-1][1] = max(gruppen[-1][1], b)
            gruppen[-1][2].append(m.group(0))
        else:
            gruppen.append([a, b, [m.group(0)]])
    woerter = line.split()
    for g, n in zip(gruppen, gruppen[1:] + [[len(woerter)]]):
        g[1] = n[0] - 1  # ein Wort, das gesprochen wegfällt, gehört zum vorigen
    if gruppen:
        gruppen[0][0] = 0
    return [(woerter[a:b + 1], laut) for a, b, laut in gruppen]


def sprechfassung(line: str, say: dict[str, str], sprache: str) -> str:
    """genau das, was das Sprachmodell für diese Zeile bekommt"""
    return " ".join(w for _, laut in zuordnung(line, say, sprache) for w in laut)
