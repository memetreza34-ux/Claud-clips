"""Vom geschriebenen zum gesprochenen Text. Einzige Stelle dafür: script_check.py (Freigabe) und tts.py (Stimme) nutzen dieselbe Fassung."""
from __future__ import annotations

import re

ONES = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"]
TEENS = ["zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]


def de_two(n: int) -> str:
    if n < 10:
        return ONES[n] + ("s" if n == 1 else "")
    if n < 20:
        return TEENS[n - 10]
    o, t = n % 10, n // 10
    return (ONES[o] + "und" if o else "") + TENS[t]


def de_years(text: str) -> str:
    """1100-1999 as spoken years; espeak would read 1943 as 'eintausendneunhundert...'"""
    def year(m: re.Match) -> str:
        n = int(m.group(0))
        return de_two(n // 100) + "hundert" + (de_two(n % 100) if n % 100 else "")
    return re.sub(r"\b1[1-9]\d\d\b", year, text)


def pronunciation(script: str) -> dict[str, str]:
    """'## Pronunciation' lines like 'Lytle = Leitel': spoken spelling only, captions keep the script's spelling"""
    m = re.search(r"^## Pronunciation.*?$(.*?)(?=^## |\Z)", script, re.M | re.S)
    pairs = [line.lstrip("- ").split("=", 1) for line in (m.group(1) if m else "").splitlines() if "=" in line]
    return {a.strip(): b.strip() for a, b in pairs if a.strip()}


def respell(text: str, say: dict[str, str]) -> str:
    for word, spoken in say.items():
        text = re.sub(rf"\b{re.escape(word)}\b", lambda _: spoken, text)
    return text


def sprechfassung(line: str, say: dict[str, str], sprache: str) -> str:
    """genau das, was das Sprachmodell für diese Zeile bekommt"""
    return de_years(respell(line, say)) if sprache == "de" else line
