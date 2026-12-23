"""Findet zerstörte Bilder in einem Video: Der Browser wiederholt dann eine Bildkachel über das ganze Bild (Pokal-Test, 2026-12-24).
usage: python scripts/bildfehler.py <video.mp4> [...]   Endet mit 1, wenn Bilder kaputt sind"""
import subprocess, sys
import numpy as np

B, H = 180, 320


def kaputt(bild: np.ndarray) -> bool:
    """gleicht sich das Bild selbst, wenn man es um eine Kachelhöhe verschiebt?"""
    unruhe = np.abs(np.diff(bild, axis=0)).mean()
    return min(np.abs(bild[s:] - bild[:-s]).mean() for s in range(40, 161)) < 0.6 * unruhe


def pruefe(video: str) -> list[int]:
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={B}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return [i for i, b in enumerate(np.frombuffer(roh, np.uint8).reshape(-1, H, B).astype(float)) if kaputt(b)]


if __name__ == "__main__":
    schlecht = {v: pruefe(v) for v in sys.argv[1:]}
    for v, l in schlecht.items():
        print(f"{v}: {len(l)} kaputte Bilder {l}")
    sys.exit(any(schlecht.values()))
