"""align (scripts/words.py) und squeeze (scripts/tts.py). Künstliche Daten im Speicher, kein Modell, keine Aufnahme."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from words import align  # noqa: E402

try:
    import numpy as np
    from tts import squeeze
except ModuleNotFoundError as e:
    np, FEHLT = None, f"{e.name} fehlt in diesem Python"
else:
    FEHLT = ""


class Align(unittest.TestCase):
    def pruefe(self, skript, gehoert, dauer):
        w, fehlend = align(skript, gehoert, dauer)
        self.assertEqual([x["w"] for x in w], skript)
        zeiten = [t for x in w for t in (x["s"], x["e"])]
        self.assertEqual(zeiten, sorted(zeiten), "Zeiten müssen steigen")
        self.assertTrue(all(0 <= t <= dauer for t in zeiten))
        return w, fehlend

    def test_alles_gehoert(self):
        w, f = self.pruefe(["Der", "Wal."], [("der", .1, .3), ("Wal", .4, .9)], 1)
        self.assertEqual((w[0]["s"], w[1]["s"], f), (.1, .4, 0))

    def test_fehlendes_wort_liegt_zwischen_nachbarn(self):
        w, f = self.pruefe(["Der", "tote", "Wal"], [("Der", .1, .3), ("Wal", .8, 1)], 1.2)
        self.assertEqual((w[1]["s"], w[1]["e"], f), (.3, .8, 1))

    def test_zusaetzliches_wort_verschiebt_nichts(self):
        w, _ = self.pruefe(["Der", "Wal"], [("Der", .1, .3), ("äh", .35, .4), ("Wal", .5, .9)], 1)
        self.assertEqual(w[1]["s"], .5)

    def test_nichts_gehoert_und_leer(self):
        w, f = self.pruefe(["Eins", "zwei", "drei"], [], 3)
        self.assertEqual((w[0]["s"], round(w[-1]["e"], 9), f), (0, 3, 3))
        self.assertEqual(align([], [], 1), ([], 0))

    def test_wiederholtes_wort_und_falsche_zeiten(self):
        self.pruefe(["ja", "ja", "nein"], [("ja", .1, .2), ("ja", .3, .4), ("nein", .5, .7)], 1)
        self.pruefe(["a", "b", "c"], [("a", .5, .9), ("b", .2, .3), ("c", .6, 5)], 1)


@unittest.skipIf(np is None, FEHLT)
class Squeeze(unittest.TestCase):
    R = 24000

    def ton(self, *teile):
        """(+Sekunden) Sprache mit eindeutigen Werten, (-Sekunden) Stille"""
        out, k = [], 0
        for d in teile:
            n = round(abs(d) * self.R)
            out.append(np.zeros(n) if d < 0 else .5 * np.sin(np.arange(k, k + n) * .2) + .2 * np.sin(np.arange(k, k + n) * .0137)); k += n
        return np.concatenate(out)

    def sprache_erhalten(self, vorher, nachher):
        self.assertTrue(np.array_equal(vorher[np.abs(vorher) > .02], nachher[np.abs(nachher) > .02]), "Sprache wurde verändert")

    def test_lange_pause_gekuerzt_sprache_bleibt(self):
        a = self.ton(.5, -.6, .4, -.3, .7); b = squeeze(a, self.R, .1)
        self.sprache_erhalten(a, b)
        self.assertAlmostEqual(len(b) / self.R, 1.6 + 2 * .1, delta=.03)

    def test_kurze_pause_und_raender(self):
        a = self.ton(-.4, .5, -.08, .5, -.4); b = squeeze(a, self.R, .1)
        self.sprache_erhalten(a, b)
        self.assertAlmostEqual(len(b) / self.R, 1.08 + .04, delta=.03)

    def test_leises_wortende_bleibt(self):
        a = self.ton(.5, -.5, .5); n = round(.5 * self.R); m = round(.1 * self.R)
        a[n:n + m] = .012 * np.sin(np.arange(m) * .3)  # 10 dB über der Stilleschwelle
        b = squeeze(a, self.R, .1)
        self.assertEqual(int((np.abs(b) > .011).sum()), int((np.abs(a) > .011).sum()))

    def test_stille_und_ohne_pause(self):
        self.assertEqual(len(squeeze(np.zeros(4800), self.R, .1)), 4800)
        a = self.ton(1); self.assertEqual(len(squeeze(a, self.R, .1)), len(a))

    def test_ton_am_dateiende_ausserhalb_des_rasters(self):
        a = np.concatenate([self.ton(.5), .5 * np.ones(200)])  # Rest kürzer als ein 10-ms-Fenster
        self.assertEqual(len(squeeze(a, self.R, .1)), len(a))


if __name__ == "__main__":
    unittest.main()
