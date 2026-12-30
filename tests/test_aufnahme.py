"""Weg einer Aufnahme (Phase 14a): tts.py -> voice/neu -> words.py -> voice, mit Modellattrappe, künstlichem Ton und erfundener
Worterkennung. Prüft Wiederverwendung, veraltete Zeitmarken, Abbrüche und dass die Werkzeuge dann anhalten."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import aufnahme as A  # noqa: E402
import new_short  # noqa: E402
import render_short  # noqa: E402
import script_check as S  # noqa: E402
import words  # noqa: E402

try:
    import numpy as np
    import soundfile as sf
    import tts
except ModuleNotFoundError as e:
    FEHLT = f"{e.name} fehlt in diesem Python"
else:
    FEHLT = ""

DREI = ("Eins Lytle.", "Zwei.", "Drei.")
REGIE = "| Zeilen | Pause danach | Stimmung |\n|---|---|---|\n| 1-2 | 0,5 | trocken |\n| 3 | | |"


@unittest.skipIf(FEHLT, FEHLT)
class Weg(unittest.TestCase):
    def setUp(self):
        d = tempfile.TemporaryDirectory(); self.addCleanup(d.cleanup); self.p = Path(d.name) / "projects/mini"; self.v = self.p / "voice"; self.p.mkdir(parents=True)
        self.gesagt, self.geladen, self.zaehler = [], 0, 0
        (self.p / "ref.wav").write_bytes(b"A"); (self.p / "ref.txt").write_text("a")

    def ton(self, text, **k):
        self.assertNotIn("speed", k)  # Qwen ignoriert es, also wird es nicht übergeben
        self.gesagt.append(text); self.zaehler += 1  # jede Aufnahme klingt anders, damit Verwechslungen auffallen
        return [mock.Mock(audio=np.full(int(.3 * len(text.split()) * 24000), .1 + .01 * self.zaehler, "float32"), sample_rate=24000)]

    def sprich(self, *zeilen, arg=(), say="Lytle = Leitel", sprache="Deutsch", regie="", waehrend=None, ton=None, ziel=None):
        self.gesagt, self.geladen = [], 0
        text, datei = f"Format: {sprache}\n\n## Pronunciation\n{say}\n\n## Sprachregie\n{regie}\n\n## Voice-over\n" + "\n".join(zeilen or DREI), self.p / "SCRIPT.md"
        def laden(*_): self.geladen += 1; return mock.Mock(sample_rate=24000, generate=ton or self.ton)
        def geprueft(*_, **__): datei.write_text(waehrend or text); return [], text
        m = {n: mock.MagicMock() for n in ("mlx", "mlx.core", "mlx_audio", "mlx_audio.tts", "mlx_audio.tts.utils", "mlx_audio.utils", "kokoro_onnx", "piper")}
        m["mlx_audio.tts.utils"].load_model = laden
        m["kokoro_onnx"].Kokoro = lambda *_: mock.Mock(create=lambda t, **_: (self.ton(t)[0].audio, 24000))
        with mock.patch.dict(sys.modules, m), mock.patch.dict(os.environ), mock.patch.object(S, "datei_pruefen", geprueft), mock.patch.object(S, "hoerprobe_pruefen", geprueft), mock.patch("builtins.print"), \
                mock.patch.object(sys, "argv", ["tts.py", str(datei), str(ziel or self.v), "--ref", str(self.p / "ref.wav"), *arg]): tts.main()

    def erkenne(self, wav, start, dauer, *_, fehlt=()):
        """erfundene Worterkennung: verteilt die gesprochenen Wörter der Gruppe gleichmäßig"""
        g = next(g for g in A.takes(wav.parent)["gruppen"] if g["start"] == start); w = " ".join(g["gesprochen"]).split(); d = dauer / len(w)
        return [(x, i * d, (i + .9) * d) for i, x in enumerate(w) if x not in fehlt]

    def zeiten(self, erkennung=None, ziel=None):
        with mock.patch.object(words, "transcribe", erkennung or self.erkenne), mock.patch("builtins.print"), mock.patch.object(sys, "argv", ["words.py", str(ziel or self.v)]): words.main()

    def fertig(self, *zeilen, **k): self.sprich(*zeilen, **k); gesagt = self.gesagt; self.zeiten(); self.assertEqual(A.pruefen(self.v), ([], [])); return gesagt
    def json(self, f): return json.loads((self.v / f).read_text())
    def stand(self): return {str(f.relative_to(self.v)): f.read_bytes() for f in self.v.rglob("*") if f.is_file()}

    def halt(self, wort, los, unberuehrt=True):
        vorher = self.stand() if self.v.exists() else {}
        with self.assertRaises(SystemExit) as e: los()
        self.assertIn(wort, str(e.exception.code))
        if unberuehrt: self.assertEqual(self.stand() if self.v.exists() else {}, vorher)

    def roh(self):
        x, _ = sf.read(self.v / "roh.wav", dtype="int16"); return [int(x[g["roh"][0]]) for g in self.json("takes.json")["gruppen"]]

    # ---- Wiederverwendung

    def test_nur_die_gewuenschte_zeile_auch_mit_anderem_seed(self):
        self.assertEqual(self.fertig(), ["Eins Leitel.", "Zwei.", "Drei."]); a = self.roh()
        self.assertEqual(self.fertig(arg=("--redo", "1", "--seed", "9")), ["Zwei."]); b = self.roh()
        self.assertEqual((b[0], b[2]), (a[0], a[2])); self.assertNotEqual(b[1], a[1]); self.assertEqual([g["seed"] for g in self.json("takes.json")["gruppen"]], [2, 9, 2])
        self.sprich(arg=("--redo", "2")); self.sprich(arg=("--redo", "0")); self.assertEqual(self.gesagt, ["Eins Leitel."])  # baut auf der noch nicht übernommenen auf
        self.zeiten(); c = self.roh(); self.assertEqual(c[1], b[1]); self.assertNotEqual(c[2], b[2])

    def test_eingefuegte_und_geaenderte_zeilen(self):
        self.fertig(); a = self.roh()
        self.assertEqual(self.fertig("Neu hier.", *DREI, arg=("--redo",)), ["Neu hier."]); self.assertEqual(self.roh()[1:], a)
        self.assertEqual([l["id"] for l in self.json("lines.json")], [0, 1, 2, 3])
        self.assertEqual(self.fertig(*DREI, arg=("--redo",), say="Lytle = Lüttel\nPaul = Pol"), ["Eins Lüttel."])

    def test_gleicher_text_wird_nie_vertauscht(self):
        self.fertig("Ja.", "Zwei.", "Ja."); a = self.roh(); self.assertNotEqual(a[0], a[2])
        self.assertEqual(self.fertig("Ja.", "Vier.", "Ja.", arg=("--redo",)), ["Vier."]); b = self.roh(); self.assertEqual((b[0], b[2]), (a[0], a[2]))
        self.assertEqual(self.fertig("Ja.", "Vier.", arg=("--redo",)), ["Ja."])  # welches „Ja.“ blieb, ist unklar
        c = self.roh(); self.assertEqual(self.fertig("Ja.", "Vier.", "Ja.", arg=("--redo",)), []); self.assertEqual(self.roh()[0], self.roh()[2]); self.assertEqual(self.roh()[0], c[0])

    def test_gruppe_wird_nur_als_ganze_ersetzt_und_nur_die_betroffene(self):
        self.assertEqual(self.fertig(regie=REGIE), ["Eins Leitel. Zwei.", "Drei."])
        self.assertEqual(self.fertig(regie=REGIE, arg=("--redo", "1")), ["Eins Leitel. Zwei."]); self.assertEqual(self.fertig(regie=REGIE, arg=("--redo", "2")), ["Drei."])
        self.assertEqual(self.fertig(arg=("--redo",)), ["Eins Leitel.", "Zwei."])  # Gruppe aufgelöst

    def test_nur_pausen_geaendert_braucht_kein_modell(self):
        self.fertig(regie=REGIE); a, alt = self.roh(), self.json("lines.json")
        self.sprich(regie=REGIE.replace("0,5", "0,9"), arg=("--redo",)); self.assertEqual((self.geladen, self.gesagt), (0, []))
        self.assertIn("neu ist noch nicht übernommen", A.pruefen(self.v)[0][0]); self.zeiten()
        self.assertEqual(self.roh(), a); self.assertAlmostEqual(self.json("lines.json")[2]["start"] - alt[2]["start"], .4, delta=.002); self.assertEqual(A.pruefen(self.v), ([], []))

    def test_andere_einstellungen_halten_vor_dem_modell(self):
        self.fertig()
        for wort, k in (("sprache", {"sprache": "English"}), ("modell", {"arg": ("--redo", "1", "--engine", "piper")}), ("nur die Zeilen", {"arg": ("--redo", "7")})):
            with self.subTest(wort): self.halt(wort, lambda: self.sprich(**{"arg": ("--redo", "1"), **k})); self.assertEqual(self.geladen, 0)
        with mock.patch.object(tts, "QWEN", "anderes/modell"): self.halt("modell", lambda: self.sprich(arg=("--redo", "1")))
        (self.p / "ref.wav").write_bytes(b"B"); self.halt("vorlage", lambda: self.sprich(arg=("--redo",)))

    def test_unbekannte_herkunft_haelt_an(self):
        self.fertig()
        alt04b = json.dumps({"dateien": ["a", "b"], "einstellungen": {}, "gesprochen": []}).encode()
        for datei, inhalt in (("voice.wav", b"fremd"), ("roh.wav", b"fremd"), ("takes.json", b"{"), ("takes.json", b"[]"), ("takes.json", alt04b), ("takes.json", None), ("roh.wav", None)):
            alt = (self.v / datei).read_bytes(); (self.v / datei).unlink() if inhalt is None else (self.v / datei).write_bytes(inhalt)
            with self.subTest(datei=datei, inhalt=inhalt): self.halt("Herkunft", lambda: self.sprich(arg=("--redo", "1"))); self.assertEqual(self.geladen, 0)
            (self.v / datei).write_bytes(alt)

    def test_gesprochen_wird_der_gepruefte_text(self):
        self.sprich("Geprüft.", waehrend="Format: Deutsch\n\n## Voice-over\nHeimlich geändert."); self.assertEqual(self.gesagt, ["Geprüft."]); self.zeiten()
        self.assertEqual([l["text"] for l in self.json("lines.json")], ["Geprüft."]); self.assertIn("Sprechertext", A.pruefen(self.v)[0][0])

    # ---- Sprache und Tempo

    def test_sprache_wird_nie_geraten(self):
        for sprache, wort in (("Short 9:16", "keine Sprache"), ("Deutsch, English", "nur eine Sprache"), ("", "keine Sprache"), ("nach englischem Vorbild", "keine Sprache")):
            with self.subTest(sprache): self.halt(wort, lambda: self.sprich(sprache=sprache)); self.assertEqual((self.geladen, self.gesagt), (0, []))
        self.halt("sieht nach Deutsch aus", lambda: self.sprich("Der Wal und der Hai.", "Das ist nicht die Kuh.", sprache="English"))
        self.assertEqual(self.fertig("The whale.", "It sank.", sprache="Short, English"), ["The whale.", "It sank."]); self.assertEqual(self.json("takes.json")["einstellungen"]["modell"], "kokoro")

    def test_wirkungsloses_tempo_scheitert_laut(self):
        for a in (("--speed", "1.2"), ("--voice", "x")): self.halt("keine Wirkung", lambda: self.sprich(arg=a)); self.assertEqual(self.geladen, 0)
        self.sprich("One.", sprache="English", arg=("--speed", "1.5")); self.assertEqual(A.takes(self.v / "neu")["einstellungen"]["tempo"], 1.5)

    # ---- veraltete Zeitmarken und Abbrüche

    def test_nach_neuaufnahme_gelten_alte_zeiten_nicht(self):
        self.fertig(); alt = self.stand()
        for arg in ((), ("--redo", "1")):
            self.sprich(arg=arg); self.assertEqual({k: v for k, v in self.stand().items() if not k.startswith("neu/")}, {k: v for k, v in alt.items() if not k.startswith("neu/")})
            self.assertTrue(A.pruefen(self.v)[0]); shutil.rmtree(self.v / "neu"); self.assertEqual(A.pruefen(self.v), ([], []))

    def test_jede_einzeln_veraltete_oder_kaputte_datei_faellt_auf(self):
        self.fertig(); alt = {f: (self.v / f).read_bytes() for f in ("takes.json", *A.SATZ)}; self.fertig(arg=("--redo", "1", "--seed", "5"))
        for f, inhalt in [*alt.items(), *((f, b"{") for f in alt), *((f, None) for f in A.SATZ)]:
            gut = (self.v / f).read_bytes()
            if inhalt == gut: continue
            (self.v / f).unlink() if inhalt is None else (self.v / f).write_bytes(inhalt)
            with self.subTest(f=f, inhalt=inhalt and inhalt[:9]): self.assertTrue(A.pruefen(self.v)[0])
            (self.v / f).write_bytes(gut)
        x, r = sf.read(self.v / "voice.wav"); sf.write(self.v / "voice.wav", x[::2], r)  # nachträglich schneller gemacht
        self.assertIn("voice.wav", A.pruefen(self.v)[0][0])

    def test_skript_nach_der_aufnahme_geaendert(self):
        self.fertig(regie=REGIE); s = self.p / "SCRIPT.md"; gut = s.read_text()
        for a, b, wort in (("Zwei.", "Zwo.", "Sprechertext"), ("Leitel", "Lüttel", "Aussprache"), ("0,5", "0,7", "Pausen"), ("| 1-2 | 0,5 | trocken |", "| 1 | | |\n| 2 | 0,5 | |", "Sprechgruppen"), ("| 3 |", "| 4 |", "Sprachregie"), ("Deutsch", "English", "Sprache")):
            s.write_text(gut.replace(a, b))
            with self.subTest(wort): self.assertIn(wort, A.pruefen(self.v)[0][0])
        s.write_text(gut.replace("trocken", "heiter") + "\n"); self.assertEqual(A.pruefen(self.v), ([], []))  # Hinweise ändern keinen Ton

    def test_abbruch_beim_sprechen_laesst_alles_stehen(self):
        self.fertig()
        def kaputt(text, **_):
            if "Zwei" in text: raise RuntimeError("Modell weg")
            return self.ton(text)
        alt = self.stand()
        with self.assertRaises(RuntimeError): self.sprich(ton=kaputt)
        self.assertEqual(self.stand(), alt)
        stumm = lambda text, **_: [mock.Mock(audio=np.zeros(9000), sample_rate=24000)]
        self.halt("stumm", lambda: self.sprich(ton=stumm))

    def test_abbruch_beim_ausrichten_behaelt_alt_und_neu(self):
        self.fertig(); alt = {f: (self.v / f).read_bytes() for f in ("takes.json", *A.SATZ)}; self.sprich(arg=("--redo", "1", "--seed", "7"))
        def kaputt(*_): raise subprocess.CalledProcessError(1, "whisper-cli")
        with self.assertRaises(subprocess.CalledProcessError): self.zeiten(kaputt)
        self.halt("wiedererkannt", lambda: self.zeiten(lambda *_: []) if not self.sprich("Eins zwei drei vier.") else None, unberuehrt=False)
        self.assertEqual({f: (self.v / f).read_bytes() for f in alt}, alt); self.sprich(arg=("--redo",)); self.zeiten(); self.assertEqual(A.pruefen(self.v), ([], []))

    def test_abbruch_in_jedem_schritt_der_uebernahme(self):
        self.fertig(); gesichert = self.stand(); echt = Path.replace
        for n in range(6):  # takes.tmp, dann takes.json und die vier Dateien
            shutil.rmtree(self.v); self.v.mkdir()
            for k, x in gesichert.items(): (self.v / k).parent.mkdir(exist_ok=True); (self.v / k).write_bytes(x)
            self.sprich(arg=("--redo", "1", "--seed", str(20 + n))); rufe = [0]
            def bricht(quelle, ziel):
                rufe[0] += 1
                if rufe[0] > n: raise OSError("Strom weg")
                return echt(quelle, ziel)
            with self.subTest(n), mock.patch.object(Path, "replace", bricht), self.assertRaises(OSError): self.zeiten()
            self.assertTrue(A.pruefen(self.v)[0]); self.zeiten(); self.assertEqual(A.pruefen(self.v), ([], [])); self.assertEqual(self.json("takes.json")["gruppen"][1]["seed"], 20 + n)
            self.assertEqual(json.loads((self.v / "vorher/takes.json").read_text())["gruppen"][1]["seed"], 2); self.assertEqual(A.siegel(self.v / "vorher"), "")

    def test_altbestand_bleibt_lesbar_und_unberuehrt(self):
        self.v.mkdir(); (self.p / "SCRIPT.md").write_text("Format: English\n\n## Voice-over\nHi."); (self.v / "voice.wav").write_bytes(b"alt")
        for f, x in (("lines", [{"id": 0, "text": "Hi.", "start": 0, "end": 1}]), ("words", [{"w": "Hi.", "s": 0, "e": 1}])): (self.v / f"{f}.json").write_text(json.dumps(x))
        self.assertEqual((A.pruefen(self.v)[0], len(A.pruefen(self.v)[1])), ([], 1)); self.halt("behalten ihre Zeitmarken", self.zeiten); self.halt("Herkunft", lambda: self.sprich("Hi.", arg=("--redo",)))
        (self.p / "SCRIPT.md").write_text("Format: Deutsch\nVorlage: 2\n\n## Voice-over\nHi."); self.assertIn("Herkunft", A.pruefen(self.v)[0][0])
        self.fertig("Hi."); self.assertEqual((self.v / "vorher/voice.wav").read_bytes(), b"alt")

    # ---- Zeiten und Verbraucher

    def test_zeilen_und_woerter_ueber_gruppen(self):
        self.fertig(regie=REGIE); l, w = self.json("lines.json"), self.json("words.json")
        self.assertEqual([x["text"] for x in l], list(DREI)); self.assertEqual([x["w"] for x in w], " ".join(DREI).split())
        self.assertEqual(l[1]["start"], w[2]["s"]); self.assertAlmostEqual(l[2]["start"] - l[1]["end"], .46, delta=.002)
        self.zeiten(); self.assertEqual((self.json("lines.json"), self.json("words.json")), (l, w))  # erneut ausrichten geht jederzeit
        self.sprich(regie=REGIE, arg=("--redo", "0")); self.zeiten(lambda *a: self.erkenne(*a, fehlt=("Zwei.",))); self.assertEqual(self.json("lines.json")[1]["unsicher"]["grund"], "geschätzt")

    def test_werkzeuge_halten_bei_veralteten_zeiten_an(self):
        self.fertig(); (self.p / "short.json").write_text('{"comp": "X", "format": "short"}'); (self.v / "words.json").write_bytes(b"[]")
        (self.p / "shots.json").write_text('{"shots": [{"lines": [0, 1, 2]}]}')
        with mock.patch.object(new_short, "ROOT", self.p.parents[1]): self.halt("words.json", lambda: new_short.make_shots("mini", False))
        with mock.patch.object(render_short, "ROOT", self.p.parents[1]), mock.patch.object(render_short, "TMP", self.p / "tmp"), mock.patch.object(A, "ROOT", self.p.parents[1]), \
                mock.patch.object(render_short, "run", side_effect=AssertionError("Render gestartet")), mock.patch.object(render_short.renderweg, "freigabe"), mock.patch.object(sys, "argv", ["render_short.py", "v1", "--short", "mini", "--draft"]):
            self.halt("words.json", render_short.main); self.zeiten(); self.halt("mix.wav gehört nicht", render_short.main)
            (self.p / "audio").mkdir(); (self.p / "audio/mix.wav").write_bytes(b"mix"); A.mix_merken(self.p); self.assertIsNone(A.mix_verlangen(self.p))
            self.fertig(arg=("--redo", "1", "--seed", "8")); self.halt("mix.wav gehört nicht", render_short.main)
            A.mix_merken(self.p); t = self.p.parents[1] / "out/mini/parts_mini_v1"; t.mkdir(parents=True); (t / "000000-000009.mp4").write_bytes(b""); sys.argv += ["--chunk", "10"]
            with mock.patch.object(render_short, "comp_frames", return_value=20): self.halt("anderen Aufnahme", render_short.main)
        p = subprocess.run([sys.executable, "-B", str(ROOT / "scripts/aufnahme.py"), str(self.v)], capture_output=True, text=True); self.assertEqual((p.returncode, p.stdout), (0, "PASS\n"))

    def test_alle_verbraucher_fragen_nach(self):
        for f in ("mix_audio.py", "captions.py", "music.py", "new_short.py", "render_short.py"):
            with self.subTest(f): self.assertIn("aufnahme.verlangen(", (ROOT / "scripts" / f).read_text())
        self.assertIn("aufnahme.pruefen(", (ROOT / "scripts/code_check.py").read_text()); self.assertIn("scripts/aufnahme.py", (ROOT / "scripts/export_shots.mjs").read_text())

    # ---- Hörvergleich, nur vorbereitet

    def test_tempo_aendert_nur_die_fertige_stimme(self):
        lang = ("Eins zwei drei vier fünf.", "Sechs sieben acht neun zehn."); k = dict(say="")
        def ton(text, **_): self.gesagt.append(text); t = np.arange(int(1.6 * 24000)) / 24000; return [mock.Mock(audio=(.3 * np.sin(2 * np.pi * 150 * t)).astype("float32"), sample_rate=24000)]
        self.fertig(*lang, ton=ton, **k); t, roh = self.json("takes.json"), (self.v / "roh.wav").read_bytes(); self.assertEqual(t["tempo"], {"ziel": 230, "faktor": round(230 * 3.2 / 60 / 10, 4)})
        self.assertAlmostEqual(t["gruppen"][0]["ende"], 1.6 / t["tempo"]["faktor"], delta=.03); self.assertAlmostEqual(t["gruppen"][0]["hz"], 150, delta=3)
        self.assertEqual(self.fertig(*lang, ton=ton, arg=("--redo", "--tempo", "0"), **k), []); self.assertEqual(self.geladen, 0)  # ohne Modell zurück
        self.assertEqual((self.v / "roh.wav").read_bytes(), roh); self.assertAlmostEqual(self.json("takes.json")["gruppen"][0]["ende"], 1.6, delta=.01)
        for x in ("50", "400"): self.halt("--tempo", lambda: self.sprich(*lang, arg=("--tempo", x), **k))
        self.halt("--tempo", lambda: self.sprich(*lang, arg=("--tempo", "200", "--engine", "piper"), **k))

    def test_tonhoehensprung_und_grenzen(self):
        self.assertEqual(tts.spruenge([150, 182, 148, 0]), []); self.assertEqual(tts.spruenge([150, 150, 150, 200]), [(3, 5.0)]); self.assertEqual(tts.spruenge([0, 0]), []); self.assertEqual(tts.spruenge([100, 150, 150])[0][0], 0)
        x = np.full(24000, 9000, "int16"); f = lambda n, z=230: tts.faktor([x], [n], 24000, z)
        self.assertEqual((f(2), f(9), f(2, 0)), (1.25, 1.0, 1.0)); self.assertIs(tts.schneller(x, 24000, 1.0), x)
        self.assertEqual(tts.kennung(ROOT / "voice-ref/stimme-f.wav"), "aaba2ea80d278276")  # Armans gewählte Stimme

    def test_varianten_fuer_den_hoervergleich(self):
        z = {v: self.p / f"probe/{v}" for v in "ABC"}
        for v in "ABC": self.sprich(regie=REGIE, arg=("--variante", v), ziel=z[v])
        t = {v: A.takes(z[v] / "neu") for v in "ABC"}; g = {v: [(x["zeilen"], x["innen"], x["danach"], x["seed"]) for x in t[v]["gruppen"]] for v in "ABC"}
        self.assertEqual(g, {"A": [([0], .1, None, 2), ([1], .1, None, 2), ([2], .1, None, 2)], "B": [([0, 1], .1, None, 2), ([2], .1, None, 2)], "C": [([0, 1], .14, .5, 2), ([2], .14, None, 2)]})
        self.assertEqual(t["A"]["einstellungen"], t["C"]["einstellungen"])
        self.halt("kein Ordner voice", lambda: self.sprich(regie=REGIE, arg=("--variante", "A"))); self.halt("braucht eine Sprachregie", lambda: self.sprich(arg=("--variante", "B"), ziel=z["B"]))


if __name__ == "__main__":
    unittest.main()
