"""Skriptprüfer (Q-02): künstliche Skripte, dazu die Vorlagen und die vorhandenen Clips aus dem Git. Kein Netz, keine Stimme."""
import json
import os
import shutil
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
            ({"posting": "Title: [Titel]"}, "Posting"), ({"kopf": kopf.replace("Deutsch", "German-ish").replace("German-ish", "Kinofilm")}, "keine Sprache"), ({"kopf": kopf.replace("Deutsch", "Deutsch und Englisch")}, "nur eine Sprache"),
            ({"kopf": kopf.replace("Deutsch", "Englisch")}, "sieht nach Deutsch aus"),
            ({"kopf": kopf.replace("Vorlage: 2", "Vorlage: 9")}, "unbekannt"), ({"kopf": kopf.replace("Vorlage: 2\n", "")}, "Vorlage: 3"),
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
            for wort in ("Kern", "0 von 5", "Faden", "Fakten", "Platzhalter"): self.assertIn(wort, f)
            s = " ".join(von(S.pruefen(text, streng=True), S.FAIL))
            for wort in ("Szenen", "Welt", "Redaktion"): self.assertIn(wort, s)
            self.assertNotIn("Vorlage", f); self.assertEqual(S.is_long(text), t.endswith("long")); self.assertEqual(S.language(text), "de")


def skript3(**k):
    z = k.get("text", TEXT).splitlines()
    fp = S.fingerabdruck(z)
    red = {**{x: "Notiz" for x in S.REDAKTION}, "Gelesen von": "neuer Chat", "Gelesener Text": fp, "Schwächster Satz": f"„{z[0]}“, zu lang", "Urteil": "vorlegen", **k.get("red", {})}
    t = {"kopf": "Format: Short 9:16, Deutsch\nVorlage: 3\nVideoart: Geschichte\nWahrheit: erklärt\n" + frei(k.get("text", TEXT)),
         "einstiege": "- A (Gefahr): Eins brennt.\n- B (Frage): Wer lacht?\n- C (Bild): Drei Hüte.\n- D (Tat): Vier graben.\n- E (Rätsel): Fünf fehlen.\n- Gewählt: B, weil die Frage trägt\n",
         "faden": f"| 1-5 | Hook | Kiste klemmt | Anfang | Passt sie? |\n| 6-{len(z)} | Höhepunkt, Schluss | Sie passt | Deshalb zieht er | – |\n",
         "bild": f"## Szenen\n{szene(1, f'Zeile 1-{len(z)}', Funktion='', Anschluss='', Frage='')}\n## Welt\n" + "".join(f"- {x}: gesetzt\n" for x in S.FELDER["Welt"]), "text": TEXT, **k}
    return (f"# x\n\n{t['kopf']}\n\n" + "".join(f"## {n}\n" + "".join(f"- {x}: {k.get(x, 'gesetzt')}\n" for x in f) for n, f in S.FELDER3.items())
            + f"## Einstiege\n{t['einstiege']}\n## Faden\n| Zeilen | Funktion | Was | Durch | Offen |\n|---|---|---|---|---|\n{t['faden']}\n## Fakten\n| Zeile | Aussage | Art | Quelle | Typ | Geprüft |\n|---|---|---|---|---|---|\n"
              "| 1 | Kisten klemmen | Tatsache | Studie S. 4 | Hauptquelle | ja |\n\n## Redaktion\n" + "".join(f"- {a}: {b}\n" for a, b in red.items())
            + f"\n{t['bild']}\n## Posting\nTitle: Kiste\n## Voice-over\n{t['text']}\n")


class Vorlage3(unittest.TestCase):
    def f(self, stufe=S.FAIL, streng=False, **k): return " | ".join(von(S.pruefen(skript3(**k), streng=streng), stufe))

    def test_vollstaendig_ist_fehlerfrei_und_bleibt_offen_fuer_menschen(self):
        for streng in (False, True): self.assertEqual(self.f(streng=streng), "")
        self.assertEqual({b for s, b, _ in S.pruefen(skript3()) if s == S.REVIEW}, set(S.REDAKTION))

    def test_kern_und_fuenf_einstiege_sind_pflicht(self):
        self.assertIn("Kern in einem Satz", self.f(**{"Kern in einem Satz": ""}))
        self.assertIn("mehrere Sätze", self.f(S.WARN, **{"Kern in einem Satz": "Er zieht. Sie lacht."}))
        self.assertEqual(von(S.pruefen(skript3().replace("Kern in einem Satz", S.KERN_ALT)), S.FAIL), [])
        self.assertIn("3 von 5", self.f(einstiege="- A (x): Eins.\n- B (y): Zwei.\n- C (z): Drei.\n- Gewählt: A, weil sie trägt\n"))
        gleich = "".join(f"- {b} (x): {w} rostige Kiste klemmt zwischen zwei Mauern\n" for b, w in zip("ABCDE", ("Eine", "Diese", "Jene", "Seine", "Ihre"))) + "- Gewählt: A, weil sie trägt\n"
        self.assertIn("Umformulierung", self.f(S.WARN, einstiege=gleich))

    def art(self, art, wahrheit="erklärt", **k):
        kopf = f"Format: Short 9:16, Deutsch\nVorlage: 3\nVideoart: {art}\nWahrheit: {wahrheit}\n" + frei(k.get("text", TEXT))
        n = len(k.get("text", TEXT).splitlines())
        faden = f"| 1 | Hook, Frage | Kiste klemmt | Anfang | Warum? |\n| 2-{n} | Herleitung, Antwort | Sie ist breiter | Deshalb | – |\n"
        return skript3(**{"kopf": kopf, "faden": faden, "red": {S.SELBST: "Weil sie breiter ist, also klemmt sie", **k.pop("red", {})}, **k})

    def test_jede_videoart_geht_ohne_hauptfigur_und_hoehepunkt(self):
        self.assertEqual(set(S.VIDEOART), {"geschichte", "erklärung", "kultur", "wissenschaft", "gedankenexperiment", "humor"})
        for art, feld in S.VIDEOART.items():
            if not feld: continue
            ohne = self.art(art.capitalize(), "hypothetisch")
            mit = ohne.replace("## Einstiege", f"- {feld}: gesetzt\n\n## Einstiege", 1)
            with self.subTest(art):
                self.assertIn(feld, " ".join(von(S.pruefen(ohne), S.FAIL)))
                for streng in (False, True): self.assertEqual(von(S.pruefen(mit, streng=streng), S.FAIL), [])
                self.assertEqual([x for x in von(S.pruefen(mit), S.WARN) if x.startswith(("Faden", "Videoart"))], [])
                self.assertIn(S.SELBST, " ".join(von(S.pruefen(mit.replace(f"- {S.SELBST}: Weil", "- Notiz: Weil"), streng=True), S.FAIL)))

    def test_videoart_falsch_oder_fehlend(self):
        self.assertIn("muss eins davon sein", " ".join(von(S.pruefen(self.art("Krimi")), S.FAIL)))
        ohne = skript3().replace("Videoart: Geschichte\n", "")
        for streng in (False, True): self.assertIn("„Videoart:“ fehlt", " ".join(von(S.pruefen(ohne, streng=streng), S.FAIL)))
        self.assertNotIn("Videoart", " ".join(von(S.pruefen(skript3()), S.FAIL)))
        for alt in ("peigneur", "toast"):  # alte Skripte ohne Kopfzeile bleiben gültig
            self.assertNotIn("Videoart", " ".join(von(S.datei_pruefen(S.ROOT / "projects" / alt / "SCRIPT.md")[0], S.FAIL)))
        self.assertIn("ein Höhepunkt", self.f(S.WARN, faden=f"| 1-{len(TEXT.splitlines())} | Hook, Schluss | x | Anfang | – |\n"))
        self.assertIn("hypothetisch", " ".join(von(S.pruefen(self.art("Gedankenexperiment")), S.WARN)))

    def test_pauschales_ueber_ein_volk_faellt_auf_und_blockiert_nie(self):
        for satz, treffer in (("Die Kiste mögen alle Japaner sehr gern.", True), ("Und die Deutschen lachen darüber.", True), ("In vielen Familien in Japan steht so eine Kiste.", False), ("Alle vier Tiere ziehen.", False)):
            f = S.pruefen(self.art("Kultur", text=TEXT + "\n" + satz))
            with self.subTest(satz): self.assertEqual("ganzen Volk" in " ".join(von(f, S.WARN)), treffer); self.assertNotIn("ganzen Volk", " ".join(von(f, S.FAIL)))
        self.assertIn("Pauschal", {b for s, b, _ in S.pruefen(self.art("Kultur")) if s == S.REVIEW})

    def test_faden_muss_lueckenlos_sein_und_reihung_faellt_auf(self):
        n, zeile = len(TEXT.splitlines()), "| {} | Hook, Höhepunkt, Schluss | x | {} | y |\n"
        for faden, wort in (("", "keine Zeile"), (zeile.format("1-3", "Anfang"), "ab 4"), (zeile.format("1-3", "Anfang") + zeile.format(f"5-{n}", "Deshalb"), "Anschluss an Zeile 4"),
                            (zeile.format(f"1-{n + 5}", "Anfang"), "passen nicht"), (f"| 1-{n} | Hook | x |\n", "fünf")):
            with self.subTest(wort): self.assertIn(wort, self.f(faden=faden))
        self.assertIn("reiht nur an", self.f(S.WARN, faden=zeile.format("1-3", "Anfang") + zeile.format(f"4-{n}", "Und dann kommt noch")))

    def test_redaktion_gehoert_zum_text_und_nennt_eine_schwaeche(self):
        for red, wort in (({"Gelesener Text": "000000000000"}, "gilt nicht für diesen Text"), ({"Schwächster Satz": "keiner"}, "wörtlich"), ({"Schwächster Satz": "„Steht nirgends im Skript“"}, "wörtlich"),
                          ({"Urteil": "überarbeiten"}, "erst bei „vorlegen“"), ({"Nacherzählt": ""}, "noch offen: Nacherzählt")):
            with self.subTest(wort): self.assertEqual(self.f(red=red), ""); self.assertIn(wort, self.f(streng=True, red=red))
        self.assertIn("keine unabhängige", self.f(S.REVIEW, red={"Gelesen von": "gleicher Chat"}))

    def test_bild_kommt_nach_dem_text_aber_vor_der_stimme(self):
        self.assertEqual(self.f(bild=""), ""); self.assertIn("nach Armans Ja", self.f(S.INFO, bild=""))
        s = self.f(streng=True, bild=""); self.assertIn("Szenen", s); self.assertIn("Welt", s)

    def test_laenge_folgt_der_geschichte(self):
        self.assertIn("Nicht strecken", " ".join(m for _, _, m in S.laenge3(skript3(), ["wort " * 400], None)))
        self.assertEqual([S.laenge3(skript3(), ["wort"], d)[0][0] for d in (30, 45, 60, 90, 91, 181)], [S.WARN, S.INFO, S.INFO, S.INFO, S.WARN, S.FAIL]); self.assertEqual(S.laenge3(skript3(), ["wort " * 900], None)[0][0], S.FAIL)

    def test_erzaehlfluss_warnt_und_blockiert_nie(self):
        for z, wort in ((["Er geht.", "Sie lacht.", "Es regnet.", "Alle warten."], "sehr kurze Sätze"), (["Doch niemand ahnte, was kommt."], "Baukastensatz"),
                        (["Aufgrund des Regens blieb er stehen."], "geschrieben statt gesprochen"), (["Die Vergrößerung der Öffnung führt zur Zerstörung."], "Wer tut hier was")):
            f = S.erzaehlfluss(z)
            with self.subTest(wort): self.assertIn(wort, " ".join(von(f, S.WARN))); self.assertEqual(von(f, S.FAIL), [])
        self.assertEqual(S.erzaehlfluss(["Er wartet, bis die Tür zufällt, und zieht den Schein aus dem Müll."]), [])

    def test_zahlen_fragen_und_lange_woerter_sind_nur_hinweise(self):
        for z, wort in ((["Am Ende stehen da immer noch 12 Kisten."] * 7, "enthalten eine Zahl"), (["Er zieht so lange an der Kiste, bis sie kippt."] * 6 + ["Und wer hat sie gebaut?"], "Frage kurz vor Schluss"), (["Der Schwingungsdämpfer hängt im Dach."], "Schwingungsdämpfer")):
            f = S.erzaehlfluss(z)
            with self.subTest(wort): self.assertIn(wort, " ".join(von(f, S.INFO))); self.assertEqual(von(f, S.WARN) + von(f, S.FAIL), [])

    def test_neue_projekte_kommen_an_der_vorlage_nicht_vorbei(self):
        for p in sorted((ROOT / "projects").glob("*/SCRIPT.md")):
            if p.parent.name not in S.ALTBESTAND | S.VORLAGE2:
                with self.subTest(p.parent.name): self.assertEqual(S.kopf(p.read_text(), "Vorlage"), "3")
        with tempfile.TemporaryDirectory() as d:
            q = Path(d).resolve() / "projects/neu"; q.mkdir(parents=True); (q / "SCRIPT.md").write_text(skript())
            with mock.patch.object(S, "ROOT", q.parents[1]): self.assertIn("abgeschlossen", " ".join(von(S.datei_pruefen(q / "SCRIPT.md")[0], S.FAIL)))

    def test_nur_text_legt_nur_das_skript_an(self):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d).resolve(); shutil.copytree(ROOT / "projects/_template", r / "projects/_template"); (r / "scripts").mkdir()
            for f in ROOT.glob("scripts/*.py"): shutil.copy(f, r / "scripts")
            aus = subprocess.run([sys.executable, str(r / "scripts/new_short.py"), "probe", "--text", "--title", "Probe"], capture_output=True, text=True); self.assertEqual(aus.returncode, 0, aus.stderr)
            self.assertEqual([p.name for p in (r / "projects/probe").rglob("*")], ["SCRIPT.md"]); self.assertFalse((r / "src").exists())

    def test_text_und_shots_schliessen_sich_aus(self):
        with tempfile.TemporaryDirectory() as d:
            r = Path(d); (r / "scripts").mkdir()
            for f in ROOT.glob("scripts/*.py"): shutil.copy(f, r / "scripts")
            for arg in (("--text", "--shots"), ("--shots", "--text")):
                aus = subprocess.run([sys.executable, str(r / "scripts/new_short.py"), "probe", *arg], capture_output=True, text=True)
                with self.subTest(arg): self.assertEqual(aus.returncode, 2); self.assertIn("not allowed with", aus.stderr); self.assertFalse((r / "projects").exists())

    def test_textarbeit_ist_frei_stimme_und_bild_nicht(self):
        s = (ROOT / "docs/PRODUCTION_STANDARD.md").read_text().split("\n## 0", 1)[1].split("\n## 1", 1)[0]
        self.assertIn("Dauerhaft erlaubt, ohne Freigabe", s); self.assertNotIn("keine neue Geschichte", s); self.assertIn("keine neue Sprachaufnahme", s); self.assertTrue(S.sperre())

    def test_beispiel_ist_brauchbar_aber_nie_freigegeben(self):
        ordner = ROOT / "docs/beispiel-skript"
        self.assertEqual(von(S.datei_pruefen(ordner / "SCRIPT.md", False)[0], S.FAIL), [])
        self.assertIn("Freigabe", " ".join(von(S.datei_pruefen(ordner / "SCRIPT.md", True)[0], S.FAIL))); self.assertFalse((ROOT / "projects/beispiel-skript").exists())
        r = subprocess.run([sys.executable, str(ROOT / "scripts/script_check.py"), str(ordner), "--lesen"], capture_output=True, text=True)
        self.assertTrue(r.stdout.startswith("Jeden Abend um acht")); self.assertNotIn("Redaktion", r.stdout); self.assertNotIn("|", r.stdout)

    def test_jede_anleitung_fuehrt_zum_redakteur(self):
        for d in (".agents/skills/neuer-clip/SKILL.md", ".agents/skills/neuer-clip/roles/story-writer.md", ".agents/workflows/neuer-clip.md", ".claude/agents/script-editor.md", "docs/SKRIPT_HANDBUCH.md", "projects/_template/SCRIPT.md"):
            with self.subTest(d): self.assertIn("script-editor.md", (ROOT / d).read_text())
        for d in ("AGENTS.md", "docs/SKRIPT_HANDBUCH.md", ".agents/skills/neuer-clip/roles/script-editor.md"): self.assertIn("--lesen", (ROOT / d).read_text())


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
        for streng in (False, True): self.assertIn("Vorlage: 3", " ".join(f(streng, zusatz=frei(TEXT))))  # neu, ohne Kennzeichnung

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
