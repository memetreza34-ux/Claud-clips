"""Spracharchitektur (Phase 14a): Sprechfassung, Zuordnung, Pausen, Sprachregie. Künstliche Daten im Speicher, kein Modell, keine Aufnahme."""
import array
import math
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import shot_timing as T  # noqa: E402
import sprachplan  # noqa: E402
from sprechtext import sprechfassung, zuordnung  # noqa: E402
import words  # noqa: E402
from words import gruppe  # noqa: E402

try:
    import numpy as np
    import tts
    from tts import squeeze
except ModuleNotFoundError as e:  # numpy oder soundfile fehlt: diese Tests werden übersprungen, nicht still weggelassen
    np, FEHLT = None, f"{e.name} fehlt in diesem Python"
else:
    FEHLT = ""


def hoeren(*woerter, ab=0.1, je=0.3):
    """gehörte Wörter hintereinander; („Wort“, Beginn, Ende) setzt eine eigene Zeit"""
    out, t = [], ab
    for w in woerter:
        w = w if isinstance(w, tuple) else (w, t, t + je - 0.05)
        out.append(w); t = w[2] + 0.05
    return out


class Zuordnung(unittest.TestCase):
    def test_jedes_geschriebene_wort_bleibt_genau_einmal(self):
        say = {"New York": "Nju Jork", "Lytle": "Leitel", "Kap": "Kap der Hoffnung", "Still": ""}
        for text in ("Lytle kam 1943 nach New York.", "New York, New York!", "Am Kap war 1908 Sturm", "(Lytle) Still Lytle", "Still ruht 1999", "Ein  Satz"):
            with self.subTest(text):
                z = zuordnung(text, say, "de")
                self.assertEqual([w for a, _ in z for w in a], text.split()); self.assertEqual(" ".join(w for _, b in z for w in b), sprechfassung(text, say, "de"))
        self.assertEqual(zuordnung("Lytle kam 1943 nach New York.", say, "de"),
                         [(["Lytle"], ["Leitel"]), (["kam"], ["kam"]), (["1943"], ["neunzehnhundertdreiundvierzig"]), (["nach"], ["nach"]), (["New", "York."], ["Nju", "Jork."])])
        self.assertEqual(zuordnung("Am Kap", say, "de")[1], (["Kap"], ["Kap", "der", "Hoffnung"]))
        self.assertEqual(sprechfassung("Lytle 1943", say, "en"), "Lytle 1943")


class Alignment(unittest.TestCase):
    def lauf(self, zeilen, gehoert, dauer=None, say=None, **k):
        """Grundregeln, die immer gelten müssen, dann (Zeilen, Wörter, Bericht)"""
        dauer = dauer or (gehoert[-1][2] + 0.1 if gehoert else 2)
        l, w, b = gruppe(list(enumerate(zeilen)), say or {}, "de", gehoert, dauer, **k)
        self.assertEqual([x["w"] for x in w], [x for z in zeilen for x in z.split()]); self.assertEqual([x["text"] for x in l], zeilen)
        t = [x["s"] for x in w]; self.assertEqual(t, sorted(t)); self.assertTrue(all(0 <= x["s"] <= x["e"] <= dauer + 1e-9 for x in w))
        self.assertEqual((l[0]["start"], l[-1]["end"]), (0, dauer))
        fenster = T.windows(l, [[i] for i in range(len(l))])  # Q-31: jedes Wort in der Einstellung seiner eigenen Zeile
        for z, f in zip(zeilen, fenster): self.assertEqual([x["w"] for x in T.words_of(w, f)], z.split())
        return l, w, b

    def unsicher(self, w): return {x["w"]: x["unsicher"]["grund"] for x in w if "unsicher" in x}

    def test_zeilengrenze_aus_den_wortzeiten(self):
        l, w, b = self.lauf(["Der Wal kommt.", "Dann knallt es."], hoeren("Der", "Wal", "kommt", ("dann", 1.5, 1.8), "knallt", "es"))
        self.assertEqual((l[1]["start"], self.unsicher(w), b), (1.5, {}, {"fehlt": [], "zusätzlich": []})); self.assertNotIn("unsicher", l[1])

    def test_aussprache_jahreszahl_und_schreibweise(self):
        for gehoert in (("Leitel", "kam", "neunzehnhundertdreiundvierzig", "nach", "Nju", "Jork"), ("Lytle", "kam", "1943", "nach", "New", "York"),
                        ("Laitel", "kam", "neunzehnhundert", "dreiundvierzig", "nach", "New", "York")):
            with self.subTest(gehoert):
                _, w, b = self.lauf(["Lytle kam 1943 nach New York."], hoeren(*gehoert), say={"Lytle": "Leitel", "New York": "Nju Jork"})
                self.assertEqual((self.unsicher(w), b["fehlt"]), ({}, []))
        _, w, _ = self.lauf(["Am Kap endet es"], hoeren("Am", "Kap", "der", "Hoffnung", "endet", "es"), say={"Kap": "Kap der Hoffnung"})
        self.assertAlmostEqual(w[1]["s"], .4); self.assertAlmostEqual(w[1]["e"], 1.25)  # ein Wort im Untertitel, drei gesprochene

    def test_gemeinsam_gehoerte_woerter_sind_als_geteilt_markiert(self):
        self.assertEqual(self.unsicher(self.lauf(["Er sitzt auf dem Dach"], hoeren("Er", "sitzt", "aufdem", "Dach"))[1]), {"auf": "geteilt", "dem": "geteilt"})
        self.assertEqual(self.unsicher(self.lauf(["In New York"], hoeren("In", "Newyork"))[1]), {"New": "geteilt", "York": "geteilt"})

    def test_fehlendes_wort_ist_geschaetzt_mit_grenzen(self):
        _, w, b = self.lauf(["Der tote Wal"], [("Der", .1, .3), ("Wal", .8, 1)], 1.2)
        self.assertEqual((w[1]["s"], w[1]["e"], w[1]["unsicher"], b["fehlt"]), (.3, .8, {"grund": "geschätzt", "von": .1, "bis": 1}, ["tote"]))

    def test_fehlendes_wort_an_der_zeilengrenze_macht_die_grenze_unsicher(self):
        l, w, _ = self.lauf(["Der Wal kommt.", "Dann knallt es."], hoeren("Der", "Wal", "kommt", ("knallt", 2, 2.3), "es"))
        self.assertEqual(l[1]["unsicher"]["grund"], "geschätzt"); self.assertEqual(self.unsicher(w), {"Dann": "geschätzt"})

    def test_zusaetzliche_woerter(self):
        _, w, b = self.lauf(["Der Wal"], [("Der", .1, .3), ("äh", .35, .4), ("Wal", .5, .9)], 1)
        self.assertEqual((w[1]["s"], b["zusätzlich"], self.unsicher(w)), (.5, ["äh"], {}))

    def test_wiederholte_woerter(self):
        self.assertEqual(self.unsicher(self.lauf(["ja ja nein"], hoeren("ja", "ja", "nein"))[1]), {})
        self.assertEqual(self.unsicher(self.lauf(["der Wal und der Hai und der Aal"], hoeren("der", "Wal", "und", "der", "Hai", "und", "der", "Aal"))[1]), {})
        _, w, b = self.lauf(["ja ja nein"], hoeren("ja", "nein"))  # welches „ja“ fehlt, weiß niemand
        self.assertEqual(sorted(x["unsicher"]["grund"] for x in w[:2]), ["geschätzt", "mehrdeutig"]); self.assertEqual(b["fehlt"], ["ja"])
        _, w, _ = self.lauf(["der Wal"], hoeren("der", "der", "Wal")); self.assertEqual(self.unsicher(w), {"der": "mehrdeutig"})

    def test_wiederholung_genau_an_der_zeilengrenze(self):
        l, _, _ = self.lauf(["Er rief nein.", "Nein war falsch."], hoeren("Er", "rief", "nein", ("nein", 2, 2.2), "war", "falsch")); self.assertEqual(l[1]["start"], 2)
        l, _, _ = self.lauf(["Er rief nein.", "Nein war falsch."], hoeren("Er", "rief", "nein", ("war", 2, 2.2), "falsch")); self.assertIn("unsicher", l[1])

    def test_nichts_gehoert_falsche_zeiten_kurze_woerter(self):
        _, w, b = self.lauf(["Eins zwei drei", "vier"], [], 3); self.assertEqual((len(self.unsicher(w)), len(b["fehlt"])), (4, 4))
        self.lauf(["a b c", "d"], [("a", .5, .9), ("b", .2, .3), ("c", .6, 5), ("d", .6, .6)], 1)
        self.lauf(["O du!", "Ei."], [("o", .1, .1), ("du", .1, .1), ("ei", .1, .1)], .5)
        self.lauf(["Los.", "Weg.", "Da."], [("los", 1, 1), ("weg", 1, 1), ("da", 1, 1)], 1)  # alles am Gruppenende
        with self.assertRaises(ValueError): gruppe([(0, "a"), (1, "b"), (2, "c")], {}, "de", [], .01)

    def test_gemessene_pause_schlaegt_die_worterkennung(self):
        R = 8000; ton = array.array("h", [int(9000 * math.sin(i * .5)) if not 1.0 <= i / R < 1.5 else 0 for i in range(int(2.5 * R))])
        g = [("Der", .1, .4), ("Wal", .5, 1.2), ("Dann", 1.2, 1.9), ("knallt", 1.9, 2.4)]  # Whisper lässt Wörter gern aneinanderstoßen
        l, w, _ = self.lauf(["Der Wal", "Dann knallt"], g, 2.5, ton=ton, rate=R)
        self.assertAlmostEqual(l[0]["end"], 1.0, delta=.011); self.assertAlmostEqual(l[1]["start"], 1.5, delta=.011)

    def test_naechste_pause_nicht_die_laengste_und_ohne_pause_sichtbar(self):
        R = 8000; ton = lambda *still: array.array("h", [0 if any(a <= i / R < b for a, b in still) else int(9000 * math.sin(i * .5)) for i in range(3 * R)])
        g = [("Der", .1, .4), ("Wal", .5, 1.5), ("Dann", 1.5, 2.5), ("knallt", 2.5, 2.9)]
        l, _, _ = self.lauf(["Der Wal", "Dann knallt"], g, 3, ton=ton((1.05, 1.35), (1.46, 1.56)), rate=R); self.assertAlmostEqual(l[1]["start"], 1.56, delta=.011)
        l, w, _ = self.lauf(["Der Wal", "Dann knallt"], g, 3, ton=ton(), rate=R); self.assertEqual((l[1]["start"], l[1]["unsicher"]["grund"], self.unsicher(w)), (1.5, "ohne Pause", {}))

    def test_lange_gruppe_bleibt_schnell_und_richtig(self):
        zeilen = [" ".join(f"wort{z}{chr(97 + i)} und" for i in range(10)) for z in range(6)]
        _, w, b = self.lauf(zeilen, hoeren(*" ".join(zeilen).split())); self.assertEqual((self.unsicher(w), b["fehlt"]), ({}, []))


class Sprachregie(unittest.TestCase):
    Z = ["Eins zwei.", "Drei.", "Vier.", "Fünf."]

    def plan(self, tab, kopf="Zeilen | Pause danach | Pausen innen | Reaktion in der Pause | Wichtige Wörter | Stimmung"):
        zeilen = "\n".join(f"| {z} |" for z in ([kopf, " | ".join(["---"] * len(kopf.split("|")))] + tab))
        return sprachplan.lesen(f"Format: Deutsch\n\n## Sprachregie\nText dazu.\n\n{zeilen}\n\n## Voice-over\n" + "\n".join(self.Z), self.Z)

    def test_ohne_tabelle_wie_bisher(self):
        self.assertEqual(sprachplan.lesen("## Voice-over\nEins", self.Z), (sprachplan.einzeln(4), [], [])); self.assertEqual(self.plan([])[0], sprachplan.einzeln(4))

    def test_gruppen_und_pausen(self):
        g, f, w = self.plan(["1-2 | 0,5 s | | schaut hoch | zwei | trocken", "3 | kurz | höchstens 0,25 s | | |", "4 | | natürlich | | |"])
        self.assertEqual((f, w), ([], [])); self.assertEqual([(x["zeilen"], x["danach"], x["innen"]) for x in g], [([0, 1], .5, .14), ([2], .15, .25), ([3], None, None)])
        self.assertEqual(g[0]["hinweise"], {"Reaktion in der Pause": "schaut hoch", "Wichtige Wörter": "zwei", "Stimmung": "trocken"})

    def test_fehlende_doppelte_und_unlesbare_zeilen(self):
        leer = " | | | | |"
        for tab, wort in ((["1-2" + leer, "4" + leer], "fehlt: [3]"), (["1-3" + leer, "3-4" + leer], "doppelt: [3]"), (["3-4" + leer, "1-2" + leer], "der Reihe nach"), (["1-9" + leer], "gibt es nicht"),
                          (["1-4 | 9"], "2 statt 6"), (["eins" + leer], "gibt es nicht"), (["1-3 | bald | | | |", "4" + leer], "nicht lesbar"), (["1-3 | | 0 | | |", "4" + leer], "nicht lesbar"), (["1-4 | 0,5 | | | |"], "nach der letzten Zeile")):
            with self.subTest(tab):
                g, f, _ = self.plan(tab); self.assertIn(wort, " ".join(f)); self.assertEqual(g, sprachplan.einzeln(4))
        self.assertIn("Emotion", self.plan(["1-4 | froh"], "Zeilen | Emotion")[1][0]); self.assertIn("doppelt", self.plan(["1 | 2"], "Zeilen | Zeilen")[1][0])

    def test_hinweise_die_nicht_aufgehen(self):
        w = " ".join(self.plan(["1-3 | | | nickt | Elefant |", "4 | | | | |"])[2]); self.assertIn("kürzer als 0,2", w); self.assertIn("Elefant", w)


@unittest.skipIf(np is None, FEHLT)
class Pausen(unittest.TestCase):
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
        self.sprache_erhalten(a, b); self.assertAlmostEqual(len(b) / self.R, 1.6 + 2 * .1, delta=.03)

    def test_kurze_pause_und_raender(self):
        a = self.ton(-.4, .5, -.08, .5, -.4); b = squeeze(a, self.R, .1)
        self.sprache_erhalten(a, b); self.assertAlmostEqual(len(b) / self.R, 1.08 + .04, delta=.03)

    def test_natuerlich_laesst_innen_alles_stehen(self):
        a = self.ton(-.4, .5, -.6, .4, -.07, .3, -.4); b = squeeze(a, self.R, 1e6)
        self.sprache_erhalten(a, b); self.assertAlmostEqual(len(b) / self.R, .5 + .6 + .4 + .07 + .3 + .04, delta=.03)

    def test_leise_sprache_bleibt(self):
        a = self.ton(.5, -.5, .5); n, m = round(.5 * self.R), round(.1 * self.R)
        a[n:n + m] = .012 * np.sin(np.arange(m) * .3)  # 10 dB über der Stilleschwelle
        for innen in (.1, 1e6): self.assertEqual(int((np.abs(squeeze(a, self.R, innen)) > .011).sum()), int((np.abs(a) > .011).sum()))
        leise = np.concatenate([.02 * self.ton(.3), self.ton(.5)]) + 0  # leiser Anfang, 34 dB unter dem Rest
        self.assertGreater(len(squeeze(leise, self.R, .1)) / self.R, .78)

    def test_stille_leer_und_ohne_pause(self):
        for n in (0, 100, 4800): self.assertEqual(len(squeeze(np.zeros(n), self.R, .1)), n)
        a = self.ton(1); self.assertEqual(len(squeeze(a, self.R, .1)), len(a))

    def test_ton_am_dateiende_ausserhalb_des_rasters(self):
        a = np.concatenate([self.ton(.5), .5 * np.ones(200)])  # Rest kürzer als ein 10-ms-Fenster
        self.assertEqual(len(squeeze(a, self.R, .1)), len(a))

    def test_geplante_pause_ist_so_lang_wie_geplant(self):
        roh = [tts.als_16bit(self.ton(-.5, .6, -.7)), tts.als_16bit(self.ton(-.3, .5, -.2)), tts.als_16bit(self.ton(.4))]  # Modellstille darf sich nicht dazuaddieren
        for p in (0, .15, .5, 1.2):
            plan = [{"innen": None, "danach": p}, {"innen": None, "danach": None}, {"innen": None, "danach": None}]
            ton, z = tts.zusammensetzen(roh, plan, self.R)
            laut = np.flatnonzero(np.abs(ton) > 600); luecke = np.diff(laut).max() / self.R if p >= .15 else None
            with self.subTest(p):
                if luecke: self.assertAlmostEqual(luecke, p, delta=.025)
                self.assertAlmostEqual(z[1][0] - z[0][1], max(0, p - .04), delta=.002); self.assertAlmostEqual(z[2][0] - z[1][1], .04, delta=.002)
        self.assertEqual(sum(int((np.abs(r) > 600).sum()) for r in roh), int((np.abs(ton) > 600).sum()))

    def test_misslungene_aufnahme_wird_erkannt(self):
        for a, wort in ((np.zeros(0), "stumm"), (np.zeros(9999), "stumm"), (np.full(9999, np.nan), "stumm"), (self.ton(.1), "zu kurz"), (self.ton(3), "")):
            m = tts.mangel(tts.als_16bit(a), self.R, 10); self.assertTrue(wort in m if wort else m == "", m)


class Messen(unittest.TestCase):
    """Wortbeginn aus Stille und Abgleich (words.messen, Q-68)"""
    RATE = 1000

    def ton(self, *laut):
        return array.array("h", [8000 if any(a <= i / self.RATE < b for a, b in laut) and i % 2 else (-8000 if any(a <= i / self.RATE < b for a, b in laut) else 0) for i in range(2 * self.RATE)])

    def test_nach_stille_gilt_das_ende_der_stille(self):
        x = words.messen([("eins", 0.0, 0.7, 0.14), ("zwei", 0.55, 1.2, 1.12)], self.ton((0, 0.5), (1.0, 1.4)), self.RATE)
        self.assertAlmostEqual(x[1][1], 1.0, delta=0.02); self.assertIsNone(x[1][3]); self.assertAlmostEqual(x[0][2], 0.5, delta=0.02)

    def test_uneinige_messungen_sind_unsicher(self):
        x = words.messen([("eins", 0.0, 0.3, 0.14), ("zwei", 0.3, 1.0, 0.9)], self.ton((0, 1.4)), self.RATE)
        self.assertEqual(x[1][3]["grund"], "Messungen uneins")

    def test_ein_wort_ohne_dauer_und_sein_nachbar_sind_unsicher(self):
        x = words.messen([("eins", 0.0, 0.4, 0.14), ("es", 0.4, 0.4, 0.54), ("drei", 0.4, 1.0, 0.55)], self.ton((0, 1.4)), self.RATE)
        self.assertTrue(x[1][3] and x[2][3])

    def test_ohne_abgleich_bleibt_alles_wie_es_war(self):
        self.assertEqual(words.messen([("eins", 0.0, 0.4, None)], self.ton((0, 1)), self.RATE), [("eins", 0.0, 0.4, None)])


if __name__ == "__main__":
    unittest.main()
