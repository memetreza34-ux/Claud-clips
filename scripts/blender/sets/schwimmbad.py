# Blender set: library place "schwimmbad" (same layout and metres as src/sets/schwimmbad.ts). Bright indoor pool in the
# house style: aqua tiles, white deck, deep blue water with lane ropes, a yellow 3 m board on a blue tower, big windows
# with sky and palms, bunting, a red lifeguard chair. relight(light): warm | day | golden | night. Part "splash".
import math

import bpy

from kit import S, T, ball, box, cyl, hexc, lamp, link, mat, part, pattern_mat, spin, sun
from labor import beam
import style

X0, X1, Z0, Z1, WY = -3.6, 3.6, -2.4, 0.6, -0.12


def build():
    M = {
        "deck": pattern_mat("swdeck", "#f2d6a8", "#e0b880", "tiles", 4.0, 0.85),
        "tile": pattern_mat("swtile", "#20b4d0", "#c8f4ff", "tiles", 6.0, 0.6),
        "wall": pattern_mat("swwall", "#ffcf7a", "#f4b860", "noise", 2.5, 0.95),
        "ceil": mat("swceil", "#ffffff", 0.95),
        "water": mat("swwater", "#1488d0", 0.08),
        "deep": mat("swdeep", "#2a7fc8", 0.6),
        "red": mat("swred", "#e8402c", 0.7),
        "white": mat("swwhite", "#ffffff", 0.6),
        "yellow": mat("swyellow", "#ffd23f", 0.6),
        "blue": mat("swblue", "#2f6fb8", 0.7),
        "steel": mat("swsteel", "#d0dade", 0.25, 0.8),
        "orange": mat("sworange", "#ff8a3a", 0.7),
        "leaf": mat("swleaf", "#58b04a", 0.7),
        "leafD": mat("swleafD", "#3c8a3c", 0.7),
        "pot": mat("swpot", "#d8784a", 0.7),
        "ink": mat("swink", "#34364a", 0.5),
    }
    b = lambda m, lo, hi, bev=0.006: box(*lo, *hi, M[m] if isinstance(m, str) else m, bev)

    # ---------------- deck, basin, water, lane ropes ----------------
    b("deck", (-4, -0.05, Z1), (4, 0, 3), 0)
    b("deck", (-4, -0.05, -3), (4, 0, Z0), 0)
    b("deck", (-4, -0.05, Z0), (X0, 0, Z1), 0)
    b("deck", (X1, -0.05, Z0), (4, 0, Z1), 0)
    b("deep", (X0, -1.6, Z0), (X1, -1.55, Z1), 0)
    for lo, hi in (((X0 - 0.02, -1.6, Z0), (X0, 0, Z1)), ((X1, -1.6, Z0), (X1 + 0.02, 0, Z1)),
                   ((X0, -1.6, Z0 - 0.02), (X1, 0, Z0)), ((X0, -1.6, Z1), (X1, 0, Z1 + 0.02))):
        b("tile", lo, hi, 0)
    b("water", (X0, -1.55, Z0), (X1, WY, Z1), 0)
    # deck edge (blue band) and the overflow gutter
    for lo, hi in (((X0 - 0.15, 0, Z1), (X1 + 0.15, 0.03, Z1 + 0.15)), ((X0 - 0.15, 0, Z0 - 0.15), (X1 + 0.15, 0.03, Z0))):
        b("blue", lo, hi, 0.004)
    for z in (-1.65, -0.9, -0.15):
        for k in range(36):
            x = X0 + 0.1 + k * 0.2
            ball(0.045, x, WY + 0.01, z, M["red" if (k // 3) % 2 else "white"])
    # ladder into the pool on the right
    for dx in (0, 0.4):
        beam((2.6 + dx, 0.0, Z1 - 0.02), (2.6 + dx, 0.8, Z1 - 0.02), 0.02, M["steel"])
        beam((2.6 + dx, 0.8, Z1 - 0.02), (2.6 + dx, 0.8, Z1 - 0.25), 0.02, M["steel"])
        beam((2.6 + dx, 0.8, Z1 - 0.25), (2.6 + dx, -0.6, Z1 - 0.25), 0.02, M["steel"])

    # ---------------- walls: tiles low, cream above, big windows on the back with sky and palms ----------------
    b("tile", (-4, 0, -3.05), (4, 1.0, -3), 0)
    b("wall", (-4, 2.8, -3.05), (4, 5.6, -3), 0)
    for x in (-4, -1.4, 1.2, 3.8):
        b("white", (x, 1.0, -3.05), (x + 0.2, 2.8, -2.98))
    for x0, x1 in ((-3.8, -1.4), (-1.2, 1.2), (1.4, 3.8)):
        b("white", (x0, 1.88, -3.04), (x1, 1.92, -2.99), 0)
    b("white", (-4, 0.98, -3.06), (4, 1.04, -2.95))
    sky = mat("swsky", "#000000", 0.9, 0.0, "#6cc8ff", 1.2)
    o = box(-5, 0.4, -5.6, 5, 6.0, -5.5, sky, 0)
    o["noink"] = 1
    outside = [o]
    for px in (-2.6, 0.2, 2.7):
        outside.append(beam((px, 0.4, -4.6), (px + 0.15, 2.5, -4.6), 0.07, mat("swtrunk", "#b07a44", 0.8)))
        for k in range(6):
            a = k * math.pi / 3
            lf = ball(0.3, px + 0.15 + 0.35 * math.cos(a), 2.55 + 0.1 * math.sin(a), -4.6 + 0.2 * math.sin(a), M["leaf" if k % 2 else "leafD"])
            lf.scale = (1.6, 0.35, 0.6)
            lf.rotation_euler = (0, 0, a)
            outside.append(lf)
    outside.append(box(-5, 0.4, -5.0, 5, 0.9, -4.9, M["leaf"], 0.05))
    for o in outside:
        o.visible_shadow = False
    for s in (-1, 1):
        box(s * 4, 0, -3, s * 4.05, 1.2, 3, M["tile"], 0)
        box(s * 4, 1.2, -3, s * 4.05, 5.6, 3, M["wall"], 0)
    b("ceil", (-4, 5.6, -3), (4, 5.65, 3), 0)  # 2026-12-13: hall raised, the diver on the 3 m board reached 4.3 m
    for k in range(5):  # roof beams
        b("blue", (-4, 5.4, -2.6 + k * 1.3), (4, 5.6, -2.45 + k * 1.3), 0.01)

    # ---------------- diving tower with the 3 m board ----------------
    for x in (-3.75, -3.15):
        for z in (-1.5, -0.9):
            b("blue", (x, 0, z), (x + 0.08, 3.0, z + 0.08))
    b("blue", (-3.8, 2.93, -1.55), (-3.0, 3.0, -0.8))
    for k in range(10):  # ladder at the back of the tower
        b("steel", (-3.72, 0.3 * k + 0.2, -0.78), (-3.2, 0.3 * k + 0.23, -0.75), 0.004)
    for z in (-1.55, -0.85):
        beam((-3.8, 3.0, z), (-3.8, 3.5, z), 0.02, M["steel"])
        beam((-3.8, 3.5, z), (-3.05, 3.5, z), 0.02, M["steel"])
        beam((-3.05, 3.5, z), (-3.05, 3.0, z), 0.02, M["steel"])
    b("yellow", (-3.05, 2.97, -1.35), (-1.45, 3.03, -1.05), 0.012)
    b("ink", (-3.05, 2.95, -1.3), (-2.85, 2.97, -1.1), 0)
    box(-3.6, 2.6, -0.76, -3.15, 2.82, -0.74, mat("sw3m", "#e8402c", 0.6), 0.01)
    # the "3 m" sign text comes as the board card from the export

    # ---------------- deck dressing: lifeguard chair, life ring, benches, plants, bunting, clock ----------------
    for dx in (2.62, 3.22):
        for dz in (1.32, 1.82):
            b("white", (dx, 0, dz), (dx + 0.06, 1.6, dz + 0.06))
    b("red", (2.55, 1.6, 1.25), (3.35, 1.7, 1.95))
    b("red", (2.55, 1.7, 1.85), (3.35, 2.3, 1.95))
    cyl(0.45, 0.04, 2.95, 2.4, 1.6, M["yellow"], 20, 0.02)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.06, location=T(3.95, 1.6, 0.0), rotation=(0, math.pi / 2, 0))
    link(bpy.context.object).data.materials.append(M["orange"])
    for k, (x, z) in enumerate(((-2.0, 1.8), (0.2, 2.2))):
        b("blue", (x, 0.4, z), (x + 1.4, 0.46, z + 0.4))
        for dx in (0.05, 1.3):
            b("steel", (x + dx, 0, z + 0.15), (x + dx + 0.05, 0.4, z + 0.25))
    for k, (x, z) in enumerate(((-3.6, 2.4), (3.6, -2.7), (-0.3, -2.75))):
        cyl(0.18, 0.4, x, 0, z, M["pot"], 18, 0.2)
        for j in range(7):
            a = j * 0.9
            lf = ball(0.12, x + 0.15 * math.cos(a), 0.55 + 0.08 * j, z + 0.15 * math.sin(a), M["leaf" if j % 2 else "leafD"])
            lf.scale = (1.0, 0.45, 1.6)
    for z in (-2.6, 0.9):  # clear of the diver on the board (z -1.2, head at ~4.3 m)
        beam((-3.95, 5.0, z), (3.95, 4.8, z), 0.006, M["ink"], 6)
        for k in range(20):
            x = -3.8 + k * 0.4
            bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.1, depth=0.18, location=T(x, 4.8 + 0.2 * (1 - abs(x) / 4) - 0.08, z), rotation=(math.pi / 2, 0, 0))
            link(bpy.context.object).data.materials.append(M[("red", "yellow", "blue", "white")[k % 4]])
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.25, depth=0.04, location=T(0.1, 3.3, -2.97), rotation=(math.pi / 2, 0, 0))
    link(bpy.context.object).data.materials.append(M["white"])
    beam((0.1, 3.3, -2.94), (0.1, 3.46, -2.94), 0.01, M["ink"], 6)
    beam((0.1, 3.3, -2.94), (0.2, 3.3, -2.94), 0.01, M["ink"], 6)

    # ---------------- splash (part, built around the drop point at the origin) ----------------
    objs = []
    for k in range(10):
        a = k * 2 * math.pi / 10
        o = ball(0.07, 0.2 * math.cos(a), 0.3, 0.2 * math.sin(a), M["white"])
        o.scale = (0.8, 4.0, 0.8)
        o.rotation_euler = (0.5 * math.sin(a), 0.5 * math.cos(a), 0)
        objs.append(o)
    objs.append(cyl(0.3, 0.03, 0, 0, 0, M["white"], 24, 0.4))
    part("splash", objs)
    style.room_edges(h=5.6)

    # ---------------- light: bright daylight through the windows, soft fill ----------------
    S["sun"] = sun((0.35, -0.6, 1.0), 5.0, "#fff2d8")
    fd = bpy.data.lights.new("fill", "AREA")
    fd.energy, fd.size = 260, 8
    fd.color = hexc("#f0f8ff")[:3]
    fill = bpy.data.objects.new("fill", fd)
    fill.location = T(0.5, 3.8, 2.5)
    fill.rotation_euler = (T(-1.0, 0.5, -1.0) - fill.location).to_track_quat("-Z", "Y").to_euler()
    S["world"].objects.link(fill)
    S["fill"] = fill
    style.finish(0.5, (0.85, 0.9, 0.95), 0.8)


def relight(light):
    s, f = S["sun"].data, S["fill"].data
    if light == "night":
        s.energy, s.color, f.energy = 0.3, hexc("#6070c0")[:3], 120
    elif light == "golden":
        s.energy, s.color, f.energy = 5.0, hexc("#ffa050")[:3], 220
    else:
        s.energy, s.color, f.energy = 5.0, hexc("#fff2d8")[:3], 260
