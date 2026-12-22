"""Statische Prüfung eines Clips aus Code (src/videos/<name>/) vor dem Rendern. Sagt je Bereich, was geprüft wurde und was nicht.

usage: python3 scripts/code_check.py <name> [--strict-tex]

Bereiche und Status:
  PASS         geprüft, nichts gefunden
  FAIL         Fehler gefunden oder Pflichtdaten fehlen
  SKIPPED      gilt für diesen Clip nicht
  NOT_CHECKED  gilt, kann dieses Werkzeug aber nicht (ganz) prüfen, z. B. berechnete Kameras
Ende: 0 = alles geprüft und in Ordnung, 1 = FAIL, 2 = Teilprüfung (mindestens ein Bereich NOT_CHECKED).
--strict-tex (Aufruf aus render_short.py): nur Fehler halten den Render auf, also 0 auch bei Hinweisen und Teilprüfung.
Ein PASS hier ist keine Qualitätsfreigabe: Bild, Regie und Verdeckung an echten Werten prüft es nicht (Phase 18b).
"""
from __future__ import annotations
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import aufnahme  # noqa: E402
import shot_timing as T  # noqa: E402

PASS, FAIL, SKIPPED, NOT_CHECKED = "PASS", "FAIL", "SKIPPED", "NOT_CHECKED"
NUM = r"[-+\d.]+"


class Bereich:
    def __init__(self, name: str):
        self.name, self.errors, self.warnings, self.offen, self.geprueft, self.aus = name, [], [], [], "", ""

    def status(self) -> str:
        return FAIL if self.errors else SKIPPED if self.aus else NOT_CHECKED if self.offen else PASS


def pt_seg_dist_2d(px: float, pz: float, ax: float, az: float, bx: float, bz: float) -> tuple[float, float]:
    """Distance from (px, pz) to XZ segment A->B, and normalized parameter t in [0, 1]."""
    vx, vz = bx - ax, bz - az
    den = vx * vx + vz * vz
    if den < 1e-6:
        return math.hypot(px - ax, pz - az), 0.0
    t = max(0.0, min(1.0, ((px - ax) * vx + (pz - az) * vz) / den))
    return math.hypot(px - (ax + t * vx), pz - (az + t * vz)), t


def texturen(src: dict[str, str]) -> Bereich:
    b = Bereich("Texturen")
    for n, txt in src.items():
        if "CanvasTexture" in txt and "needsUpdate" not in txt and n != "common.ts":
            b.errors.append(f"{n}: creates `CanvasTexture` without setting `needsUpdate = true` (use `LiveCanvas` from `../../lib/room`)")
    b.geprueft = f"{len(src)} Dateien"
    return b


def kamera(src: dict[str, str]) -> Bereich:
    """zig-zags and props in the camera ray, only for keys and props written as plain numbers"""
    b, n_keys, n_alle = Bereich("Kamera"), 0, 0
    for name, txt in src.items():
        props = [(m[0], *map(float, m[1:])) for m in re.findall(rf'P\(\s*"([^"]+)"\s*,\s*({NUM})\s*,\s*({NUM})\s*,\s*({NUM})\s*,\s*({NUM})', txt)]
        n_alle += len(re.findall(r"\bpos:\s*[\[(\w]", txt))
        body = re.search(r"const CAMS[^=]*=\s*\{(.*?)\n\};", txt, re.S)
        for sm in re.finditer(r"(\d+)\s*:\s*\{(.*?)\n\s*\}", body.group(1) if body else "", re.S):
            sid = int(sm.group(1))
            keys = re.findall(rf"pos:\s*\[\s*({NUM})\s*,\s*({NUM})\s*,\s*({NUM})\s*\]\s*,\s*look:\s*\[\s*([^,\]]+)\s*,\s*({NUM})\s*,\s*([^\]]+)\s*\]", sm.group(2))
            n_keys += len(keys)
            xs = [float(k[0]) for k in keys]
            if len(xs) >= 3:
                d0, d1 = xs[1] - xs[0], xs[2] - xs[1]
                if d0 * d1 < 0 and min(abs(d0), abs(d1)) > 0.08:
                    b.warnings.append(f"{name} shot {sid}: camera pos.x zig-zags ({xs[0]:+.2f} -> {xs[1]:+.2f} -> {xs[2]:+.2f})")
            for kidx, k in enumerate(keys):
                try:
                    px, py, pz = float(k[0]), float(k[1]), float(k[2])
                    lx = float(k[3]) if re.fullmatch(NUM, k[3].strip()) else 0.0
                    ly = float(k[4])
                    lz = float(k[5]) if re.fullmatch(NUM, k[5].strip()) else -2.0
                except ValueError:
                    continue
                for pname, rx, ry, rz, rh in props:
                    dist_xz, t = pt_seg_dist_2d(rx, rz, px, pz, lx, lz)
                    if 0.05 < t < 0.82 and dist_xz < 0.38 and ry + rh > min(py, ly) - 0.35:
                        b.warnings.append(f"{name} shot {sid} key {kidx}: prop `{pname}` at ({rx:.1f},{rz:.1f},h={rh:.1f}) sits {dist_xz:.2f}m from camera ray")
    b.geprueft = f"{n_keys} Kamerapunkte mit festen Zahlen"
    b.offen.append(f"{max(0, n_alle - n_keys)} berechnete Kamerastellen im Clip, dazu Kameras aus der Set-Bibliothek" if n_alle > n_keys or not n_keys
                   else "Verdeckung durch Objekte, die nicht mit P(...) und festen Zahlen gesetzt sind")
    return b


def sprache(name: str, src: dict[str, str], neu: bool) -> tuple[Bereich, list, list]:
    b, d = Bereich("Sprachdaten"), aufnahme.fuer_clip(name) or ROOT / "projects" / name / "voice"
    data = []
    for f, felder in (("lines.json", ("start", "end")), ("words.json", ("s", "e"))):
        rel = f"{d.parent.name}/voice/{f}"
        try:
            x = json.loads((d / f).read_text(encoding="utf-8"))
            if not isinstance(x, list) or not x:
                raise ValueError("ist leer")
            if any(not isinstance(z.get(k), (int, float)) or not math.isfinite(z[k]) for z in x for k in felder):
                raise ValueError("hat Einträge ohne gültige Zeit")
            data.append(x)
        except FileNotFoundError:
            (b.errors if neu else b.offen).append(f"projects/{rel} fehlt")
        except (ValueError, AttributeError) as e:
            b.errors.append(f"projects/{rel} {e if not isinstance(e, json.JSONDecodeError) else 'ist kein gültiges JSON'}")
    if len(data) < 2:
        return b, [], []
    lines, words = data
    if any("(placeholder)" in l.get("text", "") for l in lines):
        b.errors.append("voice/ enthält noch den Platzhalter aus new_short.py (tts.py und words.py fehlen)")
    if any(y["s"] < x["s"] for x, y in zip(words, words[1:])):
        b.errors.append("words.json: Wortzeiten steigen nicht")
    fehler, offen = aufnahme.pruefen(d)
    b.errors += fehler
    b.offen += offen
    soll = [w for l in lines for w in l.get("text", "").split()]
    if len(soll) != len(words):
        b.errors.append(f"words.json hat {len(words)} Wörter, lines.json {len(soll)}: nicht aus derselben Aufnahme")
    elif falsch := next((f"„{w.get('w')}“ statt „{s}“" for w, s in zip(words, soll) if w.get("w") != s), None):
        b.errors.append(f"words.json und lines.json haben verschiedenen Text ({falsch})")
    b.warnings += [f"Zeile {l['id']} beginnt zu unsicherer Zeit ({l['unsicher']['grund']}): Schnitt anhören" for l in lines if "unsicher" in l]
    ende = T.total(lines) / T.FPS
    if any(w["s"] >= ende for w in words):
        b.errors.append("words.json reicht über das Ende von lines.json hinaus")
    b.geprueft = f"{len(lines)} Zeilen, {len(words)} Wörter ({d.parent.name})"
    return b, lines, words


def einstellungen(name: str, src: dict[str, str], neu: bool) -> tuple[Bereich, dict | None]:
    """the shots the film really uses (scripts/export_shots.mjs reads PSHOTS from the clip's code)"""
    b = Bereich("Einstellungen")
    if "shots.ts" not in src or not neu:
        if neu:
            b.errors.append(f"src/videos/{name}/shots.ts fehlt")
        else:
            b.offen.append("alter Clip ohne short.json, Einstellungen nicht exportierbar")
        return b, None
    if not shutil.which("node"):
        b.offen.append("node nicht gefunden")
        return b, None
    p = subprocess.run(["node", "scripts/export_shots.mjs", name], cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        zeilen = p.stderr.strip().splitlines() or ["export_shots.mjs fehlgeschlagen"]
        b.errors += zeilen if regieplan(name) else zeilen[-1:]
        return b, None
    e = json.loads(p.stdout)
    b.geprueft = f"{len(e['shots'])} Einstellungen, {e['total']} Bilder"
    b.warnings += e.get("regie", {}).get("hinweise", [])
    if e["xfade"] is None:
        b.offen.append(e.get("hinweis", "Überblendungen nicht bestimmbar"))
    return b, e


def regieplan(name: str) -> bool:
    """plan nach docs/REGIE.md"""
    try:
        return json.loads((ROOT / "projects" / name / "shots.json").read_text(encoding="utf-8")).get("fassung") == 2
    except (OSError, ValueError, AttributeError):
        return False


def kamera_regie(name: str, e: dict | None) -> Bereich:
    """what the planned cameras really show: scripts/kamera_pruefen.mjs, with the camera each place hands to three.js"""
    b = Bereich("Kamera")
    if not e:
        b.offen.append("Einstellungen fehlen")
        return b
    p = subprocess.run(["node", "scripts/kamera_pruefen.mjs", name, "--json"], cwd=ROOT, capture_output=True, text=True)
    if p.returncode or not p.stdout.strip():
        b.errors.append(p.stderr.strip() or "kamera_pruefen.mjs fehlgeschlagen")
        return b
    k = json.loads(p.stdout)
    b.geprueft = f"{k['bilder']} Bilder, {k['motive']} Motive"
    b.warnings, b.offen = k["hinweise"], k["offen"]
    return b


def einsaetze(name: str, src: dict[str, str], lines: list, words: list, e: dict | None) -> Bereich:
    """beat(id, "word") with a fixed number and word: exists, exact, not inside the crossfade at the end of the shot"""
    b = Bereich("Worteinsätze")
    alle = {n: len(re.findall(r"\bbeat\(", t)) for n, t in src.items()}
    pf = ROOT / "projects" / name / "shots.json"
    if regieplan(name):  # every word, event and camera step was resolved while exporting; unknown or ambiguous ones stopped it there
        if e:
            b.geprueft = f"{len(e['regie']['ereignisse'])} Ereignisse, {len(e['regie']['toene'])} Töne aus dem Regieplan"
            b.offen += [f"{sum(alle.values())} Wortmarken im Code (falsche halten den Clip beim Laden an)"] if sum(alle.values()) else []
        else:
            b.offen.append("Regieplan nicht auflösbar, siehe Einstellungen")
        return b
    if "makeTiming" not in src.get("shots.ts", ""):
        n = sum(len(re.findall(r'\bat\(\s*"', t)) for t in src.values())
        if n or sum(alle.values()):
            b.offen.append(f"eigene Zeitrechnung: {n + sum(alle.values())} Wortmarken, Einstellung je Wort unbekannt")
        else:
            b.aus = "keine Wortmarken im Code"
        return b
    if not (lines and words and pf.exists() and e):
        b.offen.append("Sprachdaten, shots.json oder Einstellungen fehlen")
        if not pf.exists():
            b.errors.append(f"projects/{name}/shots.json fehlt")
        return b
    plan = json.loads(pf.read_text(encoding="utf-8"))["shots"]
    falsch = [i + 1 for i, s in enumerate(plan) if not s.get("lines") or any(not 0 <= z < len(lines) for z in s["lines"])]
    if falsch or not plan:
        b.errors.append(f"projects/{name}/shots.json: Einstellungen {falsch or 'fehlen'} nennen keine vorhandenen Sprachzeilen")
        return b
    win, n = T.windows(lines, [s["lines"] for s in plan]), 0
    for f, txt in src.items():
        for m in re.finditer(r'\bbeat\(\s*(\d+)\s*,\s*"([^"]+)"(?:\s*,\s*(\d+))?\s*\)', txt):
            sid, w, nth = int(m.group(1)), m.group(2), int(m.group(3) or 0)
            n += 1
            if not 1 <= sid <= len(win):
                b.errors.append(f'{f}: beat({sid}, "{w}"): Einstellung {sid} gibt es nicht')
                continue
            found, exact = T.hits(words, win[sid - 1], w)
            if nth >= len(found):
                b.errors.append(f'{f}: beat({sid}, "{w}", {nth}): Wort kommt in der Einstellung nicht vor')
                continue
            if not exact:
                b.warnings.append(f'{f}: beat({sid}, "{w}") matched prefix "{found[nth]["w"]}" (prefer exact word)')
            if "unsicher" in found[nth]:
                u = found[nth]["unsicher"]
                b.warnings.append(f'{f}: beat({sid}, "{w}"): Zeit des Wortes ist unsicher ({u["grund"]}, zwischen {u["von"]} und {u["bis"]} s)')
            ende, bild = e["shots"][sid - 1]["b"], T.frame(found[nth]["s"])
            if ende - bild < 12 and m.group(0) not in txt.split("flashes")[0]:
                b.warnings.append(f'{f}: beat({sid}, "{w}") at f{bild} is only {ende - bild}f before shot end (risks landing inside crossfade)')
    b.geprueft = f"{n} Einsätze mit festem Wort"
    if sum(alle.values()) > n:
        b.offen.append(f"{sum(alle.values()) - n} berechnete Einsätze")
    if any(k in s for s in plan for k in ("cam", "punch", "kick", "cast", "fx")):
        b.offen.append("Einsätze aus shots.json (die prüft checkPlan beim Laden des Clips)")
    return b


def check_clip(name: str) -> list[Bereich]:
    vdir = ROOT / "src/videos" / name
    if not vdir.is_dir():
        b = Bereich("Clip"); b.errors.append(f"missing video source dir {vdir}")
        return [b]
    src = {p.name: p.read_text(encoding="utf-8") for p in sorted(vdir.glob("*.ts*"))}
    neu = (ROOT / "projects" / name / "short.json").exists()  # new_short.py clips have it; older ones keep their own structure
    sp, lines, words = sprache(name, src, neu)
    ei, e = einstellungen(name, src, neu)
    return [texturen(src), sp, ei, einsaetze(name, src, lines, words, e), kamera_regie(name, e) if regieplan(name) else kamera(src)]


def ergebnis(bereiche: list[Bereich], nur_fehler: bool = False) -> tuple[str, int]:
    """(Gesamtstatus, Rückgabewert)"""
    if any(b.errors for b in bereiche):
        return FAIL, 1
    if any(b.warnings for b in bereiche) and not nur_fehler:
        return "FAIL (nur Hinweise, bitte ansehen)", 1
    if any(b.offen for b in bereiche):
        return "TEILPRÜFUNG, keine Freigabe", 0 if nur_fehler else 2
    return PASS, 0


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--strict-tex", action="store_true", help="only errors fail the exit code; hints and unchecked areas are printed")
    a = ap.parse_args()
    bereiche = check_clip(a.name)
    for b in bereiche:
        print(f"{b.status():<12} {b.name:<14} " + "; ".join(x for x in (b.aus, b.geprueft, f"{len(b.warnings)} Hinweise" if b.warnings else "") if x))
        for x in b.errors:
            print(f"    ERROR: {x}")
        for x in b.warnings:
            print(f"    WARN:  {x}")
        for x in b.offen:
            print(f"    nicht geprüft: {x}")
    text, code = ergebnis(bereiche, a.strict_tex)
    print(f"code_check ({a.name}): {text}")
    sys.exit(code)


if __name__ == "__main__":
    main()
