"""Kontrast von Schrift im fertigen Bild, nach Licht, Leuchten, Farbkorrektur und Unschärfe (docs/LICHT.md, Lesefläche). Ziel für wichtige Schrift: 4,5 : 1.

    python3 scripts/schrift_messen.py <bild.png> x0 y0 x1 y1 [x0 y0 x1 y1 ...]      Felder in Bildpunkten, eng um die Schrift; Ende mit 1 unter 4,5

Papier ist der Median der helleren Hälfte, Tinte das dunkelste Zwanzigstel. Im Feld darf nur Schrift auf einem Grund liegen, sonst misst man die Hand mit."""
from __future__ import annotations
import sys

ZIEL = 4.5


def hell(rgb):
    import numpy as np
    c = np.asarray(rgb, dtype=float)[..., :3] / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) @ np.array([0.2126, 0.7152, 0.0722])


def kontrast(rgb) -> float:
    import numpy as np
    l = np.sort(hell(rgb).ravel())
    if l.size < 50:
        raise ValueError("Feld zu klein")
    a, b = float(np.median(l[l.size // 2:])), float(np.median(l[: max(1, l.size // 20)]))
    return (a + 0.05) / (b + 0.05)


def main() -> int:
    from PIL import Image
    w = sys.argv[1:]
    if len(w) < 5 or (len(w) - 1) % 4:
        print(__doc__); return 2
    bild, z, schlecht = Image.open(w[0]).convert("RGB"), [int(x) for x in w[1:]], False
    for i in range(0, len(z), 4):
        k = kontrast(bild.crop(z[i:i + 4])); schlecht |= k < ZIEL
        print(f"{z[i:i + 4]}: {k:.1f} : 1 {'ok' if k >= ZIEL else 'ZU WENIG'}")
    return int(schlecht)


if __name__ == "__main__":
    sys.exit(main())
