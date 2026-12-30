"""Stimme lokal erzeugen: eine Aufnahme je Sprechgruppe, dazu Pausen. Danach immer scripts/words.py, erst das übernimmt die Aufnahme.

usage: <venv>/bin/python scripts/tts.py projects/<name>/SCRIPT.md projects/<name>/voice [--redo [Zeile ...]] [--seed N]
  (ohne --redo)  alles neu sprechen
  --redo         nur sprechen, was sich geändert hat. Wurden nur Pausen geändert, wird gar nicht gesprochen und kein Modell geladen
  --redo 4 7     dazu die Gruppen mit diesen Zeilen (Nummern wie in lines.json, ab 0), etwa mit anderem --seed
  --tempo 230    Wörter je Minute ohne geplante Pausen, nur Qwen. 0 = wie gesprochen. Mit --redo ohne Modell änderbar
  --variante     A, B oder C für den Hörvergleich (docs/STIMME.md), nie in einen Produktionsordner
Gruppen und Pausen: Tabelle „## Sprachregie“ in SCRIPT.md (scripts/sprachplan.py). Ohne Tabelle: jede Zeile einzeln, Pausen höchstens 0,10 s.
Deutsch: Stimme F mit Qwen3-TTS (oder --engine piper). Englisch: Kokoro, nur wenn „Format:“ ausdrücklich Englisch nennt.
Schreibt voice/neu/{voice.wav, roh.wav, takes.json}. roh.wav = Sprache ungekürzt und im Tempo des Modells, damit sich Pausen und Tempo später ohne Modell ändern lassen.
Hält an, solange scripts/script_check.py --vor-stimme nicht besteht (Freigabe, Produktionssperre).
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from importlib import metadata
from pathlib import Path

import numpy as np
import soundfile as sf

import aufnahme
import script_check
import sprachplan
from aufnahme import kennung
from sprachplan import INNEN
from sprechtext import pronunciation, sprechfassung

QWEN = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit"
RAND = 0.02  # Sekunden Stille, die an jedem Ende einer Gruppe bleiben
ABSTAND = 0.04  # eingefügte Stille ohne geplante Pause
KEINE = "Keine Stimme erzeugt."
TEMPO, HOECHSTENS = 230, 1.25  # Wörter je Minute und stärkste Beschleunigung, so hat Arman Stimme F gewählt (PHASE_14C_STIMMEN 9)
SPRUNG = 4.0  # Halbtöne. Im Klontest waren es bis 4, das fand Arman gut


def squeeze(audio: np.ndarray, rate: int, max_pause: float, edge: float = RAND, floor_db: float = -38.0) -> np.ndarray:
    """shorten every silent run inside the line to max_pause (keeping its two ends), trim the edges to `edge`"""
    hop = int(0.01 * rate)
    n = len(audio) // hop
    if not n:
        return audio
    rms = np.sqrt(np.mean(audio[: n * hop].reshape(n, hop).astype(np.float64) ** 2, axis=1))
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


def spruenge(hz: list[int]) -> list[tuple[int, float]]:
    """(Gruppe ab 0, Halbtöne) für jede Gruppe, deren Tonhöhe weit neben der Mitte der Aufnahme liegt: Sie kann wie eine andere Person klingen."""
    da = [h for h in hz if h]
    return [(i, round(s, 1)) for i, h in enumerate(hz) if h and abs(s := 12 * float(np.log2(h / np.median(da)))) > SPRUNG]


def faktor(roh: list[np.ndarray], worte: list[int], rate: int, ziel: float) -> float:
    """eine Beschleunigung für die ganze Aufnahme, damit langsame und schnelle Stellen verschieden bleiben. Lange Pausen zählen nicht mit."""
    sek = sum(len(squeeze(a, rate, INNEN)) for a in roh) / rate
    return min(HOECHSTENS, max(1.0, ziel * sek / 60 / sum(worte))) if ziel else 1.0


def schneller(audio: np.ndarray, rate: int, f: float) -> np.ndarray:
    """schneller, ohne dass die Stimme höher wird"""
    if f == 1:
        return audio
    with tempfile.TemporaryDirectory() as t:
        sf.write(f"{t}/a.wav", audio, rate, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-v", "error", "-i", f"{t}/a.wav", "-af", f"atempo={f:.4f}", "-ar", str(rate), "-c:a", "pcm_s16le", f"{t}/b.wav"], check=True)
        return sf.read(f"{t}/b.wav", dtype="int16")[0]


def als_16bit(audio) -> np.ndarray:
    """Modellausgabe als 16-Bit-Werte. Ab hier wird nur noch geschnitten, so bleibt Wiederverwendetes bitgleich."""
    return np.round(np.clip(np.nan_to_num(np.asarray(audio, dtype=np.float64)), -1, 1) * 32767).astype(np.int16)


def mangel(audio: np.ndarray, rate: int, woerter: int) -> str:
    """offensichtlich misslungene Aufnahme. Ob sie gut klingt, hört nur ein Mensch."""
    n = len(audio) // (hop := int(0.01 * rate))
    laut = np.abs(audio[: n * hop].astype(np.float64)).reshape(n, hop).max(axis=1) > 100 if n else np.zeros(0)  # 100 = -50 dBFS
    if not laut.any():
        return "ist stumm"
    return f"ist mit {laut.sum() / 100:.2f} s zu kurz für {woerter} Wörter" if laut.sum() / 100 < 0.05 * woerter else ""


def zusammensetzen(roh: list[np.ndarray], plan: list[dict], rate: int) -> tuple[np.ndarray, list[tuple[float, float]]]:
    """Pausen anwenden und aneinanderhängen: (Ton, Beginn und Ende je Gruppe in Sekunden)"""
    stuecke, zeiten, t = [], [], 0.0
    for audio, g in zip(roh, plan):
        audio = squeeze(audio, rate, 1e6 if g["innen"] is None else g["innen"])
        pause = ABSTAND if g["danach"] is None else max(0.0, g["danach"] - 2 * RAND)
        stuecke += [audio, np.zeros(int(pause * rate), dtype=audio.dtype)]
        zeiten.append((round(t, 3), round(t + len(audio) / rate, 3)))
        t += len(audio) / rate + pause
    return np.concatenate(stuecke), zeiten


def einstellungen(args: argparse.Namespace, sprache: str) -> dict:
    """alles außer Text und Seed, was den Klang einer Gruppe bestimmt. Pausen gehören nicht dazu, sie entstehen danach."""
    if sprache == "de" and args.engine == "qwen":
        if args.speed or args.voice:
            sys.exit(f"{'--speed' if args.speed else '--voice'}: Qwen hat dafür keine Wirkung (Q-03). Für das Tempo gibt es --tempo. {KEINE}")
        fehlt = [str(p) for p in (args.ref, args.ref.with_suffix(".txt")) if not p.exists()]
        if fehlt:
            sys.exit(f"Stimmvorlage fehlt: {', '.join(fehlt)}. {KEINE}")
        stand = Path(os.environ["HF_HOME"]) / "hub" / f"models--{QWEN.replace('/', '--')}" / "refs/main"
        try:
            paket = metadata.version("mlx-audio")
        except metadata.PackageNotFoundError:
            paket = None
        return {"sprache": sprache, "modell": QWEN, "stand": stand.read_text().strip() if stand.exists() else None, "mlx_audio": paket,
                "vorlage": kennung(args.ref), "vorlage_text": kennung(args.ref.with_suffix(".txt"))}
    piper = sprache == "de"
    return {"sprache": sprache, "modell": "piper" if piper else "kokoro", "voice": args.voice or ("de_DE-thorsten-high" if piper else "am_fenrir"),
            "tempo": args.speed or (1.15 if piper else 1.25)}


def alte_takes(out: Path, jetzt: dict) -> tuple[dict[str, list[tuple[np.ndarray, int]]], int]:
    """gesprochener Text -> Rohaufnahmen mit Seed, der Reihe nach. Hält an, statt Unpassendes zu mischen."""
    ganz = f"Bitte ohne --redo ganz neu sprechen. {KEINE}"
    d = out / "neu" if (out / "neu").exists() else out  # eine noch nicht übernommene Aufnahme ist die neuere
    if aufnahme.siegel(d, ("voice.wav", "roh.wav")):
        sys.exit(f"--redo: Herkunft der alten Aufnahme unbekannt (takes.json fehlt oder gehört nicht zu voice.wav und roh.wav in {d}). {ganz}")
    t = aufnahme.takes(d)
    anders = sorted(k for k in jetzt.keys() | t["einstellungen"].keys() if jetzt.get(k) != t["einstellungen"].get(k))
    if anders:
        sys.exit(f"--redo: alte Aufnahme entstand mit anderen Einstellungen ({', '.join(anders)}). {ganz}")
    prev, rate = sf.read(d / "roh.wav", dtype="int16")
    da: dict[str, list[tuple[np.ndarray, int]]] = {}
    for g in t["gruppen"]:
        da.setdefault(" ".join(g["gesprochen"]), []).append((prev[slice(*g["roh"])], g["seed"]))
    return da, rate


def wiederverwenden(texte: list[str], da: dict[str, list[tuple[np.ndarray, int]]]) -> list[tuple[np.ndarray, int] | None]:
    """Zuordnung über den Text, nicht über die Nummer: Eine neue Zeile vorne lässt den Rest unberührt. Kommt derselbe Text jetzt
    anders oft vor als früher und klangen die alten Fassungen verschieden, ist unklar, welche wohin gehört: dann neu sprechen."""
    out, gezaehlt = [], {}
    for x in texte:
        alt, k = da.get(x, []), gezaehlt.get(x, 0)
        gezaehlt[x] = k + 1
        if len(alt) == texte.count(x):
            out.append(alt[k])
        else:
            out.append(alt[0] if alt and all(np.array_equal(alt[0][0], b[0]) for b in alt) else None)
    return out


def sprecher(args: argparse.Namespace, jetzt: dict):
    """lädt das Modell; Ergebnis: Funktion Text -> (Ton, Abtastrate)"""
    if jetzt["modell"] == QWEN:
        import mlx.core as mx
        from mlx_audio.tts.utils import load_model
        from mlx_audio.utils import load_audio
        qwen = load_model(QWEN)
        ref_text = args.ref.with_suffix(".txt").read_text(encoding="utf-8").strip()
        ref_audio = load_audio(str(args.ref), sample_rate=qwen.sample_rate)  # read once; the model caches its codes

        def speak(text: str) -> tuple[np.ndarray, int]:
            mx.random.seed(args.seed)
            parts = list(qwen.generate(text=text, ref_audio=ref_audio, ref_text=ref_text, lang_code="german"))
            return np.concatenate([np.array(r.audio) for r in parts]), parts[0].sample_rate
    elif jetzt["modell"] == "piper":
        from piper import PiperVoice, SynthesisConfig
        voice = PiperVoice.load(f"models/piper/{jetzt['voice']}.onnx")
        config = SynthesisConfig(length_scale=1 / jetzt["tempo"])

        def speak(text: str) -> tuple[np.ndarray, int]:
            parts = list(voice.synthesize(text, syn_config=config))
            return np.concatenate([c.audio_float_array for c in parts]), parts[0].sample_rate
    else:
        from kokoro_onnx import Kokoro
        kokoro = Kokoro("models/kokoro/kokoro-v1.0.onnx", "models/kokoro/voices-v1.0.bin")

        def speak(text: str) -> tuple[np.ndarray, int]:
            return kokoro.create(text, voice=jetzt["voice"], speed=jetzt["tempo"], lang="en-us")
    return speak


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--voice", default=None, help="nur Piper und Kokoro")
    ap.add_argument("--speed", type=float, default=None, help="nur Piper und Kokoro; Qwen kann das nicht")
    ap.add_argument("--engine", choices=["qwen", "piper"], default="qwen", help="nur Deutsch")
    ap.add_argument("--ref", type=Path, default=script_check.ROOT / "voice-ref/stimme-f.wav")
    ap.add_argument("--tempo", type=float, default=None, help=f"nur Qwen, Standard {TEMPO}, 0 = aus")
    ap.add_argument("--seed", type=int, default=2)
    ap.add_argument("--redo", type=int, nargs="*")
    ap.add_argument("--variante", choices=["A", "B", "C"])
    args = ap.parse_args()
    funde, text = script_check.hoerprobe_pruefen(args.script, args.out, args.variante, args.redo is None) if args.variante else script_check.datei_pruefen(args.script, True, args.out)
    offen = [f"FAIL  {b}: {m}" for s, b, m in funde if s == script_check.FAIL]
    if offen:
        sys.exit("\n".join(offen) + f"\n{KEINE}")
    lines, say = script_check.voice_lines(text), pronunciation(text)
    sprache, fehler = script_check.sprachwahl(text)
    plan, planfehler, _ = sprachplan.lesen(text, lines)
    if fehler or planfehler:
        sys.exit("; ".join([fehler] * bool(fehler) + planfehler) + f". {KEINE}")
    if args.tempo is not None and (args.engine != "qwen" or sprache != "de" or not (args.tempo == 0 or 120 <= args.tempo <= 260)):
        sys.exit(f"--tempo: nur mit Qwen, 0 oder 120 bis 260 Wörter je Minute. {KEINE}")
    if args.variante:
        if "voice" in args.out.resolve().parts:
            sys.exit(f"--variante ist nur für den Hörvergleich, Ziel darf kein Ordner voice sein. {KEINE}")
        if args.variante != "A" and all(len(g["zeilen"]) == 1 for g in plan):
            sys.exit(f"--variante {args.variante} braucht eine Sprachregie mit mindestens einer Gruppe aus mehreren Zeilen. {KEINE}")
        plan = {"A": sprachplan.einzeln(len(lines)), "B": [{**g, "innen": sprachplan.BISHER, "danach": None} for g in plan], "C": plan}[args.variante]
    if args.redo and not all(0 <= i < len(lines) for i in args.redo):
        sys.exit(f"--redo: Es gibt nur die Zeilen 0 bis {len(lines) - 1}. {KEINE}")
    # model and venv live on the internal SSD: loading 2 GB from the USB T7 stalls for minutes
    os.environ.setdefault("HF_HOME", str(Path(os.environ.get("CLIPS_HOME", Path.home() / "claud-clips-work")) / "hf"))
    jetzt = einstellungen(args, sprache)
    gesprochen = [[sprechfassung(lines[i], say, sprache) for i in g["zeilen"]] for g in plan]
    texte = [" ".join(g) for g in gesprochen]
    da, rate = alte_takes(args.out, jetzt) if args.redo is not None else ({}, 0)
    roh = [None if set(g["zeilen"]) & set(args.redo or []) else x for g, x in zip(plan, wiederverwenden(texte, da))]

    if None in roh:
        if args.variante:
            if args.redo is not None:
                sys.exit(f"--variante mit --redo darf nichts neu sprechen, hier fehlt aber eine passende Aufnahme. {KEINE}")
            args.out.mkdir(parents=True)  # vor dem Modell: Auch ein misslungener Lauf zählt, ein zweiter hält an
        speak = sprecher(args, jetzt)
        for i, x in enumerate(texte):
            if roh[i] is None:
                audio, r = speak(x)
                if rate and r != rate:
                    sys.exit(f"Abtastrate {r} statt {rate}, passt nicht zu den übrigen Gruppen. Nichts geschrieben.")
                rate, audio = r, als_16bit(audio)
                if m := mangel(audio, rate, len(x.split())):
                    sys.exit(f"Gruppe {i + 1} („{x[:50]}“) {m}. Nichts geschrieben, die bisherige Aufnahme bleibt. Anderen --seed versuchen.")
                roh[i] = (audio, args.seed)
                print(f"gesprochen: Gruppe {i + 1}, {len(audio) / rate:.2f} s  {x[:70]}", flush=True)
    ziel = (TEMPO if args.tempo is None and not args.variante else args.tempo or 0) if jetzt["modell"] == QWEN else 0
    worte = [len(x.split()) for x in texte]
    f = faktor([a for a, _ in roh], worte, rate, ziel)
    ton, zeiten = zusammensetzen([schneller(a, rate, f) for a, _ in roh], plan, rate)
    hz = [melodie(a / 32768, rate)["hz"] if w >= 4 else 0 for (a, _), w in zip(roh, worte)]  # ein, zwei Wörter sagen nichts über die Tonlage

    # erst vollständig daneben schreiben, dann umbenennen: Ein Abbruch lässt keine halbe Aufnahme zurück
    tmp, neu = args.out / "neu.tmp", args.out / "neu"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True)
    sf.write(tmp / "voice.wav", ton, rate, subtype="PCM_16")
    sf.write(tmp / "roh.wav", np.concatenate([a for a, _ in roh]), rate, subtype="PCM_16")
    gruppen, pos = [], 0
    for g, laut, (audio, seed), (a, b), h in zip(plan, gesprochen, roh, zeiten, hz):
        gruppen.append({"zeilen": g["zeilen"], "geschrieben": [lines[i] for i in g["zeilen"]], "gesprochen": laut, "innen": g["innen"], "danach": g["danach"],
                        "seed": seed, "hz": h, "start": a, "ende": b, "roh": [pos, pos + len(audio)]})
        pos += len(audio)
    (tmp / "takes.json").write_text(json.dumps({
        "fassung": aufnahme.FASSUNG, "dateien": {f: kennung(tmp / f) for f in ("voice.wav", "roh.wav")}, "einstellungen": jetzt,
        "tempo": {"ziel": ziel, "faktor": round(f, 4)}, "aussprache": say, "gruppen": gruppen}, indent=1, ensure_ascii=False), encoding="utf-8")
    shutil.rmtree(neu, ignore_errors=True)
    tmp.rename(neu)
    n = sum(len(l.split()) for l in lines)
    print(f"{len(plan)} Gruppen, {zeiten[-1][1]:.1f} s, {n} Wörter, {n / zeiten[-1][1]:.2f} Wörter/s -> {neu}")
    if ziel:
        print(f"Tempo: {f:.2f}-fach" + (f", mehr als {HOECHSTENS} wäre hörbar verzerrt, Ziel {ziel:.0f} Wörter/min nicht erreicht" if f == HOECHSTENS else ""))
    for i, s in spruenge(hz):
        print(f"WARN  Gruppe {i + 1} liegt {abs(s)} Halbtöne {'höher' if s > 0 else 'tiefer'} als der Rest, kann wie eine andere Person klingen. Anhören, sonst: --redo {plan[i]['zeilen'][0]} --seed {args.seed + 1}")
    hinweise = sorted({k for g in plan for k in g["hinweise"]})
    if hinweise:
        print(f"nur Hinweis, nicht an die Stimme übergeben: {', '.join(hinweise)}")
    print("noch nicht übernommen, weiter mit: " + (f"anhören in {neu}" if args.variante else f"python3 scripts/words.py {args.out}"))


if __name__ == "__main__":
    main()
