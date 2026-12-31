"""Renderweg für Clips mit Regieplan (docs/RENDERN.md). Aufruf nur über render_short.py oder make_clip.py.

Vorprüfung -> ein Paket nur mit diesem Clip -> stumme Teilstücke, jedes geprüft -> zusammenfügen, Ton einmal aus mix.wav -> strenge QA.
Den richtigen Namen bekommt nur ein Film, der alles bestanden hat. Nach einem Abbruch geht es beim nächsten fehlenden Teil weiter."""
from __future__ import annotations
import hashlib
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEIL, FREI_GB = 300, 2.0
VERSATZ_MS, FPS = 20, 30


def neu(name: str, root: Path = ROOT) -> bool:
    """Clip mit Regieplan?"""
    p = root / "projects" / name / "shots.json"
    return p.exists() and json.loads(p.read_text()).get("fassung") == 2


def freigabe(name: str, text: str | None = None) -> None:
    """Produktionssperre. Offen ist sie ganz (Statuszeile) oder nur für einen Clip: Zeile „Renderfreigabe: <name>, Arman, <Datum>“ in Abschnitt 0"""
    import script_check
    text = (ROOT / "docs/PRODUCTION_STANDARD.md").read_text() if text is None else text
    abschnitt = text.split("\n## 0", 1)[-1].split("\n## 1", 1)[0]
    if re.search(rf"^Renderfreigabe: {re.escape(name)}, Arman, \d{{4}}-\d\d-\d\d", abschnitt, re.M):
        return
    if any(b[0] == script_check.FAIL for b in script_check.sperre()):
        sys.exit(f"Produktionssperre aktiv, kein Render von {name} (docs/PRODUCTION_STANDARD.md Abschnitt 0)")


def kennung(dateien) -> str:
    h = hashlib.sha256()
    for p in sorted(dateien):
        h.update(str(p.relative_to(ROOT) if p.is_relative_to(ROOT) else p.name).encode()); h.update(p.read_bytes())
    return h.hexdigest()[:12]


def tonplan(proj: Path) -> str:
    """wovon der Mix abhängt, außer der Aufnahme (die prüft aufnahme.py)"""
    return kennung([p for p in (proj / "shots.json", proj / "cues.json", Path(__file__).with_name("klang.py")) if p.exists()])


def bildstand(name: str, draft: bool) -> str:
    """wovon die Bilder abhängen. Ändert sich etwas davon, werden alte Teilstücke nicht mehr benutzt"""
    proj, d = ROOT / "projects" / name, [p for p in (ROOT / "src").rglob("*") if p.is_file() and p.name[0] != "." and ("videos" not in p.relative_to(ROOT).parts or p.suffix in (".ts", ".tsx"))]
    d += [p for p in (ROOT / "package-lock.json", proj / "shots.json", proj / "short.json", proj / "voice/words.json", proj / "voice/lines.json", *(ROOT / "public/schrift").glob("*.otf")) if p.exists()]
    return kennung(d) + ("d" if draft else "")


def teile(n: int, laenge: int = TEIL) -> list[tuple[int, int]]:
    """[a, b] einschließlich. Ein kurzer Rest kommt zum letzten Teil"""
    g = list(range(0, n, laenge))
    if len(g) > 1 and n - g[-1] < laenge // 4:
        g.pop()
    return [(a, (g[i + 1] if i + 1 < len(g) else n) - 1) for i, a in enumerate(g)]


def mangel(video: Path, bilder: int) -> str:
    """leer = Bildzahl stimmt und keine zerstörte Kachel"""
    import bildfehler
    try:
        n, kaputt = bildfehler.pruefe(str(video))
    except (subprocess.CalledProcessError, OSError, ValueError) as e:
        return f"nicht lesbar ({e})"
    return f"{n} statt {bilder} Bilder" if n != bilder else f"zerstörte Bilder {kaputt}" if kaputt else ""


def teil_bauen(ziel: Path, bilder: int, render, reparieren=None) -> bool:
    """rendert bis zu zweimal, prüft, benennt erst dann um. True = repariert (anders kodiert, siehe zusammen)"""
    roh, grund = ziel.with_name(ziel.stem + ".ungeprueft.mp4"), ""
    for _ in range(2):
        roh.unlink(missing_ok=True); render(roh); grund = mangel(roh, bilder)
        if not grund:
            geflickt = bool(reparieren and reparieren(roh))
            if not geflickt or not (grund := mangel(roh, bilder)):
                roh.rename(ziel); return geflickt
        print(f"    {ziel.name}: {grund}", flush=True)
    sys.exit(f"{ziel.name} zweimal fehlgeschlagen: {grund}. Datei: {roh}")


def zusammen(stuecke: list[Path], mix: Path, bilder: int, ziel: Path, neu_kodieren: bool) -> None:
    """Bilder unverändert aneinander, außer ein repariertes Stück ist anders kodiert. Ton einmal am Stück, damit an den Nähten nichts knackt"""
    liste = ziel.with_suffix(".txt"); liste.write_text("".join(f"file '{p.resolve()}'\n" for p in stuecke))
    bild = ["-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p"] if neu_kodieren else ["-c:v", "copy"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(liste), "-i", str(mix), "-map", "0:v", "-map", "1:a", *bild, "-c:a", "aac", "-b:a", "256k",
                    "-t", f"{bilder / FPS:.4f}", "-movflags", "+faststart", str(ziel)], check=True)
    liste.unlink()


def tonversatz(video: Path, mix: Path) -> tuple[float, float]:
    """(Millisekunden, um die der Ton im Film später kommt als im Mix, Ähnlichkeit 0 bis 1)"""
    import numpy as np
    lies = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    a, b = lies(video), lies(mix); n = 1 << int(np.ceil(np.log2(len(a) + len(b))))
    c = np.fft.irfft(np.fft.rfft(a, n) * np.conj(np.fft.rfft(b, n)), n); i = int(np.argmax(c))
    return (i if i < n // 2 else i - n) / 8, float(c[i] / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-12))


def vorpruefung(name: str, bilder: int, tmp: Path) -> Path:
    """alles, was ohne Render auffallen kann. Gibt die Mischung zurück"""
    proj, fehler = ROOT / "projects" / name, []; mix, stand = proj / "audio/mix.wav", proj / "audio/plan.txt"
    if not mix.exists() or not stand.exists() or stand.read_text() != tonplan(proj):
        fehler.append(f"Mischung fehlt oder passt nicht zum Plan: zuerst scripts/mix_audio.py {name}")
    else:
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mix)], capture_output=True, text=True).stdout or 0)
        if abs(d * FPS - bilder) > 1: fehler.append(f"Mischung hat {d * FPS:.0f} Bilder, der Film {bilder}")
    if not (ROOT / "src/videos" / name / "index.tsx").exists(): fehler.append(f"src/videos/{name}/index.tsx fehlt (scripts/new_short.py legt sie an)")
    if (frei := shutil.disk_usage(tmp).free / 1e9) < FREI_GB: fehler.append(f"nur {frei:.1f} GB frei, nötig sind {FREI_GB}")
    if fehler: sys.exit("Kein Render:\n  " + "\n  ".join(fehler))
    return mix


def film(name: str, version: str, comp: str, out: Path, tmp: Path, shots: Path, draft: bool, chrome: str, run, flicken: bool = True, laenge: int | None = None) -> Path:
    """run(titel, befehl, zeiten) kommt aus render_short.py"""
    freigabe(name)
    ziel, zeiten, py = out / f"{name}_{version}.mp4", {}, sys.executable
    if ziel.exists(): sys.exit(f"{ziel} gibt es schon, bitte anderen Versionsnamen wählen")
    bilder = json.loads(shots.read_text())["total"]; mix = vorpruefung(name, bilder, tmp)
    run("Codeprüfung", [py, "scripts/code_check.py", name, "--strict-tex"], zeiten); run("Kameraprüfung", ["node", "scripts/kamera_pruefen.mjs", name], zeiten)
    run("Planprüfung", ["node", "scripts/plan_pruefen.mjs", name], zeiten)  # Stillstand, Hände, Kamerabahnen: ein Fehler hält den Render auf
    stand = bildstand(name, draft); ordner = out / f"teile_{name}_{stand}"; ordner.mkdir(parents=True, exist_ok=True); paket = tmp / f"paket_{name}_{stand}"
    plan = teile(bilder, laenge or TEIL); offen = [(a, b) for a, b in plan if not (ordner / f"{a:06d}-{b:06d}.mp4").exists()]
    print(f"{bilder} Bilder in {len(plan)} Teilen, {len(offen)} offen. Stand {stand}", flush=True)
    if offen and not (paket / "index.html").exists():
        run("Paket", ["npx", "remotion", "bundle", f"src/videos/{name}/index.tsx", f"--out-dir={paket}", "--bundle-cache=false", "--log=error"], zeiten)
    for k, (a, b) in enumerate(offen):
        t, stueck = time.time(), ordner / f"{a:06d}-{b:06d}.mp4"
        render = lambda ziel: run(f"Render {a}-{b}", ["npx", "remotion", "render", str(paket), comp, str(ziel), f"--frames={a}-{b}", "--muted", "--codec=h264", "--crf=14", "--pixel-format=yuv420p", "--gl=angle",
                                  "--concurrency=1", "--timeout=120000", f"--browser-executable={chrome}", "--log=error", *(["--scale=0.5"] if draft else [])], zeiten)

        def reparieren(roh: Path) -> bool:
            heil = roh.with_name(roh.stem + ".repariert.mp4"); heil.unlink(missing_ok=True)
            run("Reparatur", [py, "scripts/repair_frames.py", str(roh), str(heil), "--comp", comp, "--serve", str(paket), "--offset", str(a), "--nur-wenn-noetig", *(["--scale", "0.5"] if draft else [])], zeiten)
            if not heil.exists(): return False
            heil.replace(roh); return True
        if teil_bauen(stueck, b - a + 1, render, reparieren if flicken else None): stueck.with_suffix(".repariert").touch()
        s = (time.time() - t) / (b - a + 1); print(f"   Teil {k + 1}/{len(offen)}: {s:.2f} s je Bild, noch etwa {sum(y - x + 1 for x, y in offen[k + 1:]) * s / 60:.0f} min", flush=True)
    stuecke = [ordner / f"{a:06d}-{b:06d}.mp4" for a, b in plan]; roh = out / f"{name}_{version}.ungeprueft.mp4"
    zusammen(stuecke, mix, bilder, roh, any(p.with_suffix(".repariert").exists() for p in stuecke))
    qa = tmp / f"qa_{name}_{version}"; fehler = []
    p = subprocess.run([py, "scripts/short_qa.py", str(roh), str(qa), str(shots), "--streng"], cwd=ROOT, capture_output=True, text=True); print(p.stdout + p.stderr[-800:])
    if p.returncode: fehler.append("QA: " + ("; ".join(x[5:] for x in p.stdout.splitlines() if x.startswith("HART ")) or f"Abbruch mit Code {p.returncode}"))
    if m := mangel(roh, bilder): fehler.append(m)
    ms, gleich = tonversatz(roh, mix); print(f"TON {ms:+.1f} ms gegen mix.wav, Ähnlichkeit {gleich:.3f}")
    if abs(ms) > VERSATZ_MS or gleich < 0.95: fehler.append(f"Ton passt nicht zum Mix ({ms:+.0f} ms, Ähnlichkeit {gleich:.2f})")
    print("Zeiten: " + ", ".join(f"{k} {v / 60:.1f} min" for k, v in zeiten.items() if v > 3))
    if fehler:
        schlecht = roh.with_name(f"{name}_{version}.FEHLER.mp4"); roh.replace(schlecht); sys.exit("NICHT BESTANDEN: " + "; ".join(fehler) + f"\n  {schlecht}")
    roh.rename(ziel); print(f"BESTANDEN (technisch, Aussehen beurteilt ein Mensch) -> {ziel}\n  Kontaktbögen: {qa}"); return ziel
