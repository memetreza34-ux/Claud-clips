"""Spricht neue Sätze mit einer entworfenen Stimme (Base-Modell, wie tts.py) und misst, ob es dieselbe Person bleibt. docs/PHASE_14C_STIMMEN.md 10.

usage: <venv>/bin/python scripts/klontest.py    mikrotest/klontest/SCRIPT.md -> out/klontest/{1,2,3}.wav, klontest_F.mp3, messung.json
Spricht nur mit gültiger Zeile „Klontest F erlaubt“ in docs/PRODUCTION_STANDARD.md Abschnitt 0 und nur ein einziges Mal, je Satz höchstens drei Versuche.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

import script_check
import stimmprobe as P
from script_check import ROOT, voice_lines
from tts import QWEN

SKRIPT, ZIEL, REF = ROOT / "mikrotest/klontest/SCRIPT.md", ROOT / "out/klontest", ROOT / "voice-ref/stimme-f.wav"
ANDERE = {"F, andere Aufnahme 2": "F_2", "F, andere Aufnahme 3": "F_3", "A": "A_3", "D": "D_3", "C": "C_3"}


def main() -> None:
    if funde := script_check.stimmproben_pruefen(SKRIPT, ZIEL, "Klontest F", "out/klontest"):
        sys.exit("\n".join(f"{a}  {b}: {c}" for a, b, c in funde) + "\nKeine Stimme erzeugt.")
    ZIEL.mkdir(parents=True)  # vor dem Modell: auch ein misslungener Lauf zählt
    os.environ.update(HF_HOME=str(P.HEIM / "hf"), HF_HUB_OFFLINE="1")
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model
    from mlx_audio.utils import load_audio
    m = load_model(QWEN)
    ton = lambda p: load_audio(str(p), sample_rate=m.sample_rate)
    def person(p):
        v = np.asarray(m.extract_speaker_embedding(ton(p)).astype(mx.float32)).ravel()
        return v / np.linalg.norm(v)
    ref, text, eigen = ton(REF), REF.with_suffix(".txt").read_text(encoding="utf-8").strip(), person(REF)
    out, alle = {"vergleich": {n: round(float(eigen @ person(ROOT / f"out/stimmen/versuche/{k}.wav")), 3) for n, k in ANDERE.items()}}, []
    print(out, flush=True)
    for nr, satz in enumerate(voice_lines(SKRIPT.read_text(encoding="utf-8")), 1):
        for seed in (1, 2, 3):
            mx.random.seed(seed)
            x = np.concatenate([np.asarray(r.audio, dtype=np.float64) for r in m.generate(text=satz, ref_audio=ref, ref_text=text, lang_code="german")])
            roh = ZIEL / f"{nr}_roh_{seed}.wav"
            sf.write(roh, np.clip(np.nan_to_num(x), -1, 1), m.sample_rate, subtype="PCM_16")
            e = P.messen(roh, {"stimmen": {str(nr): {"hz": [110, 210]}}}, satz)
            e["aehnlich"] = round(float(eigen @ person(roh)), 3)
            out[roh.stem] = e
            print(roh.stem, json.dumps(e, ensure_ascii=False), flush=True)
            if not e["textfehler"] and e["lage"]:
                break
        P.tempo(roh, ZIEL / f"{nr}.wav", worte=len(P.woerter(satz)))
        y, r = sf.read(ZIEL / f"{nr}.wav")
        alle += [y, np.zeros(int(0.9 * r))]
    (ZIEL / "messung.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    sf.write(ZIEL / "alle.wav", np.concatenate(alle), r, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ZIEL / "alle.wav"), "-b:a", "192k", str(ZIEL / "klontest_F.mp3")], check=True)
    (ZIEL / "alle.wav").unlink()


if __name__ == "__main__":
    main()
