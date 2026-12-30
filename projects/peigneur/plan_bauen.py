"""Schreibt shots.json von Peigneur. Szenennotizen bleiben, wie new_short.py sie aus dem Skript gelesen hat.
Sekunden 58,2 und 58,4: gemessene Stille 58,22 bis 58,50 s, die Wortzeit dort ist unsicher.
usage: python3 projects/peigneur/plan_bauen.py"""
import json
from pathlib import Path

Z = Path(__file__).with_name("shots.json"); alt = json.loads(Z.read_text())
def z(n, wort=None, plus=0, nr=None, ende=False, ersatz=None):
    o = {"zeile": n}
    if wort: o["wort"] = wort
    if nr: o["nr"] = nr
    if ende: o["ende"] = True
    if plus: o["plus"] = plus
    if ersatz: o["ersatz"] = ersatz
    return o
def ton(sfx, raum="aussen", gain=0, **k): return {"sfx": sfx, "raum": raum, **({"gain": gain} if gain else {}), **k}
def e(ab, dauer=10, **k): return {"ab": ab, "dauer": dauer, **k}
def bild(pos, look, fov, focus=None, blur=0): return {"von": {"pos": pos, "look": look, "fov": fov, **({"focus": focus, "blur": blur} if focus else {})}}

E = {
 "kippt": e({"bild": 6}, 48), "turm": e(z(0, ende=True, plus=-6), ton=ton("turm_kippt")), "schaut": e(z(1, plus=4), 9), "beine": e(z(1, "keine"), 10),
 "wackelt": e(z(2, plus=6), 40), "boot": e(z(2, ende=True), ton=ton("platsch_klein", gain=-3)), "atmet": e(z(2, "gerettet", plus=-8), 12), "dreht": e(z(2, "Arbeiter"), 9),
 "klemmt": e(z(3, "fest"), 40, ton=ton("stahl_aechzt", gain=-5, dauer=0.9)), "neigt": e(z(3, "dann"), 30), "aechzt": e(z(3, ende=True, plus=-8), ton=ton("stahl_aechzt", gain=-3, dauer=0.7)),
 "stutzt": e(z(4, "niemand"), 8), "runter": e(z(4, "Unter", plus=-3), 46, ton=ton("wusch_tief", gain=-8)),
 "horcht": e(z(6, "plötzlich"), 7), "schepper": e(z(6, ende=True, plus=-12), ton=ton("scheppern", "bergwerk", -8)), "fass": e(z(7, "Fässer"), ton=ton("fass", "bergwerk", -6)), "sieht": e(z(7, "direkt"), 7), "fass2": e(z(7, ende=True, plus=1), ton=ton("fass", "bergwerk", -6, pan=-0.4)),
 "schalter": e(z(8, "dreimal", plus=1), 40), "raus": e(z(8, "Alle", plus=-2), 40), "los": e(z(8, "Das"), 30), "hoch": e(z(8, ende=True, plus=-4), 20), "tritt1": e(z(8, ende=True, plus=1), ton=ton("schritt", "bergwerk", -4)), "tritt2": e(z(8, ende=True, plus=5), ton=ton("schritt", "bergwerk", -5)),
 "zaehlt": e(z(9, "alle"), 20), "nickt": e(z(9, "unverletzt"), 9),
 "wirbelt": e(z(10, plus=-45), 60), "schluck": e(z(10, ende=True, plus=-4), ton=ton("schluck", gain=-3)), "laeuft": e(z(11, plus=2), 30), "loest": e(z(11, "löst"), 100, ton=ton("salz", "bergwerk", -4)), "gurgelt": e(z(11, ende=True, plus=-3), ton=ton("gurgeln", "bergwerk", -5, dauer=0.8)), "bricht": e(z(12, "Loch", nr=1), ton=ton("knacks", "bergwerk", -5)),
 "dreht_sich": e(z(12, ende=True, plus=-3), ton=ton("sog", gain=-7, dauer=2.6)), "plattform": e(z(14, "Plattform", plus=-14), 40), "platsch1": e(z(14, "Plattform", plus=12), ton=ton("platsch", gain=-3)), "kaehne": e(z(14, "Lastkähne", plus=-16), 50), "platsch2": e(z(14, "Lastkähne", plus=16), ton=ton("platsch", gain=-4, pan=0.4)), "ufer": e(z(14, "Ufer", plus=-8), 50, ton=ton("geroell", gain=-6, dauer=1.3)),
 "leert": e(z(15), 45), "leer": e(z(15, ende=True, plus=4), ton=ton("schluck", gain=3)), "trocken": e(z(15, "leer"), 10),
 "kanal": e(z(16, "rückwärts"), 40, ton=ton("flut", gain=-7, dauer=1.6)), "fuellt": e(z(17), 60), "taucht": e(z(18, "tauchen"), 30, ton=ton("auftauchen")), "landet": e(z(18, "auf"), 12),
 "fragt": e(z(19, "Wer"), 9), "stoepsel": e(z(19, ende=True, plus=-1), ton=ton("plopp", gain=1)), "mappe": e({"sekunde": 58.2}, ton=ton("papier", "zimmer", -6)), "seufzt": e(z(21, "nie"), 9),
 "gibt": e(z(23, "zurückgegeben", plus=-6), 9), "wartet": e(z(23, "nicht"), 9), "tropfen": e(z(23, ende=True, plus=13), ton=ton("tropfen")), "blinzelt": e(z(23, ende=True, plus=27), 5),
}
for i in range(3): E[f"klack{i + 1}"] = e(z(8, "dreimal", plus=1 + 13 * i), 6, ton=ton("schalter", "bergwerk", -2, pan=0.2))

PAPIER_K, PAPIER_L = [1.5, -10.0, -4.4], [2.6, -13.2, 1.8]  # von unten im Krater auf den Hang
OBEN, UNTEN = ({"an": p, "griff": "henkel"} for p in ([2.46, 1.9, -1.6], [2.46, 1.44, -1.36]))  # Hand am Schalthebel
STEH = {"becken": [0, -14]}
def hand(x, y, **k): return {"zu": [x, y], **k}
RUHE = {"links": hand(205, 735), "rechts": hand(395, 735)}
def wer(who, at, haltung, on=None, **k): return {"who": who, "at": at, "haltung": {**STEH, **RUHE, **haltung}, **({"on": on} if on else {}), **k}
def dann(ab, dauer=8, **h): return {"word": ab, "haltung": h, "dauer": dauer}
def halt(d): return {"links": hand(140 if d == "bohrplan" else 150, 430), "rechts": hand(460 if d == "bohrplan" else 450, 430), "trage": {"zu": [0, 95], "vor": 0.2, "kipp": 0}}  # Hände hinter der Blattkante

boot_a = wer("bohrer", "boot_l", {"dreh": 40, "beuge": 6, "kopf": {"dreh": 48, "nick": -6}, "miene": "schreck", "links": hand(250, 640), "rechts": hand(440, 560, griff="offen")}, [dann("@atmet", 12, miene="angestrengt", kopf={"dreh": 8, "nick": 12}, dreh=10, schulter=6, rechts=hand(352, 300, griff="flach"))])
boot_b = wer("bohrer2", "boot_r", {"dreh": -30, "kopf": {"dreh": -36, "nick": -4}, "miene": "erstaunt", "links": hand(180, 560, griff="offen")}, [dann("@atmet", 12, miene="genervt", kopf={"dreh": -10, "nick": 10}, links=hand(205, 735), schulter=8)])
def kumpel(i, at, dreh, miene="ruhig", **h): return wer(f"kumpel{i}", at, {"dreh": dreh, "kopf": {"dreh": dreh}, "miene": miene, **h})

S = [
 # 1 Rätsel
 {"place": "bohrsee", "light": "day", "mood": "hook", "ambience": "see", "zweck": "Turm kippt und rutscht senkrecht weg", "fx": {"turm": "@kippt", "reiher": "", "schaut": "@schaut", "beine": "@beine"}, "kamera": [bild([-0.7, 2.1, 23.6], [0.05, 1.7, -4], 49, [-1.5, 1, 14.3], 0), {"vor": 1.4, "dauer": 58, "kurve": "linear"}, {"stoss": 0.7, "ab": "turm"}]},
 {"ab": z(1), "place": "bohrsee", "weiter": True, "zweck": "Reiher sieht hin, dann auf seine Beine", "kamera": [bild([0.6, 1.5, 19.6], [-1.0, 0.62, 13.8], 36, [-1.4, 1.2, 14.35], 2), {"vor": 0.7, "dauer": 80}]},
 # 2 Lage und Gefahr
 {"ab": z(2), "place": "bohrsee", "light": "day", "mood": "suspense", "ambience": "see", "zweck": "Arbeiter im Boot, hinter ihnen neigt sich der Turm", "fx": {"boot": "", "turm_wackelt": "@wackelt"}, "cast": [boot_a, boot_b], "kamera": [bild([0.6, 2.1, 17.2], [1.5, 1.75, 6], 42, [1.2, 1.6, 9.4], 1), {"vor": 1.1, "dauer": 110}]},
 {"ab": z(3), "place": "schnitt", "light": "day", "mood": "suspense", "ambience": "see", "zweck": "Bohrkopf steckt im Salz fest", "fx": {"turm": "", "klemmt": "@klemmt"}, "kamera": [{"von": {"pos": [0.6, -15.5, 8.5], "look": [0, -16.5, 0], "fov": 42}}, {"hoch": -4.6, "dauer": 34, "kurve": "ausklang"}, {"stoss": 0.8, "ab": "klemmt"}, {"vor": 0.9, "ab": "klemmt", "dauer": 50}]},
 {"ab": z(3, "und", plus=-1), "place": "bohrsee", "light": "day", "mood": "suspense", "ambience": "see", "zweck": "Turm neigt sich über uns", "fx": {"turm_wackelt": "@neigt", "boot": ""}, "kamera": [bild([6.6, 1.3, 9.5], [1.6, 6.2, -5], 50), {"rolle": -5, "dauer": 40}, {"vor": 1.0, "dauer": 45}]},
 {"ab": z(4), "place": "bohrsee", "light": "day", "mood": "suspense", "ambience": "see", "zweck": "auf dem Plan ist unter dem See nichts eingetragen", "fx": {"boot": "", "turm_wackelt": ""}, "requisiten": [{"was": "bohrplan", "traegt": "bohrer2"}], "cast": [wer("bohrer2", "boot_r", {"dreh": 0, "kopf": {"dreh": 0, "nick": 18}, "miene": "angestrengt", "blick": [0, 0.8], **halt("bohrplan")}, [dann("@stutzt", 8, miene="erstaunt", kopf={"dreh": 0, "nick": 2}, blick=[0, 0])])], "kamera": [bild([1.75, 1.95, 13.0], [1.8, 1.7, 9], 36, [1.85, 1.6, 9.35], 2), {"vor": 0.6, "dauer": 40}]},
 {"ab": z(4, "Unter", plus=-3), "place": "schnitt", "light": "day", "mood": "suspense", "ambience": "bergwerk", "zweck": "durch den dünnen Boden hinab ins Bergwerk", "fx": {"turm": ""}, "kamera": [{"von": "oben"}, {"vor": 0.9, "dauer": 26}, {"zu": "kammern", "ab": z(4, "See"), "dauer": 40}, {"vor": 5.2, "ab": z(5), "dauer": 54, "kurve": "weich"}]},
 # 3 Flucht
 {"ab": z(6), "place": "salzbergwerk", "light": "night", "look": "lampen", "mood": "escalate", "ambience": "bergwerk", "zweck": "Elektriker hört etwas", "fx": {"schlamm_kommt": "@schepper"}, "cast": [wer("elektriker", "absatz_m", {"dreh": 30, "kopf": {"dreh": 34, "nick": 6}, "miene": "ruhig", "rechts": hand(430, 640)}, [dann("@horcht", 7, miene="erstaunt", kopf={"dreh": -42, "nick": -4}, dreh=-20, links=hand(170, 640, griff="offen"))]), kumpel(1, "strecke_2", -40), kumpel(2, "strecke_4", 30), kumpel(3, "strecke_5", 40)], "kamera": [{"von": "stollen"}, {"vor": 2.6, "dauer": 66}]},
 {"ab": z(7), "place": "salzbergwerk", "light": "night", "look": "lampen", "mood": "escalate", "ambience": "bergwerk", "zweck": "Fässer auf dem Schlammstrom", "fx": {"schlamm": ""}, "kamera": [bild([0.2, 0.85, -3.9], [-0.2, -0.95, -8.4], 56), {"vor": 1.2, "dauer": 48}, {"stoss": 0.5, "ab": "fass"}]},
 {"ab": z(7, "direkt", plus=-3), "place": "salzbergwerk", "light": "night", "look": "lampen", "mood": "escalate", "ambience": "bergwerk", "zweck": "von den Fässern aus auf ihn zu", "fx": {"schlamm": ""}, "cast": [wer("elektriker", "absatz_m", {"dreh": 0, "beuge": 4, "kopf": {"dreh": 0, "nick": 8}, "miene": "erstaunt", "blick": [0, 0.6]}, [dann("@sieht", 5, miene="schreck", beuge=-8, links=hand(140, 520, griff="offen"), rechts=hand(460, 520, griff="offen"))])], "kamera": [bild([-0.6, 0.55, -8.6], [0.3, 0.75, -1], 46, [0.35, 1.2, -1], 0), {"vor": 2.6, "dauer": 40, "kurve": "anlauf"}]},
 {"ab": z(8), "place": "salzbergwerk", "light": "night", "look": "lampen", "mood": "escalate", "ambience": "bergwerk", "zweck": "dreimal Strom aus und an", "fx": {"schlamm": "", "schaltet": "@schalter"}, "licht": {"wechsel": [w for i in range(3) for w in ({"ab": f"klack{i + 1}", "dauer": 1, "lampen": 0}, {"ab": {"nach": f"klack{i + 1}", "plus": 0}, "dauer": 1, "lampen": 1})]}, "cast": [wer("elektriker", "kasten", {"dreh": 42, "beuge": 8, "kopf": {"dreh": 44, "nick": 4}, "miene": "angestrengt", "links": hand(215, 700), "rechts": OBEN}, [x for i in range(3) for x in (dann(f"@klack{i + 1}", 3, rechts=UNTEN), dann(f"@klack{i + 1}.ende", 4, rechts=OBEN))])], "kamera": [{"von": "kasten"}, {"vor": 0.5, "dauer": 60}]},
 {"ab": z(8, "Das", plus=-2), "place": "salzbergwerk", "light": "night", "look": "lampen", "mood": "escalate", "ambience": "bergwerk", "zweck": "alle in den Förderkorb", "fx": {"schlamm": "", "korb_faehrt": "@hoch"}, "cast": [kumpel(1, "korb_1", 30, "schreck"), kumpel(2, "korb_3", -20, "erstaunt"), wer("elektriker", "korb_vor", {"dreh": -30, "kopf": {"dreh": 30}, "miene": "schreck", "rechts": hand(440, 480, griff="offen")}, [{"word": "@los", "walk": "korb_2"}])], "kamera": [{"von": "korb"}, {"seit": -0.35, "dauer": 50}, {"hoch": 0.7, "neigen": 0, "ab": "hoch", "dauer": 20}]},
 {"ab": z(9), "place": "bohrsee", "light": "day", "mood": "groove", "ambience": "see", "zweck": "oben zählt jemand Köpfe und nickt", "cast": [kumpel(1, "ufer_1", 25, "strahlt"), kumpel(2, "ufer_3", 20), kumpel(3, "ufer_4", 10, "strahlt"), wer("elektriker", "ufer_5", {"dreh": 25, "kopf": {"dreh": 28, "nick": 4}, "miene": "vorfreude"}), kumpel(4, "ufer_6", -20), kumpel(5, "vorn_1", -30, "vorfreude"), kumpel(6, "vorn_2", -20, "strahlt"), wer("chef", "ufer_2", {"dreh": 36, "kopf": {"dreh": 40, "nick": 4}, "miene": "angestrengt", "rechts": hand(450, 470, griff="zeig")}, [dann("@zaehlt", 16, rechts=hand(490, 440, griff="zeig"), kopf={"dreh": 20, "nick": 0}), dann("@nickt", 9, miene="strahlt", kopf={"dreh": 24, "nick": 16}, rechts=hand(395, 735))])], "kamera": [bild([0.0, 2.5, 28.9], [-0.1, 1.2, 17], 43, [-0.5, 1.5, 18], 2), {"vor": 0.8, "dauer": 66}]},
 # 4 Erklärung
 {"ab": z(10), "place": "bohrsee", "light": "day", "mood": "groove", "ambience": "see", "zweck": "der See beginnt sich zu drehen", "fx": {"wirbel": "@wirbelt", "flotte": "", "ufer": ""}, "kamera": [bild([0, 7.5, 24], [0, -0.4, -4], 42), {"vor": 2, "dauer": 34}]},
 {"ab": z(11), "place": "schnitt", "light": "day", "mood": "groove", "ambience": "abfluss", "zweck": "das Loch im Salz", "fx": {"leer": "", "laeuft": "@laeuft", "waechst": "@loest"}, "kamera": [{"von": {"pos": [0.9, -1.8, 13.5], "look": [1.15, -2.6, 0], "fov": 44}}, {"zu": "loch", "dauer": 60}, {"vor": 1.6, "ab": "loest", "dauer": 40}]},
 {"ab": z(12), "place": "schnitt", "weiter": True, "mood": "groove", "ambience": "abfluss", "zweck": "Loch breiter, mehr Wasser, Loch breiter", "kamera": [{"von": {"pos": [1.3, -19.5, 21], "look": [1.0, -20.4, 0], "fov": 46}}, {"vor": 3.0, "dauer": 96}, {"stoss": 0.4, "ab": "bricht"}]},
 # 5 Höhepunkt
 {"ab": z(13), "place": "bohrsee", "light": "day", "mood": "action", "ambience": "stroemung", "zweck": "breiter flacher Wirbel", "fx": {"wirbel_voll": "", "flotte": "", "ufer": "", "deck_weg": "@plattform", "kahn_weg": "@kaehne", "ufer_weg": "@ufer"}, "kamera": [{"von": "wirbel"}, {"kreis": 14, "dauer": 80, "kurve": "linear"}, {"vor": 3, "dauer": 80}]},
 {"ab": z(14), "place": "bohrsee", "weiter": True, "mood": "action", "ambience": "stroemung", "zweck": "Plattform und Kähne verschwinden", "kamera": [bild([4, 8.2, 17.5], [-0.8, -0.6, -4.5], 48), {"kreis": -16, "dauer": 84, "kurve": "linear"}]},
 {"ab": z(14, "Ufer", plus=-12), "place": "bohrsee", "weiter": True, "mood": "action", "ambience": "stroemung", "zweck": "Ufer rutscht mit Haus hinein", "kamera": [bild([-3, 6.4, 19], [-12.2, 0.6, 4.4], 46), {"vor": 1.4, "dauer": 45}, {"stoss": 0.5, "ab": "ufer"}]},
 {"ab": z(15), "place": "bohrsee", "light": "day", "mood": "silent", "ambience": "leer", "zweck": "der See ist leer, der Reiher steht im Trockenen", "fx": {"leert": "@leert", "reiher": "", "beine": "@trocken", "papier": ""}, "kamera": [bild([-0.2, 6.6, 23.5], [-0.3, -4.9, -4], 52, [-1.35, 0.5, 12], 0), {"vor": 1.8, "dauer": 62}]},
 # 6 Wendung
 {"ab": z(16), "place": "bohrsee", "light": "day", "mood": "groove", "ambience": "stroemung", "zweck": "der Kanal läuft rückwärts in den Krater", "fx": {"leer": "", "kanal": ""}, "kamera": [{"von": "kanal"}, {"vor": 3.0, "dauer": 94}]},
 {"ab": z(17), "place": "bohrsee", "light": "day", "mood": "groove", "ambience": "stroemung", "zweck": "der See füllt sich", "fx": {"fuellt": "@fuellt", "kanal": ""}, "kamera": [bild([-9, 7.6, 15], [12, -4.4, -6], 52), {"vor": 2, "dauer": 62}]},
 {"ab": z(18), "place": "bohrsee", "light": "day", "mood": "groove", "ambience": "see", "zweck": "der Kahn mit dem roten Streifen schießt hoch, Reiher landet", "fx": {"taucht_auf": "@taucht", "landet": "@landet"}, "kamera": [bild([-1.6, 3.0, 13.2], [0.2, 1.5, 1.5], 44), {"stoss": 0.6, "ab": "taucht"}, {"vor": 1.3, "dauer": 76}]},
 # 7 Auflösung
 {"ab": z(19), "place": "bohrsee", "light": "day", "mood": "deadpan", "ambience": "see", "zweck": "Ermittler steht vor dem See", "fx": {"kahn_da": ""}, "cast": [wer("ermittler", "ufer_4", {"dreh": 34, "kopf": {"dreh": 40, "nick": 4}, "miene": "angestrengt", "links": hand(238, 640), "rechts": hand(330, 402)}, [dann("@fragt", 9, kopf={"dreh": -6, "nick": 0}, dreh=0, miene="erstaunt")])], "kamera": [bild([-0.5, 2.3, 24.6], [0.4, 2.0, 16], 34, [0.05, 2, 17.9], 2), {"vor": 0.8, "dauer": 64}]},
 {"ab": z(20), "place": "schnitt", "light": "day", "mood": "deadpan", "ambience": "see", "zweck": "Bohrer oder Bergwerk", "fx": {"turm": "", "leer": ""}, "kamera": [{"von": "kopf"}, {"vor": 0.5, "dauer": 40}, {"zu": {"pos": [0.4, -24.6, 17], "look": [0, -25.6, 0], "fov": 46}, "ab": z(20, "oder", plus=-6), "dauer": 34}, {"vor": 1.2, "ab": z(20, "Bergwerk"), "dauer": 60}]},
 {"ab": z(21), "place": "bohrsee", "light": "day", "mood": "deadpan", "ambience": "see", "zweck": "die Mappe ist leer", "fx": {"kahn_da": ""}, "requisiten": [{"was": "mappe", "traegt": "ermittler"}], "cast": [wer("ermittler", "ufer_4", {"dreh": 0, "kopf": {"dreh": 0, "nick": 16}, "miene": "angestrengt", "blick": [0, 0.8], **halt("mappe")}, [dann("@seufzt", 9, miene="genervt", kopf={"dreh": 0, "nick": 0}, blick=[0, 0])])], "kamera": [bild([0.05, 2.15, 21.6], [0.1, 1.85, 17.5], 36, [0.05, 2, 17.9], 2), {"vor": 0.4, "dauer": 34}]},
 {"ab": {"sekunde": 58.4}, "place": "schnitt", "light": "day", "mood": "deadpan", "ambience": "see", "zweck": "das Bergwerk steht unter Wasser", "fx": {"leer": "", "geflutet": ""}, "kamera": [{"von": "kammern"}, {"vor": 1.6, "dauer": 44}]},
 {"ab": {"sekunde": 59.6}, "place": "bohrsee", "light": "day", "mood": "deadpan", "ambience": "leer", "zweck": "Protokolle im Krater", "fx": {"leer": "", "papier": ""}, "kamera": [bild(PAPIER_K, PAPIER_L, 40), {"vor": 1.6, "dauer": 56}]},
 {"ab": z(23), "place": "bohrsee", "light": "day", "mood": "deadpan", "ambience": "see", "zweck": "Kahn treibt vorbei, er wartet, nichts kommt", "bewusst": ["bewegung"], "fx": {"treibt": "", "landet": "", "tropfen": "@tropfen"}, "requisiten": [{"was": "mappe", "traegt": "ermittler"}], "cast": [wer("ermittler", "ufer_3", {"dreh": 30, "kopf": {"dreh": 46, "nick": 4}, "miene": "erstaunt", **halt("mappe")}, [dann("@gibt", 10, kopf={"dreh": 20, "nick": 14}, miene="vorfreude"), dann("@wartet", 10, miene="genervt", kopf={"dreh": 34, "nick": 14}), dann("@blinzelt", 2, zu=1), {"word": "@blinzelt.ende", "haltung": {"zu": 0}, "dauer": 3}])], "kamera": [bild([0.3, 2.5, 25.6], [0.0, 1.35, 14], 40, [-0.85, 2, 17.2], 1), {"vor": 0.8, "dauer": 110}]},
]
for q in S:  # wer spielt, soll im Bild sein
    if q.get("cast"): q["motive"] = [f"{q['cast'][-1]['who']}.kopf"]
h = {"skin": "#fbdcc2", "boots": "#3a2c3e", "frisur": "glatt"}
P = {
 "bohrer": {**h, "latz": True, "jacket": "#e8853a", "pants": "#39405e", "buttons": "#fff0c8", "hair": "#5a3a2c", "helm": "#e2452f"}, "bohrer2": {**h, "latz": True, "jacket": "#2f8f86", "pants": "#39405e", "buttons": "#c8efe4", "hair": "#8c4a26", "moustache": "#8c4a26", "helm": "#f7c531"},
 "elektriker": {**h, "latz": True, "jacket": "#2f6fc0", "pants": "#2c3a66", "buttons": "#cfe2ff", "hair": "#6b4230", "helm": "#f7c531", "helmlampe": True},
 **{f"kumpel{i}": {**h, "latz": True, "jacket": j, "pants": "#46415f", "buttons": "#efe2c8", "hair": f, "helm": c, "helmlampe": True, **m} for i, j, f, c, m in [(1, "#c8483c", "#3a2e36", "#fff6df", {}), (2, "#7a5aa8", "#8c5a36", "#f7c531", {"moustache": "#8c5a36"}), (3, "#d99a3c", "#5a3a2c", "#fff6df", {}), (4, "#4f9a80", "#d9d4d2", "#f7c531", {"moustache": "#d9d4d2"}), (5, "#e8853a", "#6b4230", "#f7c531", {}), (6, "#2f6fc0", "#3a2e36", "#fff6df", {"moustache": "#3a2e36"})]},
 "chef": {**h, "jacket": "#3f5f9e", "pants": "#34466f", "buttons": "#8fa3cf", "hair": "#d9d4d2", "hemd": "#f6f1e6", "tie": "#d8a02c", "moustache": "#d9d4d2", "helm": "#ffffff"},
 "ermittler": {**h, "jacket": "#a8633a", "pants": "#4a4260", "hair": "#3a2e36", "hemd": "#fff6df", "tie": "#2f6fc0"},
}
Z.write_text(json.dumps({"fassung": 2, "look": "wal", "bewegung": "natuerlich", "ende": z(23, ende=True, plus=50), "schreibweise": {"neunzehnhundertachtzig": "1980"},
  "klang": {"tempo": 100, "grund": "D", "moll": True, "musik": -12, "schluss": "offen", "stille": [{"vor": "turm", "dauer": 0.35}, {"vor": "taucht", "dauer": 0.5}]},
  "people": P, "szenen": alt["szenen"], "ereignisse": E, "shots": S}, ensure_ascii=False, indent=1) + "\n")
print(len(S), "Einstellungen,", len(E), "Ereignisse")
