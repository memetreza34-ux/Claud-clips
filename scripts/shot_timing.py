"""Zu welcher Einstellung ein Wort gehört: dieselbe Regel wie src/lib/timing.ts, für die Python-Werkzeuge.

Ein Wort gehört zu der Einstellung, in deren Zeit es BEGINNT. Einstellung i reicht vom Beginn ihrer ersten Zeile (einschließlich)
bis zum Beginn der ersten Zeile der nächsten Einstellung (ausschließlich). Die erste beginnt bei 0, die letzte endet mit dem Clip.
tests/wortgrenzen.projekt.test.mjs vergleicht beide Fassungen an allen vorhandenen Clips.
"""
from __future__ import annotations
import math
import re

FPS = 30


def frame(s: float) -> int:
    """Sekunden -> Bild, gerundet wie Math.round in JavaScript (round() in Python rundet .5 zur geraden Zahl)"""
    return math.floor(s * FPS + 0.5)


def total(lines: list[dict]) -> int:
    return math.ceil(lines[-1]["end"] * FPS) + 10


def strip(w: str) -> str:
    return re.sub(r'[„“"”‚‘’…–—.,:;?!()]', "", w).lower()


def windows(lines: list[dict], groups: list[list[int]]) -> list[tuple[float, float]]:
    """[von, bis) in Sekunden je Einstellung"""
    start = [lines[g[0]]["start"] if i else 0.0 for i, g in enumerate(groups)]
    return list(zip(start, start[1:] + [total(lines) / FPS]))


def words_of(words: list[dict], window: tuple[float, float]) -> list[dict]:
    return [x for x in words if window[0] <= x["s"] < window[1]]


def hits(words: list[dict], window: tuple[float, float], w: str) -> tuple[list[dict], bool]:
    """Vorkommen von w in der Einstellung, dazu ob genau getroffen: genaues Wort zuerst, Wortanfang nur wenn es fehlt"""
    key, da = strip(w), words_of(words, window)
    genau = [x for x in da if strip(x["w"]) == key]
    return (genau, True) if genau or not key else ([x for x in da if strip(x["w"]).startswith(key)], False)
