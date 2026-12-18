# Blender set: library place "labor" (same layout and metres as src/sets/labor.ts; wall colours are the ones the
# three.js render shows after its light and grade, not the raw ones, incl. the look probe dressing of
# 2026-12-09). build() fills the scene; relight(light) sets the window light per shot light (warm | golden | day | night).
# Boards (monitor, plan, sign) come as cards from the export; rig, piston and toast move as parts (kit.part).
import math

import bpy
from mathutils import Matrix, Vector

import style
from kit import S, T, ball, box, spin, cyl, hexc, lamp, link, mat, part, pattern_mat, sun


def beam(a, b, r, m, seg=10):
    va, vb = T(*a), T(*b)
    d = vb - va
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=d.length, location=(va + vb) / 2)
    o = bpy.context.object
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return link(o)


def toast():
    """slice of buttered toast around the origin (src/sets/labor.ts), also used by clip extras"""
    return [box(-0.07, -0.012, -0.075, 0.07, 0.012, 0.075, mat("crust", "#a8652e", 0.8), 0.004),
            box(-0.06, -0.0125, -0.065, 0.06, 0.0125, 0.065, mat("bread", "#e8b868", 0.85), 0),
            box(-0.045, 0.012, -0.05, 0.04, 0.02, 0.045, mat("butter", "#ffe36a", 0.4), 0.003)]


def glow(name, color, k):
    return mat(name, color, 0.9, 0.0, color, k)


def build():
    M = {
        "floor": pattern_mat("floor", "#aab6c4", "#9eaab8", "noise", 6.0, 0.9),  # 2026-12-13: cool grey-blue like the reference office floors (was beige, rendered orange)
        "low": mat("low", "#3d5a8a", 0.8),
        "wall": pattern_mat("wall", "#7cbcc2", "#72b2b8", "noise", 3.0, 0.92),
        "rail": mat("rail", "#2d4f52", 0.6),
        "ceil": mat("ceil", "#e8dcc8", 0.9),
        "ink": mat("steelDark", "#334458", 0.5, 0.3),
        "metal": mat("steel", "#889fa8", 0.4, 0.6),
        "chrome": mat("chrome", "#d1e5e6", 0.2, 1.0),
        "gold": mat("gold", "#e9ab4e", 0.35, 1.0),
        "teal": mat("teal", "#2fa0a8", 0.55),
        "orange": mat("orange", "#d76038", 0.5),
        "wood": pattern_mat("wood", "#bb8a52", "#9a6c3c", "grain", 4.0, 0.55),
        "darkWood": mat("darkWood", "#65473e", 0.6),
        "rubber": pattern_mat("rubber", "#7d8c92", "#93a3a8", "dots", 25.0, 0.9),
        "caution": pattern_mat("caution", "#efb643", "#29374b", "grain", 6.0, 0.7),
        "paper": mat("paper", "#f2ead6", 0.9),
        "glass": mat("glass", "#9cc8d8", 0.08),
    }
    b = lambda m, lo, hi, bev=0.006: box(*lo, *hi, M[m] if isinstance(m, str) else m, bev)

    # ---------------- room shell (x -4..4, z -3..3), two tall steel windows in the back wall ----------------
    box(-4, -0.05, -3, 4, 0, 3, M["floor"], 0)
    box(-4, 3.2, -3, 4, 3.25, 3, M["ceil"], 0)
    for sx in (-1, 1):
        box(sx * 4, 0, -3, sx * 4.05, 1.0, 3, M["low"], 0)
        box(sx * 4, 1.0, -3, sx * 4.05, 3.2, 3, M["wall"], 0)
    box(-4, 0, -3.05, 4, 1.0, -3, M["low"], 0)
    holes = [(-3.45, -1.60, 1.70, 2.80), (0.54, 2.64, 1.94, 2.80)]
    x = -4
    for x0, x1, y0, y1 in holes:
        box(x, 1.0, -3.05, x0, 3.2, -3, M["wall"], 0)
        box(x0, 1.0, -3.05, x1, y0, -3, M["wall"], 0)
        box(x0, y1, -3.05, x1, 3.2, -3, M["wall"], 0)
        x = x1
    box(x, 1.0, -3.05, 4, 3.2, -3, M["wall"], 0)
    sky = mat("sky", "#000000", 0.9, 0.0, "#86aed0", 0.45)  # like three.js: flat #86aed0 (0.45 ~ 2^-EXP, slight glow)
    box(-4, 1.0, -4.3, 4, 3.6, -4.2, sky, 0)["noink"] = 1
    for left, right, bottom in ((-3.45, -1.60, 1.70), (0.54, 2.64, 1.94)):
        b("chrome", (left - 0.05, bottom - 0.06, -3.03), (right + 0.05, bottom + 0.04, -2.91))
        b("chrome", (left - 0.05, 2.77, -3.02), (right + 0.05, 2.86, -2.92))
        for i in range(5):
            xx = left + i * (right - left) / 4
            b("metal", (xx - 0.027, bottom, -2.99), (xx + 0.027, 2.79, -2.93))
        b("chrome", (left, (bottom + 2.80) / 2, -2.98), (right, (bottom + 2.80) / 2 + 0.038, -2.93))
    for xx in (-3.53, -1.47, 0.45, 2.76):
        b("teal", (xx - 0.04, 0.03, -3.00), (xx + 0.04, 3.17, -2.89))
    b("teal", (-4, 2.91, -3.01), (4, 3.09, -2.87))
    b("metal", (-3.96, 0.03, -3.00), (3.96, 0.10, -2.90))
    b("teal", (-3.5, 2.98, -2.9), (-3.3, 3.18, 2.8))
    b("teal", (2.67, 2.98, -2.9), (2.86, 3.18, 2.8))

    # ---------------- pendant lamps: the warm light pools ----------------
    bulb = glow("bulb", "#ffd9a0", 14.0)
    for px, pz in ((-1.6, -0.54), (1.42, -1.12), (2.1, 0.72)):
        beam((px, 3.18, pz), (px, 2.78, pz), 0.012, M["ink"], 6)
        cyl(0.26, 0.14, px, 2.67, pz, M["teal"], 20, 0.105)
        ball(0.055, px, 2.64, pz, bulb)
        lamp(px, 2.58, pz, 450, "#ffe2bc", 0.15)

    # ---------------- steel test rig on rails ----------------
    b("ink", (-1.48, 0.05, -1.7), (1.32, 0.14, -0.30))
    for z in (-1.49, -0.50):
        b("metal", (-1.40, 0.12, z - 0.038), (1.22, 0.18, z + 0.038))
        beam((-1.34, 0.192, z), (1.20, 0.192, z), 0.024, M["chrome"])
    b("caution", (-1.38, 0.05, -0.33), (1.20, 0.115, -0.302), 0)
    b("ink", (-0.71, 0.115, -0.34), (0.75, 0.191, -0.29))
    part("rig", [b("ink", (-1.18, 0.18, -1.58), (1.0, 0.30, -0.39)),
                 b("rubber", (-1.15, 0.30, -1.56), (0.97, 0.325, -0.41), 0),
                 b("chrome", (-1.18, 0.264, -0.41), (1.0, 0.29, -0.385)),
                 b("orange", (-0.04, 0.132, -0.320), (0.04, 0.271, -0.272))])

    # ---------------- measuring console with monitor and sign ----------------
    b("ink", (-2.31, 0.05, -2.11), (-1.40, 0.84, -1.69))
    b("teal", (-2.39, 0.84, -2.12), (-1.34, 0.96, -1.59))
    b("metal", (-2.32, 0.96, -2.13), (-1.50, 1.54, -1.94))
    for i in range(5):
        xx = -2.24 + i * 0.123
        beam((xx, 0.959, -1.72), (xx, 0.986, -1.72), 0.026, M["orange"] if i == 3 else M["gold"])
    b("darkWood", (0.735, 1.045, -2.994), (2.45, 1.911, -2.95))
    b("ink", (-2.25, 1.02, -1.945), (-1.56, 1.48, -1.935))
    # buttered toast, built at the origin like the TS group: the export moves it (effects toast, toast_zeitlupe)
    part("toast", toast())

    # ---------------- workbench in two bays, machine cutaway ----------------
    for a, z in ((1.14, -2.37), (1.14, -0.14)):
        b("wood", (a, 0.83, z), (2.98, 0.91, z + 0.75))
        b("darkWood", (a, 0.79, z + 0.70), (2.98, 0.83, z + 0.75))
        for xx in (a + 0.10, 2.78):
            for dz in (z + 0.06, z + 0.61):
                b("teal", (xx, 0.025, dz), (xx + 0.07, 0.85, dz + 0.08))
    for xx in (1.56, 2.66):
        b("chrome", (xx - 0.065, 0.913, -1.98), (xx + 0.065, 1.085, -1.73))
        b("teal", (xx - 0.105, 0.914, -2.04), (xx + 0.105, 0.947, -1.69))
    for xx in (1.48, 2.65):
        b("teal", (xx - 0.10, 0.91, 0.04), (xx + 0.10, 1.06, 0.40))
        b("ink", (xx - 0.14, 0.91, 0.012), (xx + 0.14, 0.96, 0.43))
    beam((1.52, 1.135, 0.20), (2.10, 1.135, 0.20), 0.116, M["orange"], 20)
    part("piston", [beam((1.96, 1.135, 0.20), (2.62, 1.135, 0.20), 0.048, M["chrome"], 18),
                    beam((2.42, 1.135, 0.20), (2.56, 1.135, 0.20), 0.066, M["ink"], 12)])
    beam((2.55, 1.135, 0.20), (2.82, 1.135, 0.20), 0.078, M["ink"], 14)

    # ---------------- dressing: shelves, jars, books, papers, posters, rugs, boxes ----------------
    jarc = ["#a8c870", "#e0b060", "#c87060", "#6a9a7a", "#b28944"]
    bookc = ["#c0503a", "#3a6a9a", "#e0b060", "#4a8a5a", "#8a4a7a", "#d07a3a", "#2f4f6e"]

    def jar(x, y, z, s=1.0, hx="#a8c870"):
        cyl(0.05 * s, 0.12 * s, x, y, z, mat(f"jar{len(bpy.data.materials)}", hx, 0.15), 14)
        cyl(0.052 * s, 0.025 * s, x, y + 0.12 * s, z, M["metal"], 14)

    def bottle(x, y, z, i=0):
        m = mat(f"btl{len(bpy.data.materials)}", jarc[i % len(jarc)], 0.12)
        cyl(0.035, 0.14, x, y, z, m, 12)
        cyl(0.035, 0.08, x, y + 0.14, z, m, 12, 0.012)

    def shelf(x0, x1, y, z, fill):
        b("darkWood", (x0, y - 0.015, z), (x1, y + 0.015, z + 0.2))
        for xx in (x0 + 0.05, x1 - 0.05):
            b("darkWood", (xx - 0.015, y - 0.12, z), (xx + 0.015, y, z + 0.18))
        xx, i = x0 + 0.06, 0
        while xx < x1 - 0.06:
            if fill == "books":
                w, h = 0.035 + 0.02 * ((i * 7) % 3) / 2, 0.17 + 0.05 * ((i * 5) % 4) / 3
                box(xx, y + 0.015, z + 0.03, xx + w, y + 0.015 + h, z + 0.18, mat(f"bk{len(bpy.data.materials)}", bookc[i % 7], 0.8), 0.003)
                xx += w + 0.004
            else:
                (bottle if i % 2 else jar)(xx + 0.03, y + 0.015, z + 0.1, *((i,) if i % 2 else (0.9, jarc[i % 3])))
                xx += 0.13
            i += 1

    def books(x, y, z, n, seed):
        for i in range(n):
            spin(box(x - 0.11, y + i * 0.035, z - 0.08, x + 0.11, y + i * 0.035 + 0.032, z + 0.08, mat(f"bs{len(bpy.data.materials)}", bookc[(seed + i) % 7], 0.8), 0.003), 0.2 * math.sin(seed + i))

    def papers(x, y, z, n, spread, seed):
        for i in range(n):
            o = box(x - 0.1, y + i * 0.002, z - 0.14, x + 0.1, y + i * 0.002 + 0.002, z + 0.14, M["paper"], 0)
            # box() bakes world coordinates into the mesh (origin at 0): turn each sheet about its own centre
            c = T(x, y, z)
            off = Vector((spread * math.sin(seed + i * 2.3) * 0.5, spread * math.cos(seed + i * 1.7) * 0.5, 0))
            o.data.transform(Matrix.Translation(c + off) @ Matrix.Rotation(math.sin(seed * 3 + i) * 0.8, 4, "Z") @ Matrix.Translation(-c))

    def crate(x, y, z, w, h, d):
        box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, pattern_mat(f"crate{len(bpy.data.materials)}", "#9a6a3a", "#7a5028", "grain", 5.0), 0.01)

    def poster(x, y, z, w, h, hx, wall="back"):
        m = mat(f"po{len(bpy.data.materials)}", hx, 0.85)
        if wall == "left":
            box(-3.99, y - h / 2, z - w / 2, -3.98, y + h / 2, z + w / 2, m, 0)
        elif wall == "right":
            box(3.98, y - h / 2, z - w / 2, 3.99, y + h / 2, z + w / 2, m, 0)
        else:
            box(x - w / 2, y - h / 2, z - 0.01, x + w / 2, y + h / 2, z, m, 0)

    def rug(x, z, w, d, hx, hx2):
        box(x - w / 2, 0, z - d / 2, x + w / 2, 0.006, z + d / 2, mat(f"rg{len(bpy.data.materials)}", hx, 0.95), 0)
        box(x - w / 2 + 0.08, 0.006, z - d / 2 + 0.08, x + w / 2 - 0.08, 0.008, z + d / 2 - 0.08, mat(f"rg{len(bpy.data.materials)}", hx2, 0.95), 0)

    def mug(x, y, z, hx):
        cyl(0.04, 0.09, x, y, z, mat(f"mg{len(bpy.data.materials)}", hx, 0.4), 14)

    def clipboard(x, y, z):
        box(x - 0.1, y, z - 0.14, x + 0.1, y + 0.01, z + 0.14, M["darkWood"], 0)
        box(x - 0.085, y + 0.01, z - 0.12, x + 0.085, y + 0.012, z + 0.12, M["paper"], 0)

    def boxes(x, y, z, n, seed):
        h = y
        for i in range(n):
            w = 0.42 - 0.06 * i
            o = box(x - w / 2, h, z - w / 2, x + w / 2, h + 0.3 - 0.03 * i, z + w / 2, mat(f"cb{len(bpy.data.materials)}", "#b8925e", 0.9), 0.008)
            spin(o, 0.2 * math.sin(seed + i))
            h += 0.3 - 0.03 * i

    shelf(-3.74, -2.48, 1.16, -2.87, "jars")
    shelf(-0.88, 0.25, 1.76, -2.85, "books")
    shelf(-0.88, 0.25, 2.37, -2.85, "jars")
    crate(-3.04, 0, -2.30, 0.5, 0.38, 0.45)
    crate(3.35, 0, -1.80, 0.52, 0.49, 0.50)
    books(2.77, 0.91, -1.71, 3, 38)
    papers(1.25, 0.91, -2.19, 4, 0.28, 30)
    bottle(2.76, 0.91, -0.02, 1)
    jar(2.79, 0.91, 0.47, 0.7, "#b28944")
    jar(1.30, 0.91, -1.85, 0.8, "#6a9a7a")
    bottle(2.45, 0.91, -2.15, 2)
    beam((-3.77, 0.19, -2.70), (-1.95, 0.19, -2.70), 0.045, mat("pipe", "#9d6b43", 0.4, 0.8))
    beam((-3.77, 0.34, -2.72), (-1.95, 0.34, -2.72), 0.032, mat("pipe2", "#9d6b43", 0.4, 0.8))
    papers(-2.87, 0.012, -1.25, 5, 0.57, 14)
    rug(-1.75, -0.95, 1.9, 1.3, "#7a3640", "#d8bc90")  # 2026-12-13: calm warm rug (red/orange read as a toy-block floor)
    rug(2.0, 1.25, 1.6, 1.0, "#3a6aa0", "#e0a040")
    for z, y, w, h, hx in ((-2.3, 2.45, 0.5, 0.62, "#e8dcc0"), (-1.55, 2.5, 0.55, 0.7, "#c8d8b0"), (-0.75, 2.35, 0.6, 0.55, "#f0e6c8"), (-0.1, 1.75, 0.36, 0.44, "#e0603a")):
        poster(0, y, z, w, h, hx, "left")
    poster(-1.15, 1.85, -2.88, 0.4, 0.5, "#d8e4ee")
    poster(-3.2, 1.62, -2.88, 0.32, 0.38, "#f0e6c8")
    for z, y, w, h, hx in ((-1.2, 2.4, 0.5, 0.62, "#e8dcc0"), (0.0, 2.45, 0.55, 0.5, "#f0e6c8")):
        poster(0, y, z, w, h, hx, "right")
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.15, depth=0.03, location=T(-1.15, 2.6, -2.88), rotation=(math.pi / 2, 0, 0))
    link(bpy.context.object).data.materials.append(mat("clock", "#f4ead0", 0.6))
    mug(-1.47, 0.96, -1.72, "#c0503a")
    clipboard(-1.62, 0.96, -1.66)
    papers(-2.05, 0.965, -1.66, 3, 0.16, 21)
    # desk lamp on the crate: a real little light
    cyl(0.06, 0.02, -3.0, 0.38, -2.3, M["teal"], 14)
    beam((-3.0, 0.4, -2.3), (-2.92, 0.7, -2.25), 0.01, M["teal"], 6)
    cyl(0.07, 0.08, -2.9, 0.64, -2.24, M["teal"], 14, 0.03)
    lamp(-2.9, 0.62, -2.22, 30, "#ffcf8a", 0.03)
    books(-3.2, 0.38, -2.2, 3, 12)
    boxes(-3.55, 0, -0.9, 3, 4)
    boxes(3.45, 0, 0.9, 2, 8)
    cyl(0.17, 0.04, -2.75, 0.6, -0.55, mat("stool", "#8a5a34", 0.6), 18)
    for dx, dz in ((-0.1, -0.1), (0.1, -0.1), (-0.1, 0.1), (0.1, 0.1)):
        beam((-2.75 + dx, 0, -0.55 + dz), (-2.75 + dx * 0.6, 0.6, -0.55 + dz * 0.6), 0.015, mat("stool", "#8a5a34", 0.6), 6)
    cyl(0.14, 0.26, -3.6, 0, -1.6, M["metal"], 18, 0.17)
    mug(1.5, 0.91, -1.9, "#3a6a9a")
    clipboard(2.3, 0.91, 0.55)
    papers(1.9, 0.912, 0.62, 3, 0.3, 33)
    # foreground cart with a flask stand (left edge of the "pult" angle)
    b("metal", (-3.13, 0.98, -0.86), (-2.59, 1.02, -0.44))
    b("metal", (-3.13, 0.3, -0.86), (-2.59, 0.33, -0.44))
    for cx, cz in ((-3.11, -0.84), (-2.63, -0.84), (-3.11, -0.48), (-2.63, -0.48)):
        b("ink", (cx, 0.04, cz), (cx + 0.03, 0.98, cz + 0.03))
    beam((-2.80, 1.02, -0.62), (-2.80, 1.72, -0.62), 0.012, M["ink"], 6)
    ball(0.085, -2.68, 1.34, -0.62, mat("flask", "#5fb08a", 0.1))
    jar(-3.00, 1.02, -0.6, 0.9, "#c87060")
    bottle(-2.90, 1.02, -0.78, 3)

    # ---------------- light: cool window light, warm fill from the camera side, haze ----------------
    S["sun"] = sun((0.25, -0.5, 0.8), 3.0, "#a8c4ff")
    fd = bpy.data.lights.new("fill", "AREA")
    fd.energy = 90
    fd.size = 4
    fd.color = hexc("#c4ccff")[:3]
    fill = bpy.data.objects.new("fill", fd)
    fill.location = T(0.5, 2.4, 3.2)
    fill.rotation_euler = (T(0, 1.0, -1.0) - fill.location).to_track_quat("-Z", "Y").to_euler()
    S["world"].objects.link(fill)
    S["fill"] = fill
    style.room_edges()
    style.finish(2.0, (0.55, 0.5, 0.6), 1.6, accents=("caution", "orange", "gold", "butter", "bread", "crust"))  # house style (scripts/blender/style.py); bounce light into dark corners


def relight(light):
    s, f = S["sun"].data, S["fill"].data
    if light == "night":
        s.energy, s.color, f.energy = 0.6, hexc("#6070c0")[:3], 30
    elif light == "golden":
        s.energy, s.color, f.energy = 6.0, hexc("#ff9a50")[:3], 55
    elif light == "day":
        s.energy, s.color, f.energy = 6.0, hexc("#e8f0ff")[:3], 50
    else:
        s.energy, s.color, f.energy = 3.5, hexc("#a8c4ff")[:3], 90
