# Blender set: library place "kueche" (same layout and metres as src/sets/kueche.ts). The look probe of 2026-12-12 for
# the brighter Ricks-Clips look: light walls, mint tiles, checkered floor, a warm sun shaft through the window onto the
# breakfast table, a red pendant lamp, and every surface full of things. relight(light): warm | day | golden | night.
# The calendar comes as a card from the export; the toast moves as a part (kit.part).
import math

import bpy
from mathutils import Matrix, Vector

from kit import S, T, ball, box, cyl, haze, hexc, lamp, link, mat, part, pattern_mat, spin, sun
from labor import beam, glow, toast
import style


def build():
    M = {
        "floor": pattern_mat("kfloor", "#f6efdc", "#2aa6a8", "checker", 2.4, 0.9),  # 2026-12-13: few hues, like the reference kitchen (yellow, teal, cream)
        "tile": pattern_mat("ktile", "#4fd0a8", "#f4fff8", "tiles", 6.0, 0.6),
        "wall": pattern_mat("kwall", "#ffd23f", "#f8c62e", "noise", 2.5, 0.95),
        "ceil": mat("kceil", "#fffaf0", 0.95),
        "cab": pattern_mat("kcab", "#2fb3c9", "#29a6bc", "noise", 4.0, 0.8),
        "cabD": mat("kcabD", "#1d8aa3", 0.8),
        "top": mat("ktop", "#fbf3e4", 0.35),
        "wood": pattern_mat("kwood", "#d0965a", "#b07a44", "grain", 4.0, 0.55),
        "woodD": mat("kwoodD", "#7a5236", 0.6),
        "red": mat("kred", "#e8402c", 0.8),
        "cream": mat("kcream", "#fbecc4", 0.3),
        "steel": mat("ksteel", "#c4d0d4", 0.25, 0.8),
        "chrome": mat("kchrome", "#e6f0f2", 0.15, 1.0),
        "ink": mat("kink", "#34364a", 0.5),
        "plate": mat("kplate", "#ffffff", 0.25),
        "leaf": mat("kleaf", "#58b04a", 0.7),
        "leafD": mat("kleafD", "#3c8a3c", 0.7),
        "pot": mat("kpot", "#d8784a", 0.7),
        "paper": mat("kpaper", "#f7f0dc", 0.9),
        "cloth": pattern_mat("kcloth", "#ffffff", "#e0402c", "checker", 9.0, 0.9),
        "curtain": mat("kcurtain", "#f7efe0", 0.9),
    }
    b = lambda m, lo, hi, bev=0.006: box(*lo, *hi, M[m] if isinstance(m, str) else m, bev)

    # ---------------- room shell: tiles to 1.5 m, cream wall above, window (x -3.2..-1.6, y 1.25..2.6) ----------------
    box(-4, -0.05, -3, 4, 0, 3, M["floor"], 0)
    box(-4, 3.2, -3, 4, 3.25, 3, M["ceil"], 0)
    TY = 1.5
    for sx in (-1, 1):
        box(sx * 4, 0, -3, sx * 4.05, TY, 3, M["tile"], 0)
        box(sx * 4, TY, -3, sx * 4.05, 3.2, 3, M["wall"], 0)
    X0, X1, Y0, Y1 = -3.2, -1.6, 1.25, 2.6
    box(-4, 0, -3.05, 4, Y0, -3, M["tile"], 0)
    box(-4, Y0, -3.05, X0, TY, -3, M["tile"], 0)
    box(X1, Y0, -3.05, 4, TY, -3, M["tile"], 0)
    box(-4, TY, -3.05, X0, 3.2, -3, M["wall"], 0)
    box(X1, TY, -3.05, 4, 3.2, -3, M["wall"], 0)
    box(X0, Y1, -3.05, X1, 3.2, -3, M["wall"], 0)
    b("cabD", (-4, TY - 0.02, -2.99), (4, TY + 0.04, -2.96), 0)
    for sx in (-1, 1):
        b("cabD", (sx * 3.99 - 0.02, TY - 0.02, -3), (sx * 3.99 + 0.02, TY + 0.04, 3), 0)
    # outside: sky, a garden hedge and a tree
    sky = mat("ksky", "#000000", 0.9, 0.0, "#bfe6ff", 1.6)
    o = box(-4.5, 0.5, -5.2, 1.0, 4.5, -5.1, sky, 0)
    o["noink"] = 1
    outside = [o, box(-4.0, 0.6, -4.6, 0.5, 1.75, -4.3, M["leaf"], 0.05), ball(0.7, -1.9, 2.5, -4.6, M["leafD"]),
               ball(0.55, -2.6, 2.2, -4.4, M["leaf"])]
    for o in outside:  # the sun shines in from out here: nothing outside may block it
        o.visible_shadow = False
    # window frame, sill, cross bar, curtains, plants on the sill
    b("cream", (X0 - 0.08, Y0 - 0.08, -3.04), (X1 + 0.08, Y0, -2.84))
    b("cream", (X0 - 0.08, Y1, -3.04), (X1 + 0.08, Y1 + 0.08, -2.94))
    for xx in (X0 - 0.06, (X0 + X1) / 2 - 0.03, X1):
        b("cream", (xx, Y0, -3.03), (xx + 0.06, Y1, -2.95))
    b("cream", (X0, (Y0 + Y1) / 2, -3.03), (X1, (Y0 + Y1) / 2 + 0.05, -2.95))
    for cx in (X0 - 0.28, X1 + 0.04):
        for i in range(4):
            beam((cx + 0.06 * i, Y1 + 0.1, -2.88 + 0.02 * (i % 2)), (cx + 0.06 * i + 0.02, Y0 - 0.15, -2.86 + 0.02 * (i % 2)), 0.05, M["curtain"], 10)
    beam((X0 - 0.4, Y1 + 0.14, -2.86), (X1 + 0.4, Y1 + 0.14, -2.86), 0.015, M["woodD"], 8)
    for px, h in ((-2.95, 0.28), (-2.45, 0.2), (-1.9, 0.34)):
        cyl(0.07, 0.12, px, Y0, -2.92, M["pot"], 14, 0.09)
        for k in range(5):
            a = k * 1.25
            ball(0.06 + 0.02 * (k % 2), px + 0.06 * math.cos(a), Y0 + 0.12 + h * (0.5 + 0.12 * k), -2.92 + 0.05 * math.sin(a), M["leaf" if k % 2 else "leafD"])

    # ---------------- counter with sink, stove, upper cabinets; fridge ----------------
    b("cab", (-3.6, 0.08, -3.0), (2.9, 0.86, -2.4))
    b("ink", (-3.6, 0.0, -2.94), (2.9, 0.08, -2.46), 0)
    b("top", (-3.65, 0.86, -3.0), (2.95, 0.92, -2.34))
    for i, xx in enumerate((-3.55, -2.95, -2.35, -1.75, -1.15, -0.55, 0.05, 0.95, 1.55, 2.15)):
        w = 0.56 if xx != 0.05 else 0.86
        b("cabD", (xx + 0.02, 0.12, -2.395), (xx + w - 0.02, 0.82, -2.385), 0)
        b("chrome", (xx + w / 2 - 0.06, 0.74, -2.385), (xx + w / 2 + 0.06, 0.755, -2.36), 0)
    # sink and tap under the window
    b("steel", (-2.85, 0.80, -2.9), (-1.95, 0.925, -2.45))
    b("ink", (-2.8, 0.80, -2.85), (-2.0, 0.926, -2.5), 0)
    beam((-2.4, 0.92, -2.92), (-2.4, 1.18, -2.92), 0.018, M["chrome"])
    beam((-2.4, 1.18, -2.92), (-2.4, 1.18, -2.72), 0.016, M["chrome"])
    # stove with kettle
    b("ink", (0.1, 0.92, -2.95), (0.95, 0.95, -2.42))
    for px, pz in ((0.32, -2.8), (0.72, -2.8), (0.32, -2.56), (0.72, -2.56)):
        cyl(0.09, 0.012, px, 0.95, pz, glow(f"burner{px}{pz}", "#3a3a40", 0.0), 18)
    cyl(0.1, 0.16, 0.32, 0.962, -2.56, M["red"], 18, 0.07)
    beam((0.32, 1.13, -2.56), (0.32, 1.17, -2.56), 0.02, M["ink"])
    beam((0.42, 1.05, -2.56), (0.5, 1.12, -2.56), 0.015, M["red"])
    b("steel", (0.05, 1.75, -3.0), (1.0, 1.9, -2.5))
    # toaster (the culprit), bread board with a loaf, fruit bowl, jars
    b("chrome", (-1.3, 0.92, -2.85), (-0.95, 1.13, -2.62), 0.02)
    b("ink", (-1.25, 1.13, -2.79), (-1.0, 1.135, -2.77), 0)
    b("ink", (-1.25, 1.13, -2.71), (-1.0, 1.135, -2.69), 0)
    b("wood", (1.25, 0.92, -2.9), (1.9, 0.95, -2.55))
    b(mat("kloaf", "#c8843e", 0.8), (1.35, 0.95, -2.82), (1.75, 1.1, -2.62), 0.04)
    cyl(0.17, 0.08, 2.4, 0.92, -2.7, M["cream"], 20, 0.12)
    for k, (dx, dz, hx) in enumerate(((-0.06, 0.0, "#e84a3a"), (0.06, 0.02, "#f0a030"), (0.0, -0.07, "#8ac040"), (0.02, 0.07, "#e84a3a"))):
        ball(0.06, 2.4 + dx, 1.02 + 0.03 * (k == 3), -2.7 + dz, mat(f"fruit{k}", hx, 0.4))
    for k, xx in enumerate((-0.55, -0.4, -0.25)):
        cyl(0.055, 0.16 - 0.03 * k, xx, 0.92, -2.85, mat(f"kjar{k}", ("#f4c86a", "#e6886a", "#b6d68a")[k], 0.2), 14)
        cyl(0.058, 0.025, xx, 1.08 - 0.03 * k, -2.85, M["red"], 14)
    # upper cabinets with doors and knobs, plates on an open shelf
    b("cab", (1.05, 1.7, -3.0), (2.9, 2.45, -2.62))
    for xx in (1.08, 1.7, 2.32):
        b("cabD", (xx, 1.74, -2.62), (xx + 0.56, 2.41, -2.61), 0)
        ball(0.022, xx + 0.5, 1.8, -2.6, M["chrome"])
    b("woodD", (-1.4, 1.95, -3.0), (0.0, 1.98, -2.75))
    for k in range(6):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.11, depth=0.015, location=T(-1.25 + k * 0.22, 2.09, -2.92), rotation=(math.pi / 2 - 0.15, 0, 0))
        link(bpy.context.object).data.materials.append(mat(f"kpl{k}", ("#ffffff", "#9ad0e8", "#ffffff", "#f4c86a", "#ffffff", "#e8786a")[k], 0.3))
    # pans hanging on a rail
    beam((-1.35, 1.72, -2.97), (-0.05, 1.72, -2.97), 0.012, M["chrome"])
    for k, xx in enumerate((-1.15, -0.75, -0.35)):
        beam((xx, 1.72, -2.96), (xx, 1.6, -2.96), 0.006, M["chrome"], 6)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.12 - 0.015 * k, depth=0.03, location=T(xx, 1.47 - 0.01 * k, -2.95), rotation=(math.pi / 2, 0, 0))
        link(bpy.context.object).data.materials.append(M["ink"] if k != 1 else mat("kcopper", "#d0804a", 0.3, 0.9))
    # retro fridge in the right corner with notes and magnets
    b("cream", (3.05, 0.04, -3.0), (3.9, 1.95, -2.25), 0.05)
    b("ink", (3.08, 1.28, -2.255), (3.87, 1.29, -2.245), 0)
    b("chrome", (3.12, 1.38, -2.24), (3.15, 1.7, -2.2), 0.008)
    b("chrome", (3.12, 0.85, -2.24), (3.15, 1.15, -2.2), 0.008)
    for k, (xx, yy, hx) in enumerate(((3.4, 1.55, "#f7f0dc"), (3.62, 1.42, "#ffe08a"), (3.5, 0.9, "#9ad0e8"))):
        spin(box(xx - 0.1, yy - 0.12, -2.25, xx + 0.1, yy + 0.12, -2.245, mat(f"knote{k}", hx, 0.9), 0), 0.0)
        ball(0.02, xx, yy + 0.1, -2.24, M["red"])
    cyl(0.1, 0.22, 3.4, 1.95, -2.6, M["pot"], 14, 0.12)
    for k in range(6):
        a = k * 1.05
        ball(0.07, 3.4 + 0.08 * math.cos(a), 2.2 + 0.05 * k, -2.6 + 0.08 * math.sin(a), M["leaf" if k % 2 else "leafD"])

    # ---------------- breakfast table with checkered cloth, chairs, breakfast ----------------
    b("wood", (-1.75, 0.72, -1.15), (-0.15, 0.76, -0.15))
    b("cloth", (-1.8, 0.76, -1.2), (-0.1, 0.78, -0.1), 0)
    for zz in (-1.2, -0.1):
        b("cloth", (-1.8, 0.62, zz - 0.005), (-0.1, 0.78, zz + 0.005), 0)
    for xx in (-1.8, -0.1):
        b("cloth", (xx - 0.005, 0.62, -1.2), (xx + 0.005, 0.78, -0.1), 0)
    for xx, zz in ((-1.68, -1.08), (-0.27, -1.08), (-1.68, -0.27), (-0.27, -0.27)):
        b("woodD", (xx, 0, zz), (xx + 0.05, 0.62, zz + 0.05))
    for xx in (-2.1,):
        b("red", (xx - 0.22, 0.45, -0.85), (xx + 0.22, 0.5, -0.45))
        b("red", (xx - 0.22, 0.5, -0.86), (xx + 0.22, 1.0, -0.82))
        for dx in (-0.2, 0.17):
            for dz in (-0.83, -0.48):
                b("woodD", (xx + dx, 0, dz), (xx + dx + 0.03, 0.45, dz + 0.03))
    cyl(0.135, 0.016, -1.02, 0.78, -0.22, M["plate"], 28, 0.11)
    cyl(0.12, 0.012, -1.4, 0.78, -0.8, M["plate"], 28, 0.1)
    cyl(0.045, 0.1, -0.72, 0.78, -0.45, mat("kmug", "#3a7ac0", 0.35), 16)
    cyl(0.038, 0.004, -0.72, 0.875, -0.45, mat("kcoffee", "#4a2a1a", 0.2), 16)
    cyl(0.035, 0.12, -1.3, 0.78, -0.4, mat("kjuice", "#ffa030", 0.1), 14)
    spin(b("paper", (-0.6, 0.78, -0.95), (-0.22, 0.785, -0.6), 0), 0.3)
    for k in range(5):
        b("ink", (-0.56, 0.786, -0.9 + 0.06 * k), (-0.3 - 0.04 * (k % 2), 0.787, -0.89 + 0.06 * k), 0)
    b("cream", (-1.55, 0.78, -0.6), (-1.35, 0.82, -0.48), 0.01)
    b(mat("kbutter", "#ffe36a", 0.4), (-1.52, 0.82, -0.58), (-1.4, 0.85, -0.5), 0.005)
    spin(b("chrome", (-1.3, 0.785, -0.2), (-1.27, 0.79, 0.0), 0), 0.2)
    part("toast", [o for o in toast()])

    # ---------------- pendant lamp, shelf, clock, rug, left wall ----------------
    beam((-0.95, 3.2, -0.65), (-0.95, 2.2, -0.65), 0.008, M["ink"], 6)
    cyl(0.28, 0.2, -0.95, 2.0, -0.65, M["red"], 24, 0.1)
    ball(0.05, -0.95, 2.0, -0.65, glow("kbulb", "#ffe2b0", 16.0))
    S["pendant"] = lamp(-0.95, 1.95, -0.65, 120, "#ffd59a", 0.1)
    b("woodD", (-3.97, 2.0, -2.9), (-3.75, 2.03, -1.9))
    for k in range(6):
        hx = ("#f4c86a", "#e6886a", "#b6d68a", "#9ad0e8", "#f4c86a", "#e6886a")[k]
        cyl(0.05, 0.14 + 0.03 * (k % 3), -3.86, 2.03, -2.8 + k * 0.17, mat(f"ksj{k}", hx, 0.2), 12)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.16, depth=0.03, location=T(0.6, 2.7, -2.97), rotation=(math.pi / 2, 0, 0))
    link(bpy.context.object).data.materials.append(M["cream"])
    beam((0.6, 2.7, -2.95), (0.6, 2.8, -2.95), 0.008, M["ink"], 6)
    beam((0.6, 2.7, -2.95), (0.67, 2.7, -2.95), 0.008, M["ink"], 6)
    box(-2.2, 0, -1.45, 0.3, 0.006, 0.25, mat("krug", "#3f7fb8", 0.95), 0)
    box(-2.1, 0.006, -1.35, 0.2, 0.008, 0.15, pattern_mat("krug2", "#f2b84a", "#e0503c", "dots", 14.0, 0.95), 0)
    box(-1.95, 0.008, -1.2, 0.05, 0.010, 0.0, pattern_mat("krug3", "#f6e2b0", "#e89a40", "noise", 9.0, 0.95), 0)
    box(-3.99, 1.6, -1.45, -3.98, 2.2, -0.95, mat("kposter", "#ffe8b8", 0.85), 0)
    # foreground: a big leafy plant at the right edge of the weit angle (blurred by the lens)
    cyl(0.16, 0.28, 2.6, 0, -1.7, M["pot"], 18, 0.19)
    cyl(0.2, 0.035, 2.6, 0.28, -1.7, mat("kpotrim", "#b85a34", 0.7), 18)
    for k in range(9):
        a, up = k * 2 * math.pi / 9, 0.35 + 0.25 * (k % 3) / 2
        o = ball(0.1, 2.6 + 0.17 * math.cos(a), 0.3 + up, -1.7 + 0.17 * math.sin(a), M["leaf" if k % 2 else "leafD"])
        o.scale = (1.0, 0.45, 1.6)
        o.rotation_euler = (0.5 * math.sin(a), 0.5 * math.cos(a), -a)
    style.room_edges()

    # ---------------- light: warm morning sun through the window, sun shaft, soft bright fill ----------------
    S["sun"] = sun((0.55, -0.47, 1.0), 6.0, "#ffe2b0")
    haze((-1.5, 1.6, -1.2), (3.6, 3.2, 3.6), 0.012, "#fff0d8")
    fd = bpy.data.lights.new("fill", "AREA")
    fd.energy, fd.size = 150, 6
    fd.color = hexc("#fff0dc")[:3]
    fill = bpy.data.objects.new("fill", fd)
    fill.location = T(0.5, 2.6, 3.4)
    fill.rotation_euler = (T(-0.8, 1.0, -1.2) - fill.location).to_track_quat("-Z", "Y").to_euler()
    S["world"].objects.link(fill)
    S["fill"] = fill
    lamp(-2.4, 1.9, -2.6, 60, "#fff0c8", 0.6)  # bounce off the window wall
    style.finish(0.95, (0.85, 0.82, 0.9), 0.85, accents=("kcloth", "kred", "kbutter", "kjuice", "kmug"))


def relight(light):
    s, f, p = S["sun"].data, S["fill"].data, S["pendant"].data
    if light == "night":
        s.energy, s.color, f.energy, p.energy = 0.4, hexc("#6070c0")[:3], 60, 260
    elif light == "golden":
        s.energy, s.color, f.energy, p.energy = 6.0, hexc("#ffa050")[:3], 160, 120
    elif light == "day":
        s.energy, s.color, f.energy, p.energy = 7.0, hexc("#fff4e0")[:3], 150, 60
    else:
        s.energy, s.color, f.energy, p.energy = 6.0, hexc("#ffe2b0")[:3], 150, 120
