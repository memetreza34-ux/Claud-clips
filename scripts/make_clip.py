"""The whole clip in three commands. Claude writes only SCRIPT.md and shots.json; everything else runs here, locally.

usage:
  python3 scripts/make_clip.py <name> new --title "..."   # scaffold (scripts/new_short.py), then fill SCRIPT.md (docs/SKRIPT_HANDBUCH.md)
  python3 scripts/make_clip.py <name> voice               # script check, voice (cloned), word timings, shots.json rows
                                                          # [--redo [line ...]] [--seed N]: only what changed (scripts/tts.py)
  python3 scripts/make_clip.py <name> sheet               # pre-flight + one still per shot -> out/<name>_test/sheet.jpg
  python3 scripts/make_clip.py <name> look                # Blender still per shot + look check vs. Ricks Clips
                                                          # -> out/<name>_look/look.jpg (reference frame left)
  python3 scripts/make_clip.py <name> final               # sound mix + full render + QA -> out/<name>/<name>_final.mp4
                                                          # [--draft] half size, [--als v2] other version name
  python3 scripts/make_clip.py <name> final --blender     # same, but every shot whose place has a Blender twin
                                                          # (scripts/blender/sets/<place>.py) is rendered in Blender
                                                          # [--scale 50] [--samples 32] [--fast]; about 6-10 s per frame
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
    """one frame at 65 % of every shot, from the shots the film really uses"""
    p = subprocess.run(["node", "scripts/export_shots.mjs", name], cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        sys.exit(p.stderr.strip() or "export_shots.mjs failed")
    return [int(s["a"] + (s["b"] - s["a"]) * 0.65) for s in json.loads(p.stdout)["shots"]]


def opt(rest: list[str], key: str, default: str) -> str:
    return rest[rest.index(key) + 1] if key in rest else default


def export_comp(name: str, proj: Path) -> str:
    """the clip's Blender export composition (src/lib/BlenderExport.tsx); written and registered if missing"""
    comp = json.loads((proj / "short.json").read_text())["comp"]
    exp = comp[: -len("Short")] + "Export" if comp.endswith("Short") else comp + "Export"
    f = ROOT / "src/videos" / name / "Export.tsx"
    if not f.exists():
        f.write_text(f'''// Blender export of the {name} clip (see src/lib/BlenderExport.tsx, scripts/blender/README.md). Input prop `only`: shot ids.
import React from "react";
import plan from "../../../projects/{name}/shots.json";
import {{ BlenderExport }} from "../../lib/BlenderExport";
import {{ PSHOTS }} from "./shots";
import {{ SETS }} from "./sets";

const PLACES = plan.shots.map((s) => s.place);
export const {exp}: React.FC<{{ only?: number[] }}> = ({{ only = [1] }}) => (
  <BlenderExport shots={{PSHOTS}} sets={{SETS}} places={{PLACES}} only={{only}} />
);
''')
    root = ROOT / "src/Root.tsx"
    r = root.read_text()
    if f'id="{exp}"' not in r:
        imp = f'import {{ {exp} }} from "./videos/{name}/Export";\n'
        line = next(l for l in r.splitlines() if f'id="{comp}"' in l)
        r = r.replace(line, line + f'\n    <Composition id="{exp}" component={{{exp}}} durationInFrames={{1}} fps={{30}} width={{16}} height={{16}} defaultProps={{{{ only: [1] }}}} />')
        i = r.index("\n", r.rindex("\nimport ")) + 1
        root.write_text(r[:i] + imp + r[i:])
    return exp


def blender_final(name: str, proj: Path, rest: list[str]) -> None:
    """final render with Blender plates: export -> Blender (scripts/blender/render.py) -> mix -> render with plates"""
    plan = json.loads((proj / "shots.json").read_text())["shots"]
    twins = {p.stem for p in (ROOT / "scripts/blender/sets").glob("*.py")}
    ids = [i + 1 for i, s in enumerate(plan) if s["place"] in twins]
    if not ids:
        sys.exit("no shot of this clip has a Blender twin (scripts/blender/sets/<place>.py)")
    exp = export_comp(name, proj)
    edir, pdir = ROOT / "out" / f"{name}_blender/export", ROOT / "public/blender" / name
    run("node", "scripts/blender/export.mjs", exp, str(edir), ",".join(map(str, ids)))
    extra = ["--extra", f"{name}_extra"] if f"{name}_extra" in twins else []
    fast = ["--fast"] if "--fast" in rest else []
    t = time.time()
    run("blender", "-b", "-P", "scripts/blender/render.py", "--", str(edir), str(pdir), "--skip-existing",
        "--scale", opt(rest, "--scale", "50"), "--samples", opt(rest, "--samples", "32"), *fast, *extra)
    n = len(list(pdir.glob("*.jpg")))
    print(f"  blender: {n} frames in {time.time() - t:.0f} s ({(time.time() - t) / max(1, n):.1f} s per frame)")
    run(QPY, "scripts/mix_audio.py", name)
    plates = json.dumps({"plates": {str(i): f"blender/{name}" for i in ids}})
    cmd = ["python3", "scripts/render_short.py", "final", "--short", name, "--no-repair", "--props", plates]
    # the first Chrome start right after Blender sometimes times out loading the furniture kit (seen 2026-12-11): retry once
    if subprocess.run(cmd, cwd=ROOT, env={**os.environ, "WITH_PUBLIC": "1"}).returncode:
        print("  render failed, trying once more", flush=True)
        run(*cmd)


def blender_look(name: str, proj: Path, rest: list[str]) -> None:
    """one Blender still per shot, measured against the reference (scripts/look_check.py) before any long render"""
    plan = json.loads((proj / "shots.json").read_text())["shots"]
    twins = {p.stem for p in (ROOT / "scripts/blender/sets").glob("*.py")}
    ids = [i + 1 for i, s in enumerate(plan) if s["place"] in twins]
    if not ids:
        sys.exit("no shot of this clip has a Blender twin (scripts/blender/sets/<place>.py)")
    exp = export_comp(name, proj)
    edir, odir = ROOT / "out" / f"{name}_blender/export", ROOT / "out" / f"{name}_look"
    for f in odir.glob("*.jpg"):
        f.unlink()
    run("node", "scripts/blender/export.mjs", exp, str(edir), ",".join(map(str, ids)))
    frames = shot_frames(name)
    pick = [frames[i - 1] for i in ids]
    extra = ["--extra", f"{name}_extra"] if f"{name}_extra" in twins else []
    run("blender", "-b", "-P", "scripts/blender/render.py", "--", str(edir), str(odir), "--frames", ",".join(map(str, pick)),
        "--scale", opt(rest, "--scale", "50"), "--samples", opt(rest, "--samples", "32"), *extra)
    bad = 0
    for i, f in zip(ids, pick):
        print(f"\nshot {i} ({plan[i - 1]['place']}, {plan[i - 1].get('light', 'warm')}):", flush=True)
        bad += subprocess.run(["python3", "scripts/look_check.py", str(odir / f"{f}.jpg"), "--light",
                               plan[i - 1].get("light", "warm")], cwd=ROOT).returncode
    ref = ROOT / "vendor/claude-animated-shorts/references/frames/short10_0060.jpg"
    imgs = [ref] + [odir / f"{f}.jpg" for f in pick]
    ins = sum((["-i", str(p)] for p in imgs), [])
    fc = "".join(f"[{k}]scale=240:427[v{k}];" for k in range(len(imgs))) + "".join(f"[v{k}]" for k in range(len(imgs)))
    run("ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc + f"hstack={len(imgs)}", str(odir / "look.jpg"))
    print(f"\n  look: {odir / 'look.jpg'} (left: reference), {len(ids) - bad} of {len(ids)} shots inside the reference range")


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    name, step, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    proj = ROOT / "projects" / name
    t0 = time.time()
    if step == "new":
        run("python3", "scripts/new_short.py", name, *rest)
    elif step == "voice":
        run("python3", "scripts/script_check.py", str(proj), "--vor-stimme")  # stops here: no voice for an unapproved or broken script
        run(QPY, "scripts/tts.py", str(proj / "SCRIPT.md"), str(proj / "voice"), *rest)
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
        if (entry := ROOT / "src/videos" / name / "index.tsx").exists():
            os.environ["ENTRY"] = str(entry)
        run("node", "scripts/stills.mjs", comp, str(out / "sheet_"), ",".join(map(str, frames)), "0.3")
        lst = out / "sheet.txt"
        lst.write_text("".join(f"file '{out}/sheet_{f}.jpg'\n" for f in frames))
        cols = min(7, len(frames))
        run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
            "-vf", f"scale=240:-1,tile={cols}x{(len(frames) + cols - 1) // cols}", "-frames:v", "1", str(out / "sheet.jpg"))
        print(f"  sheet: {out / 'sheet.jpg'}  (shots in order, frames {frames})")
    elif step == "look":
        blender_look(name, proj, rest)
    elif step == "final" and "--blender" in rest:
        blender_final(name, proj, rest)
    elif step == "final":
        run(QPY, "scripts/mix_audio.py", name)
        run(QPY if Path(QPY).exists() else "python3", "scripts/render_short.py", opt(rest, "--als", "final"), "--short", name, *(["--draft"] if "--draft" in rest else []))
    else:
        sys.exit(__doc__)
    print(f"\n{step}: {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
