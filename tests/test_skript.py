"""Skriptprüfer (Q-02): künstliche Skripte, dazu die Vorlagen und die vorhandenen Clips aus dem Git. Kein Netz, keine Stimme."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import make_clip as M  # noqa: E402
import script_check as S  # noqa: E402

# Sinnfreier Text ohne jede alte Pflichtformel: 24 kurze und lange Sätze in 12 Zeilen, rund 190 Wörter
TEXT = "\n".join(f"Der {a} schiebt seine Kiste quer durch den engen Flur, bis sie an der hellen Tür hängen bleibt. {b} zieht."
                 for a, b in zip(("Bäcker", "Lotse", "Maler", "Gärtner", "Pförtner", "Weber", "Fischer", "Glaser", "Kurier", "Imker", "Müller"),
                                 ("Niemand", "Einer", "Karl", "Vielleicht", "Oben", "Links", "Morgen", "Anna", "Später", "Leise", "Doch")))


def szene(i, zeile, **k):
    f = {"Funktion": "Hindernis", "Handlung": "Er zieht am Griff und rutscht weg", "Wer": "Träger", "Vorher": "Kiste frei", "Nachher": "Kiste klemmt",
         "Blick": "Griff", "Bild zum Ton": "ergänzt: der Griff biegt sich", "Anschluss": "deshalb", "Frage": "offen: passt sie durch?", **k}
    return f"### Szene {i} · {zeile}\n" + "".join(f"- {a}: {b}\n" for a, b in f.items())


def skript(**k):
    t = {"kopf": "Format: Short 9:16, Deutsch\nVorlage: 2\nWahrheit: erklärt\nFreigabe: Arman, 2027-01-02",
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
        for k, wort in (({"gegen": ""}, "Gegenlesen"), ({"kopf": skript().split("\n\n")[1].replace("Arman, 2027-01-02", "offen")}, "Freigabe"), ({"fakten": offen}, "noch nicht"),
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
        self.assertEqual(self.lauf(skript())[0], 0); self.assertEqual(self.lauf(skript(gegen=""), "--vor-stimme")[0], 1)
        code, aus = self.lauf(skript(text=TEXT.replace("Niemand zieht", "Ein unglaublicher, gigantischer Ruck")))
        self.assertEqual(code, 0); self.assertIn("WARN", aus); self.assertNotRegex(aus, r"\d+ ?(%|von \d+ Regeln|Punkte)")
        for kaputt in (None, b"\xff\xfe\x00"):
            code, aus = self.lauf(kaputt); self.assertEqual(code, 1); self.assertIn("nicht lesbar", aus)

    def test_make_clip_haelt_vor_der_stimme_an(self):
        with mock.patch.object(M, "run", side_effect=SystemExit("stopp")) as run, mock.patch.object(sys, "argv", ["make_clip.py", "x", "voice"]):
            with self.assertRaises(SystemExit): M.main()
        self.assertEqual(run.call_count, 1); self.assertIn("--vor-stimme", run.call_args.args); self.assertFalse(run.call_args.kwargs.get("ok_fail"))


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
            funde = S.pruefen(text, S.fruehere(p, S.language(text)), S.gesprochen(p, lines))
            with self.subTest(n): self.assertEqual(von(funde, S.FAIL), []); self.assertGreaterEqual(len(von(funde, S.REVIEW)), len(S.FRAGEN))


if __name__ == "__main__":
    unittest.main()
