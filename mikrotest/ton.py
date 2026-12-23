"""Ton des Mikrotests: nur vorhandene Aufnahmen (Kenney, T7) und die Geräusche aus scripts/mix_audio.py. Keine Stimme, keine Musik.
usage: python mikrotest/ton.py '<JSON aus ablauf.ts>'"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
# Die Klangbausteine liegen im Untermodul vendor/. In einem Nebenordner (git worktree) ist es leer, dann nur lesend aus dem Hauptordner
if not (ROOT / "vendor/claude-animated-shorts/templates/audio/dsp.py").exists():
    sys.dont_write_bytecode = True
    haupt = Path(subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "--path-format=absolute", "--git-common-dir"], text=True).strip()).parent
    sys.path.insert(0, str(haupt / "vendor/claude-animated-shorts/templates/audio"))
import mix_audio as M
Z = json.loads(sys.argv[1]); SR = M.SR; r = np.random.default_rng(5); N = int(Z["ENDE"] / 30 * SR); B = np.zeros((2, N + SR * 3))
def leg(f, x, db, pan=0.0, tief=None, tempo=1.0, kurz=None):
    if isinstance(x, str):
        n = x; x = M.smp(n)
        if x is None: sys.exit(f"Aufnahme {n} fehlt")
    x = M.norm(M.mono(x))
    if tempo != 1: x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x)
    if tief: x = M.dsp.lp(x, tief)
    if kurz: x = x[:int(kurz * SR)].copy(); k = min(len(x), int(0.06 * SR)); x[-k:] *= np.linspace(1, 0, k)
    i = max(0, int(f / 30 * SR)); x = x[:B.shape[1] - i] * 10 ** (db / 20); B[0, i:i + len(x)] += x * (1 - max(0, pan)); B[1, i:i + len(x)] += x * (1 + min(0, pan))
H, K, BR, T = Z["HEBT"], Z["KNACK"], Z["BRUCH"], Z["TREFFER"]
leg(0, M.ambience("room", Z["ENDE"] / 30 + .5, r), -40)
leg(20, "cloth1", -21, .1); leg(29, "cloth3", -23, 0)
leg(44, "impactPlate_light_001", -22, -.3, 5000, 1.15, .12)            # Finger am Henkel
leg(45, "impactWood_light_001", -24, -.1, 1800)                         # Hand stützt sich auf
leg(H + 1, "impactPlate_light_003", -21, -.3, 4500, .9, .1); leg(H + 4, "cloth2", -21, .1)  # Tasse löst sich, Stoff
leg(K, "impactPlate_light_000", -7, -.15, None, 1.35, .16); leg(K, "impactGlass_light_002", -15, -.15, None, 1.2, .14)  # Knack
giess = M.mono(M.G.water_bed((T - K) / 30, r, close=.9, slosh_rate=2.5)); k = int(.12 * SR); giess[:k] *= np.linspace(0, 1, k); giess[-k:] *= np.linspace(1, 0, k)
leg(K + 9, giess[: int((T - K - 9) / 30 * SR)], -19, -.4, 3500)          # Kaffee läuft
leg(BR, "impactPlate_light_002", -9, -.1, None, 1.5, .14); leg(BR + 1, M.sfx("swish", r), -23, 0); leg(BR + 4, "footstep_carpet_001", -17, .2)
leg(T, "impactPlate_heavy_001", -1, -.3); leg(T, "impactGlass_medium_002", -9, -.35); leg(T, "impactWood_medium_000", -8, -.2, 1200); leg(T + 1, M.kenney("impactSoft_heavy", None, 1), -9, -.3)  # Aufschlag, nass
for d, n, g in ((11, "impactGlass_light_000", -17), (12, "impactPlate_light_004", -15), (15, "impactPlate_light_001", -17), (18, "impactGlass_light_003", -20)): leg(T + d, n, g, -.5, None, 1.3)  # Scherben
leg(T + 38, "cloth4", -23, .15); leg(T + 54, "cloth1", -24, .1, None, .8)
for i, f in enumerate(Z["TROPFEN_AN"]): leg(f, f"drop_00{1 + i % 3}", -20, -.35, 3000, .85 + .1 * (i % 3))
x = B[:, :N]; e = int(.15 * SR); x[:, -e:] *= np.linspace(1, 0, e); x = np.tanh(x / np.abs(x).max() * 10 ** (13 / 20)); x = x / np.abs(x).max() * 10 ** (-1.5 / 20)  # leise Teile hörbar, Aufschlag bleibt vorn
sf.write(ROOT / "public/mikrotest.wav", x.T, SR)
s = SR // 2; print("Pegel je 0,5 s (dB):", [round(20 * np.log10(np.sqrt((x[:, i:i + s] ** 2).mean()) + 1e-6)) for i in range(0, N, s)])
