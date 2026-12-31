"""Wortzeiten und Zeilengrenzen der Aufnahme, dann die Übernahme von voice/neu nach voice (scripts/aufnahme.py).

usage: python3 scripts/words.py projects/<name>/voice [--model <ggml-model.bin>]
Jede Sprechgruppe wird einzeln mit whisper-cli erkannt (ganze Dateien lagen an Zeilenanfängen bis zu 0,66 s daneben) und mit dem
verglichen, was wirklich gesprochen wurde. Schreibt
  words.json: [{"w": geschriebenes Wort, "s": Beginn, "e": Ende}, ...]
  lines.json: [{"id", "text", "start", "end"}, ...], Grenzen innerhalb einer Gruppe aus den Wortzeiten
Wo die Zeit nicht belegt ist, steht zusätzlich "unsicher": {"grund", "von", "bis"} = darin liegt der Beginn. Gründe: „geschätzt“ (nicht erkannt),
„mehrdeutig“ (passt an mehreren Stellen), „geteilt“ (nur zusammen mit dem Nachbarwort erkannt), „Messungen uneins“ und „zu kurz“ (siehe messen), bei Zeilen auch „ohne Pause“ (keine messbare Stille an der Grenze, nur Worterkennung).
Ist zu wenig wiedererkannt, hält es an, und die bisherige Aufnahme bleibt.
"""
from __future__ import annotations

import argparse
import array
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from functools import lru_cache
from pathlib import Path

import aufnahme
from sprechtext import zuordnung

GENAU, AEHNLICH, WORT_FEHLT, ZUVIEL = 10, 5, -2, -1  # Punkte der Zuordnung
DTW_MODELL = {"large-v3-turbo": "large.v3.turbo", "large-v3": "large.v3", "medium": "medium", "small": "small", "base": "base"}
VERSATZ = 0.14  # DTW trifft das Wort im Kern, nicht am Beginn: Mitte über 31 Wörter nach gemessener Stille, Streuung 0,05 s (Q-68)
EINIG = 0.12  # so weit dürfen beide Messungen auseinanderliegen, damit ein Beginn ohne Stille davor als sicher gilt
KURZ = 0.07  # kürzer spricht niemand ein Wort: Dann stimmt eine der beiden Grenzen nicht
LUECKE = 0.02  # so viel liegt das erste Wort einer Zeile mindestens nach dem letzten der vorigen (Q-31)
Gehoert = tuple  # (Wort, Beginn, Ende), nach messen() dazu die Unsicherheit oder None


def norm(word: str) -> str:
    return re.sub(r"[^a-z0-9'äöüß]", "", word.lower().replace("’", "'"))


def transcribe(wav: Path, start: float, dur: float, model: Path, tmp: Path, lang: str) -> list[tuple[str, float, float, float | None]]:
    """(Wort, Beginn, Ende, Kern). Kern kommt aus dem Abgleich Ton gegen Text (DTW), None ohne Voreinstellung für das Modell"""
    clip, base = tmp / "clip.wav", tmp / "clip"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ss", str(start), "-t", str(dur),
                    "-ar", "16000", "-ac", "1", str(clip)], check=True)
    dtw = DTW_MODELL.get(model.stem.removeprefix("ggml-"))
    subprocess.run(["whisper-cli", "-m", str(model), "-f", str(clip), "-l", lang, "-ml", "1", "-sow", "-ojf", *(["-dtw", dtw, "-nfa"] if dtw else []),
                    "-of", str(base), "-np"], check=True, capture_output=True)
    segs = json.loads(base.with_suffix(".json").read_text(encoding="utf-8", errors="replace"))["transcription"]
    kern = lambda s: next((t["t_dtw"] / 100 for t in s.get("tokens", []) if t.get("t_dtw", -1) >= 0), None)
    return [(s["text"].strip(), s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000, kern(s)) for s in segs if norm(s["text"])]


def messen(roh: list[tuple[str, float, float, float | None]], ton: array.array, rate: int) -> list[Gehoert]:
    """Beginn und Ende jedes gehörten Wortes aus drei Quellen (Q-68). Die Zeitmarken von whisper verteilen kurze Wörter nach Schriftlänge und
    schieben Pausen in das nächste Wort: bis 0,33 s daneben, Wörter ohne jede Dauer. Deshalb gilt: Stille davor = Ende der Stille, sicher.
    Sonst der Kern aus dem Abgleich minus VERSATZ, sicher nur, wenn die Zeitmarke dasselbe sagt."""
    if not roh or any(len(x) < 4 or x[3] is None for x in roh):
        return [(*x[:3], None) for x in roh]
    h = int(0.01 * rate); pegel = [sum(x * x for x in ton[k * h:(k + 1) * h]) / h for k in range(len(ton) // h)]
    grenze, still, lauf = max(pegel, default=0) * 10 ** -3.8, [], None
    for k, p in enumerate(pegel + [float("inf")]):
        if p < grenze:
            lauf = k if lauf is None else lauf
        elif lauf is not None:
            still += [(lauf / 100, k / 100)] * (k - lauf >= 8); lauf = None
    out, ende = [], []
    for i, (w, s, _, kern) in enumerate(roh):
        vor = roh[i - 1][3] if i else -1.0
        pause = next((x for x in reversed(still) if vor < x[1] and x[0] > vor - VERSATZ and kern - 0.3 <= x[1] <= kern), None)
        a = pause[1] if pause else max(0.0, kern - VERSATZ)
        u = None if pause or abs(a - s) <= EINIG else {"grund": "Messungen uneins", "von": min(a, s), "bis": max(a, s)}
        out.append([w, max(a, out[-1][1] if out else 0.0), 0.0, u]); ende.append(pause[0] if pause else None)
    dauer = len(ton) / rate
    for i, x in enumerate(out):
        nach = out[i + 1][1] if i + 1 < len(out) else dauer
        x[2] = max(x[1], ende[i + 1] if i + 1 < len(out) and ende[i + 1] is not None and ende[i + 1] > x[1] else next((q[0] for q in still if x[1] < q[0] < nach and q[1] >= nach - 0.02), nach))
    for i, x in enumerate(out):  # eine der Grenzen stimmt nicht, also auch der Beginn des nächsten Wortes nicht
        if x[2] - x[1] < KURZ - 1e-9:
            for y in out[i:i + 2]:
                y[3] = y[3] or {"grund": "zu kurz", "von": out[i - 1][1] if i else 0.0, "bis": y[2]}
    return [tuple(x) for x in out]


@lru_cache(maxsize=None)
def passt(formen: tuple[str, ...], gehoert: str) -> int:
    if gehoert in formen:
        return GENAU
    return AEHNLICH if any(difflib.SequenceMatcher(None, f, gehoert, autojunk=False).ratio() >= 0.7 for f in formen) else 0


def vergleichen(einheiten: list[tuple[list[str], list[str]]], gehoert: list[Gehoert]) -> list[set[tuple[int, int, int, int]]]:
    """Beste Zuordnung in der richtigen Reihenfolge. Je Einheit alle Stellen (erstes, letztes gehörtes Wort + 1, erste, letzte
    Einheit + 1), die in einer gleich guten besten Lösung vorkommen; (-1, ...) = nicht gehört. Genau eine Stelle = eindeutig.
    Eine Einheit darf aus mehreren gehörten Wörtern bestehen und als Schreib- oder als Sprechfassung erkannt sein."""
    formen = [tuple(dict.fromkeys(f for f in (norm("".join(b)), norm("".join(a))) if f)) for a, b in einheiten]
    ton, n, m = [norm(h[0]) for h in gehoert], len(einheiten), len(gehoert)

    def schritte(i: int, j: int):
        """(neues i, neues j, Punkte) ab Einheit i und gehörtem Wort j"""
        if i < n:
            yield i + 1, j, WORT_FEHLT
        if j < m:
            yield i, j + 1, ZUVIEL
        if i < n and j < m and formen[i]:
            for k in range(1, min(m - j, max(map(len, einheiten[i])) + 2) + 1):
                if p := passt(formen[i], "".join(ton[j:j + k])):
                    yield i + 1, j + k, p
            if i + 1 < n and formen[i + 1] and "".join(f[0] for f in formen[i:i + 2]) == ton[j]:  # „auf dem“ als „aufdem“ gehört
                yield i + 2, j + 1, 2 * GENAU

    nie = -10 ** 9
    vor = [[nie] * (m + 1) for _ in range(n + 1)]
    vor[0][0] = 0
    alle = {}
    for i in range(n + 1):
        for j in range(m + 1):
            alle[i, j] = list(schritte(i, j))
            for a, b, p in alle[i, j]:
                vor[a][b] = max(vor[a][b], vor[i][j] + p)
    nach = [[nie] * (m + 1) for _ in range(n + 1)]
    nach[n][m] = 0
    for i in range(n, -1, -1):
        for j in range(m, -1, -1):
            nach[i][j] = max([nach[i][j]] + [nach[a][b] + p for a, b, p in alle[i, j]])
    stellen: list[set] = [set() for _ in range(n)]
    for (i, j), ziele in alle.items():
        for a, b, p in ziele:
            if a > i and vor[i][j] + p + nach[a][b] == vor[n][m]:
                for u in range(i, a):
                    stellen[u].add((j, b, i, a) if b > j else (-1, -1, u, u + 1))
    return stellen


def verteilen(woerter: list[str], a: float, b: float) -> list[list[float]]:
    summe, t, out = sum(max(1, len(w)) for w in woerter), a, []
    for w in woerter:
        d = (b - a) * max(1, len(w)) / summe
        out.append([t, t + d])
        t += d
    return out


def zeiten(einheiten: list[tuple[list[str], list[str]]], gehoert: list[Gehoert], dauer: float) -> tuple[list[dict], dict]:
    """Zeit für jedes geschriebene Wort einer Sprechgruppe, dazu {"fehlt": [...], "zusätzlich": [...]}"""
    stellen, roh, belegt = vergleichen(einheiten, gehoert), [], set()
    for u, (da, moeglich) in enumerate(zip(einheiten, stellen)):
        treffer = sorted(x for x in moeglich if x[0] >= 0 and x[0] >= (max(belegt) + 1 if belegt and x[2] == u else 0))
        if not treffer:
            roh.append(None)
            continue
        j, k, von, bis = treffer[0]
        belegt |= set(range(j, k))
        s, e, geschrieben, unsicher = gehoert[j][1], max(h[2] for h in gehoert[j:k]), da[0], None
        uneins = [h[3] if len(h) > 3 else None for h in gehoert[j:k]]
        if len(moeglich) > 1:
            unsicher = {"grund": "mehrdeutig", "von": min(gehoert[x[0]][1] for x in treffer), "bis": max(gehoert[x[1] - 1][2] for x in treffer)}
        if bis - von > 1:  # zwei Einheiten als ein Wort gehört
            teile = verteilen(["".join(x[1]) for x in einheiten[von:bis]], s, e)
            s, e = teile[u - von]
            unsicher = unsicher or {"grund": "geteilt", "von": teile[0][0], "bis": teile[-1][1]}
        if len(geschrieben) == k - j:
            paare, je = [[h[1], h[2]] for h in gehoert[j:k]], uneins
        else:
            paare, je = verteilen(geschrieben, s, e), [uneins[0]] * len(geschrieben)
            if len(geschrieben) > 1:
                unsicher = unsicher or {"grund": "geteilt", "von": s, "bis": e}
        roh.append([{"w": w, "s": a, "e": b, **({"unsicher": dict(unsicher or x)} if unsicher or x else {})} for w, (a, b), x in zip(geschrieben, paare, je)])

    fehlt = [" ".join(einheiten[u][0]) for u, x in enumerate(roh) if x is None]
    i = 0
    while i < len(roh):  # nicht Erkanntes liegt irgendwo zwischen den erkannten Nachbarn
        if roh[i] is not None:
            i += 1
            continue
        j = next((k for k in range(i, len(roh)) if roh[k] is not None), len(roh))
        links, rechts = roh[i - 1][-1] if i else None, roh[j][0] if j < len(roh) else None
        a = links["e"] if links else 0.0
        b = max(a, rechts["s"] if rechts else dauer)
        spanne = {"grund": "geschätzt", "von": links["s"] if links else 0.0, "bis": max(b, rechts["e"] if rechts else dauer)}
        woerter = [w for x in einheiten[i:j] for w in x[0]]
        neu = iter([{"w": w, "s": s, "e": e, "unsicher": dict(spanne)} for w, (s, e) in zip(woerter, verteilen(woerter, a, b))])
        for k in range(i, j):
            roh[k] = [next(neu) for _ in einheiten[k][0]]
        i = j
    return [w for x in roh for w in x], {"fehlt": fehlt, "zusätzlich": [h[0] for i, h in enumerate(gehoert) if i not in belegt]}


def stille(ton: array.array, rate: int, von: float, bis: float, grenze: float) -> tuple[float, float] | None:
    """Stille ab 0,06 s zwischen zwei Zeitpunkten, die der vermuteten Wortgrenze am nächsten liegt (nicht die längste: das kann
    eine Pause innerhalb der Zeile sein). Leise = 38 dB unter dem lautesten Moment der Gruppe, wie in tts.py."""
    h = int(0.01 * rate)
    def pegel(k: int) -> float: return sum(x * x for x in ton[k * h:(k + 1) * h]) / h
    leise, laeufe, lauf = max((pegel(k) for k in range(len(ton) // h)), default=0) * 10 ** -3.8, [], None
    for k in range(int(von * 100), min(int(bis * 100) + 1, len(ton) // h) + 1):
        if k < len(ton) // h and k <= int(bis * 100) and pegel(k) < leise:
            lauf = k if lauf is None else lauf
        elif lauf is not None:
            laeufe += [(lauf / 100, k / 100)] * (k - lauf >= 6)
            lauf = None
    return min(laeufe, key=lambda x: (max(0.0, x[0] - grenze, grenze - x[1]), x[0] - x[1]), default=None)


def gruppe(zeilen: list[tuple[int, str]], say: dict[str, str], sprache: str, gehoert: list[Gehoert], dauer: float,
           ton: array.array | None = None, rate: int = 0) -> tuple[list[dict], list[dict], dict]:
    """(Zeilen, Wörter, Bericht) einer Sprechgruppe, Zeiten ab Gruppenbeginn"""
    einheiten, anfang = [], []
    for _, text in zeilen:
        anfang.append(sum(len(a) for a, _ in einheiten))
        einheiten += zuordnung(text, say, sprache)
    woerter, bericht = zeiten(einheiten, gehoert, dauer)
    ohne_pause: dict[int, dict] = {}
    for k in anfang[1:]:
        letztes, erstes = woerter[k - 1], woerter[k]
        if ton is None or "unsicher" in letztes or "unsicher" in erstes:
            continue
        # beide Wörter sicher: die gemessene Pause dazwischen ist genauer als die Worterkennung
        if pause := stille(ton, rate, (letztes["s"] + letztes["e"]) / 2, (erstes["s"] + erstes["e"]) / 2, (letztes["e"] + erstes["s"]) / 2):
            letztes["e"], erstes["s"], erstes["e"] = pause[0], pause[1], max(erstes["e"], pause[1])
        else:
            ohne_pause[k] = {"grund": "ohne Pause", "von": (letztes["s"] + letztes["e"]) / 2, "bis": (erstes["s"] + erstes["e"]) / 2}
    t = 0.0
    for i, w in enumerate(woerter):
        w["s"] = max(w["s"], t + (LUECKE if i in anfang[1:] else 0))
        w["e"] = max(w["e"], w["s"])
        t = w["s"]
    grenze = dauer
    for i in range(len(woerter) - 1, -1, -1):  # nichts reicht über das Gruppenende oder in das nächste Wort
        w = woerter[i]
        w["s"], w["e"] = min(w["s"], grenze), min(w["e"], grenze)
        grenze = w["s"] - (LUECKE if i in anfang[1:] else 0)
    if grenze < -1e-9:
        raise ValueError("Aufnahme ist kürzer als ihre Zeilen")
    out = []
    for n, (nr, text) in enumerate(zeilen):
        a, b = anfang[n], anfang[n + 1] - 1 if n + 1 < len(zeilen) else len(woerter) - 1
        out.append({"id": nr, "text": text, "start": woerter[a]["s"] if n else 0.0, "end": woerter[b]["e"] if n + 1 < len(zeilen) else dauer,
                    **({"unsicher": dict(u)} if n and (u := woerter[a].get("unsicher") or ohne_pause.get(a)) else {})})
    return out, woerter, bericht


def verschieben(x: dict, t: float) -> dict:
    x = {k: round(v + t, 3) if k in ("s", "e", "start", "end") else v for k, v in x.items()}
    if "unsicher" in x:
        x["unsicher"] = {k: round(v + t, 3) if k != "grund" else v for k, v in x["unsicher"].items()}
    return x


def ausrichten(d: Path, model: Path) -> None:
    """lines.json und words.json für die Aufnahme in d, danach das Siegel"""
    t = aufnahme.takes(d)
    sprache, say, lines, words, schlecht, n_unsicher = t["einstellungen"]["sprache"], t["aussprache"], [], [], [], 0
    with wave.open(str(d / "voice.wav")) as w:
        rate = w.getframerate()
        ton = array.array("h", w.readframes(w.getnframes()))
    with tempfile.TemporaryDirectory() as tmp:
        for nr, g in enumerate(t["gruppen"], 1):
            a, b = g["start"], g["ende"]
            stueck = ton[int(a * rate):int(b * rate)]
            gehoert = messen(transcribe(d / "voice.wav", a, b - a, model, Path(tmp), sprache), stueck, rate)
            try:
                l, w, bericht = gruppe(list(zip(g["zeilen"], g["geschrieben"])), say, sprache, gehoert, b - a, stueck, rate)
            except ValueError as e:
                schlecht.append(f"Gruppe {nr}: {e}")
                continue
            lines += [verschieben(x, a) for x in l]
            words += [verschieben(x, a) for x in w]
            unsicher = [x["w"] for x in w if "unsicher" in x]
            n_unsicher += len(unsicher)
            print(f"Gruppe {nr}, Zeilen {g['zeilen'][0]}-{g['zeilen'][-1]}: {len(w)} Wörter, {len(unsicher)} unsicher" + (f" ({', '.join(unsicher[:8])})" if unsicher else "")
                  + (f", zusätzlich gehört: {' '.join(bericht['zusätzlich'][:8])}" if bericht["zusätzlich"] else ""), flush=True)
            for x in l:
                if "unsicher" in x:
                    print(f"  Beginn von Zeile {x['id']} unsicher ({x['unsicher']['grund']}), bitte anhören: „{x['text'][:50]}“")
            if len(w) > 2 and len(bericht["fehlt"]) > len(w) / 2:
                schlecht.append(f"Gruppe {nr}: nur {len(w) - len(bericht['fehlt'])} von {len(w)} Wörtern wiedererkannt")
    if schlecht:
        sys.exit("; ".join(schlecht) + ". Nichts übernommen, die bisherige Aufnahme bleibt. Anhören und mit tts.py --redo <Zeile> --seed <n> neu sprechen.")
    (d / "lines.json").write_text(json.dumps(lines, indent=1, ensure_ascii=False), encoding="utf-8")
    (d / "words.json").write_text(json.dumps(words, indent=0, ensure_ascii=False), encoding="utf-8")
    t["dateien"] = {f: aufnahme.kennung(d / f) for f in aufnahme.SATZ}
    (d / "takes.tmp").write_text(json.dumps(t, indent=1, ensure_ascii=False), encoding="utf-8")
    (d / "takes.tmp").replace(d / "takes.json")
    print(f"{len(lines)} Zeilen, {len(words)} Wörter, davon {n_unsicher} mit unsicherer Zeit")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("voice_dir", type=Path)
    ap.add_argument("--model", type=Path, default=Path(os.environ.get("CLIPS_HOME", Path.home() / "claud-clips-work")) / "whisper/ggml-large-v3-turbo.bin")
    a = ap.parse_args()
    d, neu = a.voice_dir, a.voice_dir / "neu"
    if not neu.exists():
        if aufnahme.siegel(d) == "ohne":
            sys.exit(f"{d}: keine neue Aufnahme in neu/. Alte Aufnahmen ohne takes.json behalten ihre Zeitmarken.")
        if s := aufnahme.siegel(d, ("voice.wav", "roh.wav")):
            sys.exit(f"{d}: {s}. Bitte neu sprechen.")
        shutil.rmtree(d / "neu.tmp", ignore_errors=True)
        (d / "neu.tmp").mkdir()
        for f in ("takes.json", "voice.wav", "roh.wav"):
            shutil.copy2(d / f, d / "neu.tmp" / f)
        (d / "neu.tmp").rename(neu)
        t = aufnahme.takes(neu)
        t["dateien"] = {f: t["dateien"][f] for f in ("voice.wav", "roh.wav")}
        (neu / "takes.json").write_text(json.dumps(t, indent=1, ensure_ascii=False), encoding="utf-8")
    if aufnahme.siegel(neu):  # sonst ist sie fertig ausgerichtet, nur die Übernahme wurde unterbrochen
        if s := aufnahme.siegel(neu, ("voice.wav", "roh.wav")):
            sys.exit(f"{neu}: {s}. Bitte neu sprechen.")
        ausrichten(neu, a.model)
    aufnahme.uebernehmen(d)
    print(f"übernommen nach {d}")


if __name__ == "__main__":
    main()
