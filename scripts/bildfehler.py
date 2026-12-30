"""Findet zerstörte Bilder in einem Video: Der Browser wiederholt dann eine Bildkachel über das ganze Bild (Pokal-Test, 2026-12-24).
Findet nur diesen Fehler, keine allgemeine Bildprüfung.
usage: python scripts/bildfehler.py [--bilder 270] <video.mp4> [...]   Endet mit 1, wenn Bilder kaputt sind oder die Zahl nicht stimmt"""
import argparse
import shutil
import subprocess
import sys

import numpy as np

B, H = 180, 320


def kaputt(bild: np.ndarray) -> bool:
    """gleicht sich das Bild selbst, wenn man es um eine Kachelhöhe verschiebt?"""
    unruhe = np.abs(np.diff(bild, axis=0)).mean()
    return min(np.abs(bild[s:] - bild[:-s]).mean() for s in range(40, 161)) < 0.6 * unruhe


def pruefe(video: str) -> tuple[int, list[int]]:
    """Zahl der Bilder und die Nummern der zerstörten"""
    befehl = ["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={B}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"]
    n, schlecht = 0, []
    with subprocess.Popen(befehl, stdout=subprocess.PIPE) as p:  # Bild für Bild, damit auch lange Videos in den Speicher passen
        while len(roh := p.stdout.read(B * H)) == B * H:
            if kaputt(np.frombuffer(roh, np.uint8).reshape(H, B).astype(np.float32)):
                schlecht.append(n)
            n += 1
    if p.returncode:
        raise subprocess.CalledProcessError(p.returncode, befehl)
    return n, schlecht


def main() -> int:
    a = argparse.ArgumentParser()
    a.add_argument("--bilder", type=int, help="erwartete Bildzahl")
    a.add_argument("--bereit", action="store_true", help="nur prüfen, ob die Werkzeuge da sind")
    a.add_argument("videos", nargs="*")
    o = a.parse_args()
    if o.bereit:
        return 0 if shutil.which("ffmpeg") else 1
    if not o.videos:
        a.error("kein Video angegeben")
    schlecht = False
    for v in o.videos:
        n, l = pruefe(v)
        falsch = n == 0 or (o.bilder is not None and n != o.bilder)
        schlecht |= falsch or bool(l)
        print(f"{v}: {len(l)} kaputte Bilder {l}, {n} Bilder" + (f", erwartet {o.bilder}" if falsch else ""))
        if not falsch and not l:
            print(f"BESTANDEN {n}")
    return int(schlecht)


if __name__ == "__main__":
    sys.exit(main())
