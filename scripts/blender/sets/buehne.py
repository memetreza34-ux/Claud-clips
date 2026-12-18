# Blender set: library place "buehne" (same layout and metres as src/sets/buehne.ts). Award stage in the house style:
# deep blue walls, red velvet curtains with folds and gold trim, warm wooden stage, a lectern with a gold plaque and a
# microphone, spotlights on the ceiling, rows of red seats. relight(light): warm | day | golden | night.
# The banner comes as a card from the export; part "planes/<i>" are the paper planes of effect "flieger".
import math

import bpy

from kit import S, T, ball, box, cyl, hexc, lamp, link, mat, part, pattern_mat, sun
from labor import beam, glow
import style

SY = 0.6


def build():
    M = {
        "floor": pattern_mat("bnfloor", "#4a3038", "#40282f", "noise", 4.0, 0.95),
        "stage": pattern_mat("bnstage", "#d8965a", "#b87a44", "grain", 4.0, 0.6),
        "wall": pattern_mat("bnwall", "#3d4275", "#383d6c", "noise", 2.5, 0.95),
        "curtain": pattern_mat("bncurtain", "#a8303c", "#8a2632", "grain", 1.5, 0.9),
        "gold": mat("bngold", "#ffc83a", 0.35, 0.6),
        "seat": mat("bnseat", "#7a2232", 0.85),
        "seatD": mat("bnseatD", "#5a1824", 0.85),
        "wood": pattern_mat("bnwood", "#9a6236", "#84522c", "grain", 5.0, 0.6),
        "ink": mat("bnink", "#2a2a34", 0.5),
        "white": mat("bnwhite", "#ffffff", 0.8),
        "steel": mat("bnsteel", "#c4d0d4", 0.25, 0.8),
        "ceil": mat("bnceil", "#2a3270", 0.95),
    }
    b = lambda m, lo, hi, bev=0.006: box(*lo, *hi, M[m] if isinstance(m, str) else m, bev)

    # ---------------- hall, stage, curtains ----------------
    b("floor", (-4, -0.05, -3), (4, 0, 3), 0)
    b("ceil", (-4, 4.0, -3), (4, 4.05, 3), 0)
    b("wall", (-4, 0, -3.05), (4, 4.0, -3), 0)
    for s in (-1, 1):
        box(s * 4, 0, -3, s * 4.05, 4.0, 3, M["wall"], 0)
    b("stage", (-3.6, 0, -3), (3.6, SY, -0.8), 0.01)
    b("gold", (-3.6, SY - 0.06, -0.81), (3.6, SY, -0.78), 0.004)
    for k in range(3):  # steps in the middle
        b("stage", (-0.6, 0.2 * k, -0.8 + 0.3 * (2 - k)), (0.6, 0.2 * (k + 1), -0.5 + 0.3 * (2 - k)), 0.008)
    for k in range(24):  # back curtain with folds
        x = -3.6 + k * 0.3
        beam((x, SY, -2.85 + 0.05 * (k % 2)), (x, 3.6, -2.85 + 0.05 * (k % 2)), 0.1, M["curtain"], 12)
    for s in (-1, 1):  # side curtains, gathered
        for k in range(5):
            x = s * (3.05 - k * 0.15)
            beam((x, SY, -0.95), (x - s * 0.1, 3.8, -0.95), 0.1, M["curtain"], 12)
        beam((s * 2.6, 1.6, -0.88), (s * 3.4, 1.6, -0.88), 0.03, M["gold"], 8)
    b("curtain", (-3.6, 3.3, -1.0), (3.6, 3.8, -0.9), 0.02)
    for k in range(25):
        ball(0.05, -3.6 + k * 0.3, 3.28, -0.88, M["gold"])

    # ---------------- lectern with plaque and microphone, trophy table ----------------
    b("wood", (0.65, SY, -1.9), (1.25, SY + 1.05, -1.5), 0.02)
    b("wood", (0.6, SY + 1.05, -1.95), (1.3, SY + 1.1, -1.45), 0.01)
    b("gold", (0.72, SY + 0.6, -1.5), (1.18, SY + 0.82, -1.48), 0.004)
    beam((0.95, SY + 1.1, -1.62), (0.95, SY + 1.4, -1.55), 0.012, M["ink"], 8)
    ball(0.04, 0.95, SY + 1.42, -1.54, M["ink"])
    b("white", (-1.0, SY, -2.3), (-0.4, SY + 0.75, -1.9), 0.01)
    cyl(0.08, 0.05, -0.7, SY + 0.75, -2.1, M["gold"], 16)
    cyl(0.03, 0.18, -0.7, SY + 0.8, -2.1, M["gold"], 12)
    cyl(0.12, 0.14, -0.7, SY + 0.98, -2.1, M["gold"], 16, 0.06)
    # paper planes already on the stage floor
    for x, z, r in ((-2.2, -1.3, 0.4), (1.9, -1.1, -0.8), (2.5, -2.2, 1.2)):
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.09, depth=0.3, location=T(x, SY + 0.02, z), rotation=(math.pi / 2, 0, r))
        o = link(bpy.context.object)
        o.scale = (1, 1, 0.25)
        o.data.materials.append(M["white"])

    # ---------------- seats ----------------
    for z in (0.4, 1.3, 2.2):
        x = -3.2
        while x < 3.2:
            if abs(x + 0.1) >= 0.4:
                b("seat", (x, 0.4, z), (x + 0.5, 0.5, z + 0.45), 0.03)
                b("seat", (x, 0.5, z + 0.36), (x + 0.5, 1.0, z + 0.48), 0.04)
                b("seatD", (x - 0.03, 0, z), (x + 0.02, 0.7, z + 0.45), 0.01)
            x += 0.62

    # ---------------- spotlights and the paper planes (part) ----------------
    beam((-3.5, 3.7, -0.4), (3.5, 3.7, -0.4), 0.04, M["ink"], 8)
    for x in (-2.2, -0.8, 0.6, 2.0):
        cyl(0.12, 0.25, x, 3.42, -0.4, M["ink"], 14, 0.1)
        ball(0.09, x, 3.42, -0.33, glow(f"spot{x}", "#fff0c8", 8.0))
    objs = []
    for i in range(5):
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.055, depth=0.19, location=T(0, 0, 0), rotation=(math.pi / 2, 0, 0))
        o = link(bpy.context.object)
        o.scale = (1, 1, 0.25)
        o.data.materials.append(M["white"])
        part(f"planes/{i}", [o])
    style.room_edges(h=4.0)

    # ---------------- light: warm stage spot, soft blue hall ----------------
    S["sun"] = sun((0.2, -0.8, 0.6), 2.0, "#fff0d8")
    S["spot"] = lamp(0.3, 3.3, 0.5, 900, "#ffe8c0", 0.4)
    fd = bpy.data.lights.new("fill", "AREA")
    fd.energy, fd.size = 220, 7
    fd.color = hexc("#e8eaff")[:3]
    fill = bpy.data.objects.new("fill", fd)
    fill.location = T(0.0, 3.0, 3.0)
    fill.rotation_euler = (T(0.0, 1.0, -1.5) - fill.location).to_track_quat("-Z", "Y").to_euler()
    S["world"].objects.link(fill)
    S["fill"] = fill
    style.finish(1.8, (0.9, 0.88, 0.95), 1.1, accents=("bngold",))


def relight(light):
    pass
