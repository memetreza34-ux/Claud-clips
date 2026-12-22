"""Gehören voice.wav, lines.json, words.json und takes.json zusammen, und passen sie noch zum Skript?

usage: python3 scripts/aufnahme.py projects/<name>/voice      (oder --clip <name>: die Stimme, die der Clip wirklich benutzt)
Ende: 0 = benutzbar, 1 = veraltet, gemischt oder unvollständig.

So entsteht ein gültiger Satz: tts.py schreibt nach voice/neu/, words.py ergänzt dort die Zeiten, setzt das Siegel (Prüfsummen aller
Dateien in takes.json) und übernimmt erst dann alles nach voice/. Bis dahin bleibt der alte Satz unberührt, danach liegt er in
voice/vorher/. Bricht die Übernahme mittendrin ab, passt das Siegel nicht, und words.py holt sie nach.
Aufnahmen von vor Phase 14a haben kein Siegel. Sie bleiben lesbar, gelten aber als „nicht prüfbar“.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FASSUNG = 2
SATZ = ("voice.wav", "roh.wav", "lines.json", "words.json")


def kennung(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def takes(d: Path) -> dict | None:
    """takes.json, wenn sie lesbar ist und die Form dieser Fassung hat"""
    try:
        t = json.loads((d / "takes.json").read_text(encoding="utf-8"))
        ok = t["fassung"] == FASSUNG and isinstance(t["dateien"], dict) and isinstance(t["einstellungen"], dict) and all(
            isinstance(g["zeilen"], list) and len(g["zeilen"]) == len(g["gesprochen"]) and len(g["roh"]) == 2 for g in t["gruppen"])
        return t if ok else None
    except (OSError, ValueError, KeyError, TypeError):
        return None


def siegel(d: Path, dateien: tuple[str, ...] = SATZ) -> str:
    """„“ = alle Dateien stammen aus derselben Aufnahme, „ohne“ = kein Siegel (Altbestand), sonst was nicht passt"""
    if not (d / "takes.json").exists():
        return "ohne"
    t = takes(d)
    if not t:
        return "takes.json ist beschädigt oder aus einer älteren Fassung"
    falsch = [f for f in dateien if not (d / f).is_file() or t["dateien"].get(f) != kennung(d / f)]
    return f"{', '.join(falsch)} gehört nicht zu dieser Aufnahme" if falsch else ""


def platzhalter(d: Path) -> bool:
    try:
        return "(placeholder)" in (d / "lines.json").read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return False


def pruefen(d: Path) -> tuple[list[str], list[str]]:
    """(Fehler, nicht prüfbar) für alles, was die Zeitmarken benutzt"""
    import script_check as S
    from sprachplan import lesen
    from sprechtext import pronunciation, sprechfassung
    s = siegel(d)
    if (d / "neu").exists():
        return ["neue Aufnahme in voice/neu ist noch nicht übernommen: scripts/words.py ausführen (oder den Ordner neu/ wegräumen)"], []
    skript = d.parent / "SCRIPT.md"
    text = skript.read_text(encoding="utf-8") if skript.exists() else ""
    if s == "ohne":
        if platzhalter(d) or not (d / "words.json").exists():
            return [], []  # noch keine Stimme, das melden die Werkzeuge selbst
        if S.kopf(text, "Vorlage") == "2":
            return ["Aufnahme ohne takes.json: Herkunft unbekannt, bitte neu sprechen"], []
        return [], ["Herkunft der Aufnahme (von vor Phase 14a, ohne Siegel)"]
    if s:
        return [f"{s}: scripts/words.py ausführen, sonst neu sprechen"], []
    if not text:
        return [], [f"ob die Aufnahme zum Skript passt ({skript.name} fehlt)"]
    zeilen, say, sprache = S.voice_lines(text), pronunciation(text), S.language(text)
    plan, fehler, _ = lesen(text, zeilen)
    if fehler:
        return [f"Sprachregie: {f}" for f in fehler], []
    t = takes(d)
    soll = [([sprechfassung(zeilen[i], say, sprache) for i in g["zeilen"]], g["innen"], g["danach"]) for g in plan]
    ist = [(g["gesprochen"], g["innen"], g["danach"]) for g in t["gruppen"]]
    geschrieben = [l["text"] for l in json.loads((d / "lines.json").read_text(encoding="utf-8"))]
    was = [n for n, a, b in (("Sprechertext", geschrieben, zeilen), ("Aussprache oder Text", [x for g, *_ in ist for x in g], [x for g, *_ in soll for x in g]),
                             ("Sprechgruppen", [len(g) for g, *_ in ist], [len(g) for g, *_ in soll]), ("Pausen", [p for _, *p in ist], [p for _, *p in soll]),
                             ("Sprache", t["einstellungen"].get("sprache"), sprache)) if a != b]
    return ([f"seit der Aufnahme geändert: {', '.join(was)}. Erst tts.py --redo, dann words.py"] if was else []), []


def fuer_clip(name: str) -> Path | None:
    """voice-Ordner, den shots.ts oder timing.ts des Clips lädt (rattenwal spricht mit der Stimme von rattenschwanz)"""
    text = "".join(p.read_text(encoding="utf-8") for f in ("shots.ts", "timing.ts") if (p := ROOT / "src/videos" / name / f).exists())
    m = re.search(r'projects/([^/"]+)/voice/words\.json', text)
    d = ROOT / "projects" / (m.group(1) if m else name) / "voice"
    return d if d.is_dir() else None


def verlangen(d: Path | None) -> None:
    """für Werkzeuge, die mit den Zeitmarken etwas herstellen: anhalten statt mit veralteten Daten weiterarbeiten"""
    fehler = pruefen(d)[0] if d else []
    if fehler:
        sys.exit(f"{d}: " + "; ".join(fehler))


def mix_merken(proj: Path) -> None:
    """mix_audio.py hält fest, zu welcher Aufnahme der Mix gehört"""
    if (proj / "voice/takes.json").exists():
        (proj / "audio/mix.json").write_text(json.dumps({"aufnahme": kennung(proj / "voice/takes.json"), "mix": kennung(proj / "audio/mix.wav")}))


def mix_verlangen(proj: Path) -> None:
    """vor dem Render: Der fertige Mix enthält die Stimme, ein alter Mix hieße alter Text zu neuen Bildern"""
    if not (proj / "voice/takes.json").exists():
        return  # Altbestand oder noch keine Stimme
    try:
        m = json.loads((proj / "audio/mix.json").read_text())
        ok = m == {"aufnahme": kennung(proj / "voice/takes.json"), "mix": kennung(proj / "audio/mix.wav")}
    except (OSError, ValueError):
        ok = False
    if not ok:
        sys.exit(f"{proj / 'audio/mix.wav'} gehört nicht zur aktuellen Aufnahme: zuerst scripts/mix_audio.py {proj.name}")


def uebernehmen(d: Path) -> None:
    """voice/neu -> voice. takes.json zuerst: ab da passt das Siegel erst wieder, wenn alles da ist"""
    neu, vorher = d / "neu", d / "vorher"
    if fehlt := siegel(neu):
        sys.exit(f"{neu}: {fehlt}. Nichts übernommen.")
    begonnen = (d / "takes.json").exists() and kennung(d / "takes.json") == kennung(neu / "takes.json")  # abgebrochene Übernahme
    if (d / "voice.wav").exists() and not begonnen and siegel(d) in ("", "ohne"):
        zwischen = d / "vorher.tmp"
        shutil.rmtree(zwischen, ignore_errors=True)
        zwischen.mkdir()
        for f in ("takes.json", *SATZ):
            if (d / f).exists():
                shutil.copy2(d / f, zwischen / f)
        shutil.rmtree(vorher, ignore_errors=True)
        zwischen.rename(vorher)
    for f in ("takes.json", *SATZ):
        shutil.copy2(neu / f, d / f"{f}.tmp")
        (d / f"{f}.tmp").replace(d / f)
    shutil.rmtree(neu)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("voice_dir", type=Path, nargs="?")
    ap.add_argument("--clip")
    a = ap.parse_args()
    if bool(a.clip) == bool(a.voice_dir):
        ap.error("entweder voice-Ordner oder --clip")
    d = a.voice_dir or fuer_clip(a.clip)
    if not d or not d.is_dir():
        sys.exit("kein voice-Ordner gefunden" if a.voice_dir else 0)
    fehler, offen = pruefen(d)
    for x in fehler:
        print(f"FAIL  {d}: {x}", file=sys.stderr)
    for x in offen:
        print(f"nicht geprüft: {x}")
    if not fehler and not offen:
        print("PASS")
    sys.exit(1 if fehler else 0)


if __name__ == "__main__":
    main()
