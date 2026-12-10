# Blender set: the House of Commons of "Der Große Gestank von London" (same layout as src/videos/gestank/parliament.ts).
# build() fills the scene; relight(light) sets the window sun per shot light (warm | golden | day | night).
import math

import bpy

from kit import S, T, ball, box, cyl, flame, haze, hexc, lamp, link, mat, pattern_mat, sun


def build():
    M = {
        "wall": pattern_mat("wall", "#6e2426", "#c8964a", "dots", 14.0),
        "low": pattern_mat("low", "#4a2614", "#6e3a20", "grain", 3.0),
        "oak": pattern_mat("oak", "#5e3418", "#8a5430", "grain", 4.0, 0.55),
        "oakDark": mat("oakDark", "#3a2010", 0.6),
        "carpet": pattern_mat("carpet", "#163f2a", "#2a6a44", "noise", 30.0, 0.95),
        "ceil": mat("ceil", "#c9b48e", 0.9),
        "leather": pattern_mat("leather", "#2f7d4c", "#103a20", "dots", 9.0, 0.45),
        "gold": mat("gold", "#e8b53c", 0.3, 1.0),
        "brass": mat("brass", "#c79a3a", 0.35, 1.0),
        "baize": mat("baize", "#24603a", 0.95),
        "paper": mat("paper", "#f4eedb", 0.9),
        "wax": mat("wax", "#fbf3dc", 0.6, 0.0, "#ffcf8a", 0.3),
        "glass": mat("glass", "#9cc8d8", 0.08),
        "black": mat("black", "#1e1a24", 0.5),
        "redBox": mat("redBox", "#8a2222", 0.5),
        "winF": mat("winF", "#eee3cc", 0.7),
        "drape": mat("drape", "#f6efe2", 0.9),
        "rail": mat("rail", "#c99a3e", 0.35, 1.0),
    }

    # ---------------- room shell (x -4..4, z -3..3, camera side open), windows in the back wall ----------------
    box(-4, -0.05, -3, 4, 0, 3, M["carpet"], 0)
    box(-4, 3.2, -3, 4, 3.25, 3, M["ceil"], 0)
    for sx in (-1, 1):
        box(sx * 4, 0, -3, sx * 4.05, 1.0, 3, M["low"], 0)
        box(sx * 4, 1.0, -3, sx * 4.05, 3.2, 3, M["wall"], 0)
    box(-4, 0, -3.05, 4, 1.0, -3, M["low"], 0)
    box(-4, 0.98, -3.0, 4, 1.04, -2.96, M["rail"], 0)
    # upper back wall around two windows [x0, x1] x [1.3, 2.55]
    xs = [(-4, -1.55), (-0.45, 0.45), (1.55, 4)]
    for a, b in xs:
        box(a, 1.0, -3.05, b, 3.2, -3, M["wall"], 0)
    for a, b in ((-1.55, -0.45), (0.45, 1.55)):
        box(a, 1.0, -3.05, b, 1.3, -3, M["wall"], 0)
        box(a, 2.55, -3.05, b, 3.2, -3, M["wall"], 0)
        wx = (a + b) / 2
        box(wx - 0.6, 1.24, -3.04, wx + 0.6, 1.32, -2.86, M["winF"])
        box(wx - 0.6, 2.53, -3.04, wx + 0.6, 2.61, -2.94, M["winF"])
        box(wx - 0.02, 1.3, -3.03, wx + 0.02, 2.55, -2.99, M["winF"])
        for cx in (wx - 0.5, wx + 0.5):
            d = box(cx - 0.1, 1.25, -2.92, cx + 0.1, 2.63, -2.84, M["drape"], 0.02)
    # bright sky outside the windows
    sky = bpy.data.materials.new("sky")
    sky.use_nodes = True
    sk = sky.node_tree.nodes["Principled BSDF"]
    sk.inputs["Base Color"].default_value = hexc("#a8cdf0")
    sk.inputs["Emission Color"].default_value = hexc("#bcd8f4")
    sk.inputs["Emission Strength"].default_value = 2.5
    box(-3, 0.5, -4.2, 3, 4, -4.1, sky, 0)["noink"] = 1

    # coffered ceiling
    z = -2.5
    while z <= 2.5:
        box(-4, 3.02, z - 0.06, 4, 3.2, z + 0.06, M["oakDark"])
        z += 1
    for x in (-3, -1.5, 0, 1.5, 3):
        box(x - 0.06, 3.02, -3, x + 0.06, 3.2, 3, M["oakDark"])

    # public gallery: ledge, brass balusters, rail
    box(-4, 2.6, -3, 4, 2.66, -2.72, M["oak"])
    x = -3.9
    while x <= 3.9:
        cyl(0.012, 0.26, x, 2.66, -2.75, M["brass"], 8)
        x += 0.13
    box(-4, 2.92, -2.79, 4, 2.96, -2.71, M["brass"])

    # crest between the windows (simple painted shield), brass wall lamps
    box(-0.25, 1.82, -2.99, 0.25, 2.38, -2.95, M["gold"])
    box(-0.21, 1.88, -2.96, 0.0, 2.12, -2.94, mat("crR", "#c8323a"), 0)
    box(0.0, 1.88, -2.96, 0.21, 2.12, -2.94, mat("crB", "#2b4c9c"), 0)
    box(-0.21, 2.12, -2.96, 0.0, 2.33, -2.94, mat("crB2", "#2b4c9c"), 0)
    box(0.0, 2.12, -2.96, 0.21, 2.33, -2.94, mat("crR2", "#c8323a"), 0)
    for sx in (-1, 1):
        box(sx * 0.31 - 0.015, 1.5, -2.99, sx * 0.31 + 0.015, 1.64, -2.94, M["brass"])
        box(sx * 0.31 - 0.012, 1.62, -2.95, sx * 0.31 + 0.012, 1.64, -2.84, M["brass"])
        cyl(0.045, 0.07, sx * 0.31, 1.64, -2.84, M["brass"], 12, 0.02)
        ball(0.035, sx * 0.31, 1.75, -2.84, S["FLAME"])
        lamp(sx * 0.31, 1.75, -2.8, 25)

    # ---------------- benches ----------------
    BACK_SEAT = 0.44
    box(-1.9, 0, -2.55, 1.9, 0.12, -2.02, M["oakDark"])
    box(-1.9, 0.12, -2.55, 1.9, BACK_SEAT, -2.05, M["leather"], 0.03)
    box(-1.9, BACK_SEAT, -2.66, 1.9, 0.98, -2.5, M["leather"], 0.03)
    box(-1.9, 0.98, -2.68, 1.9, 1.02, -2.48, M["brass"])
    for x in (-1.9, 0, 1.9):
        box(x - 0.05, 0, -2.6, x + 0.05, 1.08, -2.0, M["oak"])
    for sx in (-1, 1):
        for t in range(3):
            x0, x1, seat = 2.0 + 0.55 * t, 2.55 + 0.55 * t, 0.44 + 0.3 * t
            a, b = sorted((sx * x0, sx * x1))
            box(a, 0, -2.7, b, seat - 0.3, 1.4, M["oakDark"])
            box(a, seat - 0.3, -2.7, b, seat, 1.4, M["leather"], 0.03)
            bx = sx * (x1 - 0.07)
            box(min(bx, sx * x1), seat, -2.7, max(bx, sx * x1), seat + 0.42, 1.4, M["leather"], 0.03)

    # ---------------- dispatch table, dressed ----------------
    box(-0.92, 0, -1.4, 0.92, 0.7, -0.8, M["oak"])
    box(-0.96, 0.7, -1.44, 0.96, 0.72, -0.76, M["oakDark"])
    box(-0.9, 0.72, -1.38, 0.9, 0.735, -0.82, M["baize"], 0)
    for sx in (-1, 1):
        box(sx * 0.62 - 0.13, 0.735, -1.3, sx * 0.62 + 0.13, 0.86, -1.1, M["redBox"])
        box(sx * 0.62 - 0.135, 0.86, -1.305, sx * 0.62 + 0.135, 0.875, -1.095, M["brass"])
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.022, depth=1.0, location=T(0, 0.76, -1.34), rotation=(0, math.pi / 2, 0))
    link(bpy.context.object).data.materials.append(M["gold"])
    ball(0.06, 0.52, 0.79, -1.34, M["gold"])
    ball(0.03, -0.5, 0.76, -1.34, M["gold"])
    for i in range(8):
        o = box(0.32 + 0.1 * (i % 2), 0.735 + i * 0.006, -1.05, 0.52 + 0.1 * (i % 2), 0.739 + i * 0.006, -0.8, M["paper"], 0)
        o.rotation_euler.z = -0.1 + 0.05 * i
    for i in range(5):
        o = box(-0.7, 0.735 + i * 0.004, -1.06, -0.5, 0.738 + i * 0.004, -0.8, M["paper"], 0)
        o.rotation_euler.z = 0.3 - 0.15 * i
    cyl(0.03, 0.04, 0.3, 0.735, -0.92, M["black"], 12, 0.022)
    cyl(0.045, 0.18, -0.36, 0.735, -0.92, M["glass"], 16, 0.02)
    for gx in (-0.27, -0.22):
        cyl(0.025, 0.08, gx, 0.735, -0.86, M["glass"], 12)
    # candelabra
    cyl(0.06, 0.02, 0.78, 0.735, -0.96, M["brass"])
    cyl(0.012, 0.22, 0.78, 0.755, -0.96, M["brass"], 8)
    box(0.68, 0.96, -0.97, 0.88, 0.98, -0.95, M["brass"], 0)
    for cx in (0.68, 0.78, 0.88):
        cyl(0.014, 0.1, cx, 0.98, -0.96, M["wax"], 10)
        flame(cx, 1.105, -0.96)
    lamp(0.78, 1.16, -0.96, 12, "#ffad55", 0.02)

    # brass chandelier, the main warm light
    cyl(0.008, 0.5, 0, 2.62, -1.15, M["black"], 6)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.018, location=T(0, 2.5, -1.15))
    link(bpy.context.object).data.materials.append(M["brass"])
    cyl(0.05, 0.16, 0, 2.42, -1.15, M["brass"], 12, 0.02)
    for i in range(6):
        a = i / 6 * 2 * math.pi
        x, z = 0.34 * math.cos(a), -1.15 + 0.34 * math.sin(a)
        cyl(0.013, 0.08, x, 2.5, z, M["wax"], 8)
        flame(x, 2.6, z, 0.016)
    lamp(0, 2.5, -1.15, 320, "#ffbd6a", 0.35)

    # things lying around
    def hat(x, y, z):
        cyl(0.1, 0.012, x, y, z, M["black"], 20)
        cyl(0.065, 0.15, x, y + 0.012, z, M["black"], 16, 0.07)


    hat(-1.55, BACK_SEAT, -2.3)
    hat(1.05, BACK_SEAT, -2.3)
    hat(-2.25, 0.44, 0.6)
    for i in range(7):
        o = box(-1.2 + i * 0.4 + 0.13 * math.sin(i * 3), 0.002, -0.3 + 0.5 * math.cos(i * 2.1), -1.0 + i * 0.4 + 0.13 * math.sin(i * 3), 0.004,
                -0.03 + 0.5 * math.cos(i * 2.1), M["paper"], 0)
        o.rotation_euler.z = i * 0.9
    # red rug with a gold border in front of the table
    box(-0.85, 0, -0.6, 0.85, 0.006, 1.2, mat("rugGold", "#d2a040", 0.9), 0)
    box(-0.78, 0.006, -0.53, 0.78, 0.008, 1.13, mat("rugRed", "#8c2228", 0.95), 0)

    # foreground: carved bench end with a small lamp, close to the lens
    box(-0.5, 0, 0.42, -0.36, 0.95, 0.56, M["oak"])
    ball(0.07, -0.43, 1.0, 0.49, M["brass"])
    ball(0.03, -0.43, 1.12, 0.49, S["FLAME"])
    lamp(-0.43, 1.14, 0.49, 6)


    # light: low warm sun through the windows, a cool fill from the camera side, haze for the shafts
    S["sun"] = sun((0.35, -0.42, 0.85), 12.0, "#ffd29a")
    fd = bpy.data.lights.new("fill", "AREA")
    fd.energy = 40
    fd.size = 3
    fd.color = hexc("#8a9cff")[:3]
    fill = bpy.data.objects.new("fill", fd)
    fill.location = T(-1.5, 2.2, 2.6)
    fill.rotation_euler = (T(0, 1.2, -1.5) - fill.location).to_track_quat("-Z", "Y").to_euler()
    S["world"].objects.link(fill)
    haze((0, 1.6, -0.5), (7.9, 6.0, 3.2))


def relight(light):
    s = S["sun"].data
    if light == "golden":
        s.energy, s.color = 16.0, hexc("#ff9a50")[:3]
    elif light == "night":
        s.energy, s.color = 0.0, hexc("#8090ff")[:3]
    else:
        s.energy, s.color = 12.0, hexc("#ffd29a")[:3]
