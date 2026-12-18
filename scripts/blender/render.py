# Blender pipeline, step 2: render the exported shots of a clip frame by frame.
# usage: blender -b -P scripts/blender/render.py -- <export dir> <out dir> [--shots 5,7] [--scale 50] [--samples 48]
#        [--frames 600,640] (only these clip frames) [--step 1] [--skip-existing] [--extra toast_extra]
# Reads <export dir>/shots.json and cards/ (scripts/blender/export.mjs), builds each shot's place from
# scripts/blender/sets/<place>.py (build(), relight(light)), places camera and cards per frame and writes
# <out dir>/<clip frame>.jpg, the frame numbers the clip uses (src/lib/CodeShort.tsx `plates`).
import argparse
import importlib
import json
import os
import subprocess
import sys
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, "sets")]
import kit  # noqa: E402
import style  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("export")
ap.add_argument("out")
ap.add_argument("--shots", default="")
ap.add_argument("--frames", default="")
ap.add_argument("--scale", type=int, default=50)
ap.add_argument("--samples", type=int, default=48)
ap.add_argument("--step", type=int, default=1)
ap.add_argument("--skip-existing", action="store_true")
ap.add_argument("--fast", action="store_true", help="drafts: no ray tracing, no haze, 16 samples")
ap.add_argument("--extra", default="", help="clip extras: module in sets/ with extend(place), e.g. toast_extra")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

data = json.load(open(os.path.join(a.export, "shots.json")))
files, card_dir = data["files"], os.path.join(os.path.abspath(a.export), "cards")
want = {int(s) for s in a.shots.split(",") if s}
only = {int(s) for s in a.frames.split(",") if s}
os.makedirs(a.out, exist_ok=True)

place = None
t0, n = time.time(), 0
for shot in data["shots"]:
    if want and shot["id"] not in want:
        continue
    if shot["place"] != place:
        place = shot["place"]
        sc = kit.setup(a.scale, 16 if a.fast else a.samples, fast=a.fast)
        kit.S["parts"] = {}
        setmod = importlib.import_module(place)
        setmod.build()
        if a.extra:
            importlib.import_module(a.extra).extend(place)
        kit.ink()
    setmod.relight(shot["light"])
    style.contrast()
    for i, fr in enumerate(shot["frames"]):
        f = fr["f"]
        if only and f not in only:
            continue
        if not only and i % a.step:
            continue
        path = os.path.join(os.path.abspath(a.out), f"{f}.jpg")
        if a.skip_existing and os.path.exists(path):
            continue
        kit.place_camera(fr)
        kit.place_cards(fr["cards"], files, card_dir)
        kit.place_parts(fr.get("parts", []))
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
        grade = getattr(setmod, "GRADE", None) or style.GRADE  # house grade (scripts/blender/style.py) unless the set has its own
        if grade:  # the clip shows plates without its own grade: the set's grade (ffmpeg filter chain) is baked in here
            tmp = path[:-4] + ".g.jpg"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-vf", grade, "-q:v", "2", tmp], check=True)
            os.replace(tmp, path)
        n += 1
        print(f"frame {f} (shot {shot['id']}) {time.time() - t0:.0f}s", flush=True)
print(f"rendered {n} frames in {time.time() - t0:.0f}s", flush=True)
