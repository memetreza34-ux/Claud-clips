"""Zerstörte Bilder (wiederholte Browserkachel) werden erkannt, normale und ruhige nicht."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
try:
    import numpy as np
    import bildfehler
except ImportError:
    np = None


@unittest.skipIf(np is None, "numpy fehlt")
class Bildfehler(unittest.TestCase):
    def setUp(self):
        r = np.random.default_rng(1)
        self.bild = np.kron(r.uniform(0, 255, (40, 20)), np.ones((8, 9)))

    def test_kachel(self):
        self.assertTrue(bildfehler.kaputt(np.tile(self.bild[:69], (5, 1))[:320]))

    def test_normal(self):
        self.assertFalse(bildfehler.kaputt(self.bild))

    def test_einfarbig(self):
        self.assertFalse(bildfehler.kaputt(np.full((320, 180), 90.0)))


if __name__ == "__main__":
    unittest.main()
