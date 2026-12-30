"""Skript prüfen, bevor die Stimme gemacht wird. Sagt, was kaputt ist (FAIL), was auffällt (WARN) und was ein Mensch
entscheiden muss (REVIEW). Es gibt keine Punktzahl: Ein Lauf ohne FAIL heißt nur „technisch brauchbar“, nicht „gut“.

usage: python3 scripts/script_check.py projects/<name> [--vor-stimme] [--at 12.5 31 ...]
  --vor-stimme  letzte Schranke vor der Stimme: Produktionssperre, offene Fakten, offenes Gegenlesen, fehlende oder veraltete Freigabe
                sind dann FAIL. tts.py ruft dieselbe Prüfung (datei_pruefen) selbst auf, auch bei direktem Aufruf
  --at          Zeile, die zu diesen Sekunden gesprochen wird (voice/lines.json), um Abspringer im Video zuzuordnen
Ende: 0 = kein FAIL, 1 = FAIL. WARN und REVIEW ändern den Rückgabewert nie.

Liest projects/<name>/SCRIPT.md. „Vorlage: 2“ im Kopf (projects/_template) schaltet die Prüfung von Thema, Erzählweg, Einstiegen,
Fakten, Szenen, Welt und Gegenlesen ein; ältere Skripte ohne diese Zeile werden nur geprüft, soweit ihre Form es hergibt.
Freigabe, nur nach Armans Ja zu genau diesem Text: „Freigabe: Arman, JJJJ-MM-TT“ und „Freigabe-Text: <Fingerabdruck>“, bei alten
Projekten in projects/<name>/FREIGABE.txt, damit ihr Skript unverändert bleibt.
Handbuch: docs/SKRIPT_HANDBUCH.md. Vergleich mit früheren Skripten: projects/*/SCRIPT.md, ohne Netz und ohne Sprachmodell.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import statistics
import sys
import unicodedata
from datetime import date
from pathlib import Path

import aufnahme
import sprachplan
from sprechtext import pronunciation, sprechfassung

ROOT = Path(__file__).resolve().parents[1]
# Skripte von vor „Vorlage: 2“. Abgeschlossene Liste: Alles andere ohne Kennzeichnung ist ein Fehler, kein Altprojekt.
ALTBESTAND = frozenset("bats bibtest gertie gestank kprobe looktest millenium pigeon ratten rattenschwanz toast toastlang toastrick whale".split())
FAIL, WARN, REVIEW, INFO = "FAIL", "WARN", "REVIEW", "INFO"
TEMPO = {"de": (3.3, 3.9), "en": (3.5, 4.1)}  # Wörter/s: Deutsch gerechnet für Stimme F (230 je Minute, abzüglich geplanter Pausen), noch an keinem ganzen Clip gemessen
DAUER = {"short": (51, 70), "long": (360, 720)}  # Sekunden, PRODUCTION_STANDARD 6; eine Zeile „Länge: 30-45 s“ im Skript geht vor
WAHRHEIT = ("wahr", "erklärt", "hypothetisch", "fiktional")
ARTEN = ("tatsache", "zahl", "zitat", "umstritten", "vereinfacht", "hypothetisch", "spielszene", "gag")
BELEGT = ("tatsache", "zahl", "zitat", "umstritten", "vereinfacht")  # diese Arten brauchen eine Quelle
BILD_TON = ("demonstriert", "ergänzt", "kontrast", "trägt allein", "zusatzwitz")
FELDER = {
    "Thema": ("Frage", "Interesse", "Überraschung", "Sichtbare Handlung", "Nähe zu früheren Clips", "Entscheidung"),
    "Erzählweg": ("Form", "Warum hier", "Verworfen"),
    "Welt": ("Figuren", "Gegenstände", "Orte und Zeit", "Maßstab und Regeln"),
}
SZENE = ("Funktion", "Handlung", "Wer", "Vorher", "Nachher", "Blick", "Bild zum Ton", "Anschluss", "Frage")
FRAGEN = {
    "Hook": "Versteht man sofort, worum es geht, und will man die Antwort?",
    "Spannung": "Welche Frage ist gerade offen, und wo steht der Text still?",
    "Verständlichkeit": "Kann jemand die Geschichte nach einmal Hören nacherzählen?",
    "Humor": "Sitzt der Witz in Lage oder Bild, oder wird er erklärt? Braucht die Stelle überhaupt einen?",
    "Originalität": "Klingt das nach diesem Thema oder nach dem letzten Clip?",
    "Bild": "Was passiert in jeder Szene? Versteht man den Kern ohne Ton?",
    "Fakten": "Trägt die Quelle genau diesen Satz? Ist Erfundenes als Spielszene erkennbar?",
}
AEHNLICH = 0.25  # gemeinsame Inhaltswörter: vorhandene Fassungen derselben Geschichte 0,28-0,80, verschiedene Geschichten höchstens 0,21
KI_START = re.compile(r"^(in einer welt|wusstest du|hast du dich (schon|jemals)|tauchen wir|begleite uns|in diesem video|willkommen|heute (geht|schauen|zeig)"
                      r"|es war einmal|did you know|have you ever wondered|in this video|once upon)", re.I)
SUPERLATIV = re.compile(r"\b(unglaublich\w*|unfassbar\w*|krass\w*|gigantisch\w*|spektakulär\w*|absolut\w*|legendär\w*|atemberaubend\w*|regelrecht\w*|insane|crazy|unbelievable)\b", re.I)
WERBUNG = re.compile(r"\b(abonnier\w*|folg(e|t) (mir|uns)|lass(t)? (ein )?like|glocke aktivier\w*|subscribe)\b", re.I)
ZITAT = re.compile(r'"[^"]+"|“[^”]+”|„[^“”"]+[“”"]')
ZAHL = re.compile(r"\b\d[\d.,]*|\b(?!jahrhundert|jahrtausend|millionenstadt)\w*(?:hundert|tausend|millionen|million|zigmal|zwanzig|dreißig|vierzig|fünfzig|sechzig|siebzig|achtzig|neunzig)\w*|\b\w*(?:hundred|thousand|million)\b", re.I)
PLATZHALTER = re.compile(r"\[(?![ xX]\])[^\]\n]+\](?!\()")
STARR = re.compile(r"^(?:(?:ein|eine|der|die|das|zwei|drei|mehrere)\s+)?(?:\S+\s+){0,3}?(steht|stehen|sitzt|sitzen|liegt|liegen|ist zu sehen|sind zu sehen|befindet sich|zu sehen)\b", re.I)
BEWEGT = re.compile(r",|\bund\b|\bbis\b|\bwährend\b|\bdann\b", re.I)


# ---------- Lesen ----------

def voice_body(text: str) -> str:
    return text.split("## Voice-over", 1)[1] if "## Voice-over" in text else ""


def voice_lines(text: str) -> list[str]:
    """genau die Zeilen, die tts.py spricht"""
    return [line.strip() for line in voice_body(text).splitlines() if line.strip() and not line.startswith("#")]


def section(text: str, name: str) -> str:
    m = re.search(rf"^## {name}[^\n]*\n(.*?)(?=^## |\Z)", text, re.M | re.S)
    return m.group(1) if m else ""


def kopf(text: str, name: str) -> str:
    m = re.search(rf"^{name}:[ \t]*(.*)$", text.split("\n## ", 1)[0], re.M)
    return m.group(1).strip() if m else ""


def felder(block: str) -> dict[str, str]:
    return {m[0].strip(): m[1].strip() for m in re.findall(r"^- ([^:\n]+):[ \t]*(.*)$", block, re.M)}


def is_long(text: str) -> bool:
    return bool(re.search(r"long video|langes video|langvideo", kopf(text, "Format"), re.I))


def sprachwahl(text: str) -> tuple[str | None, str]:
    """(Sprache, Fehler) aus der Kopfzeile „Format:“. Es wird nie geraten: ohne eindeutige Angabe keine Stimme (Q-01)."""
    f, body = kopf(text, "Format"), f" {' '.join(voice_lines(text)).lower()} "
    de, en = bool(re.search(r"\b(German|Deutsch)\b", f, re.I)), bool(re.search(r"\b(English|Englisch)\b", f, re.I))
    if de == en:
        return None, "Zeile „Format:“ nennt " + ("Deutsch und Englisch, es darf nur eine Sprache sein" if de else "keine Sprache, erwartet „Deutsch“ (oder ausdrücklich „Englisch“)")
    zaehl = {s: len(re.findall(rf"(?<= )(?:{w})(?= )", body)) for s, w in (("de", "der|die|das|und|ist|nicht|ein|eine|sie|er"), ("en", "the|and|is|of|to|was|it|they|he|you"))}
    s, a = ("de", "en") if de else ("en", "de")
    if zaehl[a] >= 3 and zaehl[a] > 3 * zaehl[s]:
        return None, f"Zeile „Format:“ sagt {'Deutsch' if de else 'Englisch'}, der Sprechertext sieht nach {'Englisch' if de else 'Deutsch'} aus"
    return s, ""


def language(text: str) -> str:
    """nur zum Auswerten alter Skripte; ob gesprochen werden darf, entscheidet sprachwahl()"""
    return "de" if re.search(r"German|Deutsch", kopf(text, "Format")) else "en"


def saetze(lines: list[str]) -> list[str]:
    return [s for line in lines for s in re.split(r"(?<=[.?!])\s+(?=[A-ZÄÖÜ\"“„])", line) if s]


def nummern(s: str, n: int) -> list[int] | None:
    """„1-3, 5“ -> [1, 2, 3, 5]; None = unlesbar oder Zeile gibt es nicht"""
    out: list[int] = []
    for teil in filter(None, re.split(r"[,\s]+", re.sub(r"\s*[-–]\s*", "-", s.strip()))):
        m = re.fullmatch(r"(\d+)(?:-(\d+))?", teil)
        if not m:
            return None
        a, b = int(m[1]), int(m[2] or m[1])
        if not 1 <= a <= b <= n:
            return None
        out += range(a, b + 1)
    return out or None


def leer(wert: str) -> bool:
    return not wert or bool(PLATZHALTER.search(wert))


def kurz(s: str, n: int = 70) -> str:
    return s if len(s) <= n else s[: n - 1] + "…"


def zahl(x: float) -> str:
    return f"{x:.1f}".replace(".", ",")


Befund = tuple[str, str, str]  # Stufe, Bereich, Meldung


# ---------- FAIL: Technik und Aufbau ----------

def laenge(text: str, lines: list[str], dauer: float | None) -> list[Befund]:
    lo, hi = DAUER["long" if is_long(text) else "short"]
    eigen = kopf(text, "Länge")
    if eigen:
        m = re.fullmatch(r"(\d+)\s*[-–]\s*(\d+)\s*(s|min)\b.*", eigen)
        if not m or int(m[1]) >= int(m[2]):
            return [(FAIL, "Länge", f"Zeile „Länge: {eigen}“ nicht lesbar, erwartet zum Beispiel „Länge: 30-45 s“")]
        f = 60 if m[3] == "min" else 1
        lo, hi = int(m[1]) * f, int(m[2]) * f
    n = sum(len(l.split()) for l in lines)
    if dauer:
        return [(INFO if lo <= dauer <= hi else FAIL, "Länge", f"{n} Wörter, gesprochen {zahl(dauer)} s, Format {lo}-{hi} s")]
    langsam, schnell = TEMPO[language(text)]
    a, b = n / schnell, n / langsam
    info = f"{n} Wörter = etwa {a:.0f}-{b:.0f} s je nach Sprechtempo, Format {lo}-{hi} s"
    if b < lo or a > hi:
        return [(FAIL, "Länge", info + ": passt bei keinem gemessenen Tempo")]
    return [(WARN if a < lo or b > hi else INFO, "Länge", info + (": je nach Tempo zu kurz" if a < lo else ": je nach Tempo zu lang" if b > hi else ""))]


def fakten_alt(text: str, streng: bool) -> list[Befund]:
    f = section(text, "Facts")
    if "http" not in f and not re.search(r"Quelle|Source", f):
        return [(FAIL, "Fakten", "keine Quelle unter „## Facts“")]
    if not re.search(r"- \[x\].*(primary|Hauptquelle)", f, re.I):
        return [(FAIL if streng else REVIEW, "Fakten", "Hauptquelle nicht als geprüft abgehakt")]
    return []


def fakten(text: str, lines: list[str], streng: bool) -> list[Befund]:
    out: list[Befund] = []
    art_des_clips = kopf(text, "Wahrheit").lower()
    if art_des_clips not in WAHRHEIT:
        out.append((FAIL, "Fakten", f"Kopfzeile „Wahrheit:“ muss eins davon sein: {', '.join(WAHRHEIT)}"))
    zeilen = [[c.strip() for c in z.strip()[1:-1].split("|")] for z in section(text, "Fakten").splitlines() if z.strip().startswith("|")][2:]
    gedeckt: dict[int, set[str]] = {}
    haupt = False
    for z in zeilen:
        if len(z) != 6:
            out.append((FAIL, "Fakten", f"Tabellenzeile hat {len(z)} statt 6 Spalten: {kurz(' | '.join(z))}"))
            continue
        nr, aussage, art, quelle, typ, ok = z
        name = f"„{kurz(aussage, 40)}“"
        if leer(aussage):
            out.append((FAIL, "Fakten", "Tabellenzeile ohne Aussage oder mit Platzhalter"))
            continue
        if art.lower() not in ARTEN:
            out.append((FAIL, "Fakten", f"{name}: Art „{art}“ unbekannt ({', '.join(ARTEN)})"))
            continue
        ref = [] if nr in ("", "-", "–") else nummern(nr, len(lines))
        if ref is None:
            out.append((FAIL, "Fakten", f"{name}: Zeile „{nr}“ gibt es im Voice-over nicht"))
        for i in ref or []:
            gedeckt.setdefault(i, set()).add(art.lower())
        if art.lower() in BELEGT:
            if leer(quelle) or quelle in ("-", "–"):
                out.append((FAIL, "Fakten", f"{name}: {art} ohne Quelle"))
            if typ.lower() not in ("hauptquelle", "nebenquelle"):
                out.append((FAIL, "Fakten", f"{name}: Typ muss Hauptquelle oder Nebenquelle sein"))
            elif ok.lower() == "ja":
                haupt |= typ.lower() == "hauptquelle"
            else:
                out.append((FAIL if streng else REVIEW, "Fakten", f"{name}: noch nicht an der Quelle geprüft"))
        if art.lower() == "umstritten":
            out.append((REVIEW, "Fakten", f"{name}: hört man im Text, dass das umstritten ist?"))
    if art_des_clips in ("wahr", "erklärt", "hypothetisch") and not haupt:
        out.append((FAIL if streng or not zeilen else REVIEW, "Fakten", "noch keine geprüfte Hauptquelle"))
    for i, line in enumerate(lines, 1):
        rede = [q for q in ZITAT.findall(line) if len(q.split()) >= 3 or q[-2] in ".!?"]
        if rede and not gedeckt.get(i, set()) & {"zitat", "spielszene", "gag"}:
            out.append((FAIL if streng else WARN, "Fakten", f"Zeile {i}: {kurz(rede[0], 40)} ist weder als Zitat noch als Spielszene eingetragen"))
        if art_des_clips != "fiktional" and ZAHL.search(ZITAT.sub("", line)) and not gedeckt.get(i):
            out.append((WARN, "Fakten", f"Zeile {i}: Zahl ohne Eintrag in der Faktentabelle ({ZAHL.search(line).group(0)})"))
    return out


def einstiege(text: str) -> list[Befund]:
    block = section(text, "Einstiege")
    alle = re.findall(r"^- ([A-Z]) \(([^)\n]*)\):[ \t]*(.*)$", block, re.M)
    gut = [(a, m, s) for a, m, s in alle if not leer(m) and not leer(s)]
    out: list[Befund] = []
    if len(gut) < 3:
        out.append((FAIL, "Einstiege", f"{len(gut)} von 3 Einstiegen ausgefüllt („- A (Mechanismus): Text“)"))
    elif len({m.strip().lower() for _, m, _ in gut}) < len(gut):
        out.append((WARN, "Einstiege", "zwei Einstiege nutzen denselben Mechanismus, ein Vergleich lohnt so kaum"))
    wahl = felder(block).get("Gewählt", "")
    if leer(wahl) or wahl[0] not in [a for a, _, _ in gut] or len(wahl.split()) < 4:
        out.append((FAIL, "Einstiege", "„- Gewählt:“ braucht Buchstaben und Grund, zum Beispiel „B, weil man die Folge sofort sieht“"))
    return out


def szenen(text: str, lines: list[str]) -> list[Befund]:
    out: list[Befund] = []
    teile = re.split(r"^### ", section(text, "Szenen"), flags=re.M)[1:]
    if not teile:
        return [(FAIL, "Szenen", "keine Szene unter „## Szenen“")]
    gedeckt: set[int] = set()
    arten = []
    for i, t in enumerate(teile, 1):
        titel, name = t.splitlines()[0], f"Szene {i}"
        m = re.search(r"Zeilen?\s+([\d,\s–-]+)", titel)
        ref = nummern(m[1], len(lines)) if m else None
        if ref:
            gedeckt |= set(ref)
        elif "ohne Text" not in titel:
            out.append((FAIL, "Szenen", f"{name}: Überschrift braucht vorhandene Zeilen („### Szene {i} · Zeile 1-2“) oder „ohne Text“"))
        f = felder(t)
        fehlt = [k for k in SZENE if leer(f.get(k, ""))]
        if fehlt:
            out.append((FAIL, "Szenen", f"{name}: leer oder Platzhalter: {', '.join(fehlt)}"))
            continue
        art = f["Bild zum Ton"].lower()
        if not art.startswith(BILD_TON):
            out.append((FAIL, "Szenen", f"{name}: „Bild zum Ton“ muss mit einem davon beginnen: {', '.join(BILD_TON)}"))
        arten.append(art)
        if f["Vorher"].lower() == f["Nachher"].lower():
            out.append((WARN, "Szenen", f"{name}: Vorher und Nachher sind gleich, es verändert sich nichts"))
        if STARR.search(f["Handlung"]) and not BEWEGT.search(f["Handlung"]):
            out.append((WARN, "Szenen", f"{name}: „{kurz(f['Handlung'], 45)}“ beschreibt einen Zustand. Was passiert?"))
    offen = [str(i) for i in range(1, len(lines) + 1) if i not in gedeckt]
    if offen:
        out.append((FAIL, "Szenen", f"Voice-over-Zeilen ohne Szene: {', '.join(offen)}"))
    if len(arten) >= 5 and all(a.startswith("demonstriert") for a in arten):
        out.append((WARN, "Szenen", "jedes Bild zeigt nur, was gesagt wird. Wo erzählt das Bild etwas Eigenes?"))
    return out


def aufbau(text: str, streng: bool) -> list[Befund]:
    """Teile, die nur die aktuelle Vorlage hat"""
    out: list[Befund] = []
    for name, keys in FELDER.items():
        f = felder(section(text, name))
        fehlt = [k for k in keys if leer(f.get(k, ""))]
        if fehlt:
            out.append((FAIL, name, f"leer oder Platzhalter: {', '.join(fehlt)}"))
    out += einstiege(text)
    g = felder(section(text, "Gegenlesen"))
    offen = [k for k in FRAGEN if leer(g.get(k, ""))]
    if streng and offen:
        out.append((FAIL, "Gegenlesen", f"noch offen: {', '.join(offen)}"))
    return out


def heute() -> date:
    return date.today()


def vergangen(tag: str) -> bool:
    """JJJJ-MM-TT, das es im Kalender gibt und das nicht in der Zukunft liegt"""
    try:
        return bool(re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", tag)) and date.fromisoformat(tag) <= heute()
    except ValueError:
        return False


def fingerabdruck(lines: list[str], say: dict[str, str] | None = None, sprache: str = "de") -> str:
    """Kennung von Text, Sprache und Sprechfassung. Jedes geänderte Wort oder Satzzeichen und jede Aussprache, die im Text
    vorkommt, ändert sie. Neue Zeilenumbrüche und unbenutzte Aussprache-Einträge nicht."""
    teile = [sprache] + [" ".join(" ".join(x).split()) for x in (lines, [sprechfassung(l, say or {}, sprache) for l in lines])]
    return hashlib.sha256(unicodedata.normalize("NFC", "\n".join(teile)).encode()).hexdigest()[:12]


def freigabe(text: str, zusatz: str, lines: list[str], streng: bool) -> list[Befund]:
    """zusatz = Inhalt von FREIGABE.txt. Es zählt genau eine Freigabe, egal in welcher der beiden Dateien."""
    quelle = text.split("## Voice-over", 1)[0] + "\n" + zusatz
    zeile, bindung = (re.findall(rf"^(?:[^\w\n]|_)*{n}(?:[^\w\n]|_)*:.*$", quelle, re.M | re.I) for n in ("Freigabe", "Freigabe-Text"))
    soll = fingerabdruck(lines, pronunciation(text), language(text))
    m = re.fullmatch(r"Freigabe: Arman, ([0-9]{4}-[0-9]{2}-[0-9]{2})", zeile[0].strip()) if len(zeile) == 1 else None
    if not zeile or [z.strip() for z in zeile] == ["Freigabe: offen"]:
        return [(FAIL if streng else INFO, "Freigabe", f"noch offen, Fingerabdruck dieses Textes: {soll}")]
    if len(zeile) > 1 or len(bindung) > 1:
        fehler = "mehrere Freigabe-Zeilen, es darf nur eine geben"
    elif not m:
        fehler = f"„{kurz(zeile[0].strip(), 50)}“ ist keine Freigabe, erwartet genau „Freigabe: Arman, JJJJ-MM-TT“"
    elif not vergangen(m[1]):
        fehler = f"Datum {m[1]} gibt es nicht oder liegt in der Zukunft"
    elif not bindung:
        fehler = "Zeile „Freigabe-Text:“ fehlt, die Freigabe gehört zu keinem bestimmten Text"
    elif bindung[0].strip() != f"Freigabe-Text: {soll}":
        fehler = f"Sprechertext oder Aussprache passt nicht zur Freigabe vom {m[1]}, Arman muss ihn neu freigeben (jetzt {soll})"
    else:
        return []
    return [(FAIL if streng else WARN, "Freigabe", fehler)]


def sperre() -> list[Befund]:
    """Produktionssperre, nur aus PRODUCTION_STANDARD Abschnitt 0. Offen ist sie allein, wenn dort genau eine Statuszeile steht und
    sie vollständig „**Status: AUFGEHOBEN (JJJJ-MM-TT)**“ lautet. Alles andere zählt als gesperrt. Aufheben darf nur Arman."""
    try:
        text = (ROOT / "docs/PRODUCTION_STANDARD.md").read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        text = ""
    teile = re.findall(r"^## 0\..*\n((?:(?!## ).*\n?)*)", text, re.M)
    status = re.findall(r"^.*\bstatus\W*:.*$", teile[0], re.M | re.I) if len(teile) == 1 else []
    m = re.fullmatch(r"\*\*Status: AUFGEHOBEN \((.{10})\)\*\*", status[0].rstrip()) if len(status) == 1 else None
    if m and vergangen(m[1]) and not re.search(r"widerruf|<!--|```|~~", teile[0], re.I):
        return []
    return [(FAIL, "Produktionssperre", "aktiv, keine neue Sprachaufnahme (docs/PRODUCTION_STANDARD.md Abschnitt 0)")]


# ---------- WARN: Auffälligkeiten im Text ----------

def sprache(lines: list[str]) -> list[Befund]:
    s, out = saetze(lines), []
    w = [len(x.split()) for x in s]
    if KI_START.match(s[0]):
        out.append((WARN, "Sprache", f"Einstieg klingt nach Baukasten: {kurz(s[0], 50)}"))
    for x, n in zip(s, w):
        if n > 25:
            out.append((WARN, "Sprache", f"{n} Wörter, bitte laut lesen: {kurz(x, 50)}"))
        if len(ZAHL.findall(x)) >= 2:
            out.append((WARN, "Dichte", f"mehrere Zahlen in einem Satz: {kurz(x)}"))
    if len(w) >= 8 and statistics.pstdev(w) < 2.5:
        out.append((WARN, "Rhythmus", f"fast alle Sätze gleich lang ({min(w)}-{max(w)} Wörter, Streuung {zahl(statistics.pstdev(w))})"))
    anf = [re.sub(r"\W", "", x.split()[0]).lower() for x in s]
    for a in sorted(set(anf)):
        if anf.count(a) >= 4 and anf.count(a) / len(s) > 0.2:
            out.append((WARN, "Rhythmus", f"{anf.count(a)} von {len(s)} Sätzen beginnen mit „{a}“"))
    if sum(x.endswith("?") for x in s) > max(3, len(s) // 8):
        out.append((WARN, "Sprache", f"{sum(x.endswith('?') for x in s)} Fragen im Text, jede beantwortet?"))
    stark = [m.group(0) for x in s for m in SUPERLATIV.finditer(x)]
    if len(stark) >= 2:
        out.append((WARN, "Sprache", f"Verstärker statt Beobachtung: {', '.join(stark)}"))
    if any(WERBUNG.search(x) for x in s):
        out.append((WARN, "Sprache", "Aufruf zum Folgen oder Abonnieren im Text"))
    return out


def absaetze(text: str) -> list[Befund]:
    if not is_long(text):
        return []
    p = [len(x.split()) for x in re.split(r"\n\s*\n", voice_body(text)) if x.strip() and not x.strip().startswith("#")]
    return [(WARN, "Absätze", f"{sum(n > 25 for n in p)} von {len(p)} Absätzen über 25 Wörter (heute wird jeder Absatz eine Einstellung)")] if any(n > 25 for n in p) else []


def woerter(s: str) -> list[str]:
    return re.findall(r"[a-zäöüß0-9]+", s.lower())


def inhalt(lines: list[str]) -> set[str]:
    return {w[:7] for w in woerter(" ".join(lines)) if len(w) >= 5}


def anfang(satz: str) -> str:
    """Einstiegsformel eines Satzes: bis zum ersten Satzzeichen, höchstens drei Wörter („moment“, „die sache ist“, „kennst du das“)"""
    kopfteil = re.split(r"[,:?!.–]", satz, maxsplit=1)[0].split()
    return " ".join(woerter(" ".join(kopfteil[:3])))


def vergleich(lines: list[str], andere: dict[str, list[str]]) -> list[Befund]:
    """Formeln, Reihenfolge und Inhalt gegen frühere Skripte. Fassungen derselben Geschichte zählen nicht als Wiederholung."""
    ich, out, fremd = inhalt(lines), [], {}
    for name, l in andere.items():
        du = inhalt(l)
        if ich and du and len(ich & du) / min(len(ich), len(du)) >= AEHNLICH:
            out.append((WARN, "Wiederholung", f"ähnlicher Inhalt wie {name}: gleiche Geschichte oder neuer Blick?"))
        else:
            fremd[name] = l
    anfaenge = {n: [anfang(s) for s in saetze(l)] for n, l in fremd.items()}
    meine = []
    for s in saetze(lines):
        a = anfang(s)
        wo = [n for n, x in anfaenge.items() if a in x]
        if a and len(wo) >= 2 and (len(a.split()) > 1 or re.match(r"\w+[,:]", s)):
            meine.append(a)
            out.append((WARN, "Formel", f"„{kurz(s, 32)}“ beginnt wie in {', '.join(wo)}"))
    if len(meine) >= 3:
        for n, x in anfaenge.items():
            pos = [x.index(a) for a in meine if a in x]
            if len(pos) >= 3 and pos == sorted(pos):
                out.append((WARN, "Bauplan", f"gleiche Formeln in gleicher Reihenfolge wie {n}"))
    satzweise = {" ".join(woerter(s)): n for n, l in fremd.items() for s in saetze(l) if len(s.split()) >= 4}
    out += [(WARN, "Wiederholung", f"Satz steht wörtlich in {satzweise[k]}: {kurz(s, 45)}") for s in saetze(lines) if (k := " ".join(woerter(s))) in satzweise]
    return out


# ---------- REVIEW und Gesamtlauf ----------

def gegenlesen(text: str, lines: list[str]) -> list[Befund]:
    g, s = felder(section(text, "Gegenlesen")), saetze(lines)
    zeig = {"Hook": f" Erster Satz: {kurz(s[0], 60)}", "Spannung": f" Letzter Satz: {kurz(s[-1], 60)}"}
    return [(REVIEW, k, (f"Notiz: {kurz(g[k], 90)}" if not leer(g.get(k, "")) else q + zeig.get(k, ""))) for k, q in FRAGEN.items()]


def pruefen(text: str, andere: dict[str, list[str]] | None = None, dauer: float | None = None, streng: bool = False,
            alt: bool = False, zusatz: str = "") -> list[Befund]:
    """alt: Projekt steht im ALTBESTAND"""
    lines = voice_lines(text)
    if not lines:
        return [(FAIL, "Voice-over", "keine Zeile unter „## Voice-over“")]
    out: list[Befund] = []
    fremd = re.search(r"^(## .*|[|].*|[-*] .*|```.*|<!--.*)$", voice_body(text), re.M)
    if fremd:
        out.append((FAIL, "Voice-over", f"muss der letzte Abschnitt sein und nur Sprechtext enthalten, tts.py spricht alles bis zum Dateiende: {kurz(fremd[0], 50)}"))
    out += [(FAIL, "Platzhalter", f"im Voice-over: {kurz(l)}") for l in lines if "[" in l][:3]
    out += laenge(text, lines, dauer)
    if leer(felder_posting(text)):
        out.append((FAIL, "Posting", "„Title:“ fehlt oder ist Platzhalter"))
    vorlage = kopf(text, "Vorlage")
    if vorlage == "2":
        out += aufbau(text, streng) + fakten(text, lines, streng) + szenen(text, lines)
    elif vorlage:
        out.append((FAIL, "Vorlage", f"„Vorlage: {vorlage}“ unbekannt, aktuell ist 2"))
    elif not alt:
        out.append((FAIL, "Vorlage", "Kopfzeile „Vorlage: 2“ fehlt, sonst bliebe das meiste ungeprüft"))
    else:
        out.append((INFO, "Vorlage", "älteres Skript: Thema, Erzählweg, Einstiege und Szenen NICHT GEPRÜFT"))
        out += fakten_alt(text, streng)
    wahl, fehler = sprachwahl(text)
    if fehler and (streng or vorlage == "2"):
        out.append((FAIL, "Format", fehler))
    elif wahl == "en" and vorlage == "2":
        out.append((REVIEW, "Format", "englische Produktion mit der fremden Kokoro-Stimme, nicht mit Stimme F. Ist das gewollt?"))
    plan, planfehler, planwarn = sprachplan.lesen(text, lines)
    out += [(FAIL, "Sprachregie", x) for x in planfehler] + [(WARN, "Sprachregie", x) for x in planwarn]
    if vorlage == "2" and wahl == "de" and len(lines) > 2 and not planfehler and all(len(g["zeilen"]) == 1 for g in plan):
        out.append((WARN, "Sprachregie", "jede Zeile wird einzeln gesprochen. Dabei kann die Tonhöhe springen, besser 2 bis 4 Zeilen je Sprechgruppe (docs/STIMME.md 2)"))
    if any(len(g["zeilen"]) > 1 or g["hinweise"] or g["danach"] is not None for g in plan):
        out.append((INFO, "Sprachregie", f"{len(plan)} Sprechgruppen, {sum(g['danach'] is not None for g in plan)} geplante Pausen. Nur Hinweis, steuert die Stimme nicht: "
                    + (", ".join(sorted({k for g in plan for k in g["hinweise"]})) or "nichts eingetragen")))
    out += freigabe(text, zusatz, lines, streng)
    say = pronunciation(text)
    anders = [f"{a} = {b}" for a, b in say.items() if any(re.search(rf"\b{re.escape(a)}\b", l) for l in lines)] if language(text) == "de" else []
    if anders:
        out.append((REVIEW, "Aussprache", f"wird anders gesprochen als geschrieben, Teil der Freigabe: {'; '.join(anders)}"))
    out += sprache(lines) + absaetze(text) + vergleich(lines, andere or {}) + gegenlesen(text, lines)
    return out


def felder_posting(text: str) -> str:
    m = re.search(r"^Title:[ \t]*(\S.*)$", section(text, "Posting"), re.M)
    return m.group(1) if m else ""


def fruehere(projekt: Path, sprache_: str) -> dict[str, list[str]]:
    out = {}
    for p in sorted(projekt.resolve().parent.glob("*/SCRIPT.md")):
        if p.parent.name.startswith("_") or p.parent == projekt.resolve():
            continue
        t = p.read_text(encoding="utf-8", errors="replace")
        l = voice_lines(t)
        if l and language(t) == sprache_ and not any("[" in x for x in l):
            out[p.parent.name] = l
    return out


def gesprochen(projekt: Path, lines: list[str]) -> float | None:
    """Dauer der vorhandenen Aufnahme, aber nur wenn sie zu genau diesem Text gehört"""
    try:
        l = json.loads((projekt / "voice/lines.json").read_text(encoding="utf-8"))
        if aufnahme.siegel(projekt / "voice") not in ("", "ohne"):
            return None
        return l[-1]["end"] if [x["text"].strip() for x in l] == lines else None
    except (OSError, ValueError, KeyError, IndexError, TypeError):
        return None


def datei_pruefen(skript: Path, streng: bool = False, ziel: Path | None = None) -> tuple[list[Befund], str]:
    """Der eine Weg für Kommandozeile und tts.py. Gibt den geprüften Text mit zurück, damit niemand die Datei danach neu liest."""
    p = skript.resolve().parent
    try:
        text = skript.read_text(encoding="utf-8")
        zusatz = (p / "FREIGABE.txt").read_text(encoding="utf-8") if (p / "FREIGABE.txt").exists() else ""
    except (OSError, UnicodeDecodeError) as e:
        return [(FAIL, "Datei", f"{skript} nicht lesbar: {e}")], ""
    return (sprachtest(text, p, ziel) if streng else []) + pruefen(text, fruehere(p, language(text)), gesprochen(p, voice_lines(text)), streng, p.name in ALTBESTAND, zusatz), text


def ausnahme(name: str, text: str, standard: str) -> list[Befund]:
    """gilt in Abschnitt 0 genau eine Zeile „<name> erlaubt: <Fingerabdruck>, Arman, JJJJ-MM-TT“, und gehört sie zu diesem Text?"""
    abschnitt = "\n".join(re.findall(r"^## 0\..*\n((?:(?!## ).*\n?)*)", standard, re.M))
    zeilen = re.findall(rf"^{name} erlaubt:.*$", abschnitt, re.M)
    m = re.fullmatch(rf"{name} erlaubt: ([0-9a-f]{{12}}), Arman, (.{{10}})", zeilen[0].strip()) if len(zeilen) == 1 else None
    soll = fingerabdruck(voice_lines(text), pronunciation(text), language(text))
    if not m or not vergangen(m[2]) or re.search(r"widerruf|<!--|```|~~", abschnitt, re.I):
        return [(FAIL, "Produktionssperre", f"aktiv, keine gültige Ausnahme „{name}“ (docs/PRODUCTION_STANDARD.md Abschnitt 0)")]
    return [] if m[1] == soll else [(FAIL, name, f"erlaubt ist nur der Text {m[1]}, dieser ist {soll}")]


def sprachtest(text: str, projekt: Path, ziel: Path | None) -> list[Befund]:
    """Sperre, außer Arman hat genau diesen Text für einen Sprachtest erlaubt: nur nach <projekt>/voice und nur, solange dort nichts liegt"""
    zu = sperre()
    if not zu or ziel is None or ziel.resolve() != (projekt / "voice").resolve() or ziel.exists():
        return zu
    return ausnahme(f"Sprachtest {projekt.name}", text, (ROOT / "docs/PRODUCTION_STANDARD.md").read_text(encoding="utf-8")) and zu


def stimmproben_pruefen(skript: Path, ziel: Path, name: str = "Stimmproben", ordner: str = "out/stimmen") -> list[Befund]:
    """Einmalige Ausnahme für die sechs entworfenen Stimmen (scripts/stimmprobe.py), nur in ihren Ordner und nur, solange dort nichts liegt"""
    out = ausnahme(name, skript.read_text(encoding="utf-8"), (ROOT / "docs/PRODUCTION_STANDARD.md").read_text(encoding="utf-8"))
    if ziel.resolve() != (ROOT / ordner).resolve():
        out.append((FAIL, name, f"Ziel muss {ROOT / ordner} sein"))
    elif ziel.exists():
        out.append((FAIL, name, f"{ziel} gibt es schon, der eine erlaubte Lauf ist verbraucht"))
    return out


def hoerprobe_pruefen(skript: Path, ziel: Path, variante: str, neu: bool) -> tuple[list[Befund], str]:
    """Einmalige Ausnahme von der Produktionssperre für den Hörvergleich, nur für tts.py --variante. Gilt allein, wenn in
    PRODUCTION_STANDARD Abschnitt 0 genau eine Zeile „Hörprobe erlaubt: <Fingerabdruck>, Arman, JJJJ-MM-TT“ steht, der Text dazu passt,
    das Ziel out/stimme/<Variante> ist und dort noch nichts liegt. neu = es würde gesprochen (kein --redo)."""
    try:
        text, standard = (p.read_text(encoding="utf-8") for p in (skript, ROOT / "docs/PRODUCTION_STANDARD.md"))
    except (OSError, UnicodeDecodeError) as e:
        return [(FAIL, "Datei", f"nicht lesbar: {e}")], ""
    ort, out = ROOT / "out/stimme" / variante, ausnahme("Hörprobe", text, standard)
    if ziel.resolve() != ort.resolve():
        out.append((FAIL, "Hörprobe", f"Ziel muss {ort} sein"))
    elif neu and (variante == "B" or ziel.exists()):
        out.append((FAIL, "Hörprobe", "B wird nur aus C abgeleitet (--redo), nie gesprochen" if variante == "B" else f"{ziel} gibt es schon, der eine erlaubte Lauf ist verbraucht"))
    elif not neu and variante != "B":
        out.append((FAIL, "Hörprobe", "--redo ist nur für B erlaubt"))
    return out, text


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project", type=Path)
    ap.add_argument("--vor-stimme", action="store_true")
    ap.add_argument("--at", type=float, nargs="+", help="Sekunden im fertigen Video")
    a = ap.parse_args()

    if a.at:
        lines = json.loads((a.project / "voice" / "lines.json").read_text(encoding="utf-8"))
        for t in a.at:
            # a line owns the time up to the start of the next one (same rule as src/lib/timing.ts); the last one ends with the clip
            hit = next((l for l, n in zip(lines, lines[1:] + [{"start": lines[-1]["end"] + 0.4}]) if l["start"] <= t < n["start"]), None)
            print(f"{t:6.1f} s  " + (f"line {hit['id']} ({hit['start']:.1f}-{hit['end']:.1f} s): {hit['text']}" if hit else "no line"))
        return

    funde, _ = datei_pruefen(a.project / "SCRIPT.md", a.vor_stimme)
    for stufe in (FAIL, WARN, INFO, REVIEW):
        for s, bereich, m in funde:
            if s == stufe:
                print(f"{s:<7} {bereich:<16} {m}")
    n = {s: sum(f[0] == s for f in funde) for s in (FAIL, WARN, REVIEW)}
    print(f"\n{n[FAIL]} FAIL, {n[WARN]} WARN, {n[REVIEW]} REVIEW. "
          + ("Erst die FAIL-Punkte beheben." if n[FAIL] else "Technisch brauchbar. Ob es gut ist, entscheiden die REVIEW-Fragen und Arman."))
    sys.exit(1 if n[FAIL] else 0)


if __name__ == "__main__":
    main()
