"""Neuer Tonweg (scripts/klang.py, docs/KLANG.md). Nur Zahlen, es wird keine Tondatei ins Projekt geschrieben."""
import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
FEHLT = [m for m in ("numpy", "scipy", "soundfile") if importlib.util.find_spec(m) is None]
if not FEHLT:
    import numpy as np
    import klang as K
    import mix_audio as M
    import music_gm as GM
DA = not FEHLT and any(o.exists() for o in K.ORTE)
SPIELT = DA and GM.available()


def szene(n_s=16.0):
    """Stimme aus Rauschen: spricht 0,5 bis 4 s, 5 bis 9 s, 11 bis 15 s"""
    n = int(n_s * K.SR); r = np.random.default_rng(1); v = np.zeros(n); words = []
    for a, b in ((0.5, 4), (5, 9), (11, 15)):
        for s in np.arange(a, b, 0.5):
            i, j = int(s * K.SR), int((s + 0.45) * K.SR); v[i:j] = K.dsp.bp(r.standard_normal(j - i), 200, 3000, 1) * np.hanning(j - i); words.append({"w": "Wort", "s": float(s), "e": float(s + 0.45)})
    ev = {"knall": 10.5, "platsch": 4.5}
    Z = {"starts": [0.0, 5.0, 10.0], "ends": [5.0, 10.0, n_s], "ende": n_s, "words": words,
         "toene": [{"sfx": k, "t": t, "bild": round(t * 30), "ereignis": k, "raum": "aussen"} for k, t in ev.items()]}
    return np.stack([v, v]) * 0.3, [{"mood": "hook", "ambience": "see"}, {"mood": "escalate", "ambience": "see"}, {"mood": "action", "ambience": "abfluss"}], Z, ev


@unittest.skipIf(FEHLT, f"fehlt: {FEHLT}")
class Rechnung(unittest.TestCase):
    def test_spitze_findet_den_schlag_nicht_den_dateianfang(self):
        x = np.zeros(K.SR); x[:] = 0.01; x[24000:24400] = 1
        self.assertAlmostEqual(K.spitze(x), 0.504, delta=0.006)

    def test_absenken_geht_vor_dem_wort_herunter_und_nachher_weich_zurueck(self):
        k = K.sprechkurve(4 * K.SR, [{"s": 1.0, "e": 1.4}, {"s": 1.6, "e": 2.0}])
        an = lambda t: k[int(t * K.SR)]
        self.assertEqual((an(0.85), an(3.0)), (0, 0)); self.assertGreater(an(1.0), 0.99); self.assertGreater(an(1.5), 0.99)  # kurze Lücke pumpt nicht
        self.assertTrue(0.2 < an(2.33) < 0.8)
        self.assertLess(np.abs(np.diff(k)).max(), 0.001)  # kein Knacken

    def test_puls_wird_mit_der_stimmung_dichter(self):
        zahl = [sum(e[2][0] & 0xF0 == 0x90 for e in K.puls_noten([m], [0.0], 40, schluss="keiner")) for m in ("silent", "night", "hook", "groove", "escalate", "action")]
        self.assertEqual(zahl, sorted(set(zahl))); self.assertEqual(zahl[0], 0)

    def test_stille_marke_laesst_keine_note_im_fenster(self):
        t = [e[0] * 0.6 for e in K.puls_noten(["action"], [0.0], 20, stille=[(9.5, 10.0)]) if e[2][0] & 0xF0 == 0x90]
        self.assertFalse([x for x in t if 9.5 <= x < 10.0 - 1e-6]); self.assertTrue([x for x in t if 9 < x < 9.5]); self.assertTrue([x for x in t if 10 <= x < 10.5])

    def test_tempo_und_grundton_wirken(self):
        a, b = (K.puls_noten(["groove"], [0.0], 24, 100, g) for g in (0, 4))
        self.assertEqual({y[2][1] - x[2][1] for x, y in zip(a, b) if x[2][0] & 0x0F not in (9, 2) and y[2][0] & 0x0F not in (9, 2)}, {4})
        self.assertGreater(len(K.puls_noten(["groove"], [0.0], 24, 140)), len(K.puls_noten(["groove"], [0.0], 24, 80)))

    def test_alte_partitur_bleibt_byte_gleich(self):
        ev = [(0.0, 1, bytes([0x90, 60, 80])), (1.0, 0, bytes([0x80, 60, 0]))]
        with tempfile.TemporaryDirectory() as d:
            GM.write_midi(ev, Path(d) / "a.mid"); GM.write_midi(ev, Path(d) / "b.mid", 100, K.PROGRAMME); a, b = ((Path(d) / n).read_bytes() for n in ("a.mid", "b.mid"))
        self.assertIn(b"\xff\x51\x03" + int(60e6 / 112).to_bytes(3, "big"), a); self.assertIn(b"\xff\x51\x03" + int(6e5).to_bytes(3, "big"), b)

    def test_plan_wird_geprueft(self):
        self.assertEqual(K.pruefe({"stil": "puls", "tempo": 100, "stille": [{"vor": "knall"}]}, {"knall": 3}), [])
        for k in ({"laut": 1}, {"stil": "jazz"}, {"tempo": 300}, {"grund": "H"}, {"musik": 3}, {"stille": [{"vor": "nix"}]}, {"stil": "schelm", "tempo": 90}, {"schluss": "bumm"}):
            self.assertEqual(len(K.pruefe(k, {"knall": 3})), 1, k)

    def test_fehlende_aufnahme_bricht_ab_statt_still_zu_ersetzen(self):
        with self.assertRaises(SystemExit) as e:
            K.aufnahme("gibt_es_nicht")
        self.assertIn("gibt_es_nicht", str(e.exception))
        with self.assertRaises(SystemExit):
            K.ton({"sfx": "quietscheente"}, 0)

    def test_alter_weg_warnt_beim_ersatzton(self):
        import io
        with mock.patch.object(M, "SAMPLES", Path("/gibt/es/nicht")), mock.patch.dict(M._cache, clear=True), mock.patch("sys.stderr", io.StringIO()) as f:
            M.kenney("impactWood_heavy", np.ones(3))
        self.assertIn("WARNUNG", f.getvalue())


@unittest.skipUnless(DA, "Klangbibliothek fehlt")
class Klaenge(unittest.TestCase):
    def test_jeder_klang_entsteht_und_ist_je_lauf_gleich(self):
        for n in K.KLAENGE:
            (a, s), (b, _) = K.ton({"sfx": n, "ereignis": "x"}, 0), K.ton({"sfx": n, "ereignis": "x"}, 9)
            self.assertTrue(np.isfinite(a).all() and abs(np.abs(a).max() - 1) < 1e-6, n); self.assertTrue(np.array_equal(a, b), n)
            self.assertLess(s, len(a) / K.SR, n); self.assertLess(abs(a[-1]), 0.05, n)

    def test_zwei_einsaetze_klingen_nicht_gleich(self):
        a, b = (K.ton({"sfx": "platsch", "ereignis": e}, 0)[0] for e in ("eins", "zwei"))
        self.assertFalse(len(a) == len(b) and np.array_equal(a, b))


@unittest.skipUnless(SPIELT, "Klangbibliothek oder fluidsynth fehlt")
class Mischung(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.V, cls.plan, cls.Z, cls.ev = szene(); cls.k = {"stille": [{"vor": "knall", "dauer": 0.5}]}
        cls.Mu, cls.S, cls.mix, cls.bericht = K.mische(cls.V, cls.k, cls.plan, cls.Z, cls.ev)

    def test_lautheit_und_spitze(self):
        out, _ = M.limiter(self.mix)
        self.assertAlmostEqual(K.dsp.integrated(out), -15, delta=0.6); self.assertLessEqual(K.dsp.true_peak(out), -1.1)

    def test_musik_schweigt_vor_dem_knall_und_ist_danach_da(self):
        i = int(10.5 * K.SR); laut = lambda a, b: np.abs(self.Mu[:, i + int(a * K.SR):i + int(b * K.SR)]).max()
        self.assertLess(laut(-0.4, 0), 1e-9); self.assertGreater(laut(0.02, 0.8), 0.01); self.assertGreater(laut(-1.2, -0.6), 0.01)

    def test_lauteste_stelle_liegt_auf_dem_bild(self):
        """gemessen am fertigen Ton, nicht am Plan"""
        for n, t in self.ev.items():
            i = int((t - 0.3) * K.SR); self.assertAlmostEqual(t - 0.3 + K.spitze(self.S[:, i:i + int(0.9 * K.SR)]), t, delta=1 / 30, msg=n)

    def test_schluss_klingt_aus(self):
        x = np.abs(self.Mu + self.S).max(axis=0); self.assertEqual(x[-1], 0); self.assertLess(x[-int(0.04 * K.SR):].max(), 0.15 * x[-int(1.4 * K.SR):].max())

    def test_stimme_bleibt_vorn(self):
        st = self.mix - self.Mu - self.S
        self.assertGreater(np.median([x[2] for x in K.abstand(st, self.Mu + self.S, self.Z["words"])]), 9)
        self.assertLess(K.dsp.integrated(self.Mu), K.dsp.integrated(st) - 8)

    def test_neuer_ton_aendert_die_anderen_nicht(self):
        Z = {**self.Z, "toene": [{"sfx": "glas", "t": 1.0, "bild": 30, "ereignis": "glas"}, *self.Z["toene"]]}
        S = K.mische(self.V, self.k, self.plan, Z, self.ev)[1]; i = int(4 * K.SR)
        a, b = S[:, i:], self.S[:, i:]; self.assertGreater(np.corrcoef(a.ravel(), b.ravel())[0, 1], 0.9999)


    def test_ganzer_weg_ueber_mix_audio(self):
        """shots.json mit „klang“ bis zu den drei Tondateien, in einem Wegwerfordner"""
        import contextlib
        import io
        from scipy.signal import resample_poly
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "projects/x"; (p / "voice").mkdir(parents=True)
            lines = [{"id": i, "text": "Wort", "start": a, "end": b} for i, (a, b) in enumerate(((0.5, 4.5), (5.0, 9.0), (11.0, 15.0)))]
            plan = {"fassung": 2, "klang": self.k, "shots": [{**s, "lines": [i, i]} for i, s in enumerate(self.plan)]}
            for f, x in (("voice/lines.json", lines), ("voice/words.json", self.Z["words"]), ("shots.json", plan)):
                (p / f).write_text(json.dumps(x))
            K.sf.write(str(p / "voice/voice.wav"), resample_poly(self.V[0], 1, 2), 24000)
            zeiten = {"total": 480, "shots": [{"id": i + 1, "a": a, "b": b} for i, (a, b) in enumerate(((0, 150), (150, 300), (300, 480)))],
                      "regie": {"vorlauf": 0, "ereignisse": [{"name": "knall", "a": 315, "b": 315}], "toene": [{"ereignis": "knall", "bild": 315, "sfx": "knall", "raum": "aussen"}]}}
            with mock.patch.object(M, "ROOT", Path(d)), mock.patch.object(M, "regie_zeiten", lambda n: zeiten), mock.patch.object(M.aufnahme, "verlangen"), mock.patch.object(M.aufnahme, "mix_merken"), \
                    mock.patch.object(sys, "argv", ["mix_audio.py", "x"]), contextlib.redirect_stdout(io.StringIO()) as aus:
                M.main()
            x, sr = K.sf.read(str(p / "audio/mix.wav")); self.assertEqual((len(x), sr), (16 * K.SR, K.SR)); self.assertIn("1 Geräusche, Musik puls", aus.getvalue())
            self.assertTrue((p / "audio/music.wav").exists() and (p / "audio/sfx.wav").exists())


if __name__ == "__main__":
    unittest.main()
