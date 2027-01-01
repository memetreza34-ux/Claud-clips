"""Regieplan in den Python-Werkzeugen: Tonzeiten und erste Fassung aus den Szenen. Künstliche Daten."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import new_short as N  # noqa: E402
import shot_timing as T  # noqa: E402

LINES = [{"id": 0, "text": "Es kracht.", "start": 0.0, "end": 1.0}, {"id": 1, "text": "Stille.", "start": 2.0, "end": 2.5}]
WORDS = [{"w": "Es", "s": 0.0, "e": 0.3}, {"w": "kracht.", "s": 0.5, "e": 1.0}, {"w": "Stille.", "s": 2.0, "e": 2.5}]
EXPORT = {"total": 180, "shots": [{"id": 1, "a": 0, "b": 30}, {"id": 2, "a": 30, "b": 180}],
          "regie": {"vorlauf": 15, "ereignisse": [{"name": "treffer", "a": 30, "b": 30}], "toene": [{"ereignis": "treffer", "bild": 30, "sfx": "boom"}]}}


class Figurenstandard(unittest.TestCase):
    """Neue Pläne bekommen Variante E, vorhandene Pläne fasst das Werkzeug nicht an"""
    def plan(self, alt):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d); (p / "SCRIPT.md").write_text("## Szenen\n"); (p / "shots.json").write_text(json.dumps(alt))
            vorher = (p / "shots.json").read_text()
            with mock.patch.object(N.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, json.dumps({"shots": [], "total": 1, "regie": {"hinweise": []}}), "")):
                N.regieplan("probe", p, LINES, alt, False)
            return vorher, (p / "shots.json").read_text()

    def test_neuer_plan_bekommt_e(self):
        self.assertEqual(json.loads(self.plan(N.PLATZHALTER)[1])["figuren"], "E")

    def test_vorhandener_plan_bleibt(self):
        for figuren in ({}, {"figuren": "C"}, {"figuren": "E"}):
            with self.subTest(figuren):
                vorher, nachher = self.plan({"fassung": 2, **figuren, "shots": [{"place": "labor", "light": "warm"}]}); self.assertEqual(vorher, nachher)


class Ton(unittest.TestCase):
    def test_regieplan_vorlauf_stilles_ende_und_toene(self):
        z = T.zeitplan({"fassung": 2, "shots": [{}, {}]}, LINES, WORDS, [{"ereignis": "treffer", "offset": -3, "sfx": "wood"}, {"frame": 170, "sfx": "tick"}], 2.6, EXPORT)
        self.assertEqual((z["total"], z["ende"], z["vorlauf"]), (6.0, 6.0, 0.5))
        self.assertEqual((z["starts"], z["ends"]), ([0.0, 1.0], [1.0, 6.0]))
        self.assertEqual([w["s"] for w in z["words"]], [0.5, 1.0, 2.5])
        self.assertEqual([round(t["t"] * 30) for t in z["toene"]], [30, 27, 170])
        self.assertEqual(WORDS[0]["s"], 0.0)  # Eingabe bleibt unverändert

    def test_wortmarken_gehen_im_regieplan_nicht(self):
        with self.assertRaises(SystemExit):
            T.zeitplan({"fassung": 2, "shots": [{}, {}]}, LINES, WORDS, [{"shot": 1, "word": "kracht"}], 2.6, EXPORT)

    def test_geraeusch_auf_unsicherem_ereignis_haelt_an(self):
        def los(**u):
            e = {**EXPORT, "regie": {**EXPORT["regie"], "ereignisse": [{"name": "treffer", "a": 30, "b": 40, **u}]}}
            return T.zeitplan({"fassung": 2, "shots": [{}, {}]}, LINES, WORDS, [{"ereignis": "treffer", "sfx": "wood"}], 2.6, e)
        with self.assertRaises(SystemExit):
            los(unsicher="Wort „kracht“ (geschätzt)")
        self.assertEqual(los(unsicherEnde="egal, das Geräusch liegt am Beginn")["toene"][1]["t"], 1.0)

    def test_alter_plan_rechnet_wie_bisher(self):
        z = T.zeitplan({"shots": [{"lines": [0]}, {"lines": [1]}]}, LINES, WORDS, [], 2.6)
        self.assertEqual((z["starts"], z["ends"], z["total"], z["toene"]), ([0.0, 2.0], [2.0, 2.9], 3.6, None))


class Szenen(unittest.TestCase):
    def test_zeilen_notizen_und_stille(self):
        s = N.szenen_aus_skript("## Szenen\n### Szene 1 · Zeile 1-2\n- Funktion: Aufbau\n- Handlung: [wer?]\n### Szene 2 · ohne Text\n- Reaktion: starrt\n## Welt\n", 3)
        self.assertEqual([(z, n) for _, z, n in s], [([0, 1], {"zweck": "Aufbau"}), ([], {"reaktion": "starrt"})])


if __name__ == "__main__":
    unittest.main()
