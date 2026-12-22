"""Kleine Tests ohne Dateien: alle Bilder entstehen im Speicher.
usage: ~/claud-clips-work/venv-qwen/bin/python -m unittest discover -s scripts/analysis -v"""
import sys, unittest
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter, zoom
sys.path.insert(0, str(Path(__file__).parent))
import video_measure as vm


def szene(seed, h=128, w=90):
    a = gaussian_filter(np.random.default_rng(seed).random((h, w)), 6); return (a - a.min()) / np.ptp(a) * 255


def fest(*teile):
    return [szene(s) for s, n in teile for _ in range(n)]


class Stichprobe(unittest.TestCase):
    def test_deckt_das_ganze_video_ab(self):
        for n in (60, 119, 411, 1720, 1893, 4482):
            ix = vm.stichprobe(n)
            self.assertEqual(len(ix), 60); self.assertLess(ix[0], n / 60); self.assertGreaterEqual(ix[-1], n - n / 60 - 1); self.assertLess(ix[-1], n)
            self.assertLessEqual(np.ptp(np.diff(ix)), 1)

    def test_kurzes_video_ohne_doppelte_bilder(self):
        self.assertEqual(vm.stichprobe(30), list(range(30)))


class Bildunterschied(unittest.TestCase):
    a = szene(1, 160, 160)

    def test_helligkeit_allein_zaehlt_nicht(self):
        self.assertGreater(vm.ncc(self.a, self.a * .5 + 10), .99)

    def test_anderes_motiv_zaehlt(self):
        self.assertLess(vm.ncc(self.a, szene(2, 160, 160)), .5)

    def test_grosse_fahrt_zaehlt_wie_ein_neues_bild(self):
        """gewollt festgehalten: das Maß kann Fahrt und Schnitt NICHT unterscheiden"""
        self.assertGreater(vm.ncc(self.a[:, :120], self.a[:, 2:122]), .5); self.assertLess(vm.ncc(self.a[:, :120], self.a[:, 40:]), .5)

    def test_wechsel_und_zurueck_zwischen_zwei_proben_bleibt_unsichtbar(self):
        film = fest((1, 10), (2, 10), (1, 10)); self.assertEqual(vm.anteil([film[0], film[29]]), 0)


class Schnitte(unittest.TestCase):
    def test_kein_wechsel(self):
        self.assertEqual(vm.wechsel(fest((1, 60))), ([], []))

    def test_harter_schnitt(self):
        self.assertEqual(vm.wechsel(fest((1, 30), (2, 30))), ([30], []))

    def test_ueberblendung_8_bilder(self):
        a, b = szene(1), szene(2); f = [a] * 30 + [a + (b - a) * k / 9 for k in range(1, 9)] + [b] * 30
        c, d = vm.wechsel(f); self.assertEqual(c, []); self.assertEqual(len(d), 1); self.assertTrue(24 <= d[0][0] <= 32)

    def test_langsamer_schwenk_ist_kein_schnitt(self):
        g = szene(3, 128, 200); self.assertEqual(vm.wechsel([g[:, i:i + 90] for i in range(60)])[0], [])

    def test_bekannte_grenze_einzelnes_fremdbild(self):
        """Grenze, kein Wunschverhalten: ein Blitzbild ist kein Ortswechsel und darf höchstens als 1 Treffer erscheinen"""
        self.assertLessEqual(len(vm.wechsel(fest((1, 30), (2, 1), (1, 30)))[0]), 1)


if __name__ == "__main__":
    unittest.main()
