"""Look-Messung: vergleicht Standbilder mit den Ricks-Clips-Vorbildern, in Zahlen statt nach Auge.

usage:
  python3 scripts/look_check.py <bild.jpg> [...] [--light warm|day|golden|night]   # prüfen
  python3 scripts/look_check.py --calibrate                                          # Vorbild-Werte neu messen

Misst pro Bild mit ffmpeg (signalstats, kein numpy nötig): Helligkeit (Mittel), Tiefen (10 % dunkelste), Lichter
(10 % hellste), Sättigung (Mittel). Die Vorbild-Bilder (vendor/.../references/frames) sind in zwei Gruppen geteilt:
"hell" (Tag, drinnen hell) und "dunkel" (Nacht, Abend). Jedes Bild wird mit der passenden Gruppe verglichen
(--light night = dunkel, day/warm = hell; golden und ohne --light die nähere Gruppe). Erlaubt ist der Bereich p10-p90 der Gruppe.
Exit 1, wenn ein Bild außerhalb liegt. Werte: scripts/look_ref.json (aus --calibrate).

Gemessen 2026-12-12: helle Vorbilder haben Sättigung ~33 (max ~43). Kräftig wirkt bei Rick nicht durch mehr
Sättigung, sondern durch flache, klare Farbflächen und dicke Linien.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REF_DIR = ROOT / "vendor/claude-animated-shorts/references/frames"
REF_JSON = Path(__file__).with_name("look_ref.json")
KEYS = {"YAVG": "Helligkeit", "YLOW": "Tiefen", "YHIGH": "Lichter", "SATAVG": "Sättigung"}
SPLIT = 110  # YAVG: darüber "hell", darunter "dunkel"
HINTS = {
    ("YAVG", 1): "zu hell: Belichtung (EXP) oder Füll-Licht senken",
    ("YAVG", -1): "zu dunkel: Belichtung (EXP) oder Füll-Licht heben",
    ("YLOW", 1): "Tiefen zu hell (flau): weniger Umgebungslicht, Kurve unten tiefer",
    ("YLOW", -1): "Tiefen zu schwarz: Umgebungslicht heben",
    ("YHIGH", 1): "Lichter ausgefressen: Sonne/Lampen schwächer",
    ("YHIGH", -1): "keine hellen Stellen: Lichtflecken (Sonne, Lampen) stärker",
    ("SATAVG", 1): "zu bunt: Sättigung im GRADE senken oder Farben weniger grell",
    ("SATAVG", -1): "zu blass: Farben kräftiger oder Sättigung im GRADE heben",
}


def measure(path: str | Path) -> dict[str, float]:
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vf", "scale=360:-2,signalstats,metadata=print:file=-",
                          "-frames:v", "1", "-f", "null", "-"], capture_output=True, text=True, check=True).stdout
    vals = {}
    for line in out.splitlines():
        if "signalstats." in line:
            k, v = line.split("signalstats.")[1].split("=")
            if k in KEYS:
                vals[k] = float(v)
    return vals


def pct(xs: list[float], p: float) -> float:
    xs = sorted(xs)
    i = (len(xs) - 1) * p
    lo, hi = int(i), min(len(xs) - 1, int(i) + 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def calibrate() -> None:
    frames = sorted(REF_DIR.glob("*.jpg"))
    groups: dict[str, list[dict[str, float]]] = {"hell": [], "dunkel": []}
    for f in frames:
        m = measure(f)
        groups["hell" if m["YAVG"] >= SPLIT else "dunkel"].append(m)
    ref = {g: {k: {"lo": round(pct([m[k] for m in ms], 0.1), 1), "mid": round(pct([m[k] for m in ms], 0.5), 1),
                   "hi": round(pct([m[k] for m in ms], 0.9), 1)} for k in KEYS} | {"n": len(ms)}
           for g, ms in groups.items()}
    REF_JSON.write_text(json.dumps(ref, indent=1, ensure_ascii=False))
    for g, r in ref.items():
        print(f"{g} ({r['n']} Bilder): " + ", ".join(f"{KEYS[k]} {r[k]['lo']:.0f}-{r[k]['hi']:.0f}" for k in KEYS))
    print(f"-> {REF_JSON}")


def check(paths: list[str], light: str | None) -> int:
    if not REF_JSON.exists():
        calibrate()
    ref = json.loads(REF_JSON.read_text())
    bad = 0
    for p in paths:
        m = measure(p)
        near = min(ref, key=lambda g: abs(ref[g]["YAVG"]["mid"] - m["YAVG"]))
        g = {"night": "dunkel", "day": "hell", "warm": "hell"}.get(light or "", near)  # golden: sunset can be either
        notes = []
        for k in KEYS:
            r = ref[g][k]
            side = 1 if m[k] > r["hi"] else -1 if m[k] < r["lo"] else 0
            if side:
                notes.append(f"{KEYS[k]} {m[k]:.0f} (Vorbild {r['lo']:.0f}-{r['hi']:.0f}): {HINTS[(k, side)]}")
        bad += bool(notes)
        vals = "  ".join(f"{KEYS[k]} {m[k]:.0f}" for k in KEYS)
        print(f"{'ok  ' if not notes else 'AUS '} {Path(p).name} [{g}]  {vals}")
        for n in notes:
            print(f"       - {n}")
    print(f"{len(paths) - bad} von {len(paths)} Bildern im Vorbild-Bereich")
    return 1 if bad else 0


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args or args[0] in ("-h", "--help"):
        sys.exit(__doc__)
    if args[0] == "--calibrate":
        calibrate()
        sys.exit(0)
    light = args[args.index("--light") + 1] if "--light" in args else None
    files = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or args[i - 1] != "--light")]
    sys.exit(check(files, light))
