"""Misst vorhandene Videos und die Referenzbögen mit derselben Methode (nur lesen, kein Render). Phase 02.

usage: ~/claud-clips-work/venv-qwen/bin/python scripts/analysis/video_measure.py out.json [--sheets DIR] [--selftest] [--nur-bilder] name=video.mp4 ...

Pro Video (Raster 360x640, Untertitelband ausgeblendet):
- Kamera: 9 Kacheln, Phasenkorrelation mit Teilpixel, daraus Verschiebung + Zoom. Tempo in px/Bild bei 720 px Breite.
  Klassen wie in reports/motion.md: Halt < 0.3, Drift < 2, Bewegung >= 2.
- Harter Schnitt: ein Bild, dessen Ähnlichkeit zum Vorgänger einbricht, während die Bilder davor und danach zusammenpassen.
- Überblendung: 4-14 Bilder, deren Mitte eine lineare Mischung aus Anfang und Ende ist, und Anfang/Ende sind verschieden.
  Beides sind Näherungswerte: Flackern und Rütteln erzeugen falsche Treffer, Wechsel ohne großen Bildunterschied fehlen.
- Nur bei 30 Bildern/s geprüft. Bei anderer oder schwankender Bildrate bleiben Kamera- und Schnittwerte leer (None).
- Farbe: 60 gleichmäßig verteilte Bilder (Mitte jedes Sechzigstels, ab Fassung 2), Helligkeit und Sättigung wie ffmpeg signalstats (YAVG, SATAVG).
- neues_bild_anteil: Anteil der Nachbarpaare dieser Stichprobe (60 Bilder = 59 Paare) mit Ähnlichkeit < 0.5. Das ist KEINE Zahl
  von Ereignissen oder Schnitten: Schnitt, Fahrt, Zoom und Handlung sehen gleich aus, Wechsel zwischen zwei Stichproben fehlen.
--nur-bilder misst nur Farbe und Bildunterschied, mit Gegenproben (Schwelle, Startpunkt, JPEG, fester Abstand 0.9 s).
Fassung 1 (docs/data/phase02_messung.json) nahm jedes (n // 60)-te Bild und verlor so bis zu 4 s am Ende.
Referenzbögen (60 Bilder pro Short) liefern nur Farbe und den Bildwechsel zwischen Nachbarbildern.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

W, H = 360, 640
PROBEN, SCHWELLE, REF_ABSTAND = 60, 0.5, 0.9
TILES = [(r, c) for r in ((0.03, 0.28), (0.28, 0.55), (0.82, 0.98)) for c in ((0.02, 0.34), (0.34, 0.66), (0.66, 0.98))]


def rate(path):
    """Bilder/s und ob die Rate konstant ist"""
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate,avg_frame_rate", "-of", "csv=p=0",
                        str(path)], capture_output=True, text=True, check=True).stdout.strip().split(",")
    r, a = [(lambda p: float(p[0]) / float(p[1]) if float(p[1]) else 0.0)(x.split("/")) for x in o[:2]]
    return (a or r), abs(r - a) < 0.01 * r


def stichprobe(n, k=PROBEN):
    """Bildnummern, gleichmäßig über das ganze Video: Mitte jedes der k Abschnitte"""
    return sorted({int((i + 0.5) * n / k) for i in range(k)})


def anteil(small, schwelle=SCHWELLE):
    return float(np.mean([ncc(a, b) < schwelle for a, b in zip(small, small[1:])]))


def frames(path, w, h, pix, vf=""):
    n = w * h * (3 if pix == "rgb24" else 1)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"{vf}scale={w}:{h}:flags=area", "-fps_mode", "passthrough", "-f", "rawvideo",
                          "-pix_fmt", pix, "-"], stdout=subprocess.PIPE)
    while (b := p.stdout.read(n)) and len(b) == n:
        a = np.frombuffer(b, np.uint8)
        yield a.reshape((h, w, 3) if pix == "rgb24" else (h, w))


def ncc(a, b):
    a = a - a.mean(); b = b - b.mean()
    return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))


class Cam:
    def __init__(s):
        s.t = []
        for (y0, y1), (x0, x1) in TILES:
            ys, xs = int(y0 * H), int(x0 * W); h, w = int((y1 - y0) * H), int((x1 - x0) * W)
            s.t.append((ys, xs, h, w, np.outer(np.hanning(h), np.hanning(w)).astype(np.float32)))
        s.prev = None

    def step(s, g):
        F = []
        for ys, xs, h, w, win in s.t:
            t = g[ys:ys + h, xs:xs + w]; F.append(np.fft.rfft2((t - t.mean()) * win))
        out = None
        if s.prev is not None:
            P = []
            for (ys, xs, h, w, _), A, B in zip(s.t, s.prev, F):
                X = B * np.conj(A); X /= np.abs(X) + 50.0
                r = np.fft.irfft2(X, (h, w)); i = int(r.argmax()); y, x = divmod(i, w); pk = r[y, x]
                def sub(m, c, p):
                    d = m - 2 * c + p
                    return 0.0 if abs(d) < 1e-9 else float(np.clip(0.5 * (m - p) / d, -.5, .5))
                dy = y + sub(r[y - 1, x], pk, r[(y + 1) % h, x]); dx = x + sub(r[y, x - 1], pk, r[y, (x + 1) % w])
                P.append((xs + w / 2 - W / 2, ys + h / 2 - H / 2, dx - w if dx > w / 2 else dx, dy - h if dy > h / 2 else dy, pk))
            P = np.array(P); ok = P[:, 4] > 0.08
            if ok.sum() >= 4:
                for _ in range(3):
                    q = P[ok]; n = len(q)
                    A = np.zeros((2 * n, 3)); A[:n, 0] = 1; A[:n, 2] = q[:, 0]; A[n:, 1] = 1; A[n:, 2] = q[:, 1]
                    b = np.r_[q[:, 2], q[:, 3]]; sol = np.linalg.lstsq(A, b, rcond=None)[0]
                    res = np.hypot(P[:, 2] - sol[0] - sol[2] * P[:, 0], P[:, 3] - sol[1] - sol[2] * P[:, 1])
                    new = (P[:, 4] > 0.08) & (res < max(0.6, 2 * np.median(res[ok])))
                    if new.sum() < 4: break
                    ok = new
                out = (float(np.hypot(sol[0], sol[1]) * 2 + abs(sol[2]) * 734), float(sol[2]))
        s.prev = F
        return out


def color(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) for i in range(3)]
    y = 16 + 0.1826 * r + 0.6142 * g + 0.0620 * b
    u = -0.1006 * r - 0.3386 * g + 0.4392 * b; v = 0.4392 * r - 0.3989 * g - 0.0403 * b
    k = np.ones(y.shape, bool); h = y.shape[0]; k[int(.60 * h):int(.80 * h)] = False
    return float(y[k].mean()), float(np.hypot(u, v)[k].mean()), float(np.percentile(y[k], 10)), float(np.percentile(y[k], 90))


def summ(cols, small, dt=None):
    c = np.array(cols); q = lambda i: [round(float(np.percentile(c[:, i], p)), 1) for p in (10, 50, 90)]
    d = {"YAVG_p10_50_90": q(0), "SAT_p10_50_90": q(1), "Y10_med": q(2)[1], "Y90_med": q(3)[1],
         "dunkle_bilder": round(float((c[:, 0] < 90).mean()), 2), "neues_bild_anteil": round(anteil(small), 2)}
    if dt: d["abstand_s"] = round(dt, 2)
    return d


def blur(rgb):
    g = rgb.astype(np.float32).mean(2); h, w = g.shape; g = np.delete(g, slice(int(.6 * h), int(.8 * h)), 0)
    k = 8; g = g[:g.shape[0] // k * k, :w // k * k]; return g.reshape(g.shape[0] // k, k, -1, k).mean((1, 3))


def wechsel(sm):
    """harte Schnitte und Überblendungen aus kleinen Graubildern (30 Bilder/s), Näherung"""
    n = len(sm); s1 = np.array([1.0] + [ncc(sm[i - 1], sm[i]) for i in range(1, n)])
    cuts, diss = [], []
    for i in range(2, n - 2):
        if s1[i] < 0.75 and s1[i - 1] > s1[i] + .12 and s1[i + 1] > s1[i] + .12: cuts.append(i)
    i = 0
    while i < n - 6:
        hit = None
        for L in (6, 8, 10, 12):
            if i + L >= n or any(i <= c <= i + L for c in cuts): continue
            a, b = sm[i], sm[i + L]; d = b - a; e = (d * d).sum()
            if ncc(a, b) > 0.72: continue
            al, ok = [], True
            for j in range(1, L):
                x = sm[i + j] - a; k = float((x * d).sum() / e); r = ((x - k * d) ** 2).sum() / e; al.append(k); ok &= r < 0.045
            if ok and all(q >= p - .02 for p, q in zip(al, al[1:])) and .25 < al[len(al) // 2] < .75: hit = L; break
        if hit: diss.append([i, i + hit]); i += hit + 4
        else: i += 1
    return cuts, diss


def bilder(path):
    """Farbe und Bildunterschied über das ganze Video, dazu Gegenproben"""
    fps, _ = rate(path); sm = []; n = sum(1 for _ in frames(path, 36, 64, "gray")); ix = stichprobe(n); iset = set(ix); fs = []
    for i, f in enumerate(frames(path, 180, 320, "rgb24")):
        sm.append(blur(f))
        if i in iset: fs.append(f.copy())
    ph = [anteil([sm[int((i + p) * n / PROBEN)] for i in range(PROBEN)]) for p in np.arange(.05, 1, .1)] if n >= PROBEN else []
    lag = round(REF_ABSTAND * fps); d = [ncc(a, b) < SCHWELLE for a, b in zip(sm, sm[lag:])]
    return {"bilder": n, "fps": round(fps, 3), "letzte_probe_s": round(ix[-1] / fps, 2), "dauer_s": round(n / fps, 2),
            **summ([color(f) for f in fs], [blur(f) for f in fs], n / PROBEN / fps), "paare": len(fs) - 1,
            "anteil_schwelle_04_05_06": [round(anteil([blur(f) for f in fs], t), 2) for t in (.4, .5, .6)],
            "anteil_startpunkt_min_max": [round(float(x), 2) for x in (min(ph), max(ph))] if ph else None,
            "anteil_als_jpeg_bogen": round(anteil([blur(f) for f in jpeg_bogen(fs)]), 2) if len(fs) == PROBEN else None,
            "anteil_alle_paare_09s": round(float(np.mean(d)), 2) if d else None}


def zellen(im):
    return [im[r * 320:r * 320 + 320, c * 180:c * 180 + 180] for r in range(6) for c in range(10)]


def jpeg_bogen(fs, q=75):
    """dieselben 60 Bilder wie ein Referenzbogen: 10x6-Bogen, JPEG, wieder zerlegt (nur im Speicher)"""
    import io; from PIL import Image
    im = np.vstack([np.hstack(fs[r * 10:r * 10 + 10]) for r in range(6)]); b = io.BytesIO(); Image.fromarray(im).save(b, "JPEG", quality=q)
    return zellen(np.array(Image.open(b)))


def video(path):
    fps, fest = rate(path)
    if not fest or abs(fps - 30) > 0.05:
        return {**bilder(path), "hinweis": f"{fps:.2f} Bilder/s, fest={fest}: Kamera und Schnitte nicht gemessen",
                "harte_schnitte": None, "ueberblendungen": None, "wechsel_pro_min": None, "kamera_halt_drift_bewegung": None, "fahrten_pro_10s": None}
    cam, sp, zo, sm = Cam(), [], [], []
    for g in frames(path, W, H, "gray"):
        g = g.astype(np.float32); m = cam.step(g)
        if sm: sp.append(m[0] if m else np.nan); zo.append(m[1] if m else np.nan)
        t = np.delete(g, slice(int(.6 * H), int(.8 * H)), 0); sm.append(t[:, :].reshape(-1, 8, W // 8, 8).mean((1, 3)))
    n = len(sm); cuts, diss = wechsel(sm)
    sp = np.array(sp); zo = np.array(zo); mask = np.isfinite(sp)
    for c in cuts: mask[max(0, c - 2):c + 1] = False
    for a, b in diss: mask[max(0, a - 1):b + 1] = False
    v = sp[mask]; dur = n / 30
    ed = sorted(cuts + [(a + b) // 2 for a, b in diss]); L = np.diff([0] + ed + [n]) / 30
    # Bewegungsschübe: Spitzen >= 6 px/Bild, geglättet, mindestens 10 Bilder Abstand
    g = np.convolve(np.where(mask, np.nan_to_num(sp), 0), [.25, .5, .25], "same"); pk = []
    for i in range(1, len(g) - 1):
        if g[i] >= 6 and g[i] == g[max(0, i - 10):i + 11].max(): pk.append(i)
    return {"dauer_s": round(dur, 1), "harte_schnitte": [round(c / 30, 2) for c in cuts], "ueberblendungen": [round(a / 30, 2) for a, _ in diss],
            "wechsel_pro_min": round(len(ed) / dur * 60, 1), "laenge_s_min_med_max": [round(float(x), 2) for x in (L.min(), np.median(L), L.max())],
            "kamera_halt_drift_bewegung": [round(float(x), 2) for x in ((v < .3).mean(), ((v >= .3) & (v < 2)).mean(), (v >= 2).mean())],
            "kamera_median_p90": [round(float(x), 1) for x in (np.median(v), np.percentile(v, 90))],
            "fahrten_pro_10s": round(len(pk) / dur * 10, 1), "kamera_auswertbar": round(float(mask.mean()), 2),
            **bilder(path)}


def sheets(d):
    out = {}
    for f in sorted(Path(d).glob("*_sheet.jpg")):
        im = next(frames(f, 1800, 1920, "rgb24")); t = zellen(im); b = [blur(x) for x in t]
        out[f.stem[:7]] = {**summ([color(x) for x in t], b), "paare": len(b) - 1, "anteil_schwelle_04_05_06": [round(anteil(b, x), 2) for x in (.4, .5, .6)]}
    return out


def selftest():
    rng = np.random.default_rng(1); from scipy.ndimage import gaussian_filter, affine_transform
    big = gaussian_filter(rng.random((900, 620)), 1.5); big = (big - big.min()) / np.ptp(big) * 255
    for dx, z in ((0, 0), (.1, 0), (.4, 0), (1, 0), (5, 0), (0, .002), (0, .01), (12, 0)):
        c = Cam(); r = []
        for k in range(4):
            s = 1 / (1 + z) ** k; o = np.array([450, 310]) - s * np.array([320, 180]) - np.array([0, dx * k])
            r.append(c.step(affine_transform(big, [s, s], o, (H, W), order=3).astype(np.float32)))
        print(f"soll {dx * 2 + z * 734:.2f} px/Bild  ist {np.mean([x[0] for x in r[1:] if x]):.2f}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--selftest" in a: selftest(); sys.exit()
    out = Path(a[0]); res = json.loads(out.read_text()) if out.exists() else {}
    if "--sheets" in a: res["referenzboegen"] = sheets(a[a.index("--sheets") + 1])
    for x in a[1:]:
        if "=" in x:
            k, p = x.split("=", 1); res[k] = {"datei": Path(p).name, **(bilder if "--nur-bilder" in a else video)(p)}; print(k, json.dumps(res[k], ensure_ascii=False), flush=True)
    out.write_text(json.dumps(res, indent=1, ensure_ascii=False))
