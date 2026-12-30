"""Zu welcher Einstellung ein Wort gehört: dieselbe Regel wie src/lib/timing.ts, für die Python-Werkzeuge.

Ein Wort gehört zu der Einstellung, in deren Zeit es BEGINNT. Einstellung i reicht vom Beginn ihrer ersten Zeile (einschließlich)
bis zum Beginn der ersten Zeile der nächsten Einstellung (ausschließlich). Die erste beginnt bei 0, die letzte endet mit dem Clip.
tests/wortgrenzen.projekt.test.mjs vergleicht beide Fassungen an allen vorhandenen Clips.
"""
from __future__ import annotations
import math
import re
import sys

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


def zeitplan(plan: dict, lines: list, words: list, cues: list, voice_s: float, e: dict | None = None) -> dict:
    """alle Zeiten des Tonmix in Sekunden Filmzeit. e = Ergebnis von export_shots.mjs, nur bei einem Regieplan (docs/REGIE.md)"""
    if plan.get("fassung") != 2:
        s = plan["shots"]
        starts = [0.0] + [lines[x["lines"][0]]["start"] for x in s[1:]]
        return {"starts": starts, "ends": starts[1:] + [lines[-1]["end"] + 0.4], "total": max(voice_s, words[-1]["e"]) + 1.0,
                "vorlauf": 0.0, "words": words, "ende": None, "toene": None}
    vor, ev = e["regie"]["vorlauf"] / FPS, {x["name"]: x for x in e["regie"]["ereignisse"]}
    toene = [{**t, "t": t["bild"] / FPS} for t in e["regie"]["toene"]]
    for c in cues:
        if "frame" not in c and c.get("ereignis") not in ev:
            sys.exit(f"cues.json: {c} braucht „ereignis“ (da: {', '.join(ev) or 'keins'}) oder „frame“")
        if "frame" not in c and (u := ev[c["ereignis"]].get("unsicher")):
            sys.exit(f"cues.json: Ereignis {c['ereignis']}: {u} hat keine sichere Zeit, bitte anhören und im Plan mit „ersatz“ eine geprüfte Stelle nennen")
        toene.append({**c, "t": max(0, (c["frame"] if "frame" in c else ev[c["ereignis"]]["a"]) + c.get("offset", 0)) / FPS})
    total = e["total"] / FPS
    return {"starts": [s["a"] / FPS for s in e["shots"]], "ends": [s["b"] / FPS for s in e["shots"]], "total": total, "vorlauf": vor,
            "words": [{**w, "s": w["s"] + vor, "e": w["e"] + vor} for w in words], "ende": total, "toene": toene, "ereignisse": e["regie"]["ereignisse"]}
