"""Geräusche, Musik und Mischung neuer Clips (docs/KLANG.md). Gilt nur, wenn shots.json oben ein Feld "klang" hat; ohne bleibt mix_audio.py, wie es war.

"klang": {"stil": "puls", "tempo": 100, "grund": "D", "moll": true, "musik": -12, "geraeusche": -2, "stille": [{"vor": "knall", "dauer": 0.5}], "schluss": "offen"}
"ton" an einem Ereignis: {"sfx": "platsch", "gain": 0, "pan": 0.2, "raum": "aussen", "trifft": "spitze", "dauer": 1.5}
Alles ist je Lauf gleich: Zufall kommt nur aus festen Startzahlen.
"""
from __future__ import annotations
import os
import subprocess
import sys
import tempfile
import zlib
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parent.parent


def bausteine() -> Path:
    """Ordner der Klangbausteine. In einem Nebenordner (git worktree) ist das Untermodul leer, dann nur lesend aus dem Hauptordner"""
    teil = "vendor/claude-animated-shorts/templates/audio"
    if (ROOT / teil / "dsp.py").exists():
        return ROOT / teil
    p = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--path-format=absolute", "--git-common-dir"], capture_output=True, text=True)
    haupt = Path(p.stdout.strip()).parent / teil
    if not (haupt / "dsp.py").exists():
        sys.exit("Klangbausteine fehlen: git submodule update --init")
    sys.dont_write_bytecode = True
    return haupt


if str(bausteine()) not in sys.path:
    sys.path.insert(0, str(bausteine()))
sys.path.insert(0, str(ROOT / "scripts"))
import dsp  # noqa: E402
import sfx_gen as G  # noqa: E402
import music_gm as GM  # noqa: E402

SR = dsp.SR
ORTE = [Path(os.environ["CLIPS_KLANG"])] if os.environ.get("CLIPS_KLANG") else [Path.home() / "claud-clips-work/assets/kenney-audio", Path("/Volumes/T7/Claud-clips/assets/kenney-audio")]
FELDER = {"stil", "tempo", "grund", "moll", "musik", "geraeusche", "stille", "schluss"}
TOENE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

# ---------------------------------------------------------------- Aufnahmen
_da: dict[str, Path] | None = None
_puffer: dict[str, np.ndarray] = {}


def aufnahme(name: str) -> np.ndarray:
    """echte Aufnahme aus der Klangbibliothek. Fehlt sie, bricht der Mix ab: Ein stiller Ersatzton klänge auf jedem Rechner anders (Q-18)"""
    global _da
    if _da is None:
        _da = {}
        for o in reversed(ORTE):
            if o.exists():
                _da.update({p.stem: p for p in sorted(o.rglob("*")) if p.suffix in (".ogg", ".wav", ".flac") and not p.name.startswith("._")})
    if name not in _da:
        sys.exit(f"Aufnahme „{name}“ fehlt. Gesucht in: {', '.join(map(str, ORTE))}")
    if name not in _puffer:
        x, sr = sf.read(str(_da[name]), always_2d=True)
        x = x.mean(axis=1)
        _puffer[name] = resample_poly(x, SR, sr) if sr != SR else x
    return _puffer[name]


# ---------------------------------------------------------------- Bausteine
def mono(x):
    return np.asarray(x, float).mean(axis=0) if np.ndim(x) == 2 else np.asarray(x, float)


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def tempo(x, k):
    """schneller und höher (k > 1) oder langsamer und tiefer"""
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)


def lagen(*teile):
    """mehrere Klänge übereinander: (Klang, dB, Versatz in Sekunden)"""
    L = [(norm(mono(x)) * dsp.dbg(db), int(t * SR)) for x, db, t in teile]
    y = np.zeros(max(len(x) + i for x, i in L))
    for x, i in L:
        y[i:i + len(x)] += x
    return y


def huelle(dauer, *punkte):
    return np.interp(np.arange(int(dauer * SR)) / SR, [p[0] for p in punkte], [p[1] for p in punkte])


def A(stamm, r, n=5):
    """eine von n Aufnahmen desselben Dings, leicht verstimmt: Zweimal derselbe Schlag klingt nach Maschine"""
    return tempo(aufnahme(f"{stamm}_{int(r.integers(n)):03d}"), r.uniform(0.95, 1.05))


def stahl(dauer, r, tief=1.0):
    """großes Stahlteil biegt sich: träges Ächzen, dazu einzelne Nieten"""
    x = tempo(mono(G.chain_groan(dauer * 1.3 / tief, r, 0.3, 1.0, 9, 20)), 1 / tief)[:int(dauer * SR)]
    k = mono(G.creak(dauer, r, 38, 74, rough=0.25))[:len(x)]
    return dsp.fades(dsp.lp(norm(x) + 0.5 * norm(np.pad(k, (0, len(x) - len(k)))), 1300 / tief, 1), 0.08, 0.25)  # groß klingt dumpf


def rauschen(dauer, r, lo, hi, takt=1.2):
    n = int(dauer * SR)
    return dsp.bp(dsp.colored(n, r, 0.8), lo, hi, 1) * (0.6 + 0.4 * dsp.smooth_noise(n, r, takt))


def gurgeln(dauer, r, tief=1.0):
    """Abfluss: große Blasen, die im Rohr dröhnen, dazu Sog"""
    n = int(dauer * SR); t = np.arange(n) / SR
    schub = np.clip(0.55 + 0.6 * np.sin(2 * np.pi * (2.3 * t + 0.25 * np.sin(1.9 * t))) + 0.3 * dsp.smooth_noise(n, r, 5), 0.05, 1.3)
    b = G.bubbles(dauer, r, 46, 110 / tief, 620 / tief, (0.02, 0.07), schub, rise=(1, 5))[:n]; b = np.pad(b, (0, n - len(b)))  # rundet intern anders
    return dsp.fades(norm(dsp.resbank(b, [(150 / tief, 6, 1.0), (310 / tief, 7, 0.6), (540 / tief, 8, 0.35)])) + 0.7 * norm(b) + 0.35 * norm(rauschen(dauer, r, 120, 900) * schub), 0.05, 0.2)


def tauchen(dauer, r):
    n = int(dauer * SR); t = np.arange(n) / SR
    return G.bubbles(dauer, r, 140 * np.exp(-t / (dauer * 0.45)) + 6, 160, 1500, (0.01, 0.05), np.exp(-t / (dauer * 0.6)))


def rumpeln(dauer, r):
    n = int(dauer * SR); e = huelle(dauer, (0, 0), (dauer * 0.25, 1), (dauer * 0.6, 0.7), (dauer, 0))
    y = norm(dsp.lp(dsp.colored(n, r, 2.0), 110, 2)) * e
    for t in np.sort(r.uniform(0.05, dauer * 0.8, int(9 * dauer))):  # Brocken
        x = norm(tempo(aufnahme(f"impactMining_{int(r.integers(5)):03d}"), r.uniform(0.5, 0.95))) * r.uniform(0.12, 0.5); i = int(t * SR); x = x[:n - i]; y[i:i + len(x)] += x * e[i]
    return y


# name: (Klang(r, dauer), Dauer ohne Angabe, trifft). „spitze“: lauteste Stelle liegt auf dem Bild. „anfang“: beginnt mit dem Bild
KLAENGE = {
    # Wasser
    "platsch": (lambda r, d: lagen((G.splash_big(r), 0, 0), (A("impactSoft_heavy", r), -7, 0)), 2.6, "spitze"),
    "platsch_klein": (lambda r, d: lagen((tempo(G.splash_big(r), 1.7), 0, 0), (aufnahme("drop_002"), -9, 0.05)), 1.5, "spitze"),
    "tropfen": (lambda r, d: tempo(aufnahme(f"drop_00{1 + int(r.integers(4))}"), r.uniform(0.8, 1.15)), 0.3, "spitze"),
    "blubbern": (lambda r, d: tauchen(d, r), 1.8, "anfang"),
    "gurgeln": (lambda r, d: gurgeln(d, r), 1.8, "anfang"),
    "schluck": (lambda r, d: gurgeln(0.7, r, 1.5) * huelle(0.7, (0, 0.2), (0.45, 1), (0.6, 0.8), (0.7, 0)), 0.7, "spitze"),
    "sog": (lambda r, d: dsp.fades(norm(rauschen(d, r, 90, 1400)) * huelle(d, (0, 0.15), (d * 0.8, 1), (d, 0.3)) + 0.5 * gurgeln(d, r, 1.6), 0.2, 0.3), 3.0, "anfang"),
    "flut": (lambda r, d: dsp.fades(norm(mono(G.water_bed(d, r, close=1.0, slosh_rate=2.4))) + 0.8 * norm(rauschen(d, r, 70, 1800, 2.5)), 0.12, 0.35), 2.5, "anfang"),
    "auftauchen": (lambda r, d: lagen((norm(G.bubbles(0.75, r, 160, 150, 900, (0.015, 0.05), huelle(0.75, (0, 0.1), (0.75, 1)))), -7, 0), (G.splash_big(r), 0, 0.6), (A("impactMetal_heavy", r), -10, 0.62)), 3.2, "spitze"),
    # Stahl und Bergwerk
    "stahl_aechzt": (lambda r, d: stahl(d, r), 1.8, "anfang"),
    "turm_kippt": (lambda r, d: lagen((stahl(1.7, r, 1.5), -3, 0), (A("impactMetal_heavy", r), -6, 0.75), (G.splash_big(r), 0, 1.35), (tauchen(1.6, r), -8, 2.2)), 3.9, "spitze"),
    "scheppern": (lambda r, d: lagen(*[(tempo(A("impactMetal_medium" if k % 2 else "impactTin_medium", r), r.uniform(0.6, 0.85)), -2.0 * k, 0.19 * k + r.uniform(0, 0.05)) for k in range(4)]), 1.2, "anfang"),
    "fass": (lambda r, d: lagen((tempo(A("impactMetal_heavy", r), 0.68), 0, 0), (dsp.modal(0.8, [(92, 0.22, 1.0), (187, 0.16, 0.6), (331, 0.1, 0.4)], r), -4, 0)), 0.9, "spitze"),
    "schalter": (lambda r, d: lagen((aufnahme("metalLatch"), 0, 0), (tempo(A("impactMetal_light", r), 0.8), -8, 0.01)), 0.4, "spitze"),
    "strom_an": (lambda r, d: dsp.fades(sum(np.sin(2 * np.pi * f * np.arange(int(d * SR)) / SR) * g for f, g in ((100, 1), (200, 0.6), (300, 0.35), (500, 0.15))) * huelle(d, (0, 1), (0.08, 0.6), (d, 0.4)), 0.004, 0.05), 0.5, "anfang"),
    "geroell": (lambda r, d: rumpeln(d, r), 2.2, "anfang"),
    "salz": (lambda r, d: lagen(*[(tempo(A("impactMining", r), r.uniform(1.2, 1.8)), -3 - 5 * r.uniform(), t) for t in np.sort(r.uniform(0, 0.8, 6))]), 1.1, "anfang"),
    "knacks": (lambda r, d: lagen((G.wood_crack(r), 0, 0), (A("impactMining", r), -3, 0)), 0.8, "spitze"),
    "knall": (lambda r, d: lagen((np.sin(2 * np.pi * np.cumsum(66 * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.2) + 30) / SR) * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.45), 0, 0), (A("impactMining", r), -1, 0), (A("impactPunch_heavy", r), -4, 0)), 1.7, "spitze"),
    # Leute und Kleinkram
    "schritt": (lambda r, d: A("footstep_concrete", r), 0.3, "spitze"), "schritt_holz": (lambda r, d: A("footstep_wood", r), 0.3, "spitze"),
    "stoff": (lambda r, d: tempo(aufnahme(f"cloth{1 + int(r.integers(4))}"), r.uniform(0.9, 1.1)), 0.4, "spitze"),
    "papier": (lambda r, d: aufnahme(f"bookFlip{1 + int(r.integers(3))}"), 0.6, "anfang"), "stempel": (lambda r, d: lagen((aufnahme("bookPlace1"), 0, 0), (A("impactWood_medium", r), -5, 0)), 0.4, "spitze"),
    "wusch": (lambda r, d: G.whoosh(d, r), 0.45, "spitze"), "wusch_tief": (lambda r, d: G.whoosh(d, r, f_lo=140, f_hi=800, peak=0.45), 0.8, "spitze"),
    "plopp": (lambda r, d: lagen((tempo(aufnahme("drop_003"), 0.55), 0, 0), (dsp.modal(0.2, [(190, 0.035, 1.0), (420, 0.02, 0.4)], r), -3, 0)), 0.3, "spitze"),
    "glas": (lambda r, d: A("impactGlass_medium", r), 0.6, "spitze"), "holz": (lambda r, d: A("impactWood_heavy", r), 0.4, "spitze"),
}
BETTEN = {
    "see": lambda d, r: norm(mono(G.water_bed(d, r, close=0.35, slosh_rate=0.3))) * 0.8 + norm(mono(G.breeze(d, r, level=0.8, gust=0.25, bright=700))) * 0.5,
    "bergwerk": lambda d, r: norm(dsp.lp(dsp.colored(int(d * SR), r, 1.6), 190, 2)) + 0.10 * norm(G.bubbles(d, r, 1.3, 1100, 2600, (0.01, 0.03))),
    "abfluss": lambda d, r: norm(rauschen(d, r, 80, 1100)) + 0.6 * norm(gurgeln(d, r, 1.7)),
    "stroemung": lambda d, r: norm(mono(G.water_bed(d, r, close=0.9, slosh_rate=1.2))),
    "leer": lambda d, r: norm(mono(G.breeze(d, r, level=0.8, gust=0.35, bright=480))),
}
HALL = {"halle": (1.5, 0.30, 5), "bergwerk": (2.1, 0.36, 6), "zimmer": (0.4, 0.14, 7), "aussen": (0.7, 0.05, 8), "tunnel": (1.1, 0.34, 9)}


# ---------------------------------------------------------------- Stadt, Büro, Funk, Tresor (seit Bankraub)
def folge(dauer, zeiten, bau, db=lambda i: 0.0):
    """derselbe Vorgang mehrmals, jedes Mal neu berechnet; zu späte Teile fallen weg"""
    L = [(bau(i), db(i), t) for i, t in enumerate(zeiten) if t < dauer]
    return lagen(*L)[:int((dauer + 0.6) * SR)] if L else np.zeros(int(dauer * SR))


def funk(x, r, rausch=0.10, lo=420, hi=2700):
    """durch ein kleines Funkgerät gehört: enges Band, leicht übersteuert, Rauschen darunter"""
    x = norm(dsp.bp(mono(x), lo, hi, 3)); n = len(x)
    return dsp.bp(np.tanh(2.6 * x), lo, hi, 2) + rausch * norm(dsp.bp(dsp.colored(n, r, 0.2), 700, 3400, 1)) * (0.75 + 0.25 * dsp.smooth_noise(n, r, 9))


def funkstimme(d, r):
    """jemand spricht im Funkgerät, absichtlich ohne verstehbare Wörter (nichts erfinden, was niemand belegt hat)"""
    x = funk(G.babble(d, r, r.uniform(105, 150), 1.0, rate=5.0, active=0.9), r); k = norm(dsp.bp(dsp.colored(int(0.07 * SR), r, 0.0), 900, 3600, 1))
    return dsp.fades(lagen((x, 0, 0.05), (k, -9, 0), (k[::-1], -10, 0.05 + len(x) / SR)), 0.004, 0.03)


def funksuche(d, r):
    """Drehen über die Kanäle: Rauschen atmet, dazwischen pfeift eine Trägerwelle durch"""
    n = int(d * SR); t = np.arange(n) / SR; m = dsp.smooth_noise(n, r, 3)
    y = 0.55 * norm(dsp.bp(dsp.colored(n, r, 0.3), 600, 3200, 1)) * (0.55 + 0.45 * m)
    for t0 in np.arange(0.35, d - 0.2, 0.85):
        f = 1500 * np.abs(t - t0 - 0.12) / 0.3 + 260; y += 0.22 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - t0) / 0.13) ** 2)
    return dsp.fades(y, 0.05, 0.12)


def bohrer(d, r):
    """Schlagen und Mahlen hinter dickem Stein: tief und ohne Höhen, dazu Rieseln"""
    n = int(d * SR); z = np.cumsum(r.uniform(0.045, 0.062, int(d / 0.045))); z = z[z < d - 0.05]
    x = dsp.impulse_train(z, d, r.uniform(0.6, 1.0, len(z)))[:n]; x = np.pad(x, (0, n - len(x)))
    k = norm(dsp.resbank(x, [(88, 7, 1.0), (171, 9, 0.7), (334, 10, 0.4), (610, 9, 0.18)]))
    return dsp.fades(k + 0.35 * norm(rauschen(d, r, 120, 700, 9)), 0.12, 0.25)


def reiben(d, r, lo, hi, zuege):
    """Stift oder Hand zieht über eine Fläche: ein Zug je Strich, dazwischen fast still"""
    n = int(d * SR); t = np.arange(n) / SR; e = np.abs(np.sin(np.pi * zuege * t / d)) ** 0.7 * (0.65 + 0.35 * dsp.smooth_noise(n, r, 14))
    return dsp.fades(norm(dsp.bp(dsp.colored(n, r, 0.4), lo, hi, 2)) * e, 0.01, 0.04)


def ticken(d, r, takt, hell=1.0):
    z = np.arange(0.0, d - 0.03, takt)
    return folge(d, z, lambda i: dsp.modal(0.07, [((2350 if i % 2 else 1900) * hell, 0.008, 1.0), (4100 * hell, 0.004, 0.5), (720, 0.012, 0.5)], r), lambda i: -1.5 * (i % 2))


def motor(d, r, f=31.0):
    n = int(d * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.03 * dsp.smooth_noise(n, r, 2))) / SR
    return norm(dsp.lp(sum(np.sin(k * ph + k) / k ** 0.8 for k in (1, 2, 3, 4, 6, 8)), 420, 1)) + 0.5 * norm(rauschen(d, r, 70, 900, 4))


def tresor(d, r):
    """tonnenschwere Tür: Luft geht, Angel singt tief, der Boden brummt mit"""
    n = int(d * SR); e = huelle(d, (0, 0.2), (d * 0.3, 1), (d * 0.75, 0.8), (d, 0))
    return dsp.fades(lagen((stahl(d, r, 2.0), 0, 0), (dsp.lp(dsp.colored(n, r, 2.0), 95, 2) * e, -4, 0), (rauschen(d, r, 160, 900) * e, -13, 0)), 0.03, 0.3)


def stadtbett(d, r, voegel=0.0, naehe=1.0):
    n = int(d * SR); y = norm(dsp.lp(dsp.colored(n, r, 1.7), 380, 1)) * (0.7 + 0.3 * dsp.smooth_noise(n, r, 0.4)) + 0.25 * naehe * norm(rauschen(d, r, 200, 1300, 0.6))
    if voegel:
        v = mono(G.bird_chirps(d, r, 0.6))[:n]; y += voegel * norm(np.pad(v, (0, n - len(v))))
    return y


def wehen(d, r):
    n = int(d * SR); x = mono(G.breeze(d, r, level=0.7, gust=0.3, bright=600))[:n]
    return norm(np.pad(x, (0, n - len(x))))


def raumbett(d, r, brumm=0.0, hell=500):
    """leiser Innenraum. brumm: Netzbrummen von Geräten und Röhren (London: 50 Hertz)"""
    n = int(d * SR); t = np.arange(n) / SR
    return norm(dsp.lp(dsp.colored(n, r, 1.5), hell, 1)) + brumm * sum(np.sin(2 * np.pi * f * t) * g for f, g in ((100, 1), (200, 0.5), (300, 0.3)))


KLAENGE |= {
    "bohren": (lambda r, d: bohrer(d, r), 2.0, "anfang"), "funk_suche": (lambda r, d: funksuche(d, r), 3.0, "anfang"), "funk_stimme": (lambda r, d: funkstimme(d, r), 1.0, "anfang"),
    "klick": (lambda r, d: lagen((aufnahme(f"switch_00{1 + int(r.integers(7))}"), 0, 0), (A("impactMetal_light", r), -14, 0.004)), 0.2, "spitze"),
    "porzellan": (lambda r, d: lagen((G.clink(r, 2100, 0.16, 0.8), 0, 0), (G.clink(r, 3150, 0.1, 0.7), -8, 0.045), (A("impactWood_light", r), -7, 0)), 0.3, "spitze"),
    "stift_tipp": (lambda r, d: lagen((tempo(A("impactWood_light", r), 1.5), 0, 0), (dsp.modal(0.06, [(1450, 0.01, 1.0), (2900, 0.005, 0.4)], r), -6, 0)), 0.15, "spitze"),
    "wind": (lambda r, d: dsp.fades(norm(mono(G.breeze(d, r, level=1.0, gust=0.5, bright=800))), 0.3, 0.6), 2.4, "anfang"),
    "biss": (lambda r, d: lagen((norm(dsp.bp(dsp.colored(int(0.11 * SR), r, 0.3), 500, 3200, 1)) * huelle(0.11, (0, 0.2), (0.02, 1), (0.11, 0)), 0, 0), (A("impactSoft_medium", r), -5, 0.01), (tempo(aufnahme("cloth2"), 1.5), -12, 0.12)), 0.35, "spitze"),
    "flattern": (lambda r, d: folge(0.75, np.cumsum(r.uniform(0.065, 0.09, 9)), lambda i: norm(dsp.bp(dsp.colored(int(0.055 * SR), r, 0.7), 260, 1900, 1)) * huelle(0.055, (0, 0), (0.018, 1), (0.055, 0)), lambda i: -1.3 * i), 0.75, "anfang"),
    "waehlscheibe": (lambda r, d: lagen((reiben(0.3, r, 900, 3200, 1), -9, 0), (folge(d - 0.3, np.arange(0, d - 0.34, 0.066), lambda i: dsp.modal(0.05, [(1750, 0.007, 1.0), (3300, 0.004, 0.5), (640, 0.01, 0.6)], r)), 0, 0.3)), 0.9, "anfang"),
    "hoerer": (lambda r, d: lagen((A("impactPlate_light", r), 0, 0), (A("impactWood_light", r), -4, 0.03), (dsp.modal(0.5, [(1320, 0.12, 1.0), (1980, 0.09, 0.5)], r), -15, 0.01)), 0.5, "spitze"),
    "keks": (lambda r, d: lagen((G.wood_crack(r), -5, 0), (norm(dsp.bp(dsp.colored(int(0.06 * SR), r, 0.0), 1200, 6000, 1)) * huelle(0.06, (0, 1), (0.06, 0)), 0, 0), (reiben(0.2, r, 2000, 7000, 3), -16, 0.05)), 0.4, "spitze"),
    "taste": (lambda r, d: lagen((aufnahme("metalLatch"), -4, 0), (A("impactPlank_medium", r), 0, 0.004), (A("impactMetal_light", r), -9, 0.05)), 0.35, "spitze"),
    "bandlauf": (lambda r, d: dsp.fades(norm(motor(d, r, 47)) * 0.7 + 0.5 * norm(rauschen(d, r, 1800, 5200, 7)) + 0.4 * norm(np.pad(ticken(d, r, 0.29, 0.6), (0, int(d * SR)))[:int(d * SR)]), 0.15, 0.3), 2.8, "anfang"),
    "stift": (lambda r, d: reiben(d, r, 1500, 6500, max(1, round(d * 5))), 1.0, "anfang"),
    "klopf_blech": (lambda r, d: folge(0.4, (0, 0.16), lambda i: lagen((A("impactTin_medium", r), 0, 0), (dsp.modal(0.16, [(410, 0.03, 1.0), (930, 0.02, 0.5)], r), -3, 0)), lambda i: -2.0 * i), 0.4, "spitze"),
    "plopps": (lambda r, d: folge(d, np.sort(d * r.uniform(0, 1, 34) ** 0.75), lambda i: tempo(KLAENGE["plopp"][0](r, 0.3), 1.0 + 0.022 * i), lambda i: -8 * r.uniform()), 1.6, "anfang"),
    "schluessel": (lambda r, d: lagen((folge(d, np.sort(r.uniform(0, d * 0.7, max(3, int(9 * d)))), lambda i: G.clink(r, r.uniform(2600, 5200), 0.12, 1.0), lambda i: -7 * r.uniform()), 0, 0), (aufnahme("handleCoins"), -8, 0)), 0.6, "anfang"),
    "schluessel_klemmt": (lambda r, d: folge(d, (0, 0.13, 0.24), lambda i: lagen((A("impactMetal_light", r), 0, 0), (A("impactMetal_medium", r), -6, 0.005)), lambda i: -2.0 * (i % 2)), 0.4, "anfang"),
    "schluessel_tuer": (lambda r, d: lagen((aufnahme("metalLatch"), 0, 0), (G.clink(r, 3600, 0.1), -9, 0.03), (aufnahme(f"doorOpen_{1 + int(r.integers(2))}"), -3, 0.07)), 0.5, "spitze"),
    "haken": (lambda r, d: lagen((reiben(0.09, r, 1600, 6000, 1), -4, 0), (reiben(0.15, r, 1300, 5600, 1), 0, 0.1)), 0.3, "spitze"),
    "bus": (lambda r, d: dsp.fades((norm(motor(d, r, 41)) + 0.7 * norm(rauschen(d, r, 350, 1900, 5))) * huelle(d, (0, 0.1), (d * 0.45, 1), (d, 0.05)), 0.1, 0.4), 2.0, "anfang"),
    "strichel": (lambda r, d: folge(d, np.arange(0, d, d / 14), lambda i: dsp.modal(0.07, [(520 * 2 ** (i / 12), 0.018, 1.0), (1040 * 2 ** (i / 12), 0.01, 0.4)], r)), 0.8, "anfang"),
    "tief": (lambda r, d: dsp.fades(dsp.modal(d, [(49, 0.55, 1.0), (73.4, 0.45, 0.6), (147, 0.3, 0.6), (220, 0.25, 0.4), (294, 0.2, 0.25)], r) + 0.12 * norm(rauschen(d, r, 60, 300)), 0.03, 0.3), 1.6, "anfang"),
    "streicht": (lambda r, d: reiben(d, r, 350, 2400, max(1, round(d * 2))), 0.7, "anfang"),
    "uhrwerk": (lambda r, d: ticken(d, r, 0.5), 2.0, "anfang"), "uhr_schnell": (lambda r, d: ticken(d, r, 0.071, 1.15), 1.0, "anfang"),
    "klopf_stahl": (lambda r, d: lagen((A("impactPlate_heavy", r), 0, 0), (dsp.modal(1.1, [(96, 0.32, 1.0), (163, 0.24, 0.7), (287, 0.16, 0.4)], r), -2, 0)), 1.1, "spitze"),
    "schritte_fern": (lambda r, d: folge(d, np.arange(0, d, 0.3) + r.uniform(0, 0.05, len(np.arange(0, d, 0.3))), lambda i: dsp.lp(A("footstep_concrete", r), 2600 / (1 + 0.25 * i), 1), lambda i: -2.2 * i), 1.4, "anfang"),
    "riegel": (lambda r, d: folge(d, (0, 0.17, 0.33, 0.58), lambda i: lagen((A("impactMetal_heavy", r), 0, 0), (dsp.modal(0.6, [(74, 0.16, 1.0), (139, 0.11, 0.6)], r), -2, 0), (aufnahme("metalLatch"), -7, 0)), lambda i: (-7, -6, -5, 0)[i]), 1.0, "anfang"),
    "tresortuer": (lambda r, d: tresor(d, r), 2.0, "anfang"),
    "schluessel_unten": (lambda r, d: folge(0.7, (0, 0.13, 0.22, 0.29), lambda i: lagen((G.clink(r, r.uniform(2400, 4200), 0.2, 1.0), 0, 0), (A("impactMetal_light", r), -6, 0)), lambda i: -4.0 * i), 0.8, "spitze"),
    "stein": (lambda r, d: lagen((tempo(A("impactMining", r), 0.8), 0, 0), (dsp.modal(0.4, [(82, 0.1, 1.0), (150, 0.06, 0.5)], r), -3, 0)), 0.5, "spitze"),
    "graben": (lambda r, d: folge(d, np.arange(0.02, d, 0.46), lambda i: lagen((reiben(0.2, r, 500, 3800, 1), 0, 0), (A("impactMining", r), -5, 0.05), (reiben(0.3, r, 250, 1800, 2), -9, 0.2))), 1.6, "anfang"),
    "zeichnet": (lambda r, d: reiben(d, r, 1100, 5200, 4), 1.0, "anfang"),
    "karte": (lambda r, d: lagen((aufnahme(f"bookFlip{1 + int(r.integers(3))}")[:int(0.22 * SR)], -5, 0), (A("impactSoft_medium", r), 0, 0.1)), 0.35, "spitze"),
    "schlag_holz": (lambda r, d: lagen((A("impactWood_heavy", r), 0, 0), (dsp.modal(0.35, [(105, 0.08, 1.0), (196, 0.05, 0.5)], r), -2, 0), (A("impactPlate_light", r), -9, 0.03)), 0.5, "spitze"),
    "schlag_metall": (lambda r, d: lagen((A("impactMetal_medium", r), -2, 0), (A("impactWood_medium", r), 0, 0)), 0.4, "spitze"),
    "schlag_papier": (lambda r, d: lagen((aufnahme("bookPlace1"), 0, 0), (A("impactWood_medium", r), -6, 0), (aufnahme("bookFlip2"), -14, 0.03)), 0.4, "spitze"),
    "block_zu": (lambda r, d: lagen((aufnahme("bookClose"), 0, 0), (A("impactWood_heavy", r), -4, spitze(norm(aufnahme("bookClose"))))), 0.5, "spitze"),
    "funk_aus": (lambda r, d: dsp.fades(norm(dsp.bp(dsp.colored(int(d * SR), r, 0.2), 700, 3600, 1)) * huelle(d, (0, 1), (d * 0.45, 0.9), (d * 0.5, 0.0), (d, 0)), 0.003, 0.01), 0.4, "anfang"),
}
BETTEN |= {
    "zimmer": lambda d, r: raumbett(d, r, 0.04), "zimmer_nacht": lambda d, r: raumbett(d, r, 0.07, 320), "wache": lambda d, r: raumbett(d, r, 0.10, 800), "gang": lambda d, r: raumbett(d, r, 0.14, 260),
    "stadt": lambda d, r: stadtbett(d, r, 0.0, 0.4) + 0.4 * wehen(d, r), "stadt_morgen": lambda d, r: stadtbett(d, r, 0.45, 0.6), "stadt_tag": lambda d, r: stadtbett(d, r, 0.0, 1.6),
    "tunnel": lambda d, r: norm(dsp.lp(dsp.colored(int(d * SR), r, 1.7), 170, 2)) + 0.18 * norm(rauschen(d, r, 200, 700, 0.5)),
}


def spitze(x) -> float:
    """Sekunden bis zur lautesten Stelle: erstes Mal, dass die geglättete Kraft 90 % ihres Höchstwerts erreicht"""
    p = mono(x) ** 2; k = max(1, int(0.006 * SR)); c = np.concatenate([[0], np.cumsum(p)]); e = (c[k:] - c[:-k]) / k
    return (int(np.argmax(e >= 0.9 * e.max())) + k / 2) / SR if len(e) and e.max() > 0 else 0.0


def ton(c: dict, nr: int):
    """fertiger Klang (Mono) und die Stelle darin, die auf dem Bild liegt. Jeder Einsatz hat seinen eigenen Zufall: Ein neuer Ton ändert die anderen nicht"""
    name = c["sfx"]; r = dsp.rng(zlib.crc32(f"{name}|{c.get('ereignis', c.get('frame', nr))}".encode()))
    if name.startswith("aufnahme:"):
        x, trifft = aufnahme(name.split(":", 1)[1]), "spitze"
    elif name in KLAENGE:
        bau, d, trifft = KLAENGE[name]; x = bau(r, float(c.get("dauer", d)))
    else:
        sys.exit(f"Klang „{name}“ gibt es nicht. Da: {', '.join(KLAENGE)} oder aufnahme:<Dateiname>")
    x = norm(mono(x)); k = min(len(x), int(0.02 * SR)); x[-k:] = x[-k:] * np.linspace(1, 0, k)  # kein Knacks am Ende; neue Reihe, die Aufnahme im Puffer bleibt heil
    trifft = c.get("trifft", trifft)
    return x, spitze(x) if trifft == "spitze" else 0.0


# ---------------------------------------------------------------- Absenken unter der Stimme
def spannen(words, luecke=0.3):
    s: list[list[float]] = []
    for w in words:
        if s and w["s"] - s[-1][1] < luecke:
            s[-1][1] = max(s[-1][1], w["e"])
        else:
            s.append([w["s"], w["e"]])
    return s


def sprechkurve(n, words, vor=0.1, nach=0.1, auf=0.45):
    """0 = Stimme schweigt, 1 = Stimme spricht. Geht vor dem ersten Laut herunter und kommt in Pausen weich zurück"""
    t = np.arange(int(n / SR * 500) + 2) / 500; k = np.zeros(len(t))
    for a, b in spannen(words):
        k = np.maximum(k, np.clip(np.minimum((t - (a - vor)) / vor, 1 - (t - (b + nach)) / auf), 0, 1))
    return np.interp(np.arange(n) / SR, t, k * k * (3 - 2 * k))


def absenken(x, kurve, tiefe, band=0.0):
    """leiser unter der Stimme, dazu im Bereich der Verständlichkeit (1 bis 4 kHz) noch etwas mehr"""
    if band:
        x = x - dsp.bp(x, 1000, 4200, 1) * (1 - dsp.dbg(-band)) * kurve
    return x * dsp.dbg(-tiefe * kurve)


def stille_kurve(n, fenster):
    """Aussetzer der Musik: in 60 ms weg, danach sofort wieder da"""
    g = np.ones(n); t = np.arange(n) / SR
    for a, b in fenster:
        g = np.minimum(g, np.clip(np.maximum((a - t) / 0.06 + 1, (t - b) / 0.01), 0, 1))
    return g


# ---------------------------------------------------------------- Musik „puls“
STUFE = {"silent": -1, "night": 0, "deadpan": 1, "hook": 1, "suspense": 2, "groove": 2, "escalate": 3, "action": 4}
PROGRAMME = {0: 12, 1: 45, 2: 32, 3: 70, 4: 44, 5: 47, 6: 71, 7: 58, 8: 60}  # Marimba, Pizzicato, Kontrabass, Fagott, Tremolo, Pauke, Klarinette, Tuba, Horn
FOLGE = {True: [0, 0, -4, -4, 5, 5, -5, -5], False: [0, 0, 5, 5, -3, -3, -5, -5]}  # Grundtöne in Halbtönen je Takt: i VI iv v oder I IV vi V


def puls_noten(moods, starts, end, bpm=100, grund=2, moll=True, stille=(), schluss="offen"):
    """leiser, gleichmäßiger Puls, der mit der Stimmung dichter wird. Die Stufe gilt je Schlag, Wechsel sitzen also höchstens einen Schlag neben dem Schnitt"""
    ev, s = [], 60 / bpm; ende = end / s
    def note(t, d, ch, p, v):
        if 0 <= t < ende and not any(a - 0.02 <= t * s < b for a, b in stille):
            ev.append((t, 1, bytes([0x90 | ch, p, int(np.clip(v, 1, 127))]))); ev.append((min(t + d, ende + 3), 0, bytes([0x80 | ch, p, 0])))
    def stufe(t):
        return STUFE.get(moods[max(0, min(len(moods) - 1, int(np.searchsorted(starts, t * s + 1e-6, side="right")) - 1))], 2)
    terz = 3 if moll else 4; letzte = ende - max(1.0, 1.5 / s)  # der letzte Ton braucht Zeit zum Ausklingen
    for b in range(int(np.ceil(letzte))):
        L, takt, q = stufe(b), b // 4, b % 4
        if L < 0:
            continue
        w = FOLGE[moll][takt % 8]; g = 36 + grund + w; dur = (w in (-4,)) if moll else w != -3; T = 4 if dur else (terz if moll else 3); mild = 1 + 0.05 * ((b * 7) % 5 - 2)
        hoch = g + 24
        for a, (p, v) in enumerate(((hoch, 58), (hoch + 7, 44)) if q % 2 == 0 else ((hoch + 12, 52), (hoch + (T if L >= 2 else 7), 42))):  # Marimba in Achteln
            if L >= 1 or a == 0 and q % 2 == 0:
                note(b + a / 2, 0.4, 0, p, (v + 5 * L) * mild)
        if L >= 1 and q in ((0, 2) if L < 3 else (0, 1, 2, 3)):
            note(b, 0.45, 2, g if q != 2 else g + 7 - (12 if g > 40 else 0), 72 + 5 * L)
        if L >= 2 and q in (1, 3):
            for p in (hoch + T, hoch + 7):
                note(b, 0.25, 1, p, 44 + 5 * L)
        if L in (0, 2) and q == 0:
            for p in (g + 12, g + 12 + T, g + 19):
                note(b, 3.8, 4, p, 34 + 3 * L)
        if L >= 2 and takt % 4 in (1, 3) and L < 4:  # kleine Melodie nur jeden zweiten Takt, sonst redet sie gegen den Erzähler
            for bb, d, iv in ((0, 0.4, 7), (1, 0.4, T), (2, 0.4, 2 if not moll else 0), (3, 0.8, 0 if takt % 4 == 1 else -5)):
                if bb == q:
                    note(b + (0.5 if bb == 1 else 0), d, 3 if takt % 8 < 4 else 6, g + 12 + iv + (12 if takt % 8 >= 4 else 0), 62 + 4 * L)
        if L >= 1:
            note(b + 0.5, 0.1, 9, 42, 24 + 7 * L)
        if L >= 3:
            for a in (0.25, 0.75):
                note(b + a, 0.1, 9, 70, 30 + 6 * L)
            if q in (1, 3):
                note(b, 0.1, 9, 37 if L == 3 else 38, 50 + 5 * L)
            if q == 0:
                note(b, 0.6, 5, g if g >= 36 else g + 12, 74 + 5 * L); note(b, 0.8, 7, g, 66 + 5 * L)
        if L >= 4:
            note(b, 0.2, 9, 36, 80)
            if q in (1, 3):
                for p in (hoch - 12 + T, hoch - 5):
                    note(b + 0.5, 0.25, 8, p, 68)
    if schluss != "keiner":  # letzter Schlag: offen = Frage bleibt stehen (Quinte ohne Terz), zu = Schluss auf dem Grundton
        for t, p, ch, v in ([(letzte, 48 + grund, 0, 70), (letzte + 0.5, 55 + grund, 0, 62), (letzte, 36 + grund, 2, 84)] if schluss == "offen" else [(letzte, 36 + grund, 2, 96), (letzte, 36 + grund, 5, 92), (letzte, 60 + grund, 0, 88), (letzte, 48 + grund + terz, 1, 80)]):
            note(t, 1.6, ch, p, v)
    return ev


def musik(k: dict, moods, starts, end, stille):
    if not GM.available():
        sys.exit("Für die Musik fehlen fluidsynth oder das SoundFont (scripts/music_gm.py, Kopf)")
    bpm = k.get("tempo", 100); stil = k.get("stil", "puls")
    if stil == "puls":
        ev, prog = puls_noten(moods, list(starts), end, bpm, TOENE.index(k.get("grund", "D")), k.get("moll", True), stille, k.get("schluss", "offen")), PROGRAMME
        with tempfile.TemporaryDirectory() as d:
            mid, wav = Path(d) / "p.mid", Path(d) / "p.wav"; GM.write_midi(ev, mid, bpm, prog)
            subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(SR), "-F", str(wav), str(GM.SF2), str(mid)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            x = sf.read(str(wav), always_2d=True)[0].T
    else:
        x = GM.render(list(moods), list(starts), end, SR)
    return x.astype(float)


# ---------------------------------------------------------------- Prüfung des Plans und Mischung
def pruefe(k: dict, ereignisse) -> list[str]:
    f = [f"klang: Feld „{x}“ gibt es nicht (da: {', '.join(sorted(FELDER))})" for x in k if x not in FELDER]
    if k.get("stil", "puls") not in ("puls", "schelm"): f.append("klang: stil ist puls oder schelm")
    if k.get("stil") == "schelm" and any(x in k for x in ("tempo", "grund", "moll", "schluss")): f.append("klang: tempo, grund, moll und schluss gibt es nur bei stil puls")
    if not 60 <= k.get("tempo", 100) <= 160: f.append("klang: tempo geht von 60 bis 160")
    if k.get("grund", "D") not in TOENE: f.append(f"klang: grund ist einer von {', '.join(TOENE)}")
    if k.get("schluss", "offen") not in ("offen", "zu", "keiner"): f.append("klang: schluss ist offen, zu oder keiner")
    for n, a, b in (("musik", -20, 0), ("geraeusche", -15, 6)):
        if not a <= k.get(n, a) <= b: f.append(f"klang: {n} geht von {a} bis {b} (LU neben der Stimme)")
    for s in k.get("stille", []):
        if s.get("vor") not in ereignisse: f.append(f"klang, stille: Ereignis „{s.get('vor')}“ gibt es nicht")
        elif not 0.1 <= s.get("dauer", 0.5) <= 3: f.append("klang, stille: dauer geht von 0.1 bis 3 Sekunden")
    return f


def mische(V, k, plan, Z, ereignisse):
    """V = Stimme (2, n). Gibt Musik, Geräusche, fertige Mischung vor dem Begrenzer und den Bericht zurück"""
    if fehler := pruefe(k, ereignisse):
        sys.exit("\n".join(fehler))
    n, words = V.shape[1], Z["words"]; vl = dsp.integrated(V); kurve = sprechkurve(n, words)
    stille = [(max(0.0, ereignisse[s["vor"]] - s.get("dauer", 0.5)), ereignisse[s["vor"]]) for s in k.get("stille", [])]
    Mu = np.zeros((2, n)); x = musik(k, [s.get("mood", "hook" if i == 0 else "groove") for i, s in enumerate(plan)], Z["starts"], Z["ende"], stille)[:, :n]; Mu[:, :x.shape[1]] = x
    Mu = absenken(Mu, kurve, 4.0, 6.0)
    if np.abs(Mu).max() > 0: Mu *= dsp.dbg(vl + k.get("musik", -12) - dsp.integrated(Mu))  # gemessen nach dem Absenken, also so, wie man es hört
    Mu *= stille_kurve(n, stille)
    # Klangbetten: Nachbarn mit demselben Bett laufen durch, sonst weicher Übergang
    B = np.zeros((2, n)); i = 0
    while i < len(plan):
        art, j = plan[i].get("ambience", "none"), i
        while j + 1 < len(plan) and plan[j + 1].get("ambience", "none") == art: j += 1
        if art != "none":
            if art not in BETTEN: sys.exit(f"ambience „{art}“ gibt es mit klang nicht (da: {', '.join(BETTEN)})")
            a, b = max(0.0, Z["starts"][i] - 0.12), Z["ends"][j] + 0.12; r = dsp.rng(zlib.crc32(f"{art}|{i}".encode())); y = BETTEN[art](b - a, r)
            dsp.place(B, dsp.widen(dsp.fades(norm(mono(y)), 0.2, 0.25), r, 9, 0.7) if len(y) else y, a, dsp.dbg(0))
        i = j + 1
    if np.abs(B).max() > 0: B = absenken(B * dsp.dbg(vl - 16 - dsp.integrated(B)), kurve, 3.0, 4.0)
    S, bericht = np.zeros((2, n)), []; hall = {h: np.zeros((2, n)) for h in HALL}; hoch = np.abs(V).max()
    for nr, c in enumerate(Z["toene"]):
        x, treffer = ton(c, nr); y = dsp.pan(x, c.get("pan", 0.0))
        # gleich laut für das Ohr. Kurze Klicks zählen in 400 ms kaum, deshalb zusätzlich nach Spitze begrenzt
        g = min(dsp.dbg(vl + k.get("geraeusche", -2) - dsp.momentary_max(np.pad(y, ((0, 0), (0, SR // 2))))), 0.9 * hoch / np.abs(y).max()) * dsp.dbg(c.get("gain", 0))
        t = c["t"] - treffer; ort = c.get("raum")
        if ort is not None and ort not in HALL: sys.exit(f"raum „{ort}“ gibt es nicht (da: {', '.join(HALL)})")
        dsp.place(S, y * g, t)
        if ort: dsp.place(hall[ort], y * g, t)
        bericht.append({"klang": c["sfx"], "bild": round(c["t"] * 30), "beginnt": round(t * 30, 1), "abgeschnitten": bool(t < 0)})
    for h, (rt, anteil, saat) in HALL.items():
        if np.abs(hall[h]).max() > 0: S += dsp.convolve_st(hall[h], dsp.make_ir(rt, saat)) * anteil
    # lange Geräusche gehen unter der Stimme etwas zurück, Treffer behalten ihre Kraft in Pausen
    S = absenken(S, kurve, 3.0, 4.0) + B
    aus = np.clip((n - 1 - np.arange(n)) / (0.4 * SR), 0, 1); Mu, S = Mu * aus, S * aus  # Schluss klingt aus, statt abzureißen
    mix = V + Mu + S; g = dsp.dbg(-15 - dsp.integrated(mix)); return Mu * g, S * g, mix * g, bericht


def abstand(V, rest, words):
    """Wie weit liegt die Stimme im Bereich der Sprache (300 bis 4000 Hz) über allem anderen, je Wort in dB. Gemessen an der kräftigsten Zehntelsekunde
    des Wortes, ±80 ms weit gesucht: Die Wortgrenzen aus words.json sind ungenau, der Mittelwert träfe oft eine Pause"""
    k = int(0.1 * SR)
    a, b = (np.convolve((dsp.bp(mono(x), 300, 4000, 2)[: np.shape(x)[-1] // 48 * 48].reshape(-1, 48) ** 2).mean(1), np.ones(k // 48) / (k // 48), "same") for x in (V, rest)); out = []
    for w in words:
        i, j = max(0, int((w["s"] - 0.08) * SR) // 48), min(len(a), int((w["e"] + 0.08) * SR) // 48 + 1)
        if j > i:
            q = i + int(np.argmax(a[i:j])); out.append((w["w"], w["s"], float(10 * np.log10((a[q] + 1e-12) / (b[q] + 1e-12)))))
    return out
