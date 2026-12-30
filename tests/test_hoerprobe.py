"""Hörvergleich (Phase 14b) mit künstlichem Ton und Modellattrappe. Kein Sprachmodell, keine Worterkennung."""
import json
import random
import shutil
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

import test_aufnahme as T  # legt scripts/ in den Suchpfad
import aufnahme as A
import script_check as S
import sprachplan

ROOT = Path(__file__).resolve().parents[1]
if not T.FEHLT:
    import hoerprobe as H
    import numpy as np
    import soundfile as sf


class Passage(unittest.TestCase):
    def test_woertlich_aus_dem_freigegebenen_skript(self):
        text = (ROOT / "mikrotest/stimme/SCRIPT.md").read_text(); zeilen = S.voice_lines(text)
        self.assertEqual(zeilen, S.voice_lines((ROOT / "projects/toastrick/SCRIPT.md").read_text())[11:16])
        plan, fehler, warn = sprachplan.lesen(text, zeilen); self.assertEqual((fehler, warn), ([], [])); self.assertEqual([len(g["zeilen"]) for g in plan], [3, 1, 1])
        if "\nFreigabe: offen" in text: self.assertTrue(any(b == "Freigabe" and s == S.FAIL for s, b, _ in S.datei_pruefen(ROOT / "mikrotest/stimme/SCRIPT.md", streng=True)[0]))


class Ausnahme(unittest.TestCase):
    """die einmalige Hörprobe öffnet die Produktionssperre für nichts anderes"""
    def test_nur_dieser_text_dieser_ort_ein_lauf(self):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d).resolve(); (r / "docs").mkdir(); p = r / "SCRIPT.md"; o = r / "out/stimme"; text = "Format: Deutsch\n\n## Voice-over\nDer Toast fällt."; p.write_text(text)
            kenn = S.fingerabdruck(["Der Toast fällt."]); gut = f"Hörprobe erlaubt: {kenn}, Arman, 2026-12-30"
            def halt(zeile=gut, v="C", ziel=None, neu=True):
                (r / "docs/PRODUCTION_STANDARD.md").write_text(f"## 0. Sperre\n\n**Status: AKTIV**\n\n{zeile}\n\n## 1. Mehr\n")
                self.assertTrue(S.sperre()); return " ".join(m for _, _, m in S.hoerprobe_pruefen(p, ziel or o / v, v, neu)[0])
            with mock.patch.object(S, "ROOT", r), mock.patch.object(S, "heute", lambda: date(2026, 12, 31)):
                self.assertEqual([halt(), halt(v="A"), halt(v="B", neu=False)], ["", "", ""])
                for z in ("", gut.replace("erlaubt", "verbraucht"), gut + "\n" + gut, gut.replace("2026", "2027"), gut.replace("Arman", "Claude"), f"~~{gut}~~", gut + "\nWiderrufen."): self.assertIn("aktiv", halt(z), z)
                self.assertIn("erlaubt ist nur", halt(gut.replace(kenn, "0" * 12))); self.assertIn("Ziel", halt(ziel=r / "projects/x/voice")); self.assertIn("Ziel", halt(ziel=o / "A"))
                self.assertIn("abgeleitet", halt(v="B")); self.assertIn("nur für B", halt(neu=False)); (o / "C").mkdir(parents=True); self.assertIn("verbraucht", halt())
                self.assertIn("Produktionssperre", [b for _, b, _ in S.datei_pruefen(p, streng=True)[0]])

    def test_sprachtest_nur_dieser_text_ein_projekt_ein_lauf(self):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d).resolve(); (r / "docs").mkdir(); p = r / "projects/see"; p.mkdir(parents=True); text = "Format: Deutsch\n\n## Voice-over\nDer See ist leer."
            kenn = S.fingerabdruck(["Der See ist leer."]); gut = f"Sprachtest see erlaubt: {kenn}, Arman, 2026-12-30"
            def zu(zeile=gut, ziel=p / "voice", t=text, q=p):
                (r / "docs/PRODUCTION_STANDARD.md").write_text(f"## 0. Sperre\n\n**Status: AKTIV**\n\n{zeile}\n\n## 1. Mehr\n"); return bool(S.sprachtest(t, q, ziel))
            with mock.patch.object(S, "ROOT", r), mock.patch.object(S, "heute", lambda: date(2026, 12, 31)):
                self.assertFalse(zu())
                for z in ("", gut.replace("erlaubt", "verbraucht"), gut.replace("Arman", "Claude"), gut.replace("see", "wal"), gut + "\n" + gut): self.assertTrue(zu(z), z)
                self.assertTrue(zu(ziel=None)); self.assertTrue(zu(ziel=r / "out/x")); self.assertTrue(zu(t=text + " Ganz leer.")); self.assertTrue(zu(q=r / "projects/wal", ziel=r / "projects/wal/voice"))
                (p / "voice").mkdir(); self.assertTrue(zu())


@unittest.skipIf(T.FEHLT, T.FEHLT)
class Einrasten(unittest.TestCase):
    def test_nach_einer_pause_zaehlt_der_toneinsatz(self):
        r = 24000; laut = (9000 * np.sin(np.arange(r) / 9)).astype(np.int16); ton = np.concatenate([laut, np.zeros(r // 2, np.int16), laut])
        p = H.pausen(ton, r); self.assertEqual(len(p), 1); self.assertAlmostEqual(p[0][1], 1.5, delta=0.02)
        w = [{"w": "a", "s": 0.4}, {"w": "b", "s": 1.72}, {"w": "c", "s": 2.1}]
        self.assertEqual([x["s"] for x in H.einrasten(w, p)], [0.4, p[0][1], 2.1]); self.assertEqual(w[1]["s"], 1.72)
        self.assertEqual([x["s"] for x in H.einrasten([w[0], w[2]], p)], [0.4, 2.1])


@unittest.skipIf(T.FEHLT, T.FEHLT)
class Vergleich(unittest.TestCase):
    setUp, ton, sprich = T.Weg.setUp, T.Weg.ton, T.Weg.sprich  # dieselben Attrappen

    def varianten(self):
        """der Weg aus dem Plan: C sprechen, B daraus ohne Modell ableiten, A sprechen"""
        o, n = self.p / "proben", []
        self.sprich(regie=T.REGIE, arg=("--variante", "C"), ziel=o / "C"); n.append(self.geladen); shutil.copytree(o / "C", o / "B")
        self.sprich(regie=T.REGIE, arg=("--variante", "B", "--redo"), ziel=o / "B"); n.append(self.geladen)
        self.sprich(regie=T.REGIE, arg=("--variante", "A"), ziel=o / "A"); n.append(self.geladen)
        return o, n

    def test_b_entsteht_ohne_modell_aus_c(self):
        o, geladen = self.varianten(); self.assertEqual(geladen, [1, 0, 1])
        b, c = (A.takes(o / v / "neu") for v in "BC"); self.assertEqual(b["dateien"]["roh.wav"], c["dateien"]["roh.wav"]); self.assertNotEqual(b["dateien"]["voice.wav"], c["dateien"]["voice.wav"])
        self.assertEqual([len(A.takes(o / v / "neu")["gruppen"]) for v in "ABC"], [3, 2, 2])

    def test_misslungener_lauf_zaehlt_mit(self):
        def leise(*_, **k): return [mock.Mock(audio=np.zeros(24000, "float32"), sample_rate=24000)]
        o = self.p / "proben/C"
        with self.assertRaises(SystemExit): self.sprich(regie=T.REGIE, arg=("--variante", "C"), ziel=o, ton=leise)
        self.assertTrue(o.exists()); self.assertEqual(list(o.iterdir()), [])
        with self.assertRaises(FileExistsError): self.sprich(regie=T.REGIE, arg=("--variante", "C"), ziel=o)
        self.assertEqual(self.geladen, 0)

    def test_blind_mischen_und_erst_nach_dem_urteil_aufdecken(self):
        o, _ = self.varianten()
        with mock.patch("builtins.print") as p: H.mischen(o, random.Random(1))
        d = o / "blind"; folge = json.loads((d / "schluessel.json").read_text()); self.assertEqual(set(folge), set("ABC")); self.assertEqual(len(folge), 4)
        self.assertNotIn(str(folge), str(p.call_args_list))
        ton = [sf.read(d / f"probe_{i}.wav") for i in range(1, 5)]; laut = [H.pegel(x, r) for x, r in ton]; self.assertLess(max(laut) / min(laut), 1.01); self.assertLess(max(np.abs(x).max() for x, _ in ton), 1)
        x, y = [i for i, v in enumerate(folge) if folge.count(v) == 2]; self.assertTrue(np.array_equal(ton[x][0], ton[y][0]))
        self.assertGreater(len(sf.read(d / "alle.wav")[0]), sum(len(x) for x, _ in ton))
        with self.assertRaises(SystemExit): H.mischen(o)
        for falsch in ("1 2 3", "1 1 2 3", ""):
            with self.assertRaises(SystemExit): H.urteil(o, falsch)
        with mock.patch("builtins.print"): e = H.urteil(o, "2 1 4 3", "ok")
        self.assertEqual(e["varianten"], [folge[1], folge[0], folge[3], folge[2]])
        with self.assertRaises(SystemExit): H.urteil(o, "1 2 3 4")

    def test_unfairer_vergleich_haelt_an(self):
        o, _ = self.varianten(); shutil.rmtree(o / "B"); self.sprich(regie=T.REGIE, arg=("--variante", "B", "--seed", "5"), ziel=o / "B")
        with self.assertRaises(SystemExit) as e: H.mischen(o)
        self.assertIn("Seed", str(e.exception.code)); self.assertIn("Rohaufnahme", str(e.exception.code)); self.assertFalse((o / "blind").exists())
        (o / "A/neu/voice.wav").write_bytes(b"x")
        with self.assertRaises(SystemExit): H.mischen(o)

    def test_schwankende_zeit_faellt_auf(self):
        rate = 24000; ton = np.full(rate * 2, 3000, "int16"); lauf = iter(range(4))
        def fest(wav, a, dauer, *_): v = dauer - 2; return [("eins", v, v + .5), ("zwei", v + 1, v + 1.5)]
        def wackelt(wav, a, dauer, *_): v = dauer - 2; return [("eins", v, v + .5), ("zwei", v + 1 + .05 * next(lauf), v + 1.9)]
        w = H.streuung(ton, rate, [(0, "Eins zwei")], {}, "de", Path("x"), fest); self.assertLess(max(x["spanne"] for x in w), .001); self.assertAlmostEqual(w[1]["s"], 1, places=3); self.assertIn("2 wiederholbar", H.bericht(w))
        w = H.streuung(ton, rate, [(0, "Eins zwei")], {}, "de", Path("x"), wackelt); self.assertAlmostEqual(w[1]["spanne"], .15, places=3); self.assertIn("Nicht: zwei", H.bericht(w))

    def test_zweite_messart_setzt_woerter_zusammen(self):
        j = {"transcription": [{"tokens": [{"text": t, "t_dtw": z} for t, z in (("[_BEG_]", -1), (" Tisch", 50), ("platte", 60), (",", 70), (" rot", 120))]}]}
        self.assertEqual([(w, round(s, 2), round(e, 2)) for w, s, e in H.woerter_dtw(j, 2)], [("Tischplatte,", .39, 1.09), ("rot", 1.09, 2)])

