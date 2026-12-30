"""Stimmproben ohne Modell: Ausnahme von der Sperre, Auswahl, Messung."""
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

import test_aufnahme as T
import script_check as S


class Ausnahme(unittest.TestCase):
    def test_nur_text_ort_und_ein_lauf(self):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d).resolve(); (r / "docs").mkdir(); p = r / "SCRIPT.md"; o = r / "out/stimmen"; p.write_text("Format: Deutsch\n\n## Voice-over\nDer Toast fällt.")
            gut = f"Stimmproben erlaubt: {S.fingerabdruck(['Der Toast fällt.'])}, Arman, 2026-12-30"
            def halt(zeile=gut, ziel=o):
                (r / "docs/PRODUCTION_STANDARD.md").write_text(f"## 0. Sperre\n\n**Status: AKTIV**\n\n{zeile}\n\n## 1. Mehr\n")
                self.assertTrue(S.sperre()); return " ".join(m for _, _, m in S.stimmproben_pruefen(p, ziel))
            with mock.patch.object(S, "ROOT", r), mock.patch.object(S, "heute", lambda: date(2026, 12, 31)):
                self.assertEqual(halt(), "")
                self.assertTrue(S.hoerprobe_pruefen(p, r / "out/stimme/A", "A", True)[0])  # öffnet die andere Ausnahme nicht
                for z in ("", gut.replace("erlaubt", "verbraucht"), gut.replace("Stimmproben", "Hörprobe"), gut + "\n" + gut, gut.replace("Arman", "Claude")): self.assertIn("aktiv", halt(z), z)
                (r / "docs/PRODUCTION_STANDARD.md").write_text(f"## 0. Sperre\n\n{gut}\n"); self.assertTrue(S.stimmproben_pruefen(p, r / "out/stimmen_g", "Stimmprobe G", "out/stimmen_g"))  # eine Ausnahme öffnet die nächste nicht
                self.assertIn("Ziel", halt(ziel=r / "projects/x/voice")); o.mkdir(parents=True); self.assertIn("verbraucht", halt())


@unittest.skipIf(T.FEHLT, T.FEHLT)
class Messen(unittest.TestCase):
    def test_auswahl_und_tonhoehe(self):
        import numpy as np
        import stimmprobe as P
        g = {"textfehler": [], "lage": True, "sekunden": 16, "melodie": 3.0}
        self.assertEqual(P.wahl({"A_1": {**g, "textfehler": ["x"], "melodie": 9}, "A_2": g, "A_3": {**g, "melodie": 4.0}, "B_1": {**g, "melodie": 8}}, "A"), "A_3")
        self.assertEqual(P.wahl({"A_1": {**g, "lage": False, "melodie": 9}, "A_2": {**g, "sekunden": 40, "melodie": 9}, "A_3": g}, "A"), "A_3")
        self.assertTrue(P.brauchbar(g)); self.assertFalse(any(P.brauchbar({**g, **x}) for x in ({"textfehler": ["x"]}, {"lage": False}, {"sekunden": 40})))
        with tempfile.TemporaryDirectory() as d:
            a, b = Path(d) / "a.wav", Path(d) / "b.wav"; R = 24000; s = 0.3 * np.sin(2 * np.pi * 150 * np.arange(8 * R) / R)
            P.sf.write(a, np.concatenate([s, np.zeros(R), s]), R); f = P.tempo(a, b); y, _ = P.sf.read(b)
            self.assertAlmostEqual(len(y) / R, 16.2 / f, delta=0.2); self.assertAlmostEqual(P.melodie(y, R)["hz"], 150, delta=3); self.assertLessEqual(abs(y).max(), 0.9)
        r = 24000; t = np.arange(2 * r) / r
        self.assertAlmostEqual(P.melodie(np.sin(2 * np.pi * 120 * t), r)["hz"], 120, delta=2); self.assertEqual(P.melodie(np.zeros(r), r)["hz"], 0)
        self.assertEqual(P.fehler("Ein Tisch, drei Meter hoch.", "ein Tisch 3 Meter hoch"), []); self.assertEqual(P.fehler("Der Toast", "Der Rest"), ["toast > rest"])
        self.assertEqual(len(P.woerter(P.passage())), 56)
        plan = P.json.loads(P.PLAN.read_text()); self.assertEqual("".join(plan["stimmen"]), "ABCDEF"); self.assertEqual(len({s["anweisung"] for s in plan["stimmen"].values()}), 6)


if __name__ == "__main__":
    unittest.main()
