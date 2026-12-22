"""Local narration: one wav per sentence, joined with short gaps, pauses squeezed.

usage: $CLIPS_HOME/venv-qwen/bin/python scripts/tts.py <SCRIPT.md> <out_dir> [--gap 0.04] [--max-pause 0.10] [--redo 3 7]
The voice follows the "Format:" line of SCRIPT.md. With German/Deutsch in it: the channel voice, Arman's own voice cloned
with Qwen3-TTS (mlx-audio) from voice-ref/meine-stimme.wav + .txt. WITHOUT it: English Kokoro (am_fenrir), no warning.
Stops before any model is loaded unless script_check.py --vor-stimme passes (production lock, facts, Arman's approval of this text).
CLIPS_HOME defaults to ~/claud-clips-work, on the Mac.
Reads the lines under the "## Voice-over" heading of SCRIPT.md.
Writes voice.wav, lines.json (start/end of every line, used to time the shots) and takes.json (what every take was made from).
--redo keeps a take only if its spoken text is unchanged, and stops if language, voice reference, model or settings differ or
takes.json does not belong to these files. A different --seed is allowed: that is how to get another take of one line.
Every silence inside a line is shortened to --max-pause and each line is trimmed to 20 ms of lead-in and tail.
--speed works for Kokoro and Piper only; the installed Qwen3-TTS ignores it (docs/QUALITY_ISSUES.md Q-03).
Years such as 1943 are written out as words first ("neunzehnhundertdreiundvierzig"). --seed keeps a take reproducible;
--engine piper falls back to Piper (models/piper/de_DE-thorsten-high). Kokoro files: models/kokoro/.
"""
import argparse
import hashlib
import json
import os
import sys
from importlib import metadata
from pathlib import Path

import numpy as np
import soundfile as sf

import script_check
from sprechtext import pronunciation, sprechfassung

QWEN = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"


def squeeze(audio: np.ndarray, rate: int, max_pause: float, edge: float = 0.02, floor_db: float = -38.0) -> np.ndarray:
    """shorten every silent run inside the line to max_pause (keeping its two ends), trim the edges to `edge`"""
    hop = int(0.01 * rate)
    n = len(audio) // hop
    rms = np.sqrt(np.mean(audio[: n * hop].reshape(n, hop) ** 2, axis=1))
    quiet = rms < rms.max() * 10 ** (floor_db / 20)
    loud = np.flatnonzero(~quiet)
    if not len(loud):
        return audio
    a, b = max(0, loud[0] * hop - int(edge * rate)), min(len(audio), (loud[-1] + 1) * hop + int(edge * rate))
    keep, i, half = [], loud[0], int(max_pause * rate / 2)
    start = a
    while i <= loud[-1]:
        if quiet[i]:
            j = i
            while j <= loud[-1] and quiet[j]:
                j += 1
            s0, s1 = i * hop, j * hop
            if s1 - s0 > 2 * half:
                keep.append(audio[start:s0 + half])
                start = s1 - half
            i = j
        else:
            i += 1
    keep.append(audio[start:b])
    return np.concatenate(keep)


def kennung(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def einstellungen(args: argparse.Namespace, sprache: str) -> dict:
    """alles außer Text und Seed, was den Klang einer Zeile bestimmt"""
    e = {"sprache": sprache, "max_pause": args.max_pause, "speed": args.speed, "voice": args.voice}
    if sprache == "de" and args.engine == "qwen":
        fehlt = [str(p) for p in (args.ref, args.ref.with_suffix(".txt")) if not p.exists()]
        if fehlt:
            sys.exit(f"Stimmvorlage fehlt: {', '.join(fehlt)}. Keine Stimme erzeugt.")
        stand = Path(os.environ["HF_HOME"]) / "hub" / f"models--{QWEN.replace('/', '--')}" / "refs/main"
        try:
            paket = metadata.version("mlx-audio")
        except metadata.PackageNotFoundError:
            paket = None
        return {**e, "modell": QWEN, "stand": stand.read_text().strip() if stand.exists() else None, "mlx_audio": paket,
                "vorlage": kennung(args.ref), "vorlage_text": kennung(args.ref.with_suffix(".txt"))}
    return {**e, "modell": "piper" if sprache == "de" else "kokoro"}


def alte_takes(out: Path, jetzt: dict, redo: list[int], zeilen: int) -> tuple[dict[int, tuple[str, np.ndarray]], int]:
    """Aufnahmen, die weiterverwendet werden dürfen: Zeile -> (gesprochener Text, Ton). Hält an, statt Unpassendes zu mischen."""
    ganz = "Bitte ohne --redo ganz neu sprechen. Keine Stimme erzeugt."
    if not all(0 <= i < zeilen for i in redo):
        sys.exit(f"--redo: Es gibt nur die Zeilen 0 bis {zeilen - 1}. Keine Stimme erzeugt.")
    try:
        t = json.loads((out / "takes.json").read_text(encoding="utf-8"))
        passt = t["dateien"] == [kennung(out / "voice.wav"), kennung(out / "lines.json")]
        lines = json.loads((out / "lines.json").read_text(encoding="utf-8"))
        gesagt, damals = t["gesprochen"], t["einstellungen"]
        passt = passt and len(gesagt) == len(lines)
    except (OSError, ValueError, KeyError, TypeError):
        passt = False
    if not passt:
        sys.exit(f"--redo: Herkunft der alten Aufnahme unbekannt (takes.json fehlt oder gehört nicht zu voice.wav und lines.json). {ganz}")
    anders = sorted(k for k in jetzt.keys() | damals.keys() if jetzt.get(k) != damals.get(k))
    if anders:
        sys.exit(f"--redo: alte Aufnahme entstand mit anderen Einstellungen ({', '.join(anders)}). {ganz}")
    prev, rate = sf.read(out / "voice.wav", dtype="float32")
    return {m["id"]: (g, prev[round(m["start"] * rate):round(m["end"] * rate)]) for m, g in zip(lines, gesagt)}, rate


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("script", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--voice", default=None)
    ap.add_argument("--speed", type=float, default=None)
    ap.add_argument("--gap", type=float, default=0.04)
    ap.add_argument("--max-pause", type=float, default=0.10)
    ap.add_argument("--engine", choices=["qwen", "piper"], default="qwen", help="German only")
    ap.add_argument("--ref", type=Path, default=Path("voice-ref/meine-stimme.wav"))
    ap.add_argument("--seed", type=int, default=2)
    ap.add_argument("--redo", type=int, nargs="+", help="only regenerate these line ids, keep the rest of voice.wav")
    args = ap.parse_args()
    funde, text = script_check.datei_pruefen(args.script, streng=True)
    offen = [f"FAIL  {b}: {m}" for s, b, m in funde if s == script_check.FAIL]
    if offen:
        sys.exit("\n".join(offen) + "\nKeine Stimme erzeugt.")
    lines, say, sprache = script_check.voice_lines(text), pronunciation(text), script_check.language(text)
    gesprochen, german = [sprechfassung(l, say, sprache) for l in lines], sprache == "de"
    # model and venv live on the internal SSD: loading 2 GB from the USB T7 stalls for minutes
    os.environ.setdefault("HF_HOME", str(Path(os.environ.get("CLIPS_HOME", Path.home() / "claud-clips-work")) / "hf"))
    jetzt = einstellungen(args, sprache)
    old, rate = alte_takes(args.out, jetzt, args.redo, len(lines)) if args.redo else ({}, 24000)
    if german and args.engine == "qwen":
        import mlx.core as mx
        from mlx_audio.tts.utils import load_model
        from mlx_audio.utils import load_audio
        qwen = load_model(QWEN)
        ref_text = args.ref.with_suffix(".txt").read_text(encoding="utf-8").strip()
        ref_audio = load_audio(str(args.ref), sample_rate=qwen.sample_rate)  # read once; the model caches its codes

        def speak(text: str) -> tuple[np.ndarray, int]:
            mx.random.seed(args.seed)
            parts = list(qwen.generate(text=text, ref_audio=ref_audio, ref_text=ref_text,
                                       lang_code="german", speed=args.speed or 1.15))
            return np.concatenate([np.array(r.audio) for r in parts]).astype(np.float32), parts[0].sample_rate
    elif german:
        from piper import PiperVoice, SynthesisConfig
        voice = PiperVoice.load(f"models/piper/{args.voice or 'de_DE-thorsten-high'}.onnx")
        config = SynthesisConfig(length_scale=1 / (args.speed or 1.15))

        def speak(text: str) -> tuple[np.ndarray, int]:
            parts = list(voice.synthesize(text, syn_config=config))
            return np.concatenate([c.audio_float_array for c in parts]), parts[0].sample_rate
    else:
        from kokoro_onnx import Kokoro
        kokoro = Kokoro("models/kokoro/kokoro-v1.0.onnx", "models/kokoro/voices-v1.0.bin")

        def speak(text: str) -> tuple[np.ndarray, int]:
            return kokoro.create(text, voice=args.voice or "am_fenrir", speed=args.speed or 1.25, lang="en-us")
    args.out.mkdir(parents=True, exist_ok=True)

    chunks, meta, t = [], [], 0.0
    for i, (line, laut) in enumerate(zip(lines, gesprochen)):
        if args.redo and i not in args.redo and old.get(i, (None,))[0] == laut:
            audio = old[i][1]
        else:
            audio, rate = speak(laut)
            audio = squeeze(audio, rate, args.max_pause)
        dur = len(audio) / rate
        meta.append({"id": i, "text": line, "start": round(t, 3), "end": round(t + dur, 3)})
        chunks += [audio, np.zeros(int(args.gap * rate), dtype=audio.dtype)]
        t += dur + args.gap
        print(f"{i:2d} {dur:5.2f}s  {line[:70]}", flush=True)

    sf.write(args.out / "voice.wav", np.concatenate(chunks), rate)
    (args.out / "lines.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    dateien = [kennung(args.out / "voice.wav"), kennung(args.out / "lines.json")]
    (args.out / "takes.json").write_text(json.dumps({"dateien": dateien, "einstellungen": jetzt, "gesprochen": gesprochen}, indent=1, ensure_ascii=False), encoding="utf-8")
    words = sum(len(m["text"].split()) for m in meta)
    print(f"total {t:.1f}s, {words} words, {words / t:.2f} words/s")


if __name__ == "__main__":
    main()
