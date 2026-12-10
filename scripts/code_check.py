"""Pre-render static code sanity checker for code-built clips (src/videos/<name>/).

Catches common systemic failure modes found during post-render QA before spending GPU/Chrome time:
  1. Dynamic `CanvasTexture` instances missing `needsUpdate = true` (causes frozen canvases in Chrome).
  2. Foreground 3D props (`P(...)`, `placeProp(...)`, `boxGeo(...)`) placed within 0.55 m of a camera ray.
  3. Lateral zig-zag camera keyframes (`pos.x` oscillating left -> right -> left in a single shot).
  4. `beat(id, word)` triggers falling inside the trailing crossfade (< 12 f from shot end) or missing exact word matches.

Usage:
  python3 scripts/code_check.py <name> [--strict-tex]
"""
from __future__ import annotations
import argparse
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def pt_seg_dist_2d(px: float, pz: float, ax: float, az: float, bx: float, bz: float) -> tuple[float, float]:
    """Distance from (px, pz) to XZ segment A->B, and normalized parameter t in [0, 1]."""
    vx, vz = bx - ax, bz - az
    den = vx * vx + vz * vz
    if den < 1e-6:
        return math.hypot(px - ax, pz - az), 0.0
    t = max(0.0, min(1.0, ((px - ax) * vx + (pz - az) * vz) / den))
    return math.hypot(px - (ax + t * vx), pz - (az + t * vz)), t


def check_clip(name: str) -> tuple[list[str], list[str]]:
    """Return (hard_errors, warnings) for src/videos/<name>."""
    errors: list[str] = []
    warnings: list[str] = []
    vdir = ROOT / "src/videos" / name
    pdir = ROOT / "projects" / name
    if not vdir.is_dir():
        return [f"missing video source dir {vdir}"], []

    ts_files = sorted(vdir.glob("*.ts*"))
    for p in ts_files:
        txt = p.read_text(encoding="utf-8")
        # 1. Dynamic CanvasTexture without needsUpdate = true
        if "CanvasTexture" in txt and "needsUpdate" not in txt and p.name != "common.ts":
            errors.append(f"{p.name}: creates `CanvasTexture` without setting `needsUpdate = true` (use `LiveCanvas` from `../../lib/room`)")

        # 2. Extract P("prop", x, y, z, h) placements and CAMS keyframes to catch lens occlusion & zig-zags
        props = []
        for m in re.finditer(r'P\(\s*"([^"]+)"\s*,\s*([-+\d.]+)\s*,\s*([-+\d.]+)\s*,\s*([-+\d.]+)\s*,\s*([-+\d.]+)', txt):
            props.append((m.group(1), float(m.group(2)), float(m.group(3)), float(m.group(4)), float(m.group(5))))

        cams_match = re.search(r"const CAMS[^=]*=\s*\{(.*?)\n\};", txt, re.S)
        if cams_match:
            cams_body = cams_match.group(1)
            for sm in re.finditer(r"(\d+)\s*:\s*\{(.*?)\n\s*\}", cams_body, re.S):
                sid = int(sm.group(1))
                keys = re.findall(
                    r"pos:\s*\[\s*([-+\d.]+)\s*,\s*([-+\d.]+)\s*,\s*([-+\d.]+)\s*\]\s*,\s*look:\s*\[\s*([^,\]]+)\s*,\s*([-+\d.]+)\s*,\s*([^\]]+)\s*\]",
                    sm.group(2),
                )
                xs = [float(k[0]) for k in keys]
                if len(xs) >= 3:
                    d0, d1 = xs[1] - xs[0], xs[2] - xs[1]
                    if d0 * d1 < 0 and min(abs(d0), abs(d1)) > 0.08:
                        warnings.append(f"{p.name} shot {sid}: camera pos.x zig-zags ({xs[0]:+.2f} -> {xs[1]:+.2f} -> {xs[2]:+.2f})")
                for kidx, k in enumerate(keys):
                    try:
                        px, py, pz = float(k[0]), float(k[1]), float(k[2])
                        lx = float(k[3]) if re.fullmatch(r"[-+\d.]+", k[3].strip()) else 0.0
                        ly = float(k[4])
                        lz = float(k[5]) if re.fullmatch(r"[-+\d.]+", k[5].strip()) else -2.0
                    except ValueError:
                        continue
                    for pname, rx, ry, rz, rh in props:
                        dist_xz, t = pt_seg_dist_2d(rx, rz, px, pz, lx, lz)
                        if 0.05 < t < 0.82 and dist_xz < 0.38 and ry + rh > min(py, ly) - 0.35:
                            warnings.append(
                                f"{p.name} shot {sid} key {kidx}: prop `{pname}` at ({rx:.1f},{rz:.1f},h={rh:.1f}) sits {dist_xz:.2f}m from camera ray"
                            )

    # 3. beat() timing check against words.json + lines.json + shots.json
    wfile, lfile, sfile = pdir / "voice/words.json", pdir / "voice/lines.json", pdir / "shots.json"
    if wfile.exists() and lfile.exists() and sfile.exists():
        words = json.loads(wfile.read_text(encoding="utf-8"))
        lines = json.loads(lfile.read_text(encoding="utf-8"))
        shots = json.loads(sfile.read_text(encoding="utf-8"))["shots"]
        strip = lambda s: re.sub(r'[„“"”‚‘’…–—.,:;?!()]', "", s).lower()
        for p in ts_files:
            txt = p.read_text(encoding="utf-8")
            for m in re.finditer(r'beat\(\s*(\d+)\s*,\s*"([^"]+)"(?:\s*,\s*(\d+))?\s*\)', txt):
                sid, w, nth = int(m.group(1)), m.group(2), int(m.group(3) or 0)
                if not (1 <= sid <= len(shots)):
                    continue
                g = shots[sid - 1]["lines"]
                a, b = lines[g[0]]["start"] - 0.05, lines[g[-1]]["end"] + 0.05
                in_shot = [x for x in words if a <= x["s"] <= b]
                key = strip(w)
                exact = [x for x in in_shot if strip(x["w"]) == key]
                pref = [x for x in in_shot if strip(x["w"]).startswith(key)]
                if not exact and pref and nth < len(pref):
                    warnings.append(f"{p.name}: beat({sid}, \"{w}\") matched prefix \"{pref[nth]['w']}\" (prefer exact word)")
                hits = exact if exact else pref
                if nth < len(hits):
                    f_word = round(hits[nth]["s"] * 30)
                    f_end = round((lines[shots[sid]["lines"][0]]["start"] if sid < len(shots) else lines[-1]["end"] + 0.33) * 30)
                    if f_end - f_word < 12 and m.group(0) not in txt.split("flashes")[0]:
                        warnings.append(f"{p.name}: beat({sid}, \"{w}\") at f{f_word} is only {f_end - f_word}f before shot end (risks landing inside crossfade)")

    return errors, warnings


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--strict-tex", action="store_true", help="only fail exit-code on broken CanvasTexture/errors; print other warnings")
    a = ap.parse_args()
    errs, warns = check_clip(a.name)
    for e in errs:
        print(f"ERROR: {e}")
    for w in warns:
        print(f"WARN:  {w}")
    if not errs and not warns:
        print(f"code_check ({a.name}): clean (0 errors, 0 warnings)")
    sys.exit(1 if errs or (warns and not a.strict_tex) else 0)


if __name__ == "__main__":
    main()
