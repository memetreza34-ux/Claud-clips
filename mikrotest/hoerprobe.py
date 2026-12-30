"""Hörprobe für Geräusche und Musik: vorhandene Stimme von Peigneur, Tonplan nach docs/KLANG.md 4. Kein Bild, keine neue Sprache.
usage: python mikrotest/hoerprobe.py            nur messen
       python mikrotest/hoerprobe.py schreiben  out/klang/peigneur_hoerprobe.{wav,mp3}, nur mit Freigabe (docs/PRODUCTION_STANDARD.md 0)"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import numpy as np
import klang as K
from mix import limiter
from shot_timing import strip

P = ROOT / "projects/peigneur/voice"
L, W = (json.loads((P / f"{n}.json").read_text()) for n in ("lines", "words"))
ENDE = 65.4


def wo(zeile, wort, plus=0.0):
    """Beginn eines Wortes in einer Zeile (ab 1 gezählt wie im Skript)"""
    z = L[zeile - 1]; t = [w for w in W if z["start"] - 0.05 <= w["s"] < z["end"] and strip(w["w"]) == strip(wort)]
    if not t: sys.exit(f"Zeile {zeile}: Wort „{wort}“ fehlt: {[w['w'] for w in W if z['start'] - 0.05 <= w['s'] < z['end']]}")
    return t[0]["s"] + plus


def nach(zeile, plus=0.0):
    return L[zeile - 1]["end"] + plus


# (ab Zeile, Stimmung, Klangbett)
TEILE = [(1, "hook", "see"), (3, "suspense", "see"), (5, "suspense", "bergwerk"), (7, "escalate", "bergwerk"), (10, "groove", "see"), (12, "groove", "abfluss"), (14, "action", "stroemung"), (16, "silent", "leer"), (17, "groove", "stroemung"), (20, "deadpan", "see")]
TON = [
    ("turm", "turm_kippt", nach(1, -0.2), {"raum": "aussen"}),
    ("boot", "platsch_klein", nach(3), {"raum": "aussen", "gain": -3}),
    ("steckt", "stahl_aechzt", wo(4, "fest"), {"raum": "aussen", "dauer": 0.9, "gain": -5}),
    ("kippt", "stahl_aechzt", nach(4, -0.25), {"raum": "aussen", "dauer": 0.7, "gain": -3}),
    ("schepper", "scheppern", nach(7, -0.4), {"raum": "bergwerk", "gain": -4}),
    ("fass", "fass", wo(8, "Fässer"), {"raum": "bergwerk", "gain": -4}),
    ("fass2", "fass", nach(8, 0.03), {"raum": "bergwerk", "gain": -2, "pan": -0.4}),
    *[(f"schalter{i}", "schalter", wo(9, "dreimal", 0.05 + 0.42 * i), {"raum": "bergwerk", "gain": -2, "pan": 0.2}) for i in range(3)],
    ("raus", "schritt", nach(9, 0.02), {"raum": "bergwerk", "gain": -4}), ("raus2", "schritt", nach(9, 0.16), {"raum": "bergwerk", "gain": -5}),
    ("schluck", "schluck", nach(11, -0.12), {"gain": -3}),
    ("salz", "salz", wo(12, "löst"), {"raum": "bergwerk", "gain": -4}),
    ("loch", "gurgeln", nach(12, -0.1), {"dauer": 0.8, "gain": -5}), ("bruch", "knacks", wo(13, "Loch"), {"raum": "bergwerk", "gain": -5}),
    ("wirbel", "sog", nach(13, -0.1), {"dauer": 2.6, "gain": -7}),
    ("plattform", "platsch", wo(15, "Plattform"), {"raum": "aussen", "gain": -3}), ("kahn", "platsch", wo(15, "Lastkähne"), {"raum": "aussen", "gain": -4, "pan": 0.4}),
    ("ufer", "geroell", wo(15, "Ufer"), {"dauer": 1.3, "gain": -6}),
    ("leer", "schluck", nach(16, 0.12), {"raum": "aussen", "gain": 3}),
    ("kanal", "flut", wo(17, "rückwärts"), {"dauer": 1.6, "gain": -7}),
    ("taucht", "auftauchen", wo(19, "auf"), {"raum": "aussen"}),
    ("stoepsel", "plopp", nach(20, -0.02), {"gain": 1}),
    ("mappe", "papier", nach(22, -0.05), {"raum": "zimmer", "gain": -6}),
    ("tropfen", "tropfen", nach(24, 0.45), {"raum": "aussen", "gain": 0}),
]
KLANG = {"musik": -12, "tempo": 100, "grund": "D", "moll": True, "schluss": "offen", "stille": [{"vor": "turm", "dauer": 0.35}, {"vor": "taucht", "dauer": 0.5}]}

x, sr = K.sf.read(str(P / "voice.wav"), always_2d=True)
x = K.resample_poly(x.mean(axis=1), K.SR, sr); n = int(ENDE * K.SR); V = np.zeros((2, n)); V[:, :min(n, len(x))] = x[:n]
plan = [{"mood": m, "ambience": b} for _, m, b in TEILE]; start = [0.0] + [L[z - 1]["start"] for z, *_ in TEILE[1:]]
ev = {e: t for e, _, t, _ in TON}
Z = {"starts": start, "ends": start[1:] + [ENDE], "ende": ENDE, "words": W, "toene": [{"ereignis": e, "sfx": s, "t": t, **o} for e, s, t, o in TON]}
Mu, S, mix, bericht = K.mische(V, KLANG, plan, Z, ev); out, g = limiter(mix); st = mix - Mu - S
A = K.abstand(st, Mu + S, W); Am = K.abstand(st, Mu, W)
print(f"{K.dsp.integrated(out):.1f} LUFS, {K.dsp.true_peak(out):.1f} dBTP | Stimme {K.dsp.integrated(st):.1f}, Musik {K.dsp.integrated(Mu):.1f}, Geräusche {K.dsp.integrated(S):.1f} | Begrenzer höchstens {20 * np.log10(g.min()):.1f} dB")
print(f"Abstand der Stimme: Mitte {np.median([a[2] for a in A]):.1f} dB. Enger als 3 dB:", [(a[0], round(a[1], 1), round(a[2], 1), "ohne Geräusche", round(b[2], 1)) for a, b in zip(A, Am) if a[2] < 3])
print("vorn abgeschnitten:", [b["klang"] for b in bericht if b["abgeschnitten"]])
for (z, m, b), a, e in zip(TEILE, start, start[1:] + [ENDE]):
    i, j = int(a * K.SR), int(e * K.SR); print(f"ab Zeile {z:2} {m:9}{b:10} Musik {K.dsp.integrated(Mu[:, i:j]):6.1f}  Geräusche {K.dsp.integrated(S[:, i:j]):6.1f}")
if sys.argv[1:] == ["schreiben"]:
    d = ROOT / "out/klang"; d.mkdir(parents=True, exist_ok=True); w = d / "peigneur_hoerprobe.wav"; K.dsp.write_wav(str(w), out)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-b:a", "256k", str(w.with_suffix(".mp3"))], check=True); print(w.with_suffix(".mp3"))
