"""Ton des Pokal-Tests: nur vorhandene Aufnahmen (Kenney, T7) und die Geräusche aus scripts/mix_audio.py. Keine Stimme, keine Musik.
Der Beifall kommt aus dem vorhandenen Baustein `applause`. Start über mikrotest/pokal/ton.mjs"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
ROOT = Path(__file__).resolve().parent.parent.parent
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
leg(0, M.ambience("room", Z["ENDE"] / 30 + .5, r), -42)
def huelle(x, punkte):  # Lautstärke über die Zeit, Punkte als (Bild, 0 bis 1)
    t = np.arange(len(x)) / SR * 30; return x * np.interp(t, [p[0] for p in punkte], [p[1] for p in punkte])
N0, S0, B0 = Z["nimmt"], Z["schwer"], Z["steht"]
# Beifall: höflich beim Auftritt, voll bei der Übergabe, bricht ab, als das Gewicht ankommt
klatsch = M.norm(M.mono(M.G.applause((S0 + 26) / 30, r, people=26))); leg(0, huelle(klatsch, [(0, .35), (30, .5), (80, .4), (N0 - 14, 1), (S0, .9), (S0 + 10, .15), (S0 + 24, 0)]), -21, 0, 5200)
for i, (f, x) in enumerate(Z["schritte"]):  # schwerer Gang: Holz und dumpfer Bühnenboden
    pan = float(np.clip(x * .45, -.6, .6)); leg(f, f"footstep_wood_00{i % 5}", -13, pan, 3800, .82); leg(f, "impactWood_heavy_00" + str(i % 3), -22, pan, 420, .7, .2)
leg(Z["reicht"], "cloth1", -23, .15); leg(Z["fasst"] + 9, "impactMetal_light_001", -21, -.1, 6000, 1.1, .16)
leg(S0, M.kenney("impactSoft_heavy", None, 1), -13, -.2); leg(S0 + 1, "impactMetal_medium_002", -19, -.2, 3500, .8, .3); leg(S0 + 5, "cloth3", -20, -.2)
leg(Z["wankt"], "cloth2", -22, -.25); leg(Z["wankt"] + 5, "footstep_wood_002", -21, -.3, 2500, .9); leg(Z["kippt"] + 4, "cloth4", -21, -.3); leg(Z["senkt"], "cloth3", -22, -.2, None, .85)
leg(B0, "impactMetal_heavy_001", -5, -.15, 5200, .78, .9); leg(B0, "impactWood_heavy_001", -3, -.15, 900, .7); leg(B0, M.kenney("impactSoft_heavy", None, 2), -8, -.15)  # Pokal steht
leg(Z["auf"] + 3, "cloth1", -23, -.2, None, .9); leg(Z["zeigt"], "cloth2", -21, .25); leg(Z["zeigt"] + 12, "impactWood_light_002", -17, .35, 4000, 1.1, .12)  # Finger tippt aufs Pult
leg(Z["sieht_ihn"] + 2, "cloth4", -25, -.2, None, .8)
for k in range(2): leg(Z["sieht_ihn"] + 9 + k * 6, M.norm(M.mono(M.G.applause(.3, r, people=1)))[: int(.13 * SR)], -24 - 2 * k, .5, 4200)  # einer klatscht noch nach
x = B[:, :N]; e = int(.15 * SR); x[:, -e:] *= np.linspace(1, 0, e); x = np.tanh(x / np.abs(x).max() * 10 ** (17 / 20)); x = x / np.abs(x).max() * 10 ** (-1.5 / 20)  # leise Teile hörbar, der Pokal bleibt vorn
sf.write(ROOT / "public/pokaltest.wav", x.T, SR)
s = SR // 2; print("Pegel je 0,5 s (dB):", [round(20 * np.log10(np.sqrt((x[:, i:i + s] ** 2).mean()) + 1e-6)) for i in range(0, N, s)])
