"""Skriptprüfer (Q-02): künstliche Skripte, dazu die Vorlagen und die vorhandenen Clips aus dem Git. Kein Netz, keine Stimme."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import make_clip as M  # noqa: E402
import script_check as S  # noqa: E402
from sprechtext import pronunciation, sprechfassung  # noqa: E402

try:
    import tts
except ModuleNotFoundError as e:
    FEHLT = f"{e.name} fehlt in diesem Python"
else:
    FEHLT = ""

# Sinnfreier Text ohne jede alte Pflichtformel: 24 kurze und lange Sätze in 12 Zeilen, rund 190 Wörter
TEXT = "\n".join(f"Der {a} schiebt seine Kiste quer durch den engen Flur, bis sie an der hellen Tür hängen bleibt. {b} zieht."
                 for a, b in zip(("Bäcker", "Lotse", "Maler", "Gärtner", "Pförtner", "Weber", "Fischer", "Glaser", "Kurier", "Imker", "Müller"),
                                 ("Niemand", "Einer", "Karl", "Vielleicht", "Oben", "Links", "Morgen", "Anna", "Später", "Leise", "Doch")))


def szene(i, zeile, **k):
    f = {"Funktion": "Hindernis", "Handlung": "Er zieht am Griff und rutscht weg", "Wer": "Träger", "Vorher": "Kiste frei", "Nachher": "Kiste klemmt",
         "Blick": "Griff", "Bild zum Ton": "ergänzt: der Griff biegt sich", "Anschluss": "deshalb", "Frage": "offen: passt sie durch?", **k}
    return f"### Szene {i} · {zeile}\n" + "".join(f"- {a}: {b}\n" for a, b in f.items())


def frei(text, zeile="Freigabe: Arman, 2026-12-01"): return f"{zeile}\nFreigabe-Text: {S.fingerabdruck(text.splitlines())}"


def skript(**k):
    t = {"kopf": "Format: Short 9:16, Deutsch\nVorlage: 2\nWahrheit: erklärt\n" + frei(k.get("text", TEXT)),
         "thema": "".join(f"- {x}: gesetzt\n" for x in S.FELDER["Thema"]), "weg": "".join(f"- {x}: gesetzt\n" for x in S.FELDER["Erzählweg"]),
         "welt": "".join(f"- {x}: gesetzt\n" for x in S.FELDER["Welt"]),
         "einstiege": "- A (Gefahr): Eins.\n- B (einfache Frage): Zwei?\n- C (laufende Handlung): Drei.\n- Gewählt: B, weil die Frage trägt\n",
         "fakten": "| Zeile | Aussage | Art | Quelle | Typ | Geprüft |\n|---|---|---|---|---|---|\n| 1 | Kisten klemmen | Tatsache | Studie S. 4 | Hauptquelle | ja |\n",
         "szenen": szene(1, "Zeile 1-6") + szene(2, "Zeilen 7, 8-11") + szene(3, "ohne Text"),
         "gegen": "".join(f"- {x}: Notiz\n" for x in S.FRAGEN), "posting": "Title: Kiste\n", "text": TEXT, **k}
    return (f"# x\n\n{t['kopf']}\n\n## Thema\n{t['thema']}\n## Erzählweg\n{t['weg']}\n## Einstiege\n{t['einstiege']}\n## Fakten\n{t['fakten']}\n"
            f"## Szenen\n{t['szenen']}\n## Welt\n{t['welt']}\n## Gegenlesen\n{t['gegen']}\n## Posting\n{t['posting']}\n## Voice-over\n{t['text']}\n")


def von(funde, stufe): return [f"{b}: {m}" for s, b, m in funde if s == stufe]


class Aufbau(unittest.TestCase):
    def fails(self, streng=False, **k): return " | ".join(von(S.pruefen(skript(**k), streng=streng), S.FAIL))

    def test_ohne_floskeln_ist_ein_vollstaendiges_skript_fehlerfrei(self):
        for streng in (False, True): self.assertEqual(self.fails(streng), "")

    def test_formal_richtig_bleibt_offen_fuer_menschen(self):
        self.assertEqual(sorted(b for s, b, _ in S.pruefen(skript()) if s == S.REVIEW), sorted(S.FRAGEN))

    def test_strukturfehler(self):
        kopf = skript().split("\n\n")[1]
        tab = "| a | b | c | d | e | f |\n|---|---|---|---|---|---|\n"
        for k, wort in (
            ({"text": ""}, "keine Zeile"), ({"text": TEXT + "\n[Pointe]"}, "Platzhalter"), ({"text": "Zu kurz."}, "Länge"), ({"text": TEXT * 3}, "Länge"),
            ({"text": TEXT + "\n\n## Notizen\nNicht sprechen"}, "letzte Abschnitt"), ({"text": TEXT + "\n| Satz | Bild |"}, "letzte Abschnitt"),
            ({"posting": "Title: [Titel]"}, "Posting"), ({"kopf": kopf.replace("Deutsch", "German-ish").replace("German-ish", "English")}, "englische Stimme"),
            ({"kopf": kopf.replace("Vorlage: 2", "Vorlage: 9")}, "unbekannt"), ({"kopf": kopf.replace("Vorlage: 2\n", "")}, "Vorlage: 2"),
            ({"kopf": kopf.replace("erklärt", "irgendwie")}, "Wahrheit"), ({"kopf": kopf + "\nLänge: kurz"}, "nicht lesbar"),
            ({"thema": "- Frage: [Satz]"}, "Thema"), ({"weg": "- Form: C"}, "Warum hier"), ({"einstiege": "- A (Gefahr): Eins."}, "1 von 3"),
            ({"szenen": ""}, "keine Szene"), ({"szenen": szene(1, "Zeile 1-6")}, "ohne Szene: 7, 8, 9, 10, 11"), ({"szenen": szene(1, "Zeile 1-99")}, "vorhandene Zeilen"),
            ({"szenen": szene(1, "Zeile 1-11", Handlung="")}, "Handlung"), ({"szenen": szene(1, "Zeile 1-11", **{"Bild zum Ton": "schön"})}, "Bild zum Ton"),
            ({"fakten": tab + "| 1 | Kisten klemmen | Tatsache | – | Hauptquelle | ja |"}, "ohne Quelle"), ({"fakten": tab + "| 1 | Kisten | Gerücht | x | Hauptquelle | ja |"}, "unbekannt"),
            ({"fakten": tab + "| 77 | Kisten | Tatsache | x | Hauptquelle | ja |"}, "gibt es im Voice-over nicht"), ({"fakten": tab + "| 1 | Kisten | Tatsache |"}, "statt 6 Spalten"),
            ({"fakten": ""}, "Hauptquelle"),
        ):
            with self.subTest(k): self.assertIn(wort, self.fails(**k))

    def test_schranke_vor_der_stimme(self):
        offen = skript().split("## Fakten\n")[1].split("\n## Szenen")[0].replace("| ja |", "| offen |")
        for k, wort in (({"gegen": ""}, "Gegenlesen"), ({"kopf": skript().split("\n\n")[1].replace("Arman, 2026-12-01", "offen")}, "Freigabe"), ({"fakten": offen}, "noch nicht"),
                        ({"text": TEXT.replace("Niemand zieht.", "„Das klappt nie!“")}, "Zitat")):
            with self.subTest(wort): self.assertEqual(self.fails(**k), ""); self.assertIn(wort, self.fails(True, **k))

    def test_fiktion_und_eigene_laenge(self):
        kopf = skript().split("\n\n")[1]
        self.assertEqual(self.fails(True, kopf=kopf.replace("erklärt", "fiktional"), fakten=""), "")
        self.assertEqual(self.fails(kopf=kopf + "\nLänge: 1-20 s", text="Er zieht, und alles klemmt.", szenen=szene(1, "Zeile 1")), "")

    def test_vorlagen_sind_erkannt_und_unausgefuellt_nie_brauchbar(self):
        for t in ("_template", "_template_long"):
            text = (ROOT / "projects" / t / "SCRIPT.md").read_text()
            f = " ".join(von(S.pruefen(text), S.FAIL))
            for wort in ("Thema", "Erzählweg", "Einstiege", "Szenen", "Welt", "Platzhalter"): self.assertIn(wort, f)
            self.assertNotIn("Vorlage", f); self.assertEqual(S.is_long(text), t.endswith("long")); self.assertEqual(S.language(text), "de")


class Auffaelligkeiten(unittest.TestCase):
    ALT = ["Kein Witz: Nachts brennt im Hafen ein Lagerhaus voller Baumwolle.", "Moment, wer löscht eigentlich die Boote?",
           "Die Sache ist die: Pumpen brauchen Wasser, aber gerade herrscht Ebbe.", "Kennst du das, wenn der Schlauch draußen einfriert?"]
    ALT2 = ["Kein Witz: Hoch oben im Turm wohnt seit Jahren eine Ziege.", "Moment, wie kam das Tier dort hinauf?",
            "Die Sache ist die: Treppen klettern Ziegen gern, nur abwärts nicht.", "Kennst du das, wenn die Leiter plötzlich wackelt?"]

    def warn(self, zeilen, andere=None): return " | ".join(von(S.sprache(zeilen) + S.vergleich(zeilen, andere or {}), S.WARN))

    def test_formeln_und_bauplan(self):
        neu = ["Kein Witz: Der alte Ofen singt jeden Morgen dieselbe Melodie.", "Moment, warum klingt das wie eine Flöte?",
               "Die Sache ist die: Heiße Luft strömt durch ein schmales Rohr.", "Kennst du das, wenn jemand über Flaschen pustet?"]
        zwei = {"hafen": self.ALT, "turm": self.ALT2}
        w = self.warn(neu, zwei)
        self.assertEqual(w.count("Formel:"), 4); self.assertIn("gleicher Reihenfolge wie hafen", w)
        self.assertNotIn("Formel", self.warn(neu, {"hafen": self.ALT}))  # einmal ist kein Muster
        self.assertEqual(self.warn(["Der Ofen singt.", "Luft strömt durch das Rohr."], zwei), "")

    def test_fassung_derselben_geschichte_ist_keine_formel(self):
        self.assertNotIn("Formel", self.warn(self.ALT, {"v1": self.ALT, "v2": self.ALT})); self.assertIn("ähnlicher Inhalt wie v1", self.warn(self.ALT, {"v1": self.ALT}))

    def test_sprache(self):
        for z, wort in ((["Wusstest du, dass Holz schwimmt?"], "Baukasten"), (["Im Jahr 1902 kamen 400 Leute."], "mehrere Zahlen"), (["Wort " * 26 + "Ende."], "laut lesen"),
                        (["Ein unglaublicher, gigantischer Turm."], "Verstärker"), (["Abonniere den Kanal."], "Abonnieren"), (["Der Hund rennt schnell nach Haus."] * 8, "gleich lang")):
            with self.subTest(wort): self.assertIn(wort, self.warn(z))
        self.assertEqual(self.warn(["Im letzten Jahrhundert sank die Stadt."]), "")

    def test_szenen(self):
        w = lambda **k: " ".join(von(S.szenen(skript(szenen=szene(1, "Zeile 1-11", **k)), TEXT.splitlines()), S.WARN))
        self.assertIn("Zustand", w(Handlung="Eine Ratte steht in einer Gasse"))
        self.assertEqual(w(Handlung="Die Ratte stemmt beide Pfoten gegen die Wand, zieht am Schwanz und rutscht langsam zurück"), "")
        self.assertIn("verändert sich nichts", w(Vorher="heil", Nachher="heil"))


class Ablauf(unittest.TestCase):
    def lauf(self, text, *arg):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "projects/x"; p.mkdir(parents=True)
            if text is not None: (p / "SCRIPT.md").write_bytes(text if isinstance(text, bytes) else text.encode())
            r = subprocess.run([sys.executable, str(ROOT / "scripts/script_check.py"), str(p), *arg], capture_output=True, text=True)
            return r.returncode, r.stdout + r.stderr

    def test_rueckgabewerte(self):
        self.assertEqual(self.lauf(skript())[0], 0); self.assertIn("FAIL    Gegenlesen", self.lauf(skript(gegen=""), "--vor-stimme")[1])
        code, aus = self.lauf(skript(text=TEXT.replace("Niemand zieht", "Ein unglaublicher, gigantischer Ruck")))
        self.assertEqual(code, 0); self.assertIn("WARN", aus); self.assertNotRegex(aus, r"\d+ ?(%|von \d+ Regeln|Punkte)")
        for kaputt in (None, b"\xff\xfe\x00"):
            code, aus = self.lauf(kaputt); self.assertEqual(code, 1); self.assertIn("nicht lesbar", aus)

    def test_make_clip_haelt_vor_der_stimme_an(self):
        with mock.patch.object(M, "run", side_effect=SystemExit("stopp")) as run, mock.patch.object(sys, "argv", ["make_clip.py", "x", "voice"]):
            with self.assertRaises(SystemExit): M.main()
        self.assertEqual(run.call_count, 1); self.assertIn("--vor-stimme", run.call_args.args); self.assertFalse(run.call_args.kwargs.get("ok_fail"))


class Freigabe(unittest.TestCase):
    ALT = "# x\n\nFormat: Short, Deutsch\n\n## Facts\n- [x] primary: http://a\n\n## Posting\nTitle: Kiste\n\n## Voice-over\n" + TEXT

    def stufe(self, zeilen, streng=True, text=TEXT):
        return [s for s, b, _ in S.pruefen(skript(kopf="Format: Deutsch\nVorlage: 2\nWahrheit: erklärt\n" + zeilen, text=text), streng=streng) if b == "Freigabe"]

    def test_nur_das_eine_format_gilt(self):
        self.assertEqual(self.stufe(frei(TEXT)), [])
        for z in ("Freigabe: Arman hat abgelehnt, 2026-12-01", "Freigabe: ja aber noch nicht, 2026-12-01", "Freigabe: ja, 2026-12-01", "Freigabe: Arman, nein, 2026-12-01",
                  "Freigabe: Arman, 2026-12-01 (widerrufen)", "Freigabe: nicht Arman, 2026-12-01", "Freigabe: Arman, 2026-99-99", "Freigabe: Arman, 2026-02-31",
                  "Freigabe: Arman, 2999-01-01", "Freigabe: Arman, 1.12.2026", "Freigabe: Arman", "Freigabe:", "Freigabe: [Datum]", "**Freigabe:** Arman, 2026-12-01",
                  "Freigabe: Arman, 2026-12-01\nFreigabe: offen", "Freigabe: Arman, 2026-12-01\n- freigabe: widerrufen", "Freigabe: Arman, 2026-12-01\nFreigabe: Arman, 2026-12-01"):
            with self.subTest(z): self.assertEqual(self.stufe(frei(TEXT, z)), [S.FAIL]); self.assertEqual(self.stufe(frei(TEXT, z), False), [S.WARN])

    def test_offen_blockiert_nur_die_stimme(self):
        self.assertEqual(self.stufe("---\n" + frei(TEXT)), [])
        for z in ("", "Freigabe: offen"):
            with self.subTest(z): self.assertEqual(self.stufe(z), [S.FAIL]); self.assertEqual(self.stufe(z, False), [S.INFO])

    def test_freigabe_gilt_nur_fuer_den_genehmigten_text(self):
        for neu in (TEXT.replace("Kiste", "Leiter", 1), TEXT + " Nicht.", TEXT.replace("zieht.", "zieht?", 1)): self.assertEqual(self.stufe(frei(TEXT), text=neu), [S.FAIL])
        self.assertEqual(self.stufe(frei(TEXT), text=TEXT.replace(". ", ".  ")), [])
        self.assertEqual(S.fingerabdruck(["Ein Satz.", "Noch einer."]), S.fingerabdruck(["Ein Satz. Noch einer."]))
        self.assertEqual(self.stufe("Freigabe: Arman, 2026-12-01"), [S.FAIL]); self.assertEqual(self.stufe(frei(TEXT) + "\n" + frei(TEXT).split("\n")[1]), [S.FAIL])

    def test_altes_projekt(self):
        f = lambda streng, **k: von(S.pruefen(self.ALT, streng=streng, **k), S.FAIL)
        self.assertEqual(f(False, alt=True), [])  # lesbar und analysierbar
        self.assertIn("noch offen", " ".join(f(True, alt=True)))
        self.assertEqual(f(True, alt=True, zusatz=frei(TEXT)), [])
        self.assertIn("mehrere", " ".join(von(S.pruefen(self.ALT.replace("\n\n## Facts", "\n" + frei(TEXT) + "\n\n## Facts"), streng=True, alt=True, zusatz=frei(TEXT)), S.FAIL)))
        for streng in (False, True): self.assertIn("Vorlage: 2", " ".join(f(streng, zusatz=frei(TEXT))))  # neu, ohne Kennzeichnung

    def test_altbestand_ist_vollstaendig_und_abgeschlossen(self):
        ohne = {p.parent.name for p in (ROOT / "projects").glob("*/SCRIPT.md") if not S.kopf(p.read_text(), "Vorlage")}
        self.assertEqual(ohne, set(S.ALTBESTAND))

    def test_aussprache_gehoert_zur_freigabe(self):
        text = TEXT.replace("Bäcker", "Lytle") + " Es war 1943."
        def gilt(neu, sprache="Deutsch"):
            say = lambda z: f"## Pronunciation\n{z}\n\n## Voice-over"
            alt = "Freigabe: Arman, 2026-12-01\nFreigabe-Text: " + S.fingerabdruck(text.splitlines(), {"Lytle": "Leitel"})
            t = skript(kopf=f"Format: {sprache}\nVorlage: 2\nWahrheit: erklärt\n{alt}", text=text).replace("## Voice-over", say(neu))
            return not [1 for s, b, _ in S.pruefen(t, streng=True) if s == S.FAIL and b == "Freigabe"]
        for neu in ("- Lytle = Leitel", "Lytle=Leitel", "- Lytle = Leitel\n- Florence = Florenz"):
            with self.subTest(neu): self.assertTrue(gilt(neu))
        for neu in ("- Lytle = Lüttel", "", "- Lytle = Leitel\n- Kiste = Leiter", "- Lytle = Leitel\n- 1943 = damals"):
            with self.subTest(neu): self.assertFalse(gilt(neu))
        self.assertFalse(gilt("- Lytle = Leitel", "English"))

    def test_sprechfassung(self):
        self.assertEqual(sprechfassung("Lytle, 1943.", {"Lytle": r"Lei\1tel"}, "de"), r"Lei\1tel, neunzehnhundertdreiundvierzig.")
        self.assertEqual(sprechfassung("Lytle, 1943.", {"Lytle": "Leitel"}, "en"), "Lytle, 1943.")
        self.assertEqual(pronunciation("## Pronunciation\n- a = b\n = leer\n\n## Voice-over\nc = d"), {"a": "b"})

    def test_produktionssperre(self):
        weg, titel = "**Status: AUFGEHOBEN (2027-01-05)**", "## 0. Produktionssperre\n\n"
        def offen(inhalt, tag=date(2027, 1, 6)):
            with tempfile.TemporaryDirectory() as d, mock.patch.object(S, "ROOT", Path(d)), mock.patch.object(S, "heute", return_value=tag):
                if inhalt is not None: (Path(d) / "docs").mkdir(); (Path(d) / "docs/PRODUCTION_STANDARD.md").write_bytes(inhalt if isinstance(inhalt, bytes) else inhalt.encode())
                return not S.sperre()
        voll = lambda s: "# Titel\n\n" + titel + s + "\n\nSolange hier AKTIV steht: nichts.\n\n## 1. Rest\n"
        self.assertTrue(offen(voll(weg))); self.assertTrue(offen(voll(weg), date(2027, 1, 5))); self.assertFalse(offen(voll(weg), date(2027, 1, 4)))
        for s in ("2026-99-99", "2026-02-31", "2999-12-01", "2027-1-5", "Datum"):
            with self.subTest(s): self.assertFalse(offen(voll(f"**Status: AUFGEHOBEN ({s})**")))
        for s in ("", "**Status: AKTIV** (x)", "**Status: AUFGEHOBEN**", weg + " WIDERRUFEN", weg + "\nWiderrufen am 2027-01-06", weg + "\n**Status: AKTIV**", weg + "\n" + weg,
                  "Status: AKTIV\n" + weg, "- " + weg, "nicht " + weg, "<!--\n" + weg + "\n-->", "```\n" + weg + "\n```", "~~" + weg + "~~"):
            with self.subTest(s): self.assertFalse(offen(voll(s)))
        for s in (None, b"\xff\xfe", weg, "## 7. Anderes\n\n" + weg, voll("**Status: AKTIV**") + weg, voll("") + weg, voll(weg) + voll(weg)):
            with self.subTest(s): self.assertFalse(offen(s))


class ModellGeladen(Exception): pass


@unittest.skipIf(FEHLT, FEHLT)
class DirekterTtsAufruf(unittest.TestCase):
    """tts.py mit Attrappen statt mlx: Wer das Modell laden will, löst ModellGeladen aus. Es entsteht nie Ton."""
    def tts(self, text, gesperrt=False, zusatz=None, name="x"):
        laden = mock.Mock(side_effect=ModellGeladen)
        attrappen = {n: mock.MagicMock() for n in ("mlx", "mlx.core", "mlx_audio", "mlx_audio.tts", "mlx_audio.tts.utils", "mlx_audio.utils", "piper", "kokoro_onnx")}
        attrappen["mlx_audio.tts.utils"].load_model = attrappen["piper"].PiperVoice.load = attrappen["kokoro_onnx"].Kokoro = laden
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / name; p.mkdir(); (p / "SCRIPT.md").write_text(text); (p / "ref.wav").write_bytes(b"x"); (p / "ref.txt").write_text("x")
            if zusatz: (p / "FREIGABE.txt").write_text(zusatz)
            with mock.patch.dict(sys.modules, attrappen), mock.patch.object(S, "sperre", return_value=[(S.FAIL, "Produktionssperre", "aktiv")] if gesperrt else []), \
                    mock.patch.dict(os.environ), \
                    mock.patch.object(sys, "argv", ["tts.py", str(p / "SCRIPT.md"), str(p / "voice"), "--ref", str(p / "ref.wav")]):
                try: tts.main()
                except ModellGeladen: return "Modell"
                except SystemExit as e:
                    self.assertFalse((p / "voice").exists()); laden.assert_not_called(); return str(e.code)
                self.fail("weder Halt noch Modell")

    def test_haelt_vor_dem_modell(self):
        for k, wort in (({"kopf": skript().split("\n\n")[1].replace("Arman, 2026-12-01", "offen")}, "Freigabe"), ({"gegen": ""}, "Gegenlesen"), ({"fakten": ""}, "Fakten"),
                        ({"kopf": skript().split("\n\n")[1], "text": TEXT.replace("Kiste", "Leiter")}, "passt nicht zur Freigabe")):
            with self.subTest(wort): self.assertIn(wort, self.tts(skript(**k)))
        self.assertIn("Produktionssperre", self.tts(skript(), gesperrt=True)); self.assertIn("Vorlage", self.tts(Freigabe.ALT, zusatz=frei(TEXT)))
        self.assertIn("Freigabe", self.tts(Freigabe.ALT, name="whale"))

    def test_mit_gueltiger_freigabe_geht_es_weiter(self):
        self.assertEqual(self.tts(skript()), "Modell"); self.assertEqual(self.tts(Freigabe.ALT, zusatz=frei(TEXT), name="whale"), "Modell")

    def test_echter_aufruf_haelt_an(self):
        with tempfile.TemporaryDirectory() as d:
            Path(d, "SCRIPT.md").write_text(skript(gegen=""))  # hält auch nach Aufhebung der Sperre an
            r = subprocess.run([sys.executable, "-B", str(ROOT / "scripts/tts.py"), d + "/SCRIPT.md", d + "/voice"], capture_output=True, text=True)
            self.assertEqual(r.returncode, 1); self.assertIn("Keine Stimme erzeugt", r.stderr); self.assertFalse(Path(d, "voice").exists())
            if S.sperre(): self.assertIn("Produktionssperre", r.stderr)


@unittest.skipIf(FEHLT, FEHLT)
class Redo(unittest.TestCase):
    """--redo mit Attrappe und künstlichem Ton: Was wird neu gesprochen, was bleibt, wann hält es an?"""
    def setUp(self):
        d = tempfile.TemporaryDirectory(); self.addCleanup(d.cleanup); self.p = Path(d.name); self.gesagt, self.geladen = [], 0
        (self.p / "ref.wav").write_bytes(b"A"); (self.p / "ref.txt").write_text("a"); self.sprich("Eins Lytle.", "Zwei.", "Drei."); self.assertEqual(len(self.gesagt), 3)

    def sprich(self, *zeilen, arg=(), say="Lytle = Leitel", sprache="Deutsch", waehrend=None):
        import numpy as np
        self.gesagt, self.geladen = [], 0
        text, datei = f"Format: {sprache}\n\n## Pronunciation\n{say}\n\n## Voice-over\n" + "\n".join(zeilen), self.p / "SCRIPT.md"
        def ton(text, **_): self.gesagt.append(text); return [mock.Mock(audio=np.full(2400, 0.1 * len(self.gesagt), "float32"), sample_rate=24000)]
        def laden(*_): self.geladen += 1; return mock.Mock(sample_rate=24000, generate=ton)
        def geprueft(*_, **__): datei.write_text(waehrend or text); return [], text
        m = {n: mock.MagicMock() for n in ("mlx", "mlx.core", "mlx_audio", "mlx_audio.tts", "mlx_audio.tts.utils", "mlx_audio.utils", "kokoro_onnx", "piper")}
        m["mlx_audio.tts.utils"].load_model = laden
        with mock.patch.dict(sys.modules, m), mock.patch.dict(os.environ), mock.patch.object(S, "datei_pruefen", geprueft), mock.patch("builtins.print"), \
                mock.patch.object(sys, "argv", ["tts.py", str(datei), str(self.p / "voice"), "--ref", str(self.p / "ref.wav"), *arg]): tts.main()

    def halt(self, wort, *zeilen, **k):
        vorher = {f.name: f.read_bytes() for f in (self.p / "voice").iterdir()}
        with self.assertRaises(SystemExit) as e: self.sprich(*(zeilen or ("Eins Lytle.", "Zwei.", "Drei.")), **k)
        self.assertIn(wort, str(e.exception.code)); self.assertEqual((self.geladen, self.gesagt), (0, [])); self.assertEqual({f.name: f.read_bytes() for f in (self.p / "voice").iterdir()}, vorher)

    def test_nur_die_gewuenschte_zeile_auch_mit_anderem_seed(self):
        self.sprich("Eins Lytle.", "Zwei.", "Drei.", arg=("--redo", "1", "--seed", "9")); self.assertEqual(self.gesagt, ["Zwei."])
        self.sprich("Eins Lytle.", "Zwei.", "Drei.", arg=("--redo", "2")); self.assertEqual(self.gesagt, ["Drei."])  # Herkunft gilt weiter

    def test_geaenderte_sprechfassung_wird_neu_gesprochen(self):
        self.sprich("Eins Lytle.", "Zwei.", "Drei.", arg=("--redo", "1"), say="Lytle = Lüttel"); self.assertEqual(self.gesagt, ["Eins Lüttel.", "Zwei."])
        self.sprich("Eins Lytle.", "Zwei.", "Vier.", "Fünf.", arg=("--redo", "1"), say="Lytle = Lüttel\nPaul = Pol"); self.assertEqual(self.gesagt, ["Zwei.", "Vier.", "Fünf."])

    def test_andere_einstellungen_halten_vor_dem_modell(self):
        for wort, k in (("sprache", {"sprache": "English"}), ("max_pause", {"arg": ("--redo", "1", "--max-pause", "0.3")}), ("speed", {"arg": ("--redo", "1", "--speed", "1")}),
                        ("modell", {"arg": ("--redo", "1", "--engine", "piper")}), ("nur die Zeilen", {"arg": ("--redo", "7")})):
            with self.subTest(wort): self.halt(wort, **{"arg": ("--redo", "1"), **k})
        with mock.patch.object(tts, "QWEN", "anderes/modell"): self.halt("modell", arg=("--redo", "1"))
        (self.p / "ref.wav").write_bytes(b"B"); self.halt("vorlage", arg=("--redo", "1"))

    def test_unbekannte_herkunft_haelt_an(self):
        v = self.p / "voice"
        for datei, inhalt in (("voice.wav", b"fremd"), ("lines.json", b"[]"), ("takes.json", b"{"), ("takes.json", b"[]"), ("takes.json", None)):
            alt = (v / datei).read_bytes()
            (v / datei).unlink() if inhalt is None else (v / datei).write_bytes(inhalt)
            with self.subTest(datei=datei, inhalt=inhalt): self.halt("Herkunft", arg=("--redo", "1"))
            (v / datei).write_bytes(alt)

    def test_gesprochen_wird_der_gepruefte_text(self):
        self.sprich("Geprüft.", waehrend="Format: Deutsch\n\n## Voice-over\nHeimlich geändert."); self.assertEqual(self.gesagt, ["Geprüft."])
        self.assertEqual([l["text"] for l in json.loads((self.p / "voice/lines.json").read_text())], ["Geprüft."])


class AktiveAnleitungen(unittest.TestCase):
    """Alte Pflichten dürfen nicht über eine Anleitung zurückkommen. Archiv und Analyse dürfen sie nennen."""
    AKTIV = ("AGENTS.md", ".agents/skills/neuer-clip/SKILL.md", ".agents/skills/neuer-clip/roles/story-writer.md", ".agents/workflows/neuer-clip.md",
             ".claude/agents/story-writer.md", "projects/_template/SCRIPT.md", "projects/_template/SHOTS.md", "projects/_template_long/SCRIPT.md",
             "projects/_template_long/SHOTS.md", "docs/PRODUCTION_STANDARD.md", "docs/THEMEN.md")

    def test_keine_alten_pflichten(self):
        alt = r"laugh.at.a.genius|die sache ist|kein witz|kennst du das|you see|re-hook|every 20-30 s|best-scored|other rules are hints|every sentence is shown literally"
        for p in self.AKTIV:
            with self.subTest(p): self.assertNotRegex((ROOT / p).read_text().lower(), alt)

    def test_naechstes_projekt_findet_das_neue_system(self):
        for p in (".agents/skills/neuer-clip/SKILL.md", ".agents/skills/neuer-clip/roles/story-writer.md", ".agents/workflows/neuer-clip.md", ".claude/agents/story-writer.md",
                  "projects/_template/SCRIPT.md", "projects/_template_long/SCRIPT.md", "docs/PRODUCTION_STANDARD.md", "AGENTS.md"):
            with self.subTest(p): self.assertIn("SKRIPT_HANDBUCH.md", (ROOT / p).read_text())


class VorhandeneClips(unittest.TestCase):
    """braucht projects/*/SCRIPT.md; hält nur fest, dass Geschmack nicht blockiert, nicht welche Hinweise erscheinen"""
    def test_kein_alter_clip_scheitert_an_einer_floskel(self):
        for n in ("whale", "rattenschwanz", "toastrick", "bats", "pigeon", "gestank", "millenium", "ratten"):
            p = ROOT / "projects" / n; text = (p / "SCRIPT.md").read_text(); lines = S.voice_lines(text)
            funde = S.pruefen(text, S.fruehere(p, S.language(text)), S.gesprochen(p, lines), alt=n in S.ALTBESTAND)
            with self.subTest(n): self.assertEqual(von(funde, S.FAIL), []); self.assertGreaterEqual(len(von(funde, S.REVIEW)), len(S.FRAGEN))


if __name__ == "__main__":
    unittest.main()
