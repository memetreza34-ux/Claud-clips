"""Orchestral cartoon score with real instrument samples: writes a MIDI file from each shot's mood and renders it
with FluidSynth + the GeneralUser GS SoundFont (free for any use, see its LICENSE.txt). Used by mix_audio.py when
both are installed; otherwise mix_audio falls back to its synth score.

Install once:  brew install fluid-synth ; SoundFont at ~/claud-clips-work/assets/soundfonts/GeneralUser-GS.sf2
Style: pizzicato strings, bassoon, clarinet, xylophone, tuba, timpani (light "mischief" library music, F major).
"""
from __future__ import annotations
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

import numpy as np

SF2 = Path.home() / "claud-clips-work/assets/soundfonts/GeneralUser-GS.sf2"
BPM, PPQ = 112, 480
SCALE = [0, 2, 4, 5, 7, 9, 11]  # F major from F
F3 = 53

# chord roots as scale degrees (F=0, Gm=1, Am=2, Bb=3, C=4, Dm=5)
PROGS = [[0, 5, 1, 4], [0, 3, 4, 0], [5, 3, 0, 4], [3, 4, 2, 5]]
# motifs: (beat, length in beats, degree above the chord root)
MOTIFS = [
    [(0, .5, 4), (.5, .5, 2), (1, .5, 0), (1.5, .5, 2), (2, 1, 4), (3, .5, 5), (3.5, .5, 4)],
    [(0, .75, 0), (.75, .25, 1), (1, .5, 2), (1.5, .5, 4), (2, .5, 7), (2.5, .5, 4), (3, 1, 2)],
    [(0, .5, 7), (1, .5, 6), (1.5, .5, 4), (2, .5, 2), (3, .5, 0)],
    [(0, .25, 4), (.25, .25, 3), (.5, .5, 2), (1.5, .5, 4), (2, .25, 4), (2.25, .25, 3), (2.5, .5, 2), (3.5, .5, 7)],
]
# lead voices: (channel, GM program, octave offset from F3 in semitones)
LEADS = [(1, 70, 0), (2, 71, 12), (3, 13, 24), (4, 45, 12)]  # bassoon, clarinet, xylophone, pizzicato
CH_PIZZ, CH_TUBA, CH_TIMP, CH_BRASS, CH_TREM, CH_GLOCK, CH_DRUM = 5, 6, 7, 8, 10, 11, 9
PROGRAMS = {1: 70, 2: 71, 3: 13, 4: 45, CH_PIZZ: 45, CH_TUBA: 58, CH_TIMP: 47, CH_BRASS: 56, CH_TREM: 44, CH_GLOCK: 9}


def pitch(deg: int, base: int = F3) -> int:
    return base + SCALE[deg % 7] + 12 * (deg // 7)


def available() -> bool:
    return shutil.which("fluidsynth") is not None and SF2.exists()


def _vlq(n: int) -> bytes:
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.append(0x80 | (n & 0x7F))
        n >>= 7
    return bytes(reversed(out))


def write_midi(events: list[tuple[float, int, bytes]], path: Path, bpm: float = BPM, programs: dict[int, int] = PROGRAMS) -> None:
    """events: (time in beats, order, raw midi bytes) -> format-0 file"""
    tempo = int(60_000_000 / bpm)
    data = b"\x00\xff\x51\x03" + tempo.to_bytes(3, "big")
    for ch, prog in programs.items():
        data += b"\x00" + bytes([0xC0 | ch, prog]) + b"\x00" + bytes([0xB0 | ch, 91, 40])  # program, reverb
    last = 0
    for t, _o, ev in sorted(events, key=lambda e: (e[0], e[1])):
        tick = int(round(t * PPQ))
        data += _vlq(tick - last) + ev
        last = tick
    data += b"\x00\xff\x2f\x00"
    path.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, PPQ) + b"MTrk" + struct.pack(">I", len(data)) + data)


def score(moods: list[str], starts: list[float], end: float) -> list[tuple[float, int, bytes]]:
    ev: list[tuple[float, int, bytes]] = []
    beat_s = 60 / BPM

    def note(t, dur, ch, p, vel):
        ev.append((t, 1, bytes([0x90 | ch, p, vel])))
        ev.append((t + dur, 0, bytes([0x80 | ch, p, 0])))

    def mood_at(sec):
        i = max(0, int(np.searchsorted(starts, sec, side="right")) - 1)
        return moods[min(i, len(moods) - 1)]

    end_b = end / beat_s
    bar, t = 0, 0.0
    while t < end_b - 0.5:
        md = mood_at(t * beat_s)
        prog = PROGS[(bar // 4) % len(PROGS)]
        root = prog[bar % 4]
        chord = [pitch(root + k) for k in (0, 2, 4)]
        lead_ch, _p, oct_ = LEADS[(bar // 2) % len(LEADS)]
        motif = MOTIFS[(bar // 2 + bar // 8) % len(MOTIFS)]
        if md in ("silent",):
            pass
        elif md == "night":
            for p in chord:
                note(t, 3.9, CH_TREM, p, 40)
            note(t + 1, 0.5, CH_GLOCK, pitch(root + 4, 65 + 12), 50)
        elif md == "suspense":
            for b in (0, 2):
                note(t + b, 0.4, CH_PIZZ, pitch(root, 41), 72)
            for p in chord:
                note(t, 3.9, CH_TREM, p, 45)
            if bar % 2:
                note(t + 3, 0.25, CH_TIMP, pitch(root, 41), 60)
        elif md == "deadpan":
            note(t, 0.3, CH_PIZZ, pitch(root, 41), 70)
            note(t + 2.5, 0.3, 3, chord[2] + 24, 55)
        else:
            vel = {"hook": 78, "groove": 74, "escalate": 84, "action": 92}.get(md, 74)
            if md != "hook" or bar % 2:
                for b in (0, 2):  # oom-pah: tuba root / fifth
                    note(t + b, 0.45, CH_TUBA, pitch(root + (4 if b else 0), 29), vel)
            for b in (1, 3):
                for p in chord:
                    note(t + b, 0.3, CH_PIZZ, p, vel - 14)
            # lead line (every bar in groove/escalate/action, every second bar under the hook)
            if md != "hook" or bar % 2 == 0:
                ch = CH_GLOCK if md == "hook" else lead_ch
                base = (65 + 12) if md == "hook" else F3 + oct_
                for b, d, deg in motif:
                    note(t + b, d * 0.9, ch, pitch(root + deg, base), vel - 6)
            # light percussion
            for b in range(8):
                if md in ("groove", "escalate", "hook"):
                    if b % 2 == 0:
                        note(t + b / 2, 0.1, CH_DRUM, 42, 38 if md == "hook" else 46)
                if b in (2, 6):
                    note(t + b / 2, 0.1, CH_DRUM, 37 if md in ("groove", "hook") else 38, vel - 20)
            if md in ("escalate", "action"):
                for b in (1.5, 3.5):
                    for p in chord:
                        note(t + b, 0.2, CH_BRASS, p + 12, vel - 10)
                note(t, 0.5, CH_TIMP, pitch(root, 41), vel - 10)
            if md == "action":
                note(t, 0.2, CH_DRUM, 36, vel)
                note(t + 2, 0.2, CH_DRUM, 36, vel)
        bar += 1
        t += 4
    # ending: tutti F chord with timpani roll
    te = max(0.0, end_b - 1.0)
    for k in range(8):
        note(te + k * 0.125, 0.12, CH_TIMP, 41, 70 + 3 * k)
    for p in (41, 53, 57, 60, 65):
        note(te + 1, 2.5, CH_TUBA if p < 50 else CH_BRASS, p, 96)
    note(te + 1, 1.5, CH_GLOCK, 77, 90)
    return ev


def render(moods: list[str], starts: list[float], end: float, sr: int) -> np.ndarray:
    """stereo float array (2, n) at sr"""
    import soundfile as sf
    with tempfile.TemporaryDirectory() as d:
        mid, wav = Path(d) / "score.mid", Path(d) / "score.wav"
        write_midi(score(moods, list(starts), end), mid)
        subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.7", "-r", str(sr), "-F", str(wav), str(SF2), str(mid)],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(str(wav), always_2d=True)
    return x.T.astype(float)
