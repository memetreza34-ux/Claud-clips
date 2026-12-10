"""The whole clip in three commands. Claude writes only SCRIPT.md and shots.json; everything else runs here, locally.

usage:
  python3 scripts/make_clip.py <name> new --title "..."   # scaffold (scripts/new_short.py), then write SCRIPT.md
  python3 scripts/make_clip.py <name> voice               # script check, voice (cloned), word timings, shots.json rows
  python3 scripts/make_clip.py <name> sheet               # pre-flight + one still per shot -> out/<name>_test/sheet.jpg
  python3 scripts/make_clip.py <name> final               # sound mix + full render + QA -> out/<name>/<name>_final.mp4
Between voice and sheet: fill projects/<name>/shots.json from src/sets/LIBRARY.md. Between sheet and final: look at the
sheet, fix shots.json, run sheet again. Every step prints its time.
"""
from __future__ import annotations
import json
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = Path(os.environ.get("CLIPS_HOME", Path.home() / "claud-clips-work"))
QPY = str(HOME / "venv-qwen/bin/python")


def run(*cmd: str, ok_fail: bool = False) -> None:
    t = time.time()
    print("\n$ " + " ".join(cmd), flush=True)
    r = subprocess.run(cmd, cwd=ROOT, env={**os.environ, "WITH_PUBLIC": "1"})
    print(f"  ({time.time() - t:.0f} s)", flush=True)
    if r.returncode and not ok_fail:
        sys.exit(f"stopped: {cmd[1] if len(cmd) > 1 else cmd[0]} failed")


def shot_frames(name: str) -> list[int]:
    proj = ROOT / "projects" / name
    lines = json.loads((proj / "voice/lines.json").read_text())
    plan = json.loads((proj / "shots.json").read_text())["shots"]
    starts = [0 if i == 0 else round(lines[s["lines"][0]]["start"] * 30) for i, s in enumerate(plan)]
    ends = starts[1:] + [round(lines[-1]["end"] * 30)]
    return [int(a + (b - a) * 0.65) for a, b in zip(starts, ends)]


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    name, step, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    proj = ROOT / "projects" / name
    t0 = time.time()
    if step == "new":
        run("python3", "scripts/new_short.py", name, *rest)
    elif step == "voice":
        run("python3", "scripts/script_check.py", str(proj), ok_fail=True)
        run(QPY, "scripts/tts.py", str(proj / "SCRIPT.md"), str(proj / "voice"))
        run("python3", "scripts/words.py", str(proj / "voice"))
        run("python3", "scripts/new_short.py", name, "--shots")
        for l in json.loads((proj / "voice/lines.json").read_text()):
            print(f"  {l['id']:>2}  {l['start']:5.1f}-{l['end']:5.1f}  {l['text']}")
    elif step == "sheet":
        comp = json.loads((proj / "short.json").read_text())["comp"]
        out = ROOT / "out" / f"{name}_test"
        out.mkdir(parents=True, exist_ok=True)
        for f in out.glob("sheet_*.jpg"):
            f.unlink()
        run("python3", "scripts/code_check.py", name, ok_fail=True)
        frames = shot_frames(name)
        run("node", "scripts/stills.mjs", comp, str(out / "sheet_"), ",".join(map(str, frames)), "0.3")
        lst = out / "sheet.txt"
        lst.write_text("".join(f"file '{out}/sheet_{f}.jpg'\n" for f in frames))
        cols = min(7, len(frames))
        run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
            "-vf", f"scale=240:-1,tile={cols}x{(len(frames) + cols - 1) // cols}", "-frames:v", "1", str(out / "sheet.jpg"))
        print(f"  sheet: {out / 'sheet.jpg'}  (shots in order, frames {frames})")
    elif step == "final":
        run(QPY, "scripts/mix_audio.py", name)
        run("python3", "scripts/render_short.py", "final", "--short", name)
    else:
        sys.exit(__doc__)
    print(f"\n{step}: {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
