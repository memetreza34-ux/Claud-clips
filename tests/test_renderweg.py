"""Renderweg (scripts/renderweg.py, docs/RENDERN.md) mit künstlichen Mini-Filmen aus ffmpeg. Kein Remotion, kein Clip."""
import contextlib
import importlib.util
import io
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import renderweg as W  # noqa: E402
FEHLT = importlib.util.find_spec("numpy") is None or importlib.util.find_spec("PIL") is None or not shutil.which("ffmpeg")
N = 90
SPERRE = "x\n## 0. Produktionssperre\n\n**Status: AKTIV**\n{}\n\n## 1. Rang\n"


class Regeln(unittest.TestCase):
    def test_teile_decken_jedes_bild_genau_einmal_ab(self):
        for n in (1, 299, 300, 301, 374, 375, 1962):
            t = W.teile(n); self.assertEqual([i for a, b in t for i in range(a, b + 1)], list(range(n)))
        self.assertEqual(W.teile(310), [(0, 309)]); self.assertEqual(len(W.teile(1962)), 7)

    def test_sperre_gilt_ausser_fuer_den_genannten_clip(self):
        ja = "Renderfreigabe: peigneur, Arman, 2026-12-31"
        W.freigabe("peigneur", SPERRE.format(ja))
        for t in ("", ja.replace("peigneur", "wal"), "> " + ja, ja.replace("Arman", "Claude")):
            with self.assertRaises(SystemExit): W.freigabe("peigneur", SPERRE.format(t))
        with self.assertRaises(SystemExit): W.freigabe("peigneur", SPERRE.format("") + ja)  # steht im falschen Abschnitt


@unittest.skipIf(FEHLT, "numpy, PIL oder ffmpeg fehlt")
class Ablauf(unittest.TestCase):
    def setUp(self):
        self.d = Path(tempfile.mkdtemp()); self.addCleanup(shutil.rmtree, self.d)
        self.p = self.d / "projects/mini"; (self.p / "audio").mkdir(parents=True); (self.d / "src/videos/mini").mkdir(parents=True); (self.d / "tmp").mkdir(); self.out = self.d / "out"
        (self.p / "shots.json").write_text('{"fassung": 2}'); (self.d / "src/videos/mini/index.tsx").write_text("//")
        self.shots = self.d / "s.json"; self.shots.write_text(json.dumps({"total": N, "shots": [{"id": 1, "a": 0, "b": N}], "xfade": []}))
        self.ton(); self.befehle, self.kaputt = [], 0
        for x in (mock.patch.object(W, "ROOT", self.d), mock.patch.object(W, "freigabe"), mock.patch.object(W, "FREI_GB", 0.1)): x.start(); self.addCleanup(x.stop)
        shutil.copytree(Path(__file__).resolve().parents[1] / "scripts", self.d / "scripts", ignore=shutil.ignore_patterns("blender", "analysis", "__pycache__"))
        self.stempel()

    def stempel(self): (self.p / "audio/plan.txt").write_text(W.tonplan(self.p))

    def ton(self, s=N / 30, db=-15.0):
        """Rauschen mit wechselnder Stärke, auf Ziellautheit"""
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"anoisesrc=r=48000:a=0.3:seed=3:d={s},lowpass=f=2000,tremolo=f=3:d=0.6,loudnorm=I={db}:TP=-2,aresample=48000", "-ac", "2", str(self.p / "audio/mix.wav")], check=True)

    def lauf(self, titel, befehl, zeiten):
        """statt Remotion: Testbild von ffmpeg"""
        self.befehle.append(titel)
        if titel == "Paket": p = next(Path(x[10:]) for x in befehl if x.startswith("--out-dir=")); p.mkdir(parents=True); (p / "index.html").touch()
        if titel.startswith("Render"):
            a, b = map(int, next(x for x in befehl if x.startswith("--frames="))[9:].split("-")); self.kaputt -= 1
            kachel = ",crop=540:232:0:0,split=5[a][b][c][d][e];[a][b][c][d][e]vstack=5,crop=540:960:0:0" if self.kaputt >= 0 else ""
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"mandelbrot=s=540x960:r=30,trim=start_frame={a}:end_frame={b + 1},setpts=PTS-STARTPTS{kachel}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "ultrafast", befehl[5]], check=True)

    def film(self, version="v1", **k):
        with contextlib.redirect_stdout(io.StringIO()) as f:
            try: r = W.film("mini", version, "Mini", self.out, self.d / "tmp", self.shots, True, "chrome", self.lauf, k.pop("flicken", False), 40); return r, f.getvalue()
            except SystemExit as e: return str(e), f.getvalue()

    def test_guter_film_besteht_und_geht_nach_abbruch_weiter(self):
        r, text = self.film(); self.assertEqual(r, self.out / "mini_v1.mp4", f"{r}\n{text}"); self.assertIn("BESTANDEN", text)
        self.assertEqual([x for x in self.befehle if x.startswith("Render")], ["Render 0-39", "Render 40-79", "Render 80-89"])
        self.assertIn("gibt es schon", self.film()[0])
        teile = sorted(self.out.glob("teile_*/*.mp4")); teile[1].unlink(); self.befehle.clear()
        self.assertEqual(self.film("v2")[0], self.out / "mini_v2.mp4"); self.assertEqual([x for x in self.befehle if x.startswith(("Render", "Paket"))], ["Render 40-79"])
        (self.d / "src/neu.ts").write_text("//"); self.befehle.clear(); self.film("v3"); self.assertEqual(sum(x.startswith(("Render", "Paket")) for x in self.befehle), 4)  # neuer Code: keine alten Teile

    def test_kaputtes_teil_wird_einmal_wiederholt_dann_ist_schluss(self):
        self.kaputt = 1; r, text = self.film(); self.assertEqual(r, self.out / "mini_v1.mp4", text); self.assertIn("zerstörte Bilder", text); self.assertEqual(self.befehle.count("Render 0-39"), 2)
        self.kaputt = 2; (self.d / "src/a.ts").write_text("//"); r, _ = self.film("v2"); self.assertIn("zweimal fehlgeschlagen", str(r)); self.assertFalse((self.out / "mini_v2.mp4").exists())

    def test_vorpruefung_haelt_an_bevor_gerendert_wird(self):
        (self.p / "shots.json").write_text('{"fassung": 2, "ende": 1}'); self.assertIn("passt nicht zum Plan", self.film()[0]); self.stempel()
        self.ton(2.0); self.assertIn("60 Bilder, der Film 90", self.film()[0]); self.ton()
        with mock.patch.object(W, "FREI_GB", 1e6): self.assertIn("GB frei", self.film()[0])
        self.assertEqual(self.befehle, [])

    def test_fehler_im_plan_haelt_vor_paket_und_render_an(self):
        def lauf(titel, befehl, zeiten):
            self.befehle.append(titel)
            if titel == "Planprüfung": self.assertEqual(befehl, ["node", "scripts/plan_pruefen.mjs", "mini"]); raise SystemExit("Planprüfung failed (1)")
        with mock.patch.object(self, "lauf", lauf): self.assertIn("Planprüfung", self.film()[0])
        self.assertEqual(self.befehle, ["Codeprüfung", "Kameraprüfung", "Planprüfung"])

    def test_geplante_ruhe_entschuldigt_nur_das_stehende_bild(self):
        v = self.d / "ruhe.mp4"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"mandelbrot=s=540x960:r=30,trim=end_frame={N},loop=20:1:40,setpts=N/30/TB", "-f", "lavfi", "-i", "anoisesrc=r=48000:a=0.1", "-frames:v", str(N), "-shortest", "-c:v", "libx264", "-qp", "0", "-pix_fmt", "yuv420p", "-preset", "ultrafast", str(v)], check=True)
        def hart(**mehr):
            s = self.d / "r.json"; s.write_text(json.dumps({**json.loads(self.shots.read_text()), **mehr})); return subprocess.run([sys.executable, str(self.d / "scripts/short_qa.py"), str(v), str(self.d / "qa"), str(s), "--streng"], capture_output=True, text=True).stdout
        self.assertIn("HART stehendes Bild", hart()); self.assertNotIn("HART stehendes Bild", hart(ruhe=[[40, 60]])); self.assertIn("HART stehendes Bild", hart(ruhe=[[40, 48]]))

    def test_zu_leiser_ton_bekommt_nie_den_richtigen_namen(self):
        self.ton(db=-24); r, _ = self.film(); self.assertIn("Lautheit", str(r)); self.assertTrue((self.out / "mini_v1.FEHLER.mp4").exists()); self.assertFalse((self.out / "mini_v1.mp4").exists())

    def test_versatz_des_tons_wird_gemessen(self):
        r, _ = self.film(); mix = self.p / "audio/mix.wav"; self.assertLess(abs(W.tonversatz(r, mix)[0]), 5)
        spaet = self.d / "spaet.wav"; subprocess.run(["ffmpeg", "-v", "error", "-i", str(mix), "-af", "adelay=100:all=1", str(spaet)], check=True); self.assertAlmostEqual(W.tonversatz(spaet, mix)[0], 100, delta=2)


if __name__ == "__main__":
    unittest.main()
