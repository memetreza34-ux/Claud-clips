"""Schreibt shots.json des Bankraub-Shorts. Gedacht wird in Bildern der Aufnahme; f(n) hängt jedes Bild an das letzte sichere Wort davor
(Q-68). So löst nie eine unsichere Wortzeit einen Schnitt, Ton oder Treffer aus.
usage: python3 projects/bankraub/plan_bauen.py"""
import json
from pathlib import Path

H = Path(__file__).parent; L = json.loads((H / "voice/lines.json").read_text()); W = json.loads((H / "voice/words.json").read_text()); leute = json.loads((H / "figuren.json").read_text())
rein = lambda w: w.strip(" .,:;?!…„“\"'").lower()
SICHER, i = [], 0
for n, l in enumerate(L):
    zahl = {}
    for w in W[i:i + len(l["text"].split())]:
        k = rein(w["w"]); zahl[k] = zahl.get(k, 0) + 1
        if "unsicher" not in w: SICHER.append((round(w["s"] * 30), n, w["w"].strip(" .,:;?!…„“\"'"), zahl[k]))
    i += len(l["text"].split())
ENDE = round(L[-1]["end"] * 30)
def f(n):
    b, z, w, nr = max((x for x in SICHER if x[0] <= n), key=lambda x: x[0])
    return {"zeile": z, "wort": w, "nr": nr, **({"plus": n - b} if n != b else {})}

E = {}
def e(name, bild, dauer=10, sfx=None, raum="zimmer", gain=0, lang=None, **k):
    if lang: k["dauer"] = lang
    t = {"ton": {"sfx": sfx, "raum": raum, **({"gain": gain} if gain else {}), **k}} if sfx else {}
    E[name] = {"ab": f(bild), "dauer": dauer, **t}; return "@" + name
def dann(ab, dauer=8, still=False, hol=None, fuehrt=None, **h): return {"word": ab, "haltung": h, "dauer": dauer, **({"still": True} if still else {}), **({"hol": hol} if hol is not None else {}), **({"fuehrt": fuehrt} if fuehrt else {})}
def wer(who, at, on=None, **h): return {"who": who, "at": at, "haltung": h, **({"on": on} if on else {})}
def hd(x, y, griff="locker", finger=90, **k): return {"zu": [x, y], "griff": griff, "finger": finger, **k}
def an(ziel, griff="spitz", finger=0, **k): return {"an": ziel, "griff": griff, "finger": finger, **k}
def kopf(dreh, nick=0, neig=0, **k): return {"dreh": dreh, "nick": nick, "neig": neig, **k}
def von(pos, look, fov, focus=None, blur=0): return {"von": {"pos": pos, "look": look, "fov": fov, **({"focus": focus, "blur": blur} if focus else {})}}
def zu(pos, look, fov, ab=None, dauer=None, kurve=None, focus=None, blur=0): return {"zu": von(pos, look, fov, focus, blur)["von"], **({"ab": ab} if ab else {}), **({"dauer": dauer} if dauer else {}), **({"kurve": kurve} if kurve else {})}
def fuss(a, b, za=-1, zb=1): return [{"x": a, "zeh": za}, {"x": b, "zeh": zb}]
S = []
def shot(bild, place, light, mood, ambience, zweck, kamera, **k): S.append({"ab": f(bild), "place": place, "light": light, "mood": mood, "ambience": ambience, "zweck": zweck, "kamera": kamera, **k})

FIGUR_N, FIGUR_T = {"figur": {"hell": 0.85, "lampen": 1.0}}, {"figur": {"hell": 1.0, "lampen": 0.6}, "lampen": 1.0}
GERAET = {"was": "funkgeraet", "bei": [0.06, 0.66, -0.14], "dreh": [0, -8, 0], "groesse": 1.16}
BAND = {"was": "tonband", "bei": [0.6, 0.66, 0.16], "dreh": [0, 10, 0]}
BOX = {"was": "lautsprecher", "bei": [0.5, 0.66, -0.22], "dreh": [0, -14, 0]}
SKALA, OBEN = {"an": "funkgeraet.skala"}, {"an": "funkgeraet.oben"}
# --- Grundhaltungen am Tisch ---
def langer(on=None, **k): return wer("langer", "hocker", on, **{"sitz": 1, "dreh": -12, "kopf": kopf(-20, 10, -4), "blick": OBEN, "miene": "lauscht", "links": hd(225, 640, "flach", hinten=True), "rechts": hd(405, 520, "henkel", 180), **k})
def kommissar(on=None, **k): return wer("kommissar", "rechts", on, **{"dreh": -26, "beuge": -9, "rund": -8, "kopf": kopf(-34, 9, -3), "blick": SKALA, "miene": "skeptisch", "links": hd(206, 610, "spitz", 200), "rechts": hd(312, 590, "spitz", 200), "fuesse": fuss(262, 352), **k})
def robert(on=None, **k): return wer("robert", "stuhl", on, **{"sitz": 1, "dreh": 38, "beuge": 7, "kopf": kopf(38, 6, 5), "blick": SKALA, "miene": "lauscht", "links": hd(345, 610, "flach", 20, hinten=True), "rechts": an("funkgeraet.knopf"), **k})
BLOCK = [{"was": "block", "hand": "kommissar.links", "dreh": [-8, 0, 26], "groesse": 1.2}, {"was": "bleistift", "hand": "kommissar.rechts"}]
TASSE = {"was": "bluemchentasse", "hand": "langer.rechts"}
RUNDE = ([0.08, 1.3, 3.3], [0.06, 1.0, -0.5], 53)

# ===== 1 Haken: morgens am Gerät =====
e("bohrt", 0, 60, "bohren", gain=-7, lang=2.1); e("nippt", 22, 14); e("traut", 40, 10); e("huch", 58, 8); e("tasse_ab", 72, 12, "porzellan", gain=-10)
shot(0, "funkwohnung", "day", "hook", "zimmer", "Nadel zittert, Rückfahrt zu drei Gesichtern, die die Luft anhalten", [von([-0.2, 0.915, 0.42], [-0.185, 0.885, -0.05], 34, [-0.18, 0.89, 0], 5), zu(*RUNDE, ab=f(5), dauer=62, kurve="weich", focus=[0.05, 1.1, -0.2], blur=1.2)],
  licht=FIGUR_T, requisiten=[GERAET, BAND, *BLOCK, TASSE], motive=["robert.kopf"], bewusst=["naehe"], cast=[
  langer([dann("@nippt", 14, rechts=hd(372, 450, "henkel", 180), kopf=kopf(-6, 4, -2)), dann("@traut", 6, still=True, blick=OBEN, miene="ertappt"), dann("@tasse_ab", 14, rechts=hd(408, 540, "henkel", 180), miene="peinlich", kopf=kopf(-20, 12, -4))]),
  kommissar([dann("@huch", 9, blick={"an": "langer.kopf"}, kopf=kopf(-20, 4, -6), miene="genervt")]),
  robert([dann("@traut", 12, beuge=11, kopf=kopf(40, 9, 9), miene="angestrengt")])])
e("tippt", 100, 8, "stift_tipp", gain=-8); e("tippt2", 111, 8, "stift_tipp", gain=-10)
shot(90, "funkwohnung", "day", "suspense", "zimmer", "der Stift wartet über der leeren Adresse", [von([0.45, 1.14, 0.42], [0.42, 0.67, 0.16], 40, [0.42, 0.67, 0.16], 2), {"vor": 0.07, "dauer": 31, "kurve": "linear"}], licht=FIGUR_T,
  requisiten=[{"was": "block_liegt", "bei": [0.42, 0.664, 0.12], "dreh": [0, 6, 0], "groesse": 1.2, "stand": {"hand": 1, "tippt": 0}, "lauf": [{"was": "tippt", "ab": "@tippt", "auf": 1, "dauer": 4}, {"was": "tippt", "ab": "@tippt2", "auf": 0, "dauer": 3}]}], motive=[])
e("fragt_r", 124, 9); e("zuckt", 137, 9, "stoff", gain=-12); e("laesst", 154, 9)
shot(121, "funkwohnung", "day", "deadpan", "zimmer", "Kommissar sieht Robert an, Robert zuckt mit den Schultern", [von([-1.12, 1.42, 2.55], [-0.04, 1.12, -0.3], 53, [0.0, 1.2, -0.2], 1.5), {"vor": 0.2, "seit": 0.08, "dauer": 46, "kurve": "weich"}], licht=FIGUR_T, requisiten=[GERAET, *BLOCK, TASSE], motive=["robert.kopf", "kommissar.kopf"], cast=[
  langer([dann("@zuckt", 14, blick={"an": "kommissar.kopf"}, kopf=kopf(14, 4, 3), miene="fragt")]),
  kommissar([dann("@fragt_r", 9, blick={"an": "robert.kopf"}, kopf=kopf(-38, 5, -5), miene="fragt", rechts=hd(330, 560, "spitz", 230))]),
  robert([dann("@zuckt", 8, schulter=20, kopf=kopf(16, -2, 10), blick={"an": "kommissar.kopf"}, miene="peinlich", links=hd(190, 640, "offen", 200), rechts=hd(440, 620, "offen", -20), hol=0.4), dann("@laesst", 10, schulter=4, links=hd(215, 700, "offen", 160), rechts=hd(420, 690, "offen", 20))])])

# ===== 2 Samstagabend, Robert allein =====
N1 = [{**GERAET, "stand": {"stille": 0.75, "suchen": -0.7}, "lauf": [{"was": "suchen", "ab": "@sucht", "auf": 0.55, "dauer": 40}, {"was": "suchen", "ab": "@zurueck", "auf": 0.1, "dauer": 26}, {"was": "stille", "ab": "@da", "auf": 0, "dauer": 5}]}, BOX, {"was": "bluemchentasse", "bei": [0.42, 0.66, 0.2], "dreh": [0, 20, 0]}]
e("nacht", 167, 10, "klick", gain=-6); e("sucht", 186, 40, "funk_suche", gain=-9, lang=3.6); e("gaehnt", 226, 12); e("zurueck", 262, 26); e("da", 303, 6, "funk_stimme", gain=-9, lang=1.0); e("stutzt", 308, 7); e("ohr", 322, 14, "stoff", gain=-12)
shot(167, "funkwohnung", "night", "night", "zimmer_nacht", "dasselbe Zimmer, nachts, nur Robert", [von([0.08, 1.3, 3.3], [0.0, 1.0, -0.5], 51, [-0.3, 1.1, 0], 1.2), zu([-0.1, 1.24, 2.05], [-0.42, 1.06, -0.1], 46, ab=f(186), dauer=104, kurve="weich", focus=[-0.4, 1.15, 0.1], blur=2)], licht=FIGUR_N, requisiten=N1, motive=["robert.kopf"], cast=[
  robert([dann("@sucht", 14, kopf=kopf(34, 9, 8), miene="ruhig"), dann("@gaehnt", 12, kopf=kopf(26, -7, 3), miene="genervt", zu=0.7, beuge=2, links=hd(300, 500, "flach", -60)), dann("@zurueck", 12, kopf=kopf(40, 9, 9), miene="lauscht", zu=0, beuge=10, links=hd(345, 610, "flach", 20, hinten=True))])])
shot(291, "funkwohnung", "night", "suspense", "zimmer_nacht", "er hört etwas, die Augen werden groß", [von([0.1, 1.24, 1.5], [-0.4, 1.17, 0.05], 38, [-0.5, 1.2, 0.1], 4), {"vor": 0.2, "ab": "stutzt", "dauer": 34, "kurve": "ausklang"}], licht=FIGUR_N, requisiten=[{**N1[0], "stand": {"stille": 0.75, "suchen": 0.1}, "lauf": [N1[0]["lauf"][2]]}, BOX], motive=["robert.kopf"], bewusst=["sprung"], cast=[
  robert([dann("@stutzt", 6, still=False, blick=[0.2, 0], kopf=kopf(30, 0, 0), miene="erstaunt"), dann("@ohr", 13, blick=SKALA, kopf=kopf(44, 10, 16), miene="schreck", beuge=16, links=hd(200, 372, "flach", -60, knick=-1))], kopf=kopf(40, 9, 9), beuge=10)])

# ===== 3 Aus dem Fenster zum Mann auf dem Dach =====
e("raus", 366, 30, "wusch_tief", raum="aussen", gain=-12); e("oben", 398, 20, "wind", raum="aussen", gain=-14, lang=2.4)
shot(351, "funkwohnung", "night", "suspense", "zimmer_nacht", "vom Gerät zum Fenster, hinaus über die Dächer", [von([0.2, 1.16, 0.78], [0.08, 0.86, -0.25], 44, [0.1, 0.9, 0], 3), zu([0.35, 1.9, 0.35], [0.5, 1.78, -2.4], 50, dauer=24, kurve="weich", focus=[0.6, 1.8, -2.3], blur=1), zu([0.6, 1.88, -1.85], [0.66, 1.86, -4], 50, ab=f(372), dauer=26, kurve="anlauf", focus=[0.7, 1.8, -3], blur=1)], licht=FIGUR_N, requisiten=[{**GERAET, "stand": {"suchen": 0.1}}, BOX], motive=[], bewusst=["bewegung"])
WALK = {"was": "walkie", "hand": "dachmann.rechts", "dreh": [0, -18, -262]}
e("quakt", 432, 20, "funk_stimme", raum="aussen", gain=-6, lang=1.2); e("aerger", 484, 9, "funk_stimme", raum="aussen", gain=-5, lang=0.8, pan=0.2)
def dachmann(on=None, **k): return wer("dachmann", "kiste", on, **{"sitz": 1, "dreh": 30, "rund": 8, "schulter": 6, "kopf": kopf(34, -2, 6), "blick": [0.7, 0.1], "miene": "friert", "links": hd(315, 730, finger=20), "rechts": hd(430, 520, "henkel", -90), **k})
DACH = {"staerke": 1.5, "figur": {"hell": 0.95, "lampen": 1.0}}
shot(398, "daecher", "night", "suspense", "stadt", "über die Dächer zum Wachposten, hinter ihm Roberts Fenster", [von([0.0, 2.35, -0.9], [0.1, 1.5, -12], 50), zu([-0.75, 1.75, 3.5], [-0.12, 1.05, -2.4], 48, dauer=52, kurve="weich", focus=[-0.2, 1.05, 0], blur=0.8), {"vor": 0.45, "ab": f(454), "dauer": 46, "kurve": "weich"}], licht=DACH, requisiten=[WALK], motive=["dachmann.kopf"], cast=[
  dachmann([dann("@quakt", 10, blick=[0.5, 0.4], kopf=kopf(24, 8, 10), miene="skeptisch"), dann("@aerger", 8, miene="genervt", kopf=kopf(36, -6, -4), schulter=14, links=hd(230, 600, "offen", 200), hol=0.4)])])

# ===== 4 Streit =====
e("brot1", 502, 14, "papier", raum="zimmer", gain=-8); e("greift", 512, 8, "stoff", raum="zimmer", gain=-10); e("biss", 524, 5, "biss", raum="zimmer", gain=-6)
BROTE = [{"was": "brotpapier", "bei": [-0.06, 0.503, 0.02], "dreh": [0, 12, 0]}, {"was": "butterbrot", "name": "brot_a", "bei": [-0.05, 0.512, -0.05], "dreh": [0, 24, 0], "groesse": 1.25, "lauf": [{"was": "biss", "ab": "@biss", "auf": 1, "dauer": 1}], "weg": [{"ab": "@greift", "dauer": 12, "bei": [-0.07, 0.62, 0.08], "dreh": [0, -14, 0], "bogen": 0.03}]}, {"was": "butterbrot", "name": "brot_b", "bei": [0.09, 0.512, 0.03], "dreh": [0, 200, 0], "groesse": 1.25}, {"was": "taschenlampe", "bei": [0.34, 0.5, 0.05], "dreh": [0, 62, 0]}, {"was": "walkie", "bei": [0.3, 0.53, -0.24], "dreh": [-90, 0, 30]}]
shot(500, "pausenkiste", "night", "groove", "zimmer_nacht", "Handschuhe packen im Taschenlampenlicht Butterbrote aus", [von([0.02, 1.42, 0.42], [-0.01, 0.5, 0.0], 40, [0, 0.5, 0], 1), {"vor": 0.12, "dauer": 32}], requisiten=BROTE + [
  {"was": "handschuh_l", "bei": [-0.3, 0.53, 0.3], "dreh": [0, -30, 0], "groesse": 1.25, "stand": {"greift": 0.2}, "lauf": [{"was": "greift", "ab": "@greift", "auf": 0.75, "dauer": 5}], "weg": [{"ab": "@brot1", "dauer": 10, "bei": [-0.12, 0.545, 0.06], "dreh": [0, -24, 0]}, {"ab": "@greift", "dauer": 12, "bei": [-0.13, 0.65, 0.18], "dreh": [0, -28, 0], "bogen": 0.03}]},
  {"was": "handschuh_r", "bei": [0.34, 0.53, 0.42], "dreh": [0, 26, 0], "groesse": 1.25, "stand": {"greift": 0.1}, "weg": [{"ab": "@brot1", "dauer": 12, "bei": [0.17, 0.545, 0.16], "dreh": [0, 20, 0]}, {"ab": "@biss", "dauer": 8, "bei": [0.2, 0.56, 0.19], "dreh": [0, 12, 0]}]}], motive=[])
e("decke", 538, 10, "stoff", raum="aussen", gain=-6); e("schimpft", 548, 9, "funk_stimme", raum="aussen", gain=-9, lang=0.9); e("flattert", 562, 30, "flattern", raum="aussen", gain=-7, pan=-0.4)
shot(532, "daecher", "night", "groove", "stadt", "er schimpft, die Taube geht", [von([-0.4, 1.45, 3.1], [-0.3, 1.05, -0.7], 48, [-0.2, 1.1, 0], 1.5), {"seit": -0.1, "vor": 0.2, "dauer": 55}], licht=DACH, fx={"taube_weg": "@flattert"}, requisiten=[WALK], motive=["dachmann.kopf"], cast=[
  dachmann([dann("@decke", 9, schulter=16, rund=14, links=hd(335, 560, "locker", 40), miene="friert"), dann("@schimpft", 7, kopf=kopf(40, 6, -8), miene="angestrengt", links=hd(170, 560, "offen", 210), beuge=8, hol=0.5), dann("@flattert", 10, blick=[-0.9, -0.2], kopf=kopf(-30, -4, 4), miene="peinlich", links=hd(260, 690), schulter=6)], miene="genervt", schulter=12)])

# ===== 5 Anruf =====
e("waehlt", 589, 14, "waehlscheibe", gain=-6, lang=0.9); e("haelt", 610, 9, "stoff", gain=-12); e("wache", 627, 10, "hoerer", raum="halle", gain=-8); e("bohrt2", 632, 40, "bohren", raum="halle", gain=-20, lang=1.8); e("tunkt", 645, 12); e("bricht", 663, 4, "keks", raum="halle", gain=-4); e("hebt", 666, 12); e("sieht_keks", 676, 8); e("schaut_weg", 689, 9)
TEL = {"was": "telefon", "bei": [-0.02, 0.66, 0.2], "dreh": [0, 14, 0], "groesse": 1.05}
shot(587, "funkwohnung", "night", "groove", "zimmer_nacht", "Robert hält den Hörer an den Lautsprecher", [von([0.0, 1.3, 2.55], [-0.36, 1.02, -0.15], 48, [-0.3, 1.1, 0], 2), {"schwenk": 3, "vor": 0.1, "dauer": 30, "kurve": "weich"}, {"schwenk": 26, "ab": f(618), "dauer": 9, "kurve": "anlauf", "wisch": True}], licht=FIGUR_N, requisiten=[{**GERAET, "bei": [0.24, 0.66, -0.2], "stand": {"suchen": 0.1}}, {**TEL, "stand": {"waehlt": 0.6}, "lauf": [{"was": "waehlt", "ab": "@waehlt", "auf": 0, "dauer": 14, "kurve": "linear"}]}, {"was": "hoerer", "hand": "robert.links", "dreh": [0, 0, 165]}], motive=["robert.kopf"], bewusst=["bewegung"], cast=[
  robert([dann("@haelt", 10, links=an("funkgeraet.messer", "henkel", 0, vor=0.1), rechts=hd(420, 660), beuge=16, kopf=kopf(40, 6, 4), blick=SKALA, miene="vorfreude", hol=0.3)], links=hd(196, 380, "henkel", -90), kopf=kopf(24, 10, 8), blick={"an": "telefon.scheibe"}, miene="angestrengt", rechts=an("telefon.scheibe", "zeig", 40))])
shot(627, "wache", "night", "deadpan", "wache", "auf der Wache tunkt jemand Kekse", [von([0.1, 1.5, 2.15], [0.06, 1.4, -0.6], 45, [0, 1.5, -0.6], 2), {"vor": 0.32, "dauer": 72, "kurve": "weich"}], licht={"figur": {"hell": 0.95, "lampen": 1.0}}, requisiten=[
  {"was": "telefon", "bei": [-0.38, 1.02, 0.05], "dreh": [0, 24, 0], "groesse": 1.1}, {"was": "bluemchentasse", "name": "tee", "bei": [0.3, 1.02, 0.0], "dreh": [0, -20, 0], "groesse": 1.35}, {"was": "keksdose", "bei": [0.62, 1.02, -0.08], "groesse": 1.1}, {"was": "hoerer", "hand": "beamter.links", "dreh": [0, 0, 165]}, {"was": "keks", "hand": "beamter.rechts", "groesse": 1.25, "lauf": [{"was": "weich", "ab": "@bricht", "auf": 1, "dauer": 1}]}], motive=["beamter.kopf"], cast=[
  wer("beamter", "hinter", [dann("@tunkt", 12, rechts=an([0.3, 1.2, 0.0], "spitz", 100), blick={"an": "tee.rand"}, kopf=kopf(12, 12, -8)), dann("@hebt", 11, rechts=hd(395, 470, "spitz", 110)), dann("@sieht_keks", 6, still=True, blick=[0.5, 0.5], kopf=kopf(14, 8, -8), miene="erstaunt"), dann("@schaut_weg", 7, blick=[0, 0], kopf=kopf(0, 2, -10), miene="genervt")], kopf=kopf(-4, 4, -14), schulter=10, miene="genervt", blick=[-0.2, 0.2], links=hd(196, 372, "henkel", -90), rechts=hd(420, 560, "spitz", 110))])

# ===== 6 Aufnahme, die Nacht vergeht =====
e("druckt", 705, 6, "taste", gain=-2); e("laeuft", 709, 88, "bandlauf", gain=-15, lang=2.8); e("muede", 728, 14); e("schlaeft", 744, 12); e("hell", 742, 34); e("kommt", 754, 24, "schritt_holz", gain=-7, pan=-0.3); e("tritt2", 764, 4, "schritt_holz", gain=-8, pan=-0.1); e("beugt", 778, 9); e("wacht", 785, 6, "stoff", gain=-6)
shot(700, "funkwohnung", "night", "night", "zimmer_nacht", "Band läuft, die Nacht vergeht in einer Einstellung", [von([0.14, 1.24, 2.3], [-0.24, 0.96, -0.12], 52, [0.3, 0.8, 0.1], 1.5), {"zu": {"pos": [0.12, 1.36, 3.05], "look": [0.04, 1.05, -0.4], "fov": 53, "focus": [0, 1.1, 0], "blur": 1}, "ab": f(715), "dauer": 60}],
  licht={**FIGUR_N, "wechsel": [{"ab": "hell", "dauer": 34, "auf": "day", "figur": {"hell": 1.0, "lampen": 0.6}, "lampen": 1.0}]}, requisiten=[{**GERAET, "stand": {"suchen": 0.1}}, {**BAND, "stand": {"umdrehung": 0}, "lauf": [{"was": "umdrehung", "ab": "@laeuft", "auf": 9, "dauer": 90, "kurve": "linear"}]}, {"was": "mikrofon", "bei": [0.32, 0.72, -0.02], "dreh": [0, 30, 0]}, {"was": "kalenderblatt", "name": "buch", "bei": [0.32, 0.66, -0.02], "dreh": [0, 20, 0], "groesse": 0.6}, {"was": "bluemchentasse", "name": "t1", "bei": [0.02, 0.66, 0.24], "dreh": [0, 40, 0], "ab": "@muede"}, {"was": "bluemchentasse", "name": "t2", "bei": [0.14, 0.66, 0.29], "dreh": [0, 200, 0], "ab": "@hell"}], motive=["robert.kopf"], bewusst=["licht"], cast=[
  wer("kommissar", "rechts", [{"word": "@kommt", "show": True}, dann("@beugt", 10, beuge=-20, kopf=kopf(-40, 14, -8), blick={"an": "robert.kopf"}, miene="fragt")], dreh=-24, beuge=-3, kopf=kopf(-32, 4, -3), blick={"an": "robert.kopf"}, miene="skeptisch", links=hd(200, 640), rechts=hd(330, 620, "locker", 160), fuesse=fuss(262, 352)) | {"hidden": True},
  robert([dann("@druckt", 5, rechts=hd(445, 560, "locker", 20), miene="vorfreude"), dann("@muede", 14, zu=0.6, kopf=kopf(26, 14, 10), beuge=12, miene="ruhig"), dann("@schlaeft", 14, zu=1, kopf=kopf(20, 26, 18), beuge=20, schulter=-6, rechts=hd(420, 640)), dann("@wacht", 5, zu=0, beuge=-4, kopf=kopf(24, -6, -4), blick={"an": "kommissar.kopf"}, miene="schreck", schulter=16, rechts=hd(440, 500, "offen", -60), links=hd(190, 560, "offen", 210), hol=0.2)], rechts=an("tonband.taste", "zeig", 40), blick={"an": "tonband.taste"}, kopf=kopf(38, 14, 6), miene="angestrengt")])

# ===== 7 Wieder am Tisch. Auf dem Dach wird es Tag =====
e("alle", 812, 12); e("naeher", 834, 14, "stoff", gain=-12)
shot(797, "funkwohnung", "day", "groove", "zimmer", "das Bild vom Anfang: jetzt wissen wir, warum", [von([-0.95, 1.4, 2.9], [0.03, 1.0, -0.4], 52, [0.05, 1.1, -0.2], 1.2), {"kreis": 12, "vor": 0.1, "dauer": 68, "kurve": "weich"}], licht=FIGUR_T, requisiten=[{**GERAET, "stand": {"suchen": 0.1}}, BAND, *BLOCK, TASSE], motive=["robert.kopf", "langer.kopf"], cast=[
  langer([dann("@alle", 12, rechts=hd(376, 455, "henkel", 180), kopf=kopf(-8, 4, -2), miene="ruhig"), dann("@naeher", 14, kopf=kopf(-20, 12, -6), blick=OBEN, miene="lauscht", beuge=5)]), kommissar([dann("@naeher", 11, beuge=-14, miene="lauscht", kopf=kopf(-34, 12, -6))]), robert([dann("@alle", 10, blick={"an": "langer.kopf"}, kopf=kopf(30, 0, 2), miene="vorfreude"), dann("@naeher", 9, blick=SKALA, kopf=kopf(40, 8, 8), miene="lauscht")])])
e("taube", 868, 30, "flattern", raum="aussen", gain=-9, pan=-0.4); e("steht_auf", 876, 24, "stoff", raum="aussen", gain=-6); e("streckt", 902, 12, "knacks", raum="aussen", gain=-12); e("muetze", 922, 9); e("nickt", 934, 8, "funk_stimme", raum="aussen", gain=-6, lang=0.7)
shot(865, "daecher", "golden", "groove", "stadt_morgen", "Morgenrot: Er steht steif auf und tippt an die Mütze, die Taube ist wieder da", [von([-0.9, 1.35, 3.7], [-0.15, 1.2, -1.5], 50, [-0.2, 1.2, 0], 0.6), {"hoch": 0.35, "vor": 0.3, "dauer": 81, "kurve": "weich"}], licht={"figur": {"hell": 1.0, "lampen": 0.4}}, fx={"morgen": "", "taube_da": "@taube"}, requisiten=[WALK], motive=["dachmann.kopf"], cast=[
  dachmann([dann("@steht_auf", 22, sitz=0, beuge=4, kopf=kopf(20, 4, 2), miene="angestrengt", links=hd(200, 690), rechts=hd(440, 600, "henkel", -90)), dann("@streckt", 11, beuge=-8, schulter=12, kopf=kopf(8, -12, 6), miene="ruhig", zu=0.5), dann("@muetze", 8, beuge=3, schulter=2, zu=0, links=hd(196, 285, "flach", -50), kopf=kopf(24, 4, 4), blick=[0.5, 0.2], miene="strahlt", hol=0.4), dann("@nickt", 7, kopf=kopf(24, 14, 4))], miene="friert", zu=0.4)])
e("freut", 950, 8); e("staunt", 958, 10); e("stolz", 966, 9)
shot(946, "funkwohnung", "day", "groove", "zimmer", "drei Gesichter: endlich eine Uhrzeit", [von([0.55, 1.45, 2.25], [0.42, 1.2, -0.5], 46, [0.3, 1.3, -0.5], 1.6), {"vor": 0.2, "dauer": 43}], licht=FIGUR_T, requisiten=[{**GERAET, "stand": {"suchen": 0.1}}, *BLOCK, TASSE], motive=["kommissar.kopf", "langer.kopf"], cast=[
  langer([dann("@staunt", 8, miene="strahlt", kopf=kopf(12, -2, 5), blick={"an": "kommissar.kopf"})]), kommissar([dann("@freut", 7, miene="erstaunt", kopf=kopf(-20, -3, 0), beuge=-3), dann("@stolz", 9, miene="vorfreude", kopf=kopf(-20, 12, -4), blick=[-0.55, 0.85], rechts=hd(262, 575, "spitz", 200))]), robert([dann("@staunt", 10, miene="vorfreude", kopf=kopf(28, -2, 6), blick={"an": "kommissar.kopf"})])])

# ===== 8 Uhrzeit ja, Adresse nein =====
e("schreibt", 991, 58, "stift", gain=-5, lang=1.4); e("strich", 1036, 14, "stift", gain=-5, lang=0.45); e("rutscht", 1058, 14); e("tippt3", 1079, 5, "stift_tipp", gain=-7); e("tippt4", 1090, 5, "stift_tipp", gain=-7)
NAH = {"was": "block_liegt", "bei": [0.42, 0.664, 0.12], "dreh": [0, 6, 0], "groesse": 1.2}
shot(989, "funkwohnung", "day", "deadpan", "zimmer", "FERTIG: Nachmittag, doppelt unterstrichen. Dann wartet der Stift bei ADRESSE", [von([0.44, 1.22, 0.36], [0.445, 0.67, 0.1], 41, [0.42, 0.67, 0.12], 1.5), {"seit": 0.03, "dauer": 60}, {"zu": {"pos": [0.44, 1.06, 0.44], "look": [0.41, 0.67, 0.18], "fov": 38, "focus": [0.41, 0.67, 0.18], "blur": 2}, "ab": "rutscht", "dauer": 26}], licht=FIGUR_T,
  requisiten=[{**NAH, "stand": {"schrift": 0, "zeigt": 0, "tippt": 0}, "lauf": [{"was": "schrift", "ab": "@schreibt", "auf": 1, "dauer": 60, "kurve": "linear"}, {"was": "zeigt", "ab": "@rutscht", "auf": 1, "dauer": 14}, {"was": "tippt", "ab": "@tippt3", "auf": 1, "dauer": 5}, {"was": "tippt", "ab": "@tippt4", "auf": 0, "dauer": 3}]}], motive=[])
e("beugen", 1100, 10, "stoff", gain=-12)
shot(1094, "funkwohnung", "day", "deadpan", "zimmer", "alle rücken näher ans Gerät, mucksmäuschenstill", [von([-0.7, 1.08, 2.15], [-0.06, 1.1, -0.35], 53, [0.1, 1.2, -0.3], 1.5), {"vor": 0.14, "dauer": 28, "kurve": "linear"}], licht=FIGUR_T, requisiten=[{**GERAET, "stand": {"suchen": 0.1}}, *BLOCK, TASSE], motive=["robert.kopf", "kommissar.kopf"], cast=[
  langer([dann("@beugen", 14, beuge=8, kopf=kopf(-20, 16, -8), miene="angestrengt")]), kommissar([dann("@beugen", 11, beuge=-16, kopf=kopf(-36, 14, -8), miene="angestrengt")]), robert([dann("@beugen", 9, beuge=15, kopf=kopf(42, 11, 12), miene="angestrengt")])])

# ===== 9 Der Kanal wird gewechselt, Stille =====
e("fragt", 1126, 20, "funk_stimme", gain=-7, lang=1.5); e("nimmt", 1140, 10, "stoff", gain=-12); e("knopf", 1172, 8, "klick", gain=-3)
shot(1122, "pausenkiste", "night", "suspense", "zimmer_nacht", "ein Handschuh dreht am Kanal", [von([0.04, 1.3, 0.4], [0.02, 0.5, 0.0], 38, [0, 0.55, 0], 1), {"vor": 0.16, "rolle": -3, "dauer": 65}], requisiten=[{"was": "walkie", "bei": [0.0, 0.535, -0.02], "dreh": [-90, 0, 8], "groesse": 1.35, "weg": [{"ab": "@knopf", "dauer": 6, "bei": [0.0, 0.535, -0.02], "dreh": [-90, 0, 4]}]}, {"was": "taschenlampe", "bei": [0.34, 0.5, 0.05], "dreh": [0, 62, 0]}, {"was": "brotpapier", "bei": [-0.26, 0.503, -0.18], "dreh": [0, 40, 0]}, {"was": "butterbrot", "bei": [-0.26, 0.512, -0.2], "dreh": [0, 60, 0], "groesse": 1.2, "stand": {"biss": 1}},
  {"was": "handschuh_l", "bei": [-0.22, 0.54, 0.2], "dreh": [0, -38, 0], "groesse": 1.25, "stand": {"greift": 0.5}, "weg": [{"ab": "@fragt", "dauer": 12, "bei": [-0.1, 0.55, 0.08], "dreh": [0, -40, 0]}]},
  {"was": "handschuh_r", "bei": [0.36, 0.54, 0.4], "dreh": [0, 30, 0], "groesse": 1.25, "stand": {"greift": 0.45}, "weg": [{"ab": "@nimmt", "dauer": 14, "bei": [0.06, 0.6, 0.12], "dreh": [0, 24, 0], "bogen": 0.04}, {"ab": "@knopf", "dauer": 8, "bei": [0.055, 0.6, 0.115], "dreh": [0, 52, 0]}, {"ab": "@los", "dauer": 8, "bei": [0.2, 0.62, 0.24], "dreh": [0, 30, 0]}]}], motive=[])
e("los", 1181, 8); e("weg_ist", 1190, 6, "funk_aus", gain=-3, lang=0.5); e("klopft", 1201, 5, "klopf_blech", gain=-6); e("zurueck_hand", 1206, 5); e("leer", 1212, 10)
shot(1187, "funkwohnung", "day", "silent", "zimmer", "die Nadel fällt auf null", [von([0.02, 1.2, 2.75], [0.04, 1.04, -0.3], 50, [0.05, 0.95, 0], 1.6), zu([-0.2, 0.915, 0.44], [-0.185, 0.885, -0.05], 34, ab=f(1207), dauer=30, kurve="weich", focus=[-0.18, 0.89, 0], blur=5)], licht=FIGUR_T, requisiten=[{**GERAET, "stand": {"stille": 0, "suchen": 0.1}, "lauf": [{"was": "stille", "ab": "@weg_ist", "auf": 1, "dauer": 12, "kurve": "feder"}]}, *BLOCK, TASSE], motive=[], bewusst=["naehe", "bewegung"], cast=[
  langer([dann("@leer", 9, miene="erstaunt", kopf=kopf(-14, 6, 0))], beuge=8, kopf=kopf(-20, 16, -8), miene="lauscht"),
  kommissar([dann("@weg_ist", 7, miene="erstaunt", kopf=kopf(-34, 8, 0)), dann("@zurueck_hand", 9, miene="ertappt", beuge=-6)], beuge=-14, kopf=kopf(-36, 12, -6), miene="lauscht"),
  robert([dann("@weg_ist", 5, miene="erstaunt", kopf=kopf(40, 4, 0)), {**dann("@klopft", 5, rechts=an("funkgeraet.oben", "locker", 60), miene="fragt", fuehrt="kraft")}, dann("@zurueck_hand", 6, rechts=hd(430, 520, "offen", -40), miene="peinlich")], beuge=13, kopf=kopf(42, 10, 10))])

# ===== 10 750 Banken =====
e("stadt", 1238, 10, "wusch", raum="aussen", gain=-12); e("fahnen", 1290, 45, "plopps", raum="aussen", gain=-7, lang=1.6)
shot(1238, "stadtmodell", "golden", "groove", "stadt_tag", "aus der Skala wird die Stadt, 750 Fähnchen", [von([-1.6, 2.2, 3.4], [-0.9, 0.3, -0.6], 48), zu([0.5, 6.8, 8.4], [0.1, -0.2, -0.7], 50, ab=f(1244), dauer=62, kurve="weich"), {"kreis": -7, "ab": f(1306), "dauer": 38, "kurve": "linear"}], fx={"faehnchen": "@fahnen"}, motive=[])
def bank(n, bild, leiter, was, miene, ding=None):
    e(f"auf{n}", bild + 2, 11, "schluessel_tuer", raum="aussen", gain=-3, lang=0.5); e(f"hak{n}", bild + 13, 5, "haken", raum="aussen", gain=-6)
    X = (n - 1) * 8
    shot(bild, "banktueren", "golden", "groove", "stadt_tag", f"Bank {n}: {was}", [von([X + 0.05, 1.42, 4.3], [X, 1.5, 0], 52, [X, 1.4, 0.7], 0.6), {"vor": 0.3, "dauer": 20, "kurve": "linear"}], bewusst=["kurz", "sprung", "zustand"], fx={f"auf{n}": f"@auf{n}"}, licht={"figur": {"hell": 1.0, "lampen": 0.3}}, motive=[f"{leiter}.kopf", "kommissar.kopf"],
      requisiten=[{"was": "liste", "hand": "kommissar.links", "dreh": [0, 0, 10]}, {"was": "bleistift", "hand": "kommissar.rechts"}] + ([ding] if ding else [{"was": "schluesselbund", "hand": f"{leiter}.links", "dreh": [0, 0, -90]}]), cast=[
      wer(leiter, f"leiter{n}", [dann(f"@auf{n}", 7, rechts=hd(400, 470, "flach", -40), beuge=5, blick=[0.6, 0], kopf=kopf(24, 2, 4))], dreh=22, beuge=-2, kopf=kopf(14, 0, 2), miene=miene, links=hd(205, 600, "henkel", 90), rechts=hd(405, 560, "spitz", 0)),
      wer("kommissar", f"polizei{n}", [dann(f"@hak{n}", 4, rechts=hd(238, 585, "spitz", 200), kopf=kopf(-10, 14, -3), blick=[-0.55, 0.85], miene=["ruhig", "skeptisch", "genervt"][n - 1])], dreh=-28, kopf=kopf(-34, 0, -2), blick=[-0.6, 0], miene="fragt", links=hd(212, 590, "spitz", 200), rechts=hd(330, 560, "spitz", 220))])
bank(1, 1344, "leiter1", "Bademantel", "genervt"); bank(2, 1364, "leiter2", "Angelhut", "ruhig", {"was": "angel", "hand": "leiter2.links", "dreh": [0, 0, -96]}); bank(3, 1384, "leiter3", "Gartenschere", "vorfreude", {"was": "gartenschere", "hand": "leiter3.links", "dreh": [0, 0, -90]})

# ===== 11 Baker Street =====
e("bus", 1404, 55, "bus", raum="aussen", gain=-5, lang=2.0, pan=0.2); e("sehen", 1440, 12)
shot(1404, "bakerstrasse", "day", "groove", "stadt_tag", "der Bus gibt Bank, Lokal und Laden frei", [von([-2.2, 1.7, 13.0], [0.8, 2.75, 0], 57), {"schwenk": 2.5, "seit": 0.7, "ab": f(1416), "dauer": 56, "kurve": "weich"}], fx={"bus": "@bus"}, requisiten=[{"was": "liste", "hand": "kommissar.links", "dreh": [0, 0, 10]}], motive=[], cast=[
  wer("kommissar", "tuer_l", [dann("@sehen", 9, kopf=kopf(30, -10, 3), blick=[0.5, -0.5])], dreh=20, kopf=kopf(10, 8, 0), blick=[0, 0.4], miene="skeptisch", links=hd(230, 590, "spitz", 200), rechts=hd(395, 735)), wer("wachtmeister", "tuer_r", [dann("@sehen", 13, kopf=kopf(-34, -4, 0), blick=[-0.6, 0])], dreh=-20, kopf=kopf(10, 0, 0), miene="ruhig", links=hd(205, 735), rechts=hd(395, 735))])
e("weg", 1474, 30, "strichel", raum="aussen", gain=-8, lang=0.8); e("schild", 1495, 7, "plopp", raum="aussen", gain=-4)
shot(1472, "stadtmodell", "golden", "suspense", "stadt_tag", "von Roberts Haus zur Bank: weniger als ein Kilometer", [von([-2.15, 1.95, 3.2], [-1.75, 0.95, -0.9], 49, [-1.5, 0.8, -0.9], 0.6), {"seit": 0.35, "vor": 0.3, "dauer": 48, "kurve": "weich"}], fx={"banken": "", "weg": "@weg"}, motive=[])

# ===== 12 Die Tür =====
FIL_S = {"was": "schluesselbund", "hand": "filialleiter.links", "dreh": [0, 0, -90]}; TEE = {"was": "bluemchentasse", "hand": "wachtmeister.rechts"}; LU = {"figur": {"hell": 0.95, "lampen": 1.0}}
C_KAM = ([0.1, 1.42, 4.75], [0.02, 1.45, 0], 52)
e("tuer", 1520, 20, "tief", raum="halle", gain=-6, lang=1.6); e("hoch", 1528, 14); e("streicht", 1552, 18, "streicht", raum="halle", gain=-10, lang=0.6); e("sauber", 1573, 8)
def komm_t(on=None, **k): return wer("kommissar", "tuer_links", on, **{"dreh": -34, "beuge": -5, "kopf": kopf(-36, -6, -4), "blick": [-0.5, -0.5], "miene": "skeptisch", "links": hd(205, 640, finger=90), "rechts": hd(372, 660), "fuesse": fuss(250, 345), **k})
def wacht_t(on=None, **k): return wer("wachtmeister", "tuer_rechts", on, **{"dreh": -30, "kopf": kopf(-28, -6, -3), "blick": [-0.5, -0.4], "miene": "erstaunt", "links": hd(215, 700), "rechts": hd(385, 575, "henkel", 180), "fuesse": fuss(250, 350), **k})
def fil_t(on=None, **k): return wer("filialleiter", "tuer_mitte", on, **{"dreh": 14, "kopf": kopf(8, -2, 3), "blick": [0.3, -0.2], "miene": "vorfreude", "links": hd(205, 600, "henkel", 90), "rechts": hd(400, 690), "fuesse": fuss(255, 350), **k})
shot(1520, "unterwelt", "night", "suspense", "gang", "Menschen klein vor Stahl. Der Kommissar streicht über den Rand: kein Kratzer", [von([-0.3, 0.55, 4.1], [-0.05, 0.98, 0], 54), zu([-0.04, 1.4, 4.9], [-0.1, 1.42, 0], 53, dauer=44, kurve="weich", focus=[0, 1.5, 0.3], blur=1), {"vor": 0.25, "ab": f(1566), "dauer": 19}], licht=LU, requisiten=[FIL_S, TEE], motive=["kommissar.kopf"], cast=[
  komm_t([dann("@streicht", 10, links=an([-1.13, 1.08, 0.12], "flach", 200), blick=[-0.8, 0.1], kopf=kopf(-38, 2, -5), beuge=-9), dann("@sauber", 7, links=hd(190, 520, "offen", 200), blick=[-0.55, 0.85], kopf=kopf(-30, 8, -2), miene="fragt")]), wacht_t([dann("@sauber", 12, kopf=kopf(-30, 2, -5), blick={"an": "kommissar.kopf"}, miene="fragt")]), fil_t([dann("@sauber", 9, miene="strahlt", kopf=kopf(-6, -4, 5), blick=[0, 0])])])
e("dreht", 1589, 10, "schluessel", raum="halle", gain=-3, lang=0.6); e("nochmal", 1601, 8, "schluessel_klemmt", raum="halle", gain=-10, lang=0.4); e("nichts", 1609, 8)
shot(1585, "unterwelt", "night", "deadpan", "gang", "der Schlüssel dreht sich, die Tür nicht", [von([0.4, 1.52, 3.15], [0.1, 1.5, 0.4], 43, [0.1, 1.55, 0.9], 2.5), {"vor": 0.14, "dauer": 33}], licht=LU, requisiten=[FIL_S, TEE], motive=["filialleiter.kopf"], bewusst=["sprung"], cast=[
  komm_t(None, kopf=kopf(20, 2, 2), blick={"an": "filialleiter.kopf"}, dreh=10, miene="skeptisch"), wacht_t(None, blick={"an": "filialleiter.kopf"}, miene="ruhig", kopf=kopf(-32, 2, -4)),
  fil_t([dann("@dreht", 7, rechts=an([0.34, 1.66, 0.24], "spitz", -40), beuge=7, blick=[0.6, 0], miene="angestrengt", kopf=kopf(30, 2, 6)), dann("@nochmal", 4, beuge=12, schulter=14, miene="angestrengt", rechts=an([0.35, 1.63, 0.24], "spitz", -10)), dann("@nichts", 8, beuge=-2, schulter=16, kopf=kopf(-4, 2, 10), blick=[0, 0], miene="peinlich", rechts=hd(440, 600, "offen", -20))])])
e("zeigt", 1620, 9, "stoff", raum="halle", gain=-14); e("tickt", 1624, 40, "uhrwerk", raum="halle", gain=-8, lang=2.0); e("klopf1", 1667, 3, "klopf_stahl", raum="halle", gain=-4); e("klopf2", 1674, 3, "klopf_stahl", raum="halle", gain=-5); e("holt", 1658, 8); e("ab1", 1670, 3); e("lauscht", 1678, 6)
shot(1618, "unterwelt", "night", "deadpan", "gang", "er zeigt auf MONTAG. Dahinter klopft jemand höflich an", [von([0.12, 1.86, 1.62], [0.02, 1.98, 0.1], 37, [0, 2, 0.15], 4), zu([0.42, 1.5, 3.7], [0.36, 1.48, 0.2], 49, ab=f(1645), dauer=26, kurve="weich", focus=[0.3, 1.5, 0.4], blur=1.5)], licht=LU, requisiten=[FIL_S, TEE], motive=[], bewusst=["anschnitt"], cast=[
  komm_t(None, kopf=kopf(-4, -10, 0), dreh=6, blick=[0.4, -0.6], miene="genervt"),
  fil_t([dann("@zeigt", 8, rechts=an([0.13, 1.8, 0.24], "zeig", -120, knick=1), kopf=kopf(-6, -6, 5), miene="peinlich"), dann("@lauscht", 8, blick={"an": "wachtmeister.kopf"}, kopf=kopf(34, 2, 6), miene="genervt")], rechts=hd(430, 520, "zeig", -90), miene="peinlich"),
  wacht_t([dann("@holt", 8, links=an([0.74, 1.3, 0.38], "locker", 200), beuge=-4), dann("@klopf1", 2, links=an([0.52, 1.22, 0.16], "locker", 200)), dann("@ab1", 3, links=an([0.68, 1.28, 0.32], "locker", 200)), dann("@klopf2", 2, links=an([0.52, 1.22, 0.16], "locker", 200)), dann("@lauscht", 7, still=True, kopf=kopf(-36, 6, -14), miene="lauscht", links=an([0.52, 1.2, 0.3], "locker", 200))], miene="ruhig")])

# ===== 13 Haken dran. Die Tür bleibt allein =====
e("hak", 1692, 6, "haken", raum="halle", gain=-2); e("zufrieden", 1700, 8); e("klappt", 1711, 6, "papier", raum="halle", gain=-7)
shot(1689, "unterwelt", "night", "groove", "gang", "Haken auf der Liste, alle sind zufrieden", [von([-0.5, 1.5, 2.7], [-0.52, 1.38, 0.4], 47, [-0.6, 1.4, 0.7], 2), {"vor": 0.12, "dauer": 30}], licht=LU, requisiten=[{"was": "liste", "hand": "kommissar.links", "dreh": [0, 0, 8], "groesse": 1.1}, {"was": "bleistift", "hand": "kommissar.rechts"}], motive=["kommissar.kopf"], cast=[
  komm_t([dann("@hak", 5, rechts=hd(262, 575, "spitz", 200), hol=0.5), dann("@zufrieden", 7, miene="vorfreude", kopf=kopf(6, 0, 3), blick=[0.4, 0], rechts=hd(350, 560, "spitz", 220)), dann("@klappt", 7, kopf=kopf(30, 0, 0), dreh=20, blick=[0.8, 0])], dreh=-10, kopf=kopf(-14, 14, -3), blick=[-0.55, 0.85], links=hd(215, 585, "spitz", 200), rechts=hd(330, 545, "spitz", 210), beuge=0), fil_t([dann("@zufrieden", 10, miene="strahlt", kopf=kopf(-20, 6, 4), blick={"an": "kommissar.kopf"})], kopf=kopf(-22, 2, 4), blick={"an": "kommissar.kopf"}, miene="ruhig")])
e("gehen", 1720, 30, "schritte_fern", raum="halle", gain=-7, lang=1.4); e("licht_aus", 1740, 4, "schalter", raum="halle", gain=-5); e("uhr", 1742, 34, "uhr_schnell", raum="halle", gain=-10, lang=1.0); e("licht_an", 1770, 4, "schalter", raum="halle", gain=-3); e("riegel", 1776, 8, "riegel", raum="halle", gain=1, lang=1.0); e("oeffnet", 1790, 52, "tresortuer", raum="halle", gain=-3, lang=2.0)
shot(1719, "unterwelt", "night", "silent", "gang", "die Tür allein. Licht aus, die Uhr läuft von Sonntag auf Montag, Licht an, die Tür schwingt auf, hinein", [von(*C_KAM, [0, 1.5, 0.2], 0.8), {"vor": 0.2, "dauer": 92, "kurve": "linear"}, zu([0.08, 1.55, 1.3], [0.0, 0.85, -3.0], 52, ab=f(1812), dauer=40, kurve="weich", focus=[0, 0.8, -3], blur=1), zu([0.1, 1.62, -0.35], [0, 0.35, -2.9], 56, ab=f(1850), dauer=40, kurve="weich", focus=[0, 0.4, -2.8], blur=0.6)],
  licht={**LU, "wechsel": [{"ab": "licht_aus", "dauer": 2, "lampen": 0.16}, {"ab": "licht_an", "dauer": 2, "lampen": 0.8}]}, fx={"uhr": "@uhr", "offen": "@oeffnet"}, motive=[], bewusst=["bewegung", "licht"])

# ===== 14 Das Loch =====
e("sehen_loch", 1892, 10); e("schreck", 1903, 8); e("faellt", 1908, 14, "schluessel", raum="halle", gain=-4, lang=0.3); e("aufschlag", 1936, 5, "schluessel_unten", raum="tunnel", gain=-1); e("zuckt_alle", 1938, 5); e("blick_hoch", 1948, 10)
shot(1888, "unterwelt", "night", "silent", "gang", "alle starren ins Loch, der Schlüsselbund fällt hinein", [von([0.18, 1.45, 1.75], [0.03, 0.8, -2.8], 53, [0, 0.8, -2.7], 0.6), {"vor": 0.18, "dauer": 40}, zu([0.25, 0.8, 2.0], [0.05, 0.2, -2.6], 54, ab=f(1924), dauer=34, kurve="weich", focus=[0, 0.2, -2.6], blur=0.4)], licht=LU, fx={"schnitt": ""}, requisiten=[{"was": "schluesselbund", "bei": [0.44, 0.95, -2.35], "dreh": [0, 20, 0], "groesse": 1.15, "weg": [{"ab": "@faellt", "dauer": 5, "bei": [0.24, 0.35, -2.2], "dreh": [40, 90, 30], "kurve": "anlauf"}, {"ab": "@faellt2", "dauer": 9, "bei": [0.3, -2.12, -2.25], "dreh": [80, 200, 60], "kurve": "linear"}]}], motive=["kommissar.kopf", "filialleiter.kopf"], bewusst=["sprung"], cast=[
  wer("wachtmeister", "loch_hinten", [dann("@sehen_loch", 14, blick=[0, 1], kopf=kopf(0, 20, 6), beuge=6, rechts=hd(420, 540, "offen", -60)), dann("@zuckt_alle", 5, schulter=14, miene="schreck", kopf=kopf(0, 12, 0)), dann("@blick_hoch", 9, blick={"an": "kommissar.kopf"}, kopf=kopf(-30, 4, 4), miene="erstaunt", schulter=4)], kopf=kopf(-10, 2, 0), miene="erstaunt", blick=[-0.3, 0], links=hd(215, 650), rechts=hd(400, 700)),
  wer("kommissar", "loch_links", [dann("@sehen_loch", 9, blick=[0.6, 1], kopf=kopf(34, 22, 4), beuge=15, rund=10, links=hd(300, 690, "flach", 90), rechts=hd(400, 640, "flach", 80)), dann("@schreck", 7, miene="schreck"), dann("@zuckt_alle", 5, beuge=4, schulter=12), dann("@blick_hoch", 10, blick={"an": "filialleiter.kopf"}, kopf=kopf(38, 2, 0), miene="genervt", schulter=0)], dreh=32, kopf=kopf(24, 4, 2), miene="erstaunt", links=hd(215, 700), rechts=hd(400, 690), fuesse=fuss(245, 340)),
  wer("filialleiter", "loch_rechts", [dann("@sehen_loch", 7, blick=[-0.6, 1], kopf=kopf(-32, 18, -5)), dann("@schreck", 6, miene="schreck", beuge=-6, links=hd(160, 500, "offen", -120), rechts=hd(440, 480, "offen", -70), hol=0.3), dann("@zuckt_alle", 5, zu=1, schulter=20), dann("@blick_hoch", 12, zu=0, miene="peinlich", schulter=14, kopf=kopf(-34, 4, 8), blick={"an": "kommissar.kopf"})], dreh=-26, kopf=kopf(-20, 2, 0), miene="erstaunt", links=an("schluesselbund.mitte", "henkel", 90), rechts=hd(420, 640), fuesse=fuss(255, 350))])
e("faellt2", 1913, 9)

# ===== 15 Zwei Häuser weiter =====
GAESTE = [wer("gast1", "lokal_links", None, sitz=1, dreh=30, kopf=kopf(34, 10, 0), blick=[0.5, 0.4], miene="vorfreude", links=hd(300, 620, finger=20), rechts=hd(400, 560, "spitz", 0)), wer("gast2", "lokal_rechts", None, sitz=1, dreh=-30, kopf=kopf(-34, 6, 0), blick=[-0.5, 0.2], miene="strahlt", links=hd(200, 560, "spitz", 180), rechts=hd(320, 620, finger=160))]
e("haus1", 1966, 6, "stein", raum="aussen", gain=-3); e("haus2", 1984, 6, "stein", raum="aussen", gain=-3); e("graben", 2046, 40, "graben", raum="tunnel", gain=-5, lang=1.6)
shot(1960, "unterwelt", "night", "escalate", "tunnel", "aufgeschnittene Häuserzeile: Bank, Lokal, Laden", [von([0.6, 2.6, 9.5], [0.6, 2.4, -2.5], 50), zu([4.6, 4.9, 9.0], [4.6, 4.4, -2.5], 50, ab=f(1966), dauer=26, kurve="weich"), zu([7.7, 5.2, 5.4], [7.8, 5.15, -2.8], 46, ab=f(1996), dauer=34, kurve="weich")], licht={"staerke": 1.6, "figur": {"hell": 0.95, "lampen": 1.0}}, fx={"schnitt": ""}, cast=GAESTE, motive=[])
shot(2038, "unterwelt", "night", "escalate", "tunnel", "vom Ladenkeller durch den Tunnel, unter dem Lokal hindurch, bis unter den Tresorraum", [von([8.2, 0.4, 4.3], [8.0, -0.3, -2.6], 52), zu([4.3, 0.5, 5.2], [4.2, 0.45, -2.6], 58, ab=f(2046), dauer=22, kurve="weich"), zu([0.35, -0.15, 3.4], [0.15, -0.3, -2.6], 54, ab=f(2064), dauer=24, kurve="weich")], licht={"staerke": 1.3, "figur": {"hell": 0.95, "lampen": 1.0}}, fx={"schnitt": ""}, cast=GAESTE, motive=[], bewusst=["bewegung"])

# ===== 16 Zwei Seiten einer Tür =====
e("umriss", 2096, 26, "zeichnet", raum="halle", gain=-8, lang=1.0); e("horcht", 2150, 10, "stoff", raum="halle", gain=-14); e("tickt2", 2092, 100, "uhrwerk", raum="halle", gain=-10, lang=3.4); e("zweifel", 2168, 9)
shot(2089, "tuerschnitt", "night", "silent", "gang", "links vielleicht die Einbrecher als gestrichelte Umrisse, rechts die Polizei", [von([-0.75, 1.3, 3.5], [-0.7, 1.15, 0], 50, [-0.7, 1.2, 0.1], 0.6), zu([0.06, 1.34, 5.8], [0.06, 1.2, 0], 50, ab=f(2132), dauer=34, kurve="weich", focus=[0, 1.2, 0.1], blur=0.4), {"vor": 0.2, "ab": f(2168), "dauer": 26}], licht=LU, fx={"umrisse": "@umriss"}, requisiten=[{"was": "bluemchentasse", "hand": "wachtmeister.rechts"}], motive=[], cast=[
  wer("wachtmeister", "aussen", [dann("@horcht", 9, dreh=-34, beuge=-10, kopf=kopf(-34, 4, -14), blick=[-0.9, 0], miene="lauscht", links=an([0.44, 1.35, 0.1], "flach", 200)), dann("@zweifel", 9, miene="skeptisch", kopf=kopf(-34, 8, -4))], dreh=-30, kopf=kopf(-26, 0, 0), miene="ruhig", links=hd(210, 700), rechts=hd(390, 570, "henkel", 180)), wer("kommissar", "aussen2", None, dreh=-24, kopf=kopf(-30, 4, 0), miene="skeptisch", links=hd(215, 690), rechts=hd(400, 700))])

# ===== 17 Gefasst. An alles gedacht =====
akten = []
for k, (x, z, d, b) in enumerate([(-0.115, -0.17, 5, 2199), (0.115, -0.16, -4, 2205), (-0.11, 0.11, -3, 2210), (0.12, 0.1, 5, 2216)]):
    e(f"akte{k}", b, 6, "karte", raum="halle", gain=-4, pan=-0.3 + 0.2 * k); e(f"stempel{k}", 2233 + k * 4, 3, "stempel", raum="halle", gain=-3 - (k > 0) * 2, pan=-0.3 + 0.2 * k)
    akten.append({"was": "akte", "name": f"akte_{k}", "bei": [x + 0.12, 1.3, 0.75], "dreh": [0, d + 50, 0], "ab": f"@akte{k}", "lauf": [{"was": "stempel", "ab": f"@stempel{k}", "auf": 1, "dauer": 1}], "weg": [{"ab": f"@akte{k}", "dauer": 6, "bei": [x, 1.022, z], "dreh": [0, d, 0], "kurve": "ausklang"}]})
shot(2193, "wache", "night", "groove", "wache", "vier leere Umrisse, vier Stempel", [von([0.02, 1.98, 0.42], [0, 1.02, -0.02], 46, [0, 1.02, 0], 0.4), {"vor": 0.14, "dauer": 58, "kurve": "linear"}, {"stoss": 0.35, "ab": "stempel0"}], requisiten=akten, motive=[])
T0 = 0.906
e("schlag1", 2307, 6, "schlag_holz", gain=0); e("schlag2", 2322, 6, "schlag_metall", gain=-1); e("schlag3", 2339, 6, "schlag_metall", gain=-3); e("schlag4", 2365, 6, "schlag_papier", gain=0); e("rueckt", 2380, 8, "stoff", gain=-10); e("streicht_tisch", 2262, 26, "streicht", gain=-12, lang=0.9); e("hand_weg", 2290, 10)
e("flug1", 2300, 7); e("flug2", 2315, 7); e("flug3", 2332, 7); e("flug4", 2358, 7)
def leg(was, flug, bei, dreh, von_, vd, **k): return {"was": was, "bei": von_, "dreh": vd, "ab": f"@{flug}", "weg": [{"ab": f"@{flug}", "dauer": 7, "bei": bei, "dreh": dreh, "kurve": "anlauf"}], **k}
shot(2251, "ladentisch", "night", "groove", "zimmer", "Tunnel, Wache, Wochenende: jedes Beweisstück landet genau am Platz", [von([0.0, 2.1, 0.75], [0, 0.9, -0.02], 50, [0, 0.9, 0], 0.4), zu([0.0, 2.12, 0.42], [0, 0.9, 0.0], 48, ab=f(2252), dauer=70, kurve="weich", focus=[0, 0.9, 0], blur=0.3), {"stoss": 0.3, "ab": "schlag1"}, {"stoss": 0.22, "ab": "schlag2"}, {"stoss": 0.3, "ab": "schlag4"}, {"vor": 0.09, "ab": f(2325), "dauer": 65, "kurve": "linear"}], requisiten=[
  leg("schaufel", "flug1", [-0.225, T0, 0.0], [0, 0, 0], [-0.3, 1.5, 0.5], [30, 40, 10], groesse=1.15), leg("walkie", "flug2", [-0.095, T0 + 0.03, 0.05], [-90, 0, 0], [0.2, 1.6, 0.4], [-60, 30, 40], groesse=1.3), {**leg("taschenlampe", "flug3", [0.0, T0, 0.05], [0, 0, 0], [0.3, 1.6, 0.4], [0, 60, 20], groesse=1.2)}, leg("kalenderblatt", "flug4", [0.155, T0, 0.0], [0, 0, 0], [0.5, 1.6, 0.3], [20, -50, 0], groesse=1.0, stand={"kreuz": 0}, lauf=[{"was": "kreuz", "ab": "@schlag4", "auf": 1, "dauer": 14, "kurve": "linear"}]),
  {"was": "handschuh_r", "bei": [0.36, T0 + 0.03, 0.16], "dreh": [0, 24, 0], "groesse": 1.3, "stand": {"greift": 0.05}, "weg": [{"ab": "@streicht_tisch", "dauer": 24, "bei": [-0.3, T0 + 0.03, 0.12], "dreh": [0, 40, 0]}, {"ab": "@hand_weg", "dauer": 10, "bei": [0.3, T0 + 0.1, 0.95], "dreh": [0, 20, 0]}, {"ab": "@rueckt", "dauer": 8, "bei": [-0.02, T0 + 0.07, 0.17], "dreh": [0, 12, 0]}]}], motive=[], bewusst=["bewegung"])

# ===== 18 Der echte Name =====
e("feder", 2420, 40, "stift", gain=-3, lang=1.4); e("ipunkt", 2468, 10); e("tupf", 2474, 4, "stift_tipp", gain=-7); e("fertig_hand", 2482, 12)
shot(2391, "ladentisch", "night", "deadpan", "zimmer", "Mietvertrag, schwungvolle Unterschrift, sorgfältiger i-Punkt", [von([0.06, 1.62, 0.5], [0, 0.9, 0.03], 46, [0, 0.9, 0.05], 0.8), zu([0.07, 1.47, 0.44], [0.035, 0.9, 0.12], 43, ab=f(2392), dauer=66, kurve="weich", focus=[0, 0.9, 0.14], blur=1.2)], requisiten=[{"was": "vertrag", "bei": [0, 0.905, 0.02], "dreh": [0, 4, 0], "groesse": 1.1, "stand": {"zug": 0, "punkt": 0, "hand": 0}, "lauf": [{"was": "hand", "ab": "@kommt_hand", "auf": 1, "dauer": 14, "kurve": "ausklang"}, {"was": "zug", "ab": "@feder", "auf": 1, "dauer": 42, "kurve": "linear"}, {"was": "punkt", "ab": "@ipunkt", "auf": 1, "dauer": 12, "kurve": "linear"}]}], motive=[])
e("kommt_hand", 2402, 14); E["schnitt_ende"] = {"ab": {"zeile": 18, "ende": True, "plus": 4}, "dauer": 5}
def nach(name, plus, dauer, sfx=None, lang=None, **k):
    if lang: k["dauer"] = lang
    E[name] = {"ab": {"nach": "schnitt_ende", "plus": plus}, "dauer": dauer, **({"ton": {"sfx": sfx, "raum": "zimmer", **k}} if sfx else {})}
nach("adresse", 5, 22, "stift", gain=-5, lang=0.75); nach("punktum", 30, 5, "stift_tipp", gain=0); nach("zieht", 33, 9); nach("zuklappt", 40, 7, "block_zu", gain=3)
S.append({"ab": "schnitt_ende", "place": "funkwohnung", "light": "day", "mood": "deadpan", "ambience": "zimmer", "zweck": "der Block vom Anfang: Endlich steht etwas unter ADRESSE. Block zu", "licht": FIGUR_T, "kamera": [von([0.45, 1.14, 0.42], [0.42, 0.67, 0.16], 40, [0.42, 0.67, 0.16], 1.5), {"vor": -0.12, "dauer": 70, "kurve": "linear"}], "motive": [],
  "requisiten": [{**NAH, "stand": {"schrift": 1, "zeigt": 1, "ort": 0, "zu": 0, "hand": 1}, "lauf": [{"was": "ort", "ab": "@adresse", "auf": 1, "dauer": 23, "kurve": "linear"}, {"was": "hand", "ab": "@zieht", "auf": 0, "dauer": 9}, {"was": "zu", "ab": "@zuklappt", "auf": 1, "dauer": 7, "kurve": "anlauf"}]}]})

h = {"skin": "#fbdcc2", "boots": "#3a2c3e"}
leute |= {
 "beamter": {"skin": "#f6d3b8", "jacket": "#2c3d6e", "pants": "#26345c", "boots": "#20202c", "hemd": "#e8eef6", "tie": "#1f2436", "schnitt": "uniform", "hair": "#8a7a70", "haar": "scheitel", "brille": "#4a3a34", "moustache": "#8a7a70", "leben": {"wange": "#e8836a", "nase": 1.2}, "statur": {"breit": 1.15, "bauch": 0.2, "kopf": [1.08, 0.94]}},
 "leiter1": {**h, "jacket": "#efe4cd", "pants": "#c9b8e0", "buttons": "#8a6a9c", "mantel": "#4f8fa8", "aufschlag": "#d8eef0", "hair": "#a89a94", "pantoffeln": True, "leben": {"wange": "#ee8f7a", "nase": 1.1}, "statur": {"breit": 1.1, "bauch": 0.2}},
 "leiter2": {**h, "jacket": "#7a8a4a", "pants": "#6a5a44", "hemd": "#f0e2c0", "schnitt": "pullover", "hut": "wollmuetze", "hutfarbe": "#a8a05a", "hair": "#6b4230", "haar": "lang", "bart": "voll", "leben": {"wange": "#e8836a", "nase": 1.2}},
 "leiter3": {**h, "skin": "#c98f66", "latz": True, "jacket": "#e8b45a", "pants": "#3f7a5a", "buttons": "#fff0c8", "hair": "#2e2326", "haar": "locken", "leben": {"wange": "#c8684a", "nase": 1.0}, "statur": {"breit": 0.95}},
 "gast1": {**h, "jacket": "#e07a3c", "pants": "#5a4a6a", "hemd": "#fff3d6", "schnitt": "pullover", "hair": "#4a2f26", "haar": "lang", "koteletten": True, "leben": {"wange": "#e8836a", "nase": 1.0}}, "gast2": {**h, "skin": "#8a5a3c", "jacket": "#4f9a8a", "pants": "#3a3f60", "hemd": "#fff3d6", "schnitt": "pullover", "hair": "#241a1c", "haar": "locken", "leben": {"wange": "#a8533c", "nase": 1.0}},
}
P = {"fassung": 2, "look": "lampen", "bewegung": "natuerlich", "raumfest": True, "ende": {"nach": "zuklappt", "plus": 20}, "schreibweise": {"Siebenhundertfünfzig": "750"},
  "klang": {"tempo": 100, "grund": "D", "moll": True, "musik": -13, "schluss": "zu", "stille": [{"vor": "leer", "dauer": 0.9}, {"vor": "oeffnet", "dauer": 1.6}, {"vor": "aufschlag", "dauer": 0.9}]}, "people": leute, "ereignisse": E, "shots": S}
(H / "shots.json").write_text(json.dumps(P, ensure_ascii=False, indent=1) + "\n")
print(len(S), "Einstellungen,", len(E), "Ereignisse")
