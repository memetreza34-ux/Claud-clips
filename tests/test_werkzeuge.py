"""code_check (Q-14), Tabellenprüfer aus Phase 02, Einstellungen für short_qa und render_short. Mini-Beispiele, kein Render."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "scripts"), str(ROOT / "scripts/analysis")]
import aufnahme as A  # noqa: E402
import code_check as C  # noqa: E402
import phase02_check as P  # noqa: E402
import render_short as R  # noqa: E402

LINES = [{"id": 0, "text": "Der Wal kommt", "start": 0, "end": 2}, {"id": 1, "text": "Dann knallt es", "start": 2.04, "end": 4}]
WORDS = [{"w": w, "s": s, "e": s + .2} for w, s in (("Der", 0), ("Wal", .5), ("kommt", 1), ("Dann", 2.04), ("knallt", 2.6), ("es", 3))]
SHOTS = 'import words from "../../../projects/mini/voice/words.json";\nexport const T = makeTiming(lines, words);\n'
CAM = "const CAMS = {\n  1: { keys: [{ f: 0, pos: [0, 1, 5], look: [0, 1, 0] }],\n  }\n};\n"
EXPORT = {"shots": [{"id": 1, "a": 0, "b": 61}, {"id": 2, "a": 61, "b": 130}], "total": 130, "xfade": []}


class CodeCheck(unittest.TestCase):
    def lauf(self, code=CAM, lines=LINES, words=WORDS, neu=True, plan=True, shots=SHOTS, export=EXPORT):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d); v, p = r / "src/videos/mini", r / "projects/mini"
            v.mkdir(parents=True); (p / "voice").mkdir(parents=True)
            (v / "set.ts").write_text(code)
            if shots: (v / "shots.ts").write_text(shots)
            if neu: (p / "short.json").write_text("{}")
            if plan: (p / "shots.json").write_text(json.dumps({"shots": [{"lines": [0]}, {"lines": [1]}]}))
            for n, x in (("lines", lines), ("words", words)):
                if x is not None: (p / f"voice/{n}.json").write_text(x if isinstance(x, str) else json.dumps(x))
            aus = mock.Mock(returncode=0 if export else 1, stdout=json.dumps(export), stderr="" if export else "FEHLER keine Einstellungen")
            with mock.patch.object(C, "ROOT", r), mock.patch.object(A, "ROOT", r), mock.patch.object(C.subprocess, "run", return_value=aus), mock.patch.object(C.shutil, "which", return_value="node"):
                b = C.check_clip("mini")
        return {x.name: x for x in b}, C.ergebnis(b), C.ergebnis(b, True)

    def test_heiler_clip_ist_trotzdem_nur_teilpruefung(self):
        b, (text, code), (_, tolerant) = self.lauf(CAM + 'const K = beat(2, "knallt");')
        self.assertEqual([b[n].status() for n in ("Texturen", "Sprachdaten", "Einstellungen", "Worteinsätze", "Kamera")], ["PASS", "NOT_CHECKED", "PASS", "PASS", "NOT_CHECKED"])
        self.assertIn("ohne Siegel", " ".join(b["Sprachdaten"].offen))
        self.assertIn("keine Freigabe", text); self.assertEqual((code, tolerant), (2, 0))

    def test_pass_nur_wenn_nichts_offen(self):
        x = C.Bereich("x"); self.assertEqual(C.ergebnis([x]), ("PASS", 0))
        x.aus = "gilt nicht"; self.assertEqual((x.status(), C.ergebnis([x])[1]), ("SKIPPED", 0))
        x.aus = ""; x.offen.append("y"); self.assertEqual((x.status(), C.ergebnis([x])[1]), ("NOT_CHECKED", 2))
        x.errors.append("z"); self.assertEqual((x.status(), C.ergebnis([x], True)[1]), ("FAIL", 1))

    def test_fehlende_oder_kaputte_pflichtdaten(self):
        platz = [{"id": 0, "text": "(placeholder)", "start": 0, "end": 3}]
        for k in ({"words": None}, {"lines": None}, {"words": []}, {"words": "{"}, {"words": [{"w": "a"}]}, {"words": WORDS[:-1]}, {"words": [{**w, "w": w["w"].replace("Wal", "Hai")} for w in WORDS]}, {"words": WORDS[::-1]}, {"lines": platz, "words": [{"w": "(placeholder)", "s": 0, "e": 3}]}):
            with self.subTest(k):
                b, (_, code), (_, tolerant) = self.lauf(**k)
                self.assertEqual((b["Sprachdaten"].status(), code, tolerant), ("FAIL", 1, 1))
        for k, n in (({"plan": False}, "Worteinsätze"), ({"export": None}, "Einstellungen"), ({"shots": None}, "Einstellungen")):
            with self.subTest(k): self.assertEqual(self.lauf(**k)[0][n].status(), "FAIL")

    def test_alter_clip_ohne_daten_blockiert_nicht_gilt_aber_als_ungeprueft(self):
        b, _, (_, tolerant) = self.lauf(neu=False, words=None, lines=None, shots=None, plan=False)
        self.assertEqual((b["Sprachdaten"].status(), b["Einstellungen"].status(), tolerant), ("NOT_CHECKED", "NOT_CHECKED", 0))

    def test_einsaetze(self):
        for code, status in (('beat(1, "Dann")', "FAIL"), ('beat(9, "Wal")', "FAIL"), ('beat(1, "Wal", 1)', "FAIL"), ('beat(2, "Dann")', "PASS"), ("beat(id, wort)", "NOT_CHECKED")):
            with self.subTest(code): self.assertEqual(self.lauf(CAM + code)[0]["Worteinsätze"].status(), status)
        self.assertIn("matched prefix", self.lauf(CAM + 'beat(2, "knall")')[0]["Worteinsätze"].warnings[0])

    def test_unsichere_zeiten_sind_sichtbar(self):
        u = {"unsicher": {"grund": "geschätzt", "von": 2, "bis": 3}}
        b = self.lauf(CAM + 'beat(2, "knallt")', words=[{**w, **(u if w["w"] == "knallt" else {})} for w in WORDS], lines=[LINES[0], {**LINES[1], **u}])[0]
        self.assertIn("zwischen 2 und 3 s", b["Worteinsätze"].warnings[0]); self.assertIn("unsicherer Zeit", b["Sprachdaten"].warnings[0])

    def test_textur_und_kamera_werden_weiter_gefunden(self):
        self.assertEqual(self.lauf("new CanvasTexture(c)")[0]["Texturen"].status(), "FAIL")
        b, (_, code), (_, tolerant) = self.lauf(CAM + 'P("kiste", 0, 0, 2.5, 1.5)')
        self.assertEqual((len(b["Kamera"].warnings), code, tolerant), (1, 1, 0))
        self.assertEqual(self.lauf("flight([{ pos: (f) => p(f) }])")[0]["Kamera"].status(), "NOT_CHECKED")


KOPF = "x\n<!-- m -->\n| Clip | A | B |\n|---|---|---|\n"
IST = {"Wal": ["1", "2"], "Bats": ["3", "4"]}


class Tabellen(unittest.TestCase):
    def fehler(self, zeilen, kopf=KOPF): return "\n".join(P.vergleich(kopf + zeilen + "\n\nText", "m", IST)[1])

    def test_richtig(self): self.assertEqual(P.vergleich(KOPF + "| **Wal** | 1 | 2 |\n| Bats | 3 | 4 |\n\nText", "m", IST), (4, []))

    def test_abweichungen(self):
        for z, wort in (("| Wal | 1 | 9 |\n| Bats | 3 | 4 |", "Dokument 9, Daten 2"), ("| Wal | 1 |\n| Bats | 3 | 4 |", "2 Spalten statt 3"), ("| Wal | 1 | 2 | 7 |\n| Bats | 3 | 4 |", "4 Spalten statt 3"),
                        ("| Wal | 1 | |\n| Bats | 3 | 4 |", "(leer)"), ("| Wal | 1 | 2 |\n| Wal | 1 | 2 |\n| Bats | 3 | 4 |", "Wal steht 2-mal"), ("| Wal | 1 | 2 |", "Bats fehlt"),
                        ("| Wal | 1 | 2 |\n| Bats | 3 | 4 |\n| Neu | 5 | 6 |", "Neu hat keine Daten"), ("| Wal | 1 | 2\n| Bats | 3 | 4 |", "ohne |")):
            with self.subTest(z): self.assertIn(wort, self.fehler(z))

    def test_aufbau(self):
        z = "| Wal | 1 | 2 |\n| Bats | 3 | 4 |"
        self.assertIn("0-mal", self.fehler(z, "| Clip | A | B |\n|---|---|---|\n"))
        self.assertIn("2-mal", self.fehler(z, "<!-- m -->\n" + KOPF))
        self.assertIn("keine Tabelle", self.fehler(z, "<!-- m -->\n| Clip | A | B |\n"))
        self.assertIn("Spalten statt 2", self.fehler(z, "<!-- m -->\n| Clip | A |\n|---|---|\n"))


class Einstellungsliste(unittest.TestCase):
    def test_qa_haelt_bei_leerer_oder_fehlender_liste_an(self):
        with tempfile.TemporaryDirectory() as d:
            leer = Path(d) / "leer.json"; leer.write_text('{"shots": []}')
            for f, wort in ((leer, "ist leer"), (Path(d) / "fehlt.json", "nicht lesbar")):
                p = subprocess.run([sys.executable, "scripts/short_qa.py", "gibtsnicht.mp4", d, str(f)], cwd=ROOT, capture_output=True, text=True)
                if "No module named" in p.stderr: self.skipTest("numpy oder PIL fehlt in diesem Python")
                self.assertEqual(p.returncode, 1); self.assertIn(wort, p.stderr)

    def test_render_nimmt_immer_die_frische_liste(self):
        with tempfile.TemporaryDirectory() as d:
            alt, ziel = Path(d) / "alt.json", Path(d) / "neu.json"
            ziel.write_text("veraltet")
            for stored, planned in (({"shots": [{"id": 1, "a": 0, "b": 5}], "planned": [[1, 2]]}, False), (json.loads((ROOT / "projects/ratten/shots_render.json").read_text()), True)):
                alt.write_text(json.dumps(stored))
                self.assertEqual(R.shots_of("ratten", alt, ziel), ziel)
                neu = json.loads(ziel.read_text())
                self.assertEqual((neu["total"], neu["shots"][-1]["b"], "planned" in neu), (1671, 1671, planned))
            self.assertEqual(R.shots_of("whale", alt, ziel), alt)
            with mock.patch.object(R, "TMP", Path(d)):
                self.assertEqual(R.comp_frames("RattenschwanzShort", "rattenschwanz"), 1720)


if __name__ == "__main__":
    unittest.main()
