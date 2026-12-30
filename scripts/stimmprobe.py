"""Sechs entworfene Stimmen mit derselben Passage (docs/PHASE_14C_STIMMEN.md). Klont niemanden: Qwen3-TTS VoiceDesign erfindet jede Stimme aus einer Beschreibung.

usage: <venv>/bin/python scripts/stimmprobe.py sprechen     mikrotest/stimme/stimmen.json -> out/stimmen/versuche/<Stimme>_<Seed>.wav und messung.json
                                                            Neuer Versuch nur, wenn Text, Länge oder Stimmlage nicht stimmen
       <venv>/bin/python scripts/stimmprobe.py pruefen      alle Versuche noch einmal messen
       <venv>/bin/python scripts/stimmprobe.py bauen        je Stimme der beste Versuch, gleich laut -> stimme_A.wav bis stimme_F.wav und alle_stimmen.mp3
       <venv>/bin/python scripts/stimmprobe.py tempo <ein.wav> <aus.wav>   Pausen kürzen und auf 230 Wörter/min bringen, Tonhöhe bleibt
Mit „g“ dahinter (sprechen g, pruefen g) gilt stimmen_g.json und out/stimmen_g.
Spricht nur mit gültiger Zeile „Stimmproben erlaubt“ in docs/PRODUCTION_STANDARD.md Abschnitt 0 und nur ein einziges Mal.
"""
from __future__ import annotations

import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

import script_check
from script_check import ROOT, voice_lines
from sprechtext import pronunciation, sprechfassung

SKRIPT, PLAN, ZIEL = ROOT / "mikrotest/stimme/SCRIPT.md", ROOT / "mikrotest/stimme/stimmen.json", ROOT / "out/stimmen"
NAME, ORDNER = "Stimmproben", "out/stimmen"
LAUT = -18.0  # LUFS für alle Proben
HEIM = Path(os.environ.get("CLIPS_HOME", Path.home() / "claud-clips-work"))


def passage() -> str:
    text = SKRIPT.read_text(encoding="utf-8")
    return " ".join(sprechfassung(z, pronunciation(text), "de") for z in voice_lines(text))


def sprechen() -> None:
    if funde := script_check.stimmproben_pruefen(SKRIPT, ZIEL, NAME, ORDNER):
        sys.exit("\n".join(f"{a}  {b}: {c}" for a, b, c in funde) + "\nKeine Stimme erzeugt.")
    plan, text, d = json.loads(PLAN.read_text(encoding="utf-8")), passage(), ZIEL / "versuche"
    d.mkdir(parents=True)  # vor dem Modell: auch ein misslungener Lauf zählt
    os.environ.update(HF_HOME=str(HEIM / "hf"), HF_HUB_OFFLINE="1")
    import mlx.core as mx
    from huggingface_hub import snapshot_download
    from mlx_audio.tts.utils import load_model
    messung = {}
    m = load_model(Path(snapshot_download(plan["modell"], revision=plan["stand"])))
    for k, s in plan["stimmen"].items():
        for seed in plan["seeds"]:
            mx.random.seed(seed)
            x = np.concatenate([np.asarray(p.audio, dtype=np.float64) for p in m.generate(text=text, instruct=s["anweisung"], lang_code="german", split_pattern="")])
            sf.write(d / f"{k}_{seed}.wav", np.clip(np.nan_to_num(x), -1, 1), m.sample_rate, subtype="PCM_16")
            messung[f"{k}_{seed}"] = e = messen(d / f"{k}_{seed}.wav", plan, text)
            print(k, seed, json.dumps(e, ensure_ascii=False), flush=True)
            if brauchbar(e):
                break
    speichern(messung)


def melodie(x: np.ndarray, r: int) -> dict:
    """Tonhöhe (Hz, Mitte) und wie stark sie schwankt (Halbtöne). Lebendig ist nicht dasselbe wie gut."""
    n, h = int(0.05 * r), int(0.01 * r)
    i = np.arange(0, len(x) - n, h)
    X = x[i[:, None] + np.arange(n)]
    X = X - X.mean(1, keepdims=True)
    e, w = np.sqrt((X ** 2).mean(1)), np.hanning(n)
    def ak(y): return np.fft.irfft(np.abs(np.fft.rfft(y, 4 * n)) ** 2)[..., :n]
    a, f = ak(X * w), ak(w)
    a = a / (a[:, :1] + 1e-12) / (f / f[0] + 1e-3)
    lo, hi = r // 400, r // 65
    k = lo + a[:, lo:hi].argmax(1)
    v = r / k[(a[np.arange(len(i)), k] > 0.7) & (e > np.percentile(e, 95) * 0.1)]
    if not len(v):
        return {"hz": 0, "melodie": 0.0}
    st = 12 * np.log2(v / np.median(v))
    return {"hz": round(float(np.median(v))), "melodie": round(float(st[np.abs(st) < 11].std()), 2)}


def woerter(t: str) -> list[str]:
    return re.findall(r"\w+", t.lower().replace("3 m", "drei m").replace("3 meter", "drei meter"))


def fehler(soll: str, ist: str) -> list[str]:
    a, b = woerter(soll), woerter(ist)
    return [f"{' '.join(a[i:j]) or '–'} > {' '.join(b[k:l]) or '–'}" for o, i, j, k, l in difflib.SequenceMatcher(None, a, b, False).get_opcodes() if o != "equal"]


def messen(p: Path, plan: dict, soll: str) -> dict:
    x, r = sf.read(p)
    with tempfile.TemporaryDirectory() as t:  # über eine Pipe hört whisper-cli nichts
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ar", "16000", f"{t}/a.wav"], check=True)
        e = subprocess.run(["whisper-cli", "-m", str(HEIM / "whisper/ggml-large-v3-turbo.bin"), "-l", "de", "-np", "-nt", "-f", f"{t}/a.wav"], capture_output=True, text=True, check=True)
    if not e.stdout.strip():
        sys.exit(f"{p.name}: Worterkennung liefert nichts, Prüfung kaputt. Angehalten.")
    m, (lo, hi) = melodie(x, r), plan["stimmen"][p.stem[0]]["hz"]
    return {"sekunden": round(len(x) / r, 1), **m, "lage": lo <= m["hz"] <= hi, "textfehler": fehler(soll, e.stdout), "gehoert": e.stdout.strip()}


def brauchbar(m: dict) -> bool:
    return not m["textfehler"] and m["lage"] and 12 <= m["sekunden"] <= 26


def speichern(messung: dict) -> None:
    (ZIEL / "messung.json").write_text(json.dumps(messung, ensure_ascii=False, indent=1), encoding="utf-8")


def pruefen() -> None:
    plan, soll = json.loads(PLAN.read_text(encoding="utf-8")), passage()
    speichern({p.stem: messen(p, plan, soll) for p in sorted((ZIEL / "versuche").glob("?_*.wav"))})


def wahl(messung: dict, k: str) -> str:
    """Versuch mit dem richtigen Text zuerst, dann passende Stimmlage und übliche Länge, dann die lebhafteste Melodie"""
    return min((n for n in messung if n[0] == k), key=lambda n: (len(messung[n]["textfehler"]), not messung[n]["lage"], not 12 <= messung[n]["sekunden"] <= 26, -messung[n]["melodie"]))


def lufs(p: Path) -> tuple[float, float]:
    t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr.split("Summary:")[1]
    return float(re.search(r"I:\s+(-?[\d.]+)", t)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", t)[1])


def bauen() -> None:
    messung, alle, gewaehlt = json.loads((ZIEL / "messung.json").read_text(encoding="utf-8")), [], {}
    namen = {k: ZIEL / "versuche" / f"{wahl(messung, k)}.wav" for k in sorted({n[0] for n in messung})}
    pegel = {k: lufs(p) for k, p in namen.items()}
    ziel = min([LAUT] + [i - s - 1.0 for i, s in pegel.values()])  # gleich laut, Spitze höchstens -1 dB
    for nr, (k, p) in enumerate(namen.items(), 1):
        x, r = sf.read(p)
        da = np.flatnonzero(np.abs(x) > np.abs(x).max() * 0.01)
        x = x[max(0, da[0] - int(0.05 * r)):da[-1] + int(0.15 * r)] * 10 ** ((ziel - pegel[k][0]) / 20)
        sf.write(ZIEL / f"stimme_{k}.wav", x, r, subtype="PCM_16")
        ton, ruhe = 0.05 * np.sin(2 * np.pi * 880 * np.arange(int(0.12 * r)) / r), np.zeros(int(0.12 * r))
        alle += [ton, ruhe] * nr + [np.zeros(int(0.6 * r)), x, np.zeros(int(1.5 * r))]
        gewaehlt[k] = p.stem
    sf.write(ZIEL / "alle.wav", np.concatenate(alle), r, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ZIEL / "alle.wav"), "-b:a", "192k", str(ZIEL / "alle_stimmen.mp3")], check=True)
    (ZIEL / "alle.wav").unlink()
    (ZIEL / "gewaehlt.json").write_text(json.dumps(gewaehlt, indent=1))
    print(gewaehlt, f"Lautheit {ziel:.1f} LUFS")


def tempo(ein: Path, aus: Path, ziel: float = 230, pause: float = 0.14, worte: int = 0) -> float:
    """kürzt Pausen, dann schneller ohne höhere Stimme, höchstens 1,25-fach. Gibt die Beschleunigung zurück."""
    from tts import squeeze
    x, r = sf.read(ein)
    x = squeeze(x, r, pause)
    f = min(1.25, max(1.0, ziel / ((worte or len(woerter(passage()))) / (len(x) / r) * 60)))
    with tempfile.TemporaryDirectory() as t:
        sf.write(f"{t}/a.wav", x, r, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{t}/a.wav", "-af", f"atempo={f:.4f}", "-ar", str(r), f"{t}/b.wav"], check=True)
        laut, spitze = lufs(Path(f"{t}/b.wav"))
        y, r = sf.read(f"{t}/b.wav")
    sf.write(aus, y * 10 ** (min(-20.5 - laut, -1.0 - spitze) / 20), r, subtype="PCM_16")
    return round(f, 3)


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "tempo":
        sys.exit(print("schneller um", tempo(Path(sys.argv[2]), Path(sys.argv[3]))))
    if sys.argv[2:] == ["g"] and sys.argv[1] != "bauen":
        PLAN, NAME, ORDNER = ROOT / "mikrotest/stimme/stimmen_g.json", "Stimmprobe G", "out/stimmen_g"
        ZIEL = ROOT / ORDNER
        sys.argv.pop()
    if len(sys.argv) != 2 or sys.argv[1] not in ("sprechen", "pruefen", "bauen"):
        sys.exit(__doc__)
    {"sprechen": sprechen, "pruefen": pruefen, "bauen": bauen}[sys.argv[1]]()
