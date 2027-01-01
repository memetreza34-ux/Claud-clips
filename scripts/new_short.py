"""Scaffold a new clip built entirely in code: a vertical short (1080x1920) or a 16:9 long video (1920x1080).

usage:
  python3 scripts/new_short.py lighthouse --title "Der Leuchtturm, der zu hell war"          # short
  python3 scripts/new_short.py lighthouse --text --title "..."                                # nur das Skript, ohne Clip (braucht keine Freigabe)
  python3 scripts/new_short.py roman_roads --long --title "Warum Rom Straßen baute"          # long video

Creates (and never overwrites an existing file):
  projects/<name>/SCRIPT.md, SHOTS.md, RESULTS.md     from projects/_template (short) or projects/_template_long
  projects/<name>/short.json                           composition id, output folder, format (render_short.py reads it)
  projects/<name>/shots.json                           shots: which voice lines each shot covers, its place and light
  projects/<name>/voice/lines.json, words.json         a one-line placeholder until tts.py and words.py replace them
  projects/<name>/audio/mix.wav                        1 s of silence until scripts/mix_audio.py writes the real mix
  src/videos/<name>/shots.ts                           timeline from the voice + shots.json (beat(id, word), A, B)
  src/videos/<name>/sets.ts                           sets from the set library (src/sets), driven by shots.json
  src/videos/<name>/<Comp>.tsx                         the composition (src/lib/CodeShort.tsx)
and registers the composition in src/Root.tsx. After the voice exists: `python3 scripts/new_short.py <name> --shots`
turns the scenes of SCRIPT.md into a first shots.json (docs/REGIE.md): one shot per scene as a start, not as a rule. A plan
that is already worked on is never rewritten, it is only checked against the new voice. Plans from before docs/REGIE.md
(no "fassung") keep the old behaviour: one shot per voice line, or per paragraph in long videos.
Output folders live in out/<name> on the Mac while working; scripts/to_t7.py moves them to the T7 when finished.
"""
from __future__ import annotations
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import aufnahme
import script_check as S

ROOT = Path(__file__).resolve().parent.parent


def pascal(name: str) -> str:
    return "".join(p[:1].upper() + p[1:] for p in re.split(r"[_\-\s]+", name) if p)


def write(path: Path, text: str) -> None:
    if path.exists():
        print(f"  keep   {path.relative_to(ROOT)}")
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    print(f"  create {path.relative_to(ROOT)}")


def voice_paragraphs(script: Path) -> list[list[int]]:
    """voice-over lines grouped by blank lines (long videos: one shot per paragraph)"""
    body = script.read_text(encoding="utf-8").split("## Voice-over", 1)[-1]
    groups, cur, i = [], [], 0
    for line in body.splitlines():
        s = line.strip()
        if s.startswith("#"):
            continue
        if not s:
            if cur:
                groups.append(cur); cur = []
            continue
        cur.append(i); i += 1
    if cur:
        groups.append(cur)
    return groups


PLATZHALTER = {"fassung": 2, "look": "wal", "szenen": {}, "ereignisse": {}, "shots": [{"place": "labor", "light": "warm", "kamera": [{"von": "weit"}]}]}
NOTIZ = {"Funktion": "zweck", "Handlung": "handlung", "Vorher": "vorher", "Nachher": "nachher", "Blick": "schwerpunkt", "Bild zum Ton": "bildton",
         "Reaktion": "reaktion", "Anschluss": "anschluss", "Frage": "frage"}


def szenen_aus_skript(text: str, n: int) -> list[tuple[str, list[int], dict]]:
    """(Titel, Zeilen ab 0, Notizen) je Szene in „## Szenen“"""
    out = []
    for teil in re.split(r"^### ", S.section(text, "Szenen"), flags=re.M)[1:]:
        titel = teil.splitlines()[0].strip()
        m = re.search(r"Zeilen?\s+([\d,\s–-]+)", titel)
        f = S.felder(teil)
        out.append((titel, [z - 1 for z in (S.nummern(m[1], n) or [])] if m else [], {v: f[k] for k, v in NOTIZ.items() if not S.leer(f.get(k, ""))}))
    return out


def regieplan(name: str, proj: Path, lines: list[dict], old: dict, long: bool) -> None:
    """erste Fassung aus den Szenen; ein bearbeiteter Plan bleibt, wie er ist"""
    if old == PLATZHALTER:
        text = (proj / "SCRIPT.md").read_text(encoding="utf-8")
        szenen, shots, namen = szenen_aus_skript(text, len(lines)), [], {}
        gruppen = [z for _, z, _ in szenen if z]
        if [z for g in gruppen for z in g] != list(range(len(lines))):  # keine oder unpassende Szenen
            gruppen = voice_paragraphs(proj / "SCRIPT.md") if long else [[i] for i in range(len(lines))]
            if [z for g in gruppen for z in g] != list(range(len(lines))):
                gruppen = [[i] for i in range(len(lines))]
            szenen = [("", g, {}) for g in gruppen]
        plan = {"fassung": 2, "look": "wal", "bewegung": "natuerlich", "raumfest": True, "figuren": "C", "szenen": namen, "ereignisse": {}, "shots": shots}
        letzte, still = -1, 0
        for i, (_, z, notiz) in enumerate(szenen, 1):
            if z:
                ab, letzte = {"zeile": z[0]}, z[-1]
            elif letzte == len(lines) - 1:  # stille Szene nach dem letzten Satz
                ab = {"zeile": letzte, "ende": True, "plus": 60 * still}
                still += 1
                plan["ende"] = {"zeile": letzte, "ende": True, "plus": 60 * still}
            elif letzte < 0 or lines[letzte + 1]["start"] - lines[letzte]["end"] < 0.5:
                print(f"  Szene {i} ohne Text: davor ist keine Pause von 0,5 s, keine eigene Einstellung angelegt (docs/REGIE.md, Stille)")
                continue
            else:
                ab = {"pause": letzte}
            namen[str(i)] = {**({"zeilen": [z[0], z[-1]]} if z else {}), **notiz}
            shots.append({**({"ab": ab} if shots else {}), "szene": str(i), "place": "labor", "light": "warm", "blickwinkel": "", "kamera": [{"von": "weit"}]})
        (proj / "shots.json").write_text(json.dumps(plan, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"  shots.json: {len(shots)} Einstellungen, eine je Szene, als Anfang. Jetzt nach docs/REGIE.md planen: „blickwinkel“ je Einstellung begründen, „weit“ ist nur ein Platzhalter")
    p = subprocess.run(["node", "scripts/export_shots.mjs", name], cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        sys.exit(p.stderr.strip())
    e = json.loads(p.stdout)
    print(f"  Plan passt zur Stimme: {len(e['shots'])} Einstellungen, {e['total']} Bilder" + "".join(f"\n  Hinweis: {h}" for h in e["regie"]["hinweise"]))


def make_shots(name: str, long: bool) -> None:
    proj = ROOT / "projects" / name
    aufnahme.verlangen(proj / "voice")
    lines = json.loads((proj / "voice/lines.json").read_text())
    old = json.loads((proj / "shots.json").read_text()) if (proj / "shots.json").exists() else {"shots": []}
    if old.get("fassung") == 2:
        regieplan(name, proj, lines, old, long)
        return
    groups = voice_paragraphs(proj / "SCRIPT.md") if long else [[l["id"]] for l in lines]
    if sum(len(g) for g in groups) != len(lines):
        groups = [[l["id"]] for l in lines]  # paragraphs do not match the spoken lines: one shot per line
    shots = []
    for i, g in enumerate(groups):
        prev = old["shots"][i] if i < len(old["shots"]) else {}
        shots.append({**{k: v for k, v in prev.items() if k != "lines"}, "lines": g, "place": prev.get("place", "labor"), "light": prev.get("light", "warm")})
    (proj / "shots.json").write_text(json.dumps({**old, "shots": shots}, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"  shots.json: {len(shots)} shots from {len(lines)} voice lines")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("name", help="folder name, lower case with underscores")
    ap.add_argument("--long", action="store_true", help="16:9 long video instead of a vertical short")
    ap.add_argument("--title", default="")
    art = ap.add_mutually_exclusive_group()
    art.add_argument("--text", action="store_true", help="only projects/<name>/SCRIPT.md; run again without --text once Arman releases the clip")
    art.add_argument("--shots", action="store_true", help="only rebuild shots.json from the voice")
    a = ap.parse_args()
    name = a.name
    if not re.fullmatch(r"[a-z][a-z0-9_]*", name):
        sys.exit("name: lower case letters, digits and underscores, starting with a letter")
    proj, src = ROOT / "projects" / name, ROOT / "src/videos" / name
    meta_path = proj / "short.json"
    if a.shots:
        meta = json.loads(meta_path.read_text())
        make_shots(name, meta["format"] == "long")
        return

    if a.text:
        write(proj / "SCRIPT.md", (ROOT / "projects" / ("_template_long" if a.long else "_template") / "SCRIPT.md").read_text(encoding="utf-8").replace("[Title]", a.title or name))
        print(f"\nnext: docs/SKRIPT_HANDBUCH.md section 1, then python3 scripts/script_check.py projects/{name}")
        return

    comp = pascal(name) + ("Long" if a.long else "Short")
    fmt = "long" if a.long else "short"
    w, h = (1920, 1080) if a.long else (1080, 1920)
    print(f"{comp} ({fmt}, {w}x{h})")

    tpl = ROOT / "projects" / ("_template_long" if a.long else "_template")
    for f in ("SCRIPT.md", "SHOTS.md", "RESULTS.md"):
        write(proj / f, (tpl / f).read_text(encoding="utf-8").replace("[Title]", a.title or name))
    write(meta_path, json.dumps({"comp": comp, "out": f"out/{name}",
                                 "format": fmt, "width": w, "height": h}, indent=1))
    write(proj / "voice/lines.json", json.dumps([{"id": 0, "text": "(placeholder)", "start": 0.0, "end": 3.0}], indent=1))
    write(proj / "voice/words.json", json.dumps([{"w": "(placeholder)", "s": 0.0, "e": 3.0}], indent=1))
    write(proj / "shots.json", json.dumps(PLATZHALTER, indent=1))
    mix = proj / "audio/mix.wav"
    if not mix.exists():
        mix.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "1", str(mix)], check=True)
        print(f"  create {mix.relative_to(ROOT)}")

    write(src / "shots.ts", f'''// Timeline of "{a.title or name}": voice (projects/{name}/voice) plus the plan in projects/{name}/shots.json (docs/REGIE.md).
import lines from "../../../projects/{name}/voice/lines.json";
import words from "../../../projects/{name}/voice/words.json";
import plan from "../../../projects/{name}/shots.json";
import {{ regie, RegiePlan }} from "../../lib/regie";
import {{ ShotRow }} from "../../lib/room";

export const T = regie(lines, words, plan as unknown as RegiePlan);
export const {{ TOTAL, SHOTS, beat, A, B, BLENDEN, SCHREIBWEISE, words: spoken }} = T;
export const PSHOTS: ShotRow[] = SHOTS.map((s, i) => ({{ ...s, light: T.LICHT[i] }}));
export const PLACES = plan.shots.map((s) => s.place);
''')
    write(src / "sets.ts", f'''// Sets of "{a.title or name}": every place comes from the set library (src/sets, catalogue src/sets/LIBRARY.md),
// driven by projects/{name}/shots.json (place, kamera, cast, text per shot). A gag only this clip needs: extend() a place
// and pass it in places (see src/sets/clip.ts).
import plan from "../../../projects/{name}/shots.json";
import {{ librarySets }} from "../../sets/clip";
import {{ Plan }} from "../../sets/place";
import {{ PSHOTS, T }} from "./shots";

export const {{ SETS, LOOK }} = librarySets(plan as unknown as Plan, T, PSHOTS);
''')
    write(src / f"{comp}.tsx", f'''// "{a.title or name}" ({fmt}, {w}x{h}), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/{name}/audio/mix.wav";
import {{ CodeShort }} from "../../lib/CodeShort";
import {{ BLENDEN, PSHOTS, SCHREIBWEISE, TOTAL, spoken }} from "./shots";
import {{ LOOK, SETS }} from "./sets";

export const {comp.upper()}_FRAMES = TOTAL;
/** frames of white flashes (big hits) and of the orange afterglow; fill in from the shot plan */
const FLASHES: number[] = [];
export const {comp}: React.FC = () => (
  <CodeShort shots={{PSHOTS}} sets={{SETS}} look={{LOOK}} blenden={{BLENDEN}} schreibweise={{SCHREIBWEISE}} audio={{mix}} words={{spoken}} captions="{fmt}" flashes={{FLASHES}} />
);
''')

    write(src / "index.tsx", f'''// Nur dieser Clip: render_short.py und stills.mjs packen damit nicht alle alten Clips mit ein.
import React from "react";
import {{ Composition, registerRoot }} from "remotion";
import {{ {comp}, {comp.upper()}_FRAMES }} from "./{comp}";

registerRoot(() => <Composition id="{comp}" component={{{comp}}} durationInFrames={{{comp.upper()}_FRAMES}} fps={{30}} width={{{w}}} height={{{h}}} />);
''')

    root = ROOT / "src/Root.tsx"
    t = root.read_text(encoding="utf-8")
    if comp not in t:
        imp = f'import {{ {comp}, {comp.upper()}_FRAMES }} from "./videos/{name}/{comp}";\n'
        last_import = list(re.finditer(r"^import .*;\n", t, re.M))[-1]
        t = t[:last_import.end()] + imp + t[last_import.end():]
        tag = f'    <Composition id="{comp}" component={{{comp}}} durationInFrames={{{comp.upper()}_FRAMES}} fps={{30}} width={{{w}}} height={{{h}}} />\n'
        t = t.replace("  </>\n);", tag + "  </>\n);")
        root.write_text(t, encoding="utf-8")
        print(f"  register {comp} in src/Root.tsx")
    print(f"\nnext: fill projects/{name}/SCRIPT.md (docs/SKRIPT_HANDBUCH.md), then follow .agents/skills/neuer-clip/SKILL.md")


if __name__ == "__main__":
    main()
