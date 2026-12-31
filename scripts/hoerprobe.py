"""Hörvergleich nach docs/PHASE_14B_PLAN.md: Varianten blind anhören und Wortzeiten nachmessen. Spricht nichts und lädt kein Sprachmodell.

usage: <venv>/bin/python scripts/hoerprobe.py mischen <ordner>                        A, B, C -> blind/probe_1.wav bis probe_4.wav, eine Variante doppelt
       <venv>/bin/python scripts/hoerprobe.py urteil <ordner> "2 4 1 3" ["Notiz"]     Reihenfolge von gut nach schlecht festhalten, erst dann aufdecken
       <venv>/bin/python scripts/hoerprobe.py zeiten <ordner>/<variante>              wie stark schwanken die Wortzeiten? Dazu Klickspuren zum Mithören
<ordner> enthält A/, B/ und C/, jeweils von tts.py --variante.
"""
from __future__ import annotations

import argparse
import array
import json
import os
import random
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

import aufnahme
import words

VARIANTEN = ("A", "B", "C")
VERSATZ = (0.0, 0.13, 0.27, 0.41)  # Stille davor in Sekunden. Eine verlässliche Zeit verschiebt sich genau mit
TOLERANZ = 2 / 30  # zwei Bilder: so viel darf ein Treffer im Bild danebenliegen
DTW_SPAET = 0.11  # so viel später als der hörbare Einsatz meldet die zweite Messart Wörter nach einer Pause: Mitte aus 52 Stellen in sieben Aufnahmen, 0,05 bis 0,39 s. Der feste Abzug allein reicht nicht


def satz(d: Path) -> tuple[Path, dict]:
    """neueste Aufnahme in d. Hält an, wenn Ton und takes.json nicht zusammengehören"""
    d = d / "neu" if (d / "neu").exists() else d
    if s := aufnahme.siegel(d, ("voice.wav", "roh.wav")):
        sys.exit(f"{d}: {'takes.json fehlt' if s == 'ohne' else s}")
    return d, aufnahme.takes(d)


def vergleichbar(t: dict[str, dict]) -> list[str]:
    """was die Varianten außer Gruppen und Pausen unterscheidet. Leer = fairer Vergleich"""
    a, b, c = (t[v] for v in VARIANTEN)
    text = [[x for g in y["gruppen"] for x in g["gesprochen"]] for y in (a, b, c)]
    seeds = {g["seed"] for y in (a, b, c) for g in y["gruppen"]}
    return ([] if text[0] == text[1] == text[2] else ["Text"]) + ([] if a["einstellungen"] == b["einstellungen"] == c["einstellungen"] else ["Einstellungen"]) \
        + ([] if len(seeds) == 1 else ["Seed"]) + ([] if b["dateien"]["roh.wav"] == c["dateien"]["roh.wav"] else ["Rohaufnahme von B und C"])


def pegel(x: np.ndarray, rate: int) -> float:
    """Lautstärke nur der gesprochenen Stellen, damit längere Pausen eine Variante nicht leiser rechnen"""
    h = int(0.02 * rate)
    e = np.mean(x[: len(x) // h * h].reshape(-1, h) ** 2, axis=1)
    return float(np.sqrt(np.mean(e[e > e.max() * 1e-3])))


def mischen(ordner: Path, zufall: random.Random | None = None) -> None:
    ziel, zufall = ordner / "blind", zufall or random.SystemRandom()
    if ziel.exists():
        sys.exit(f"{ziel} gibt es schon. Eine neue Reihenfolge würde das Urteil entwerten.")
    saetze = {v: satz(ordner / v) for v in VARIANTEN}
    if anders := vergleichbar({v: t for v, (_, t) in saetze.items()}):
        sys.exit(f"Kein fairer Vergleich, verschieden: {', '.join(anders)}")
    ton = {v: sf.read(d / "voice.wav", dtype="float64") for v, (d, _) in saetze.items()}
    soll = min([pegel(x, r) for x, r in ton.values()] + [0.98 * pegel(x, r) / np.abs(x).max() for x, r in ton.values()])  # gleich laut, nichts übersteuert
    folge = [*VARIANTEN, zufall.choice(VARIANTEN)]
    zufall.shuffle(folge)
    ziel.mkdir()
    alle, r = [], ton["A"][1]
    piep, ruhe = 0.08 * np.sin(2 * np.pi * 880 * np.arange(int(0.12 * r)) / r), np.zeros(int(0.12 * r))
    for i, v in enumerate(folge, 1):
        x = ton[v][0] * soll / pegel(*ton[v])
        sf.write(ziel / f"probe_{i}.wav", x, r, subtype="PCM_16")
        alle += [piep, ruhe] * i + [np.zeros(int(0.6 * r)), x, np.zeros(int(1.5 * r))]
    sf.write(ziel / "alle.wav", np.concatenate(alle), r, subtype="PCM_16")
    (ziel / "schluessel.json").write_text(json.dumps(folge))
    print(f"4 Proben in {ziel}, alle.wav spielt sie hintereinander (davor so viele Töne wie die Nummer). Eine Variante ist doppelt. schluessel.json erst nach dem Urteil öffnen.")


def urteil(ordner: Path, reihe: str, notiz: str = "") -> dict:
    d, r = ordner / "blind", [int(x) for x in reihe.split() if x.isdigit()]
    if sorted(r) != [1, 2, 3, 4]:
        sys.exit("Reihenfolge braucht jede Probe genau einmal, von gut nach schlecht: \"2 4 1 3\"")
    if (d / "urteil.json").exists():
        sys.exit("Das Urteil steht schon fest und ist aufgedeckt.")
    folge = json.loads((d / "schluessel.json").read_text())
    doppelt = [r.index(i) for i, v in enumerate(folge, 1) if folge.count(v) == 2]
    e = {"reihenfolge": r, "varianten": [folge[i - 1] for i in r], "doppelte_abstand": abs(doppelt[0] - doppelt[1]), "notiz": notiz}
    (d / "urteil.json").write_text(json.dumps(e, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"von gut nach schlecht: {' '.join(e['varianten'])}")
    print("Die doppelte Probe liegt nebeneinander: kein Widerspruch. Das passiert auch beim Raten in der Hälfte der Fälle." if e["doppelte_abstand"] == 1 else "Die doppelte Probe liegt auseinander: Die Unterschiede waren kaum hörbar, das Urteil trägt nicht.")
    return e


def dtw(wav: Path, start: float, dauer: float, model: Path, tmp: Path, sprache: str) -> list[words.Gehoert]:
    """wie words.transcribe, aber mit der zweiten Zeitmessung von whisper-cli (Abgleich mit dem Ton statt Schätzung je Zeichen)"""
    clip, base = tmp / "dtw.wav", tmp / "dtw"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ss", str(start), "-t", str(dauer), "-ar", "16000", "-ac", "1", str(clip)], check=True)
    subprocess.run(["whisper-cli", "-m", str(model), "-f", str(clip), "-l", sprache, "-nfa", "-dtw", model.stem.removeprefix("ggml-").replace("-", "."), "-ojf",
                    "-of", str(base), "-np"], check=True, capture_output=True)
    return woerter_dtw(json.loads(base.with_suffix(".json").read_bytes().decode("utf-8", "replace")), dauer)


def woerter_dtw(j: dict, dauer: float) -> list[words.Gehoert]:
    out: list[list] = []
    for t in (t for s in j["transcription"] for t in s["tokens"] if t["text"] and not t["text"].startswith("[_")):
        if t["text"].startswith(" ") or not out:
            out.append([t["text"].strip(), max(0.0, t["t_dtw"] / 100 - DTW_SPAET)])
        else:
            out[-1][0] += t["text"]
    out = [w for w in out if words.norm(w[0])]
    return [(w, s, max(s, n)) for (w, s), n in zip(out, [s for _, s in out[1:]] + [dauer])]


MESSARTEN = {"bisher": lambda *a: [x[:3] for x in words.transcribe(*a)], "dtw": dtw}


def streuung(ton: np.ndarray, rate: int, zeilen: list[tuple[int, str]], say: dict, sprache: str, model: Path, messen=lambda *a: [x[:3] for x in words.transcribe(*a)]) -> list[dict]:
    """Gruppe mehrmals erkennen, jedes Mal etwas verschoben. Je Wort: Mitte der Anfänge, Spanne, ob es einmal unsicher war.
    Eine kleine Spanne heißt wiederholbar, nicht richtig. Ob die Zeit stimmt, hört man in der Klickspur."""
    laeufe = []
    with tempfile.TemporaryDirectory() as tmp:
        for v in VERSATZ:
            x = np.concatenate([np.zeros(round(v * rate), dtype=np.int16), ton])
            sf.write(Path(tmp) / "g.wav", x, rate, subtype="PCM_16")
            gehoert = [(w, max(0.0, s - v), max(0.0, e - v)) for w, s, e in messen(Path(tmp) / "g.wav", 0, len(x) / rate, model, Path(tmp), sprache)]
            laeufe.append(words.gruppe(zeilen, say, sprache, gehoert, len(ton) / rate, array.array("h", ton.tobytes()), rate)[1])
    return [{"w": ws[0]["w"], "s": float(np.median([w["s"] for w in ws])), "spanne": max(w["s"] for w in ws) - min(w["s"] for w in ws),
             "unsicher": any("unsicher" in w for w in ws)} for ws in zip(*laeufe)]


def pausen(ton: np.ndarray, rate: int, lang: float = 0.12) -> list[tuple[float, float]]:
    """hörbare Pausen (Beginn, Ende) mitten in der Aufnahme: mindestens lang s, 32 dB unter den lauten Stellen"""
    h = int(0.01 * rate)
    e = 20 * np.log10(np.sqrt(np.mean((ton[: len(ton) // h * h].reshape(-1, h) / 32768) ** 2, axis=1)) + 1e-9)
    grenzen = np.flatnonzero(np.diff(np.concatenate([[0], e < np.percentile(e, 90) - 32, [0]])))
    return [(a / 100, b / 100) for a, b in zip(grenzen[::2], grenzen[1::2]) if a > 0 and b < len(e) and (b - a) / 100 >= lang]


def einrasten(woerter: list[dict], stellen: list[tuple[float, float]]) -> list[dict]:
    """nach einer hörbaren Pause zählt der gemessene Toneinsatz, sonst bleibt die Zeit. Das Wort muss höchstens 0,5 s dahinter gemeldet sein"""
    out = [dict(w) for w in woerter]
    for a, b in stellen:
        k = next((k for k, w in enumerate(out) if w["s"] + DTW_SPAET > (a + b) / 2), None)
        if k is not None and out[k]["s"] + DTW_SPAET - b < 0.5:
            out[k] = {**out[k], "s": b, "pause": True}
    return out


def zeiten(d: Path, model: Path) -> dict[str, list[dict]]:
    d, t = satz(d)
    ton, rate = sf.read(d / "voice.wav", dtype="int16")
    alle = {}
    for name, messen in MESSARTEN.items():
        out = alle[name] = []
        for g in t["gruppen"]:
            stueck = ton[int(g["start"] * rate):int(g["ende"] * rate)]
            out += [{**w, "s": w["s"] + g["start"]} for w in streuung(stueck, rate, list(zip(g["zeilen"], g["geschrieben"])), t["aussprache"], t["einstellungen"]["sprache"], model, messen)]
        print(f"{name}: {bericht(out)}", flush=True)
    alle["kombiniert"] = einrasten(alle["dtw"], pausen(ton, rate))
    print(f"kombiniert: wie dtw, {sum('pause' in w for w in alle['kombiniert'])} Wörter am gemessenen Toneinsatz")
    for name, out in alle.items():
        sf.write(d / f"klick_{name}.wav", klicks(ton, rate, [w["s"] for w in out]), rate, subtype="PCM_16")
    (d / "zeiten.json").write_text(json.dumps(alle, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"zum Mithören in {d}: " + ", ".join(f"klick_{n}.wav" for n in alle))
    return alle


def klicks(ton: np.ndarray, rate: int, wann: list[float]) -> np.ndarray:
    x, n = ton * 0.6, np.arange(int(0.012 * rate))
    for s in wann:
        k = x[int(s * rate):int(s * rate) + len(n)]
        k += 9000 * np.sin(2 * np.pi * 2500 * n[: len(k)] / rate)
    return np.clip(x, -32767, 32767).astype(np.int16)


def bericht(out: list[dict]) -> str:
    wackelt, s = [w["w"] for w in out if w["unsicher"] or w["spanne"] > TOLERANZ], sorted(w["spanne"] for w in out)
    return f"{len(out)} Wörter, {len(out) - len(wackelt)} wiederholbar auf 2 Bilder. Spanne: Mitte {s[len(s) // 2]:.3f} s, größte {s[-1]:.3f} s" + (f". Nicht: {' '.join(wackelt)}" if wackelt else "")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("was", choices=["mischen", "urteil", "zeiten"])
    ap.add_argument("ordner", type=Path)
    ap.add_argument("reihe", nargs="?", default="")
    ap.add_argument("notiz", nargs="?", default="")
    ap.add_argument("--model", type=Path, default=Path(os.environ.get("CLIPS_HOME", Path.home() / "claud-clips-work")) / "whisper/ggml-large-v3-turbo.bin")
    a = ap.parse_args()
    mischen(a.ordner) if a.was == "mischen" else urteil(a.ordner, a.reihe, a.notiz) if a.was == "urteil" else zeiten(a.ordner, a.model)


if __name__ == "__main__":
    main()
