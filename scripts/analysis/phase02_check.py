"""Rechnet die Tabellen in docs/REFERENCE_ANALYSIS.md aus den gespeicherten JSON-Daten nach. Liest nur, misst nichts.

usage: python3 scripts/analysis/phase02_check.py [--zeigen]   (Ende mit Fehler, wenn eine Zahl nicht stimmt; --zeigen druckt die Tabellen)

Formeln: Referenzzeile = Median (kleinster-größter) über die 20 Bögen. Helligkeit = YAVG p50, Spanne = YAVG p90 - p10 der 60 Proben,
Sättigung = SATAVG p50. Bildunterschied = Anteil der 59 Nachbarpaare mit Ähnlichkeit < 0.5.
Schätzung pro Minute = Anteil * 3600 / Dauer in s (60 Abschnitte pro Video). Rundung kaufmännisch.
"""
import json, re, sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / "docs/data"
V1, V2, S = [json.loads((D / f"phase02_{n}.json").read_text(encoding="utf-8")) for n in ("messung", "messung_v2", "schnitte")]
NAMEN = {"Wal": "wal", "Pigeon v16": "pigeon", "Bats v2": "bats", "Ratten v2": "ratten_v2", "Gestank v1": "gestank_v1", "Millenium": "millenium",
         "Rattenschwanz v7": "rattenschwanz_v7", "Rattenwal v1": "rattenwal_v1", "Mob Rules (fremd)": "fremd_mobrules"}


def rund(x, n):
    return str(Decimal(str(round(x, 6))).quantize(Decimal(1).scaleb(-n), ROUND_HALF_UP)).replace(".", ",")


def werte(r):
    y = r["YAVG_p10_50_90"]; return r["neues_bild_anteil"], y[1], y[2] - y[0], r["SAT_p10_50_90"][1]


def bild_soll():
    ref = list(zip(*map(werte, V2["referenzboegen"].values())))
    out = {"Rick, 20 Bögen": [f"{rund(median(c), n)} ({rund(min(c), n)}–{rund(max(c), n)})" for c, n in zip(ref, (2, 0, 0, 0))] + ["–"]}
    for name, k in NAMEN.items():
        s = V2[k]["anteil_startpunkt_min_max"]
        out[name] = [rund(x, n) for x, n in zip(werte(V2[k]), (2, 0, 0, 0))] + [f"{rund(s[0], 2)}–{rund(s[1], 2)}"]
    return out


def schnitt_soll():
    out = {}
    for name, k in NAMEN.items():
        if k not in S: continue
        s = S[k]; m = s["manuell"]; art = "" if s["geplant_hart"] is None else f" ({s['geplant_hart']} / {s['geplant_blende']})"
        out[name] = [f"{s['geplant']}{art}", f"{s['auto_hart']} / {s['auto_blende']}", str(s["treffer"]), str(s["verpasst"]), str(s["zusaetzlich"]),
                     f"{m['bestaetigt']} von {m['geprueft']}" if m else "nicht geprüft"]
    return out


def tabelle(text, marke):
    """(Zeilen als Listen, erste Zelle ist der Name; Mängel am Aufbau)"""
    teile = text.split(f"<!-- {marke} -->")
    if len(teile) != 2: return [], [f"{marke}: Marke {len(teile) - 1}-mal gefunden statt einmal"]
    roh = [z.strip() for z in teile[1].strip("\n").split("\n\n")[0].splitlines()]
    if len(roh) < 3 or not re.fullmatch(r"\|(\s*:?-+:?\s*\|)+", roh[1]): return [], [f"{marke}: keine Tabelle mit Kopf, Trennzeile und Daten"]
    f = [f"{marke}: Zeile ohne | am Anfang oder Ende: {z}" for z in roh if len(z) < 2 or z[0] != "|" or z[-1] != "|"]
    zeilen = [[c.strip().replace("**", "") for c in z[1:-1].split("|")] for z in roh]  # nicht strip("|"): leere Randzellen zählen mit
    f += [f"{marke} {z[0]}: {len(z)} Spalten statt {len(zeilen[0])}" for z in zeilen[1:] if len(z) != len(zeilen[0])]
    return zeilen[2:], f


def vergleich(text, marke, ist):
    """(verglichene Werte, Fehler) einer Tabelle gegen die Daten; meldet auch fehlende, zusätzliche und doppelte Zellen und Zeilen"""
    zeilen, f = tabelle(text, marke); n = 0
    if not zeilen: return 0, f
    namen = [z[0] for z in zeilen]
    f += [f"{marke}: Zeile {x} steht {namen.count(x)}-mal da" for x in sorted({x for x in namen if namen.count(x) > 1})]
    f += [f"{marke}: Zeile {x} fehlt" for x in ist if x not in namen] + [f"{marke}: Zeile {x} hat keine Daten" for x in namen if x not in ist]
    for name, *doc in zeilen:
        soll = ist.get(name)
        if soll is None: continue
        if len(doc) != len(soll): f.append(f"{marke} {name}: {len(doc)} Werte im Dokument, {len(soll)} in den Daten"); continue
        for d, e in zip(doc, soll):
            n += 1
            if d != e: f.append(f"{marke} {name}: Dokument {d or '(leer)'}, Daten {e}")
    return n, f


def main():
    f = []; ref = V2["referenzboegen"]
    def soll(ok, was):
        if not ok: f.append(was)
    soll(len(ref) == 20, f"{len(ref)} statt 20 Bögen")
    soll(all(r["paare"] == 59 for r in ref.values()), "Bögen ohne 59 Paare")
    soll(len([k for k in V2 if k not in ("referenzboegen", "fremd_mobrules")]) == 11, "nicht 11 eigene Videos")
    soll(set(V1) == set(V2), "Fassung 1 und 2 enthalten verschiedene Videos")
    soll(all(ref[k][x] == V1["referenzboegen"][k][x] for k in ref for x in V1["referenzboegen"][k]), "Bogenwerte weichen von Fassung 1 ab")
    for k, r in V2.items():
        if k != "referenzboegen":
            soll(r["dauer_s"] - r["letzte_probe_s"] <= r["dauer_s"] / 60 + .05, f"{k}: Stichprobe endet zu früh")
            soll(r["fps"] == 30, f"{k}: {r['fps']} Bilder/s")
        for a, b in (r.items() if k != "referenzboegen" else ()): soll(b is not None, f"{k}: {a} fehlt")
    for k, s in S.items():
        if k[0] == "_": continue
        soll((s["auto_hart"], s["auto_blende"]) == (len(V1[k]["harte_schnitte"]), len(V1[k]["ueberblendungen"])), f"{k}: Schnittzahl passt nicht zu Fassung 1")
        soll(s["treffer"] + s["zusaetzlich"] == s["auto_hart"] + s["auto_blende"] and s["treffer"] + s["verpasst"] == s["geplant"], f"{k}: Abgleich geht nicht auf")
    if "--zeigen" in sys.argv:
        for t in (bild_soll(), schnitt_soll()):
            for z, c in t.items(): print("| " + " | ".join([z, *c]) + " |")
        return
    text = (ROOT / "docs/REFERENCE_ANALYSIS.md").read_text(encoding="utf-8"); n = 0
    for marke, ist in (("bildwerte", bild_soll()), ("schnittwerte", schnitt_soll())):
        k, mangel = vergleich(text, marke, ist); n += k; f += mangel
    print("\n".join("FEHLER " + x for x in f) or f"ok: {n} Tabellenwerte stimmen mit den JSON-Daten überein")
    sys.exit(bool(f))


if __name__ == "__main__":
    main()
