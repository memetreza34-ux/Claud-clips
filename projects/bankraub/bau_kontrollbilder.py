"""Schreibt kontrollbilder.json: die vier freigegebenen Bilder A bis D als echte Einstellungen (Orte, Figuren, Licht wie später in shots.json)."""
import json, pathlib
H = pathlib.Path(__file__).parent
leute = json.loads((H / "figuren.json").read_text())
fuss = lambda a, b, za=-1, zb=1: [{"x": a, "zeh": za}, {"x": b, "zeh": zb}]
A = {"place": "funkwohnung", "light": "night", "zweck": "A: die Runde am Funkgerät, Zeile 7", "motive": ["robert.kopf", "kommissar.kopf", "langer.kopf"],
  "licht": {"figur": {"hell": 0.85, "lampen": 1.0}},
  "kamera": [{"von": {"pos": [0.12, 1.4, 3.3], "look": [0.12, 1.02, -0.5], "fov": 56, "focus": [0.05, 1.1, -0.2], "blur": 1.5}}],
  "requisiten": [{"was": "funkgeraet", "bei": [0.06, 0.66, -0.14], "dreh": [0, -8, 0], "groesse": 1.16}, {"was": "tonband", "bei": [0.6, 0.66, 0.16], "dreh": [0, 10, 0]},
    {"was": "block", "hand": "kommissar.links", "dreh": [-8, 0, 26], "groesse": 1.2}, {"was": "bleistift", "hand": "kommissar.rechts"}, {"was": "bluemchentasse", "hand": "langer.rechts"}],
  "cast": [
    {"who": "langer", "at": "hocker", "haltung": {"sitz": 1, "dreh": -12, "kopf": {"dreh": -20, "nick": 10, "neig": -4}, "blick": {"an": "funkgeraet.oben"}, "miene": "lauscht", "links": {"zu": [225, 640], "griff": "flach", "finger": 90, "hinten": True}, "rechts": {"zu": [400, 470], "griff": "henkel", "finger": 180}}},
    {"who": "kommissar", "at": "rechts", "haltung": {"dreh": -26, "beuge": -9, "rund": -8, "kopf": {"dreh": -34, "nick": 9, "neig": -3}, "blick": {"an": "funkgeraet.skala"}, "miene": "skeptisch", "links": {"zu": [206, 610], "griff": "spitz", "finger": 200}, "rechts": {"zu": [312, 590], "griff": "spitz", "finger": 200}, "fuesse": fuss(262, 352)}},
    {"who": "robert", "at": "stuhl", "haltung": {"sitz": 1, "dreh": 38, "beuge": 7, "kopf": {"dreh": 40, "nick": 6, "neig": 5}, "blick": {"an": "funkgeraet.skala"}, "miene": "lauscht", "links": {"zu": [345, 610], "griff": "flach", "finger": 20, "hinten": True}, "rechts": {"an": "funkgeraet.knopf", "griff": "spitz", "finger": 0}}}]}
B = {"place": "daecher", "light": "night", "zweck": "B: der Wachposten über der Stadt, Zeile 4", "motive": ["dachmann.kopf"], "licht": {"staerke": 1.8, "figur": {"hell": 0.95, "lampen": 1.0}},
  "kamera": [{"von": {"pos": [-0.75, 1.95, 3.6], "look": [0.12, 1.0, -2.4], "fov": 50, "focus": [-0.2, 1.05, 0], "blur": 1.0}}],
  "requisiten": [{"was": "walkie", "hand": "dachmann.rechts", "dreh": [0, -18, -262]}],
  "cast": [{"who": "dachmann", "at": "kiste", "haltung": {"sitz": 1, "dreh": 30, "rund": 8, "schulter": 6, "kopf": {"dreh": 34, "nick": -2, "neig": 6}, "blick": [0.7, 0.1], "miene": "friert", "links": {"zu": [315, 730], "griff": "locker", "finger": 20}, "rechts": {"zu": [452, 600], "griff": "henkel", "finger": -90}}}]}
C = {"place": "unterwelt", "light": "night", "zweck": "C: Kontrolle vor der geschlossenen Tür, Zeile 13", "motive": ["kommissar.kopf", "filialleiter.kopf", "wachtmeister.kopf"], "licht": {"figur": {"hell": 0.95, "lampen": 1.0}},
  "kamera": [{"von": {"pos": [0.14, 1.35, 5.0], "look": [0.04, 1.42, 0], "fov": 54, "focus": [0, 1.5, 0.4], "blur": 1.2}}],
  "requisiten": [{"was": "schluesselbund", "hand": "filialleiter.links", "dreh": [0, 0, -90]}, {"was": "bluemchentasse", "hand": "wachtmeister.rechts"}],
  "cast": [
    {"who": "kommissar", "at": "tuer_links", "haltung": {"dreh": -34, "beuge": -7, "kopf": {"dreh": -40, "nick": 0, "neig": -4}, "blick": [-0.8, 0], "miene": "skeptisch", "links": {"an": [-1.14, 0.96, 0.12], "griff": "flach", "finger": 250}, "rechts": {"zu": [372, 640], "griff": "locker", "finger": 90}, "fuesse": fuss(250, 345)}},
    {"who": "wachtmeister", "at": "tuer_rechts", "haltung": {"dreh": -36, "beuge": -5, "kopf": {"dreh": -32, "nick": 4, "neig": -7}, "blick": [-0.7, 0], "miene": "fragt", "links": {"an": [0.5, 1.08, 0.16], "griff": "locker", "finger": 190}, "rechts": {"zu": [385, 575], "griff": "henkel", "finger": 180}, "fuesse": fuss(250, 350)}},
    {"who": "filialleiter", "at": "tuer_mitte", "haltung": {"dreh": 16, "kopf": {"dreh": 6, "nick": -2, "neig": 5}, "blick": [0.1, 0.1], "miene": "peinlich", "links": {"zu": [205, 560], "griff": "henkel", "finger": 90}, "rechts": {"an": [0.46, 1.74, 0.25], "griff": "zeig", "finger": -125, "knick": 1}, "fuesse": fuss(255, 350)}}]}
D = {"place": "unterwelt", "light": "night", "zweck": "D: Auflösung, Raum über Beton über Tunnel, Zeile 15 und 16", "motive": ["kommissar.kopf", "filialleiter.kopf"], "fx": {"schnitt": ""}, "licht": {"figur": {"hell": 0.95, "lampen": 1.0}},
  "kamera": [{"von": {"pos": [0.4, 1.0, 3.6], "look": [0.1, 0.1, -2.6], "fov": 50, "focus": [0, 0.3, -2.6], "blur": 0.6}}],
  "requisiten": [],
  "cast": [
    {"who": "wachtmeister", "at": "loch_hinten", "haltung": {"kopf": {"nick": 16, "neig": 6}, "blick": [0, 1], "miene": "erstaunt", "rechts": {"zu": [420, 520], "griff": "offen", "finger": -60}, "links": {"zu": [215, 650]}}},
    {"who": "kommissar", "at": "loch_links", "haltung": {"dreh": 34, "beuge": 14, "rund": 10, "kopf": {"dreh": 34, "nick": 20, "neig": 4}, "blick": [0.6, 1], "miene": "erstaunt", "links": {"zu": [300, 690], "griff": "flach", "finger": 90}, "rechts": {"zu": [400, 640], "griff": "flach", "finger": 80}, "fuesse": fuss(245, 340)}},
    {"who": "filialleiter", "at": "loch_rechts", "haltung": {"dreh": -26, "beuge": -6, "kopf": {"dreh": -30, "nick": 16, "neig": -5}, "blick": [-0.6, 1], "miene": "schreck", "links": {"zu": [160, 520], "griff": "offen", "finger": -120}, "rechts": {"zu": [440, 510], "griff": "offen", "finger": -70}, "fuesse": fuss(255, 350)}}]}
for s in (A, B, C, D): s["lines"] = None
P = {"fassung": 2, "look": "lampen", "bewegung": "natuerlich", "raumfest": True, "people": leute, "shots": [A, B, C, D]}
for s in P["shots"]: s.pop("lines")
for n, s in zip("abcd", P["shots"]): (H / f"kontrollbild_{n}.json").write_text(json.dumps({**P, "ende": {"bild": 60}, "shots": [s]}, ensure_ascii=False, indent=1) + "\n")
