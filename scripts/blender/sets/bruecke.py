# Blender set: library place "bruecke" (same layout and metres as src/sets/bruecke.ts): a steel footbridge over a wide
# river, embankments with lamps, town houses with trees, a domed cathedral. The deck is 12 segments that move as parts
# "deck/<i>" (effects welle, verdrehen, reissen come from the export). Geometry is merged per group (Batch below),
# so the town's thousands of boxes stay fast.
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

import style
from kit import S, T, hexc, link, mat, part, pattern_mat, sun

DECK, RAIL, ROW, HALF = 2.45, 1.68, 4, 24
FREE = [(1.45, -1.3)]


class Batch:
    """boxes, beams and spheres in three.js coordinates, merged into one mesh with one slot per material"""

    def __init__(self):
        self.bm, self.mats = bmesh.new(), []

    def _slot(self, m):
        if m not in self.mats:
            self.mats.append(m)
        return self.mats.index(m)

    def _add(self, geom, m):
        i = self._slot(m)
        for f in [e for e in geom if isinstance(e, bmesh.types.BMFace)]:
            f.material_index = i
            f.smooth = False

    def box(self, lo, hi, m):
        a, b = T(*lo), T(*hi)
        r = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = r["verts"]
        c, s = (a + b) / 2, Vector((abs(b.x - a.x), abs(b.y - a.y), abs(b.z - a.z)))
        for v in vs:
            v.co = Vector((c.x + v.co.x * s.x, c.y + v.co.y * s.y, c.z + v.co.z * s.z))
        self._add(list({f for v in vs for f in v.link_faces}), m)

    def beam(self, p, q, r, m, sides=8, r2=None):
        va, vb = T(*p), T(*q)
        d = vb - va
        if d.length < 1e-6:
            return
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=sides, radius1=r, radius2=r if r2 is None else r2, depth=d.length)
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        bmesh.ops.transform(self.bm, matrix=Matrix.Translation((va + vb) / 2) @ rot, verts=res["verts"])
        self._add(list({f for v in res["verts"] for f in v.link_faces}), m)

    def ball(self, c, r, m, scale=(1, 1, 1), seg=10):
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(4, seg // 2 + 1), radius=r)
        sc = Matrix.Diagonal((scale[0], scale[2], scale[1], 1))  # three (x, y, z) scale -> blender (x, z, y)
        bmesh.ops.transform(self.bm, matrix=Matrix.Translation(T(*c)) @ sc, verts=res["verts"])
        self._add(list({f for v in res["verts"] for f in v.link_faces}), m)

    def path(self, pts, r, m, steps=8, sides=6):
        """tube along a Catmull-Rom curve through pts, as short beams"""
        P = [Vector(p) for p in pts]
        P = [P[0] + (P[0] - P[1])] + P + [P[-1] + (P[-1] - P[-2])]
        prev = None
        for i in range(1, len(P) - 2):
            p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
            for k in range(steps + 1):
                t = k / steps
                q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
                if prev is not None:
                    self.beam(tuple(prev), tuple(q), r, m, sides)
                prev = q

    def tri(self, pts, m):
        vs = [self.bm.verts.new(T(*p)) for p in pts]
        f = self.bm.faces.new(vs)
        f.material_index = self._slot(m)

    def build(self, name):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        o = bpy.data.objects.new(name, me)
        return link(o)


def build():
    c = lambda name, hx, rough=0.7, metal=0.0: mat(name, hx, rough, metal)
    M = {
        "panels": c("deck", "#e0985a", 0.55), "trim": c("trim", "#3a5cc0"), "chamfer": c("chamfer", "#9ec8e8", 0.4, 0.5),
        "steel": c("steel", "#4a84e0", 0.45, 0.6), "polished": c("polished", "#c5d0d5", 0.25, 1.0),
        "gunmetal": c("gunmetal", "#4a4a98", 0.5, 0.4), "stone": c("stone", "#e6b890", 0.9), "paving": c("paving", "#dcc4a0", 0.9),
        "embank": c("embank", "#cc9a80", 0.9), "green": c("green", "#4caf58", 0.9), "depthGreen": c("deepGreen", "#2f8a5a", 0.9),
        "copper": c("copper", "#3cb8a8", 0.5, 0.3), "copperLight": c("copperLight", "#60d0b8", 0.5, 0.3),
        "ivory": c("ivory", "#f6dcb0", 0.85), "ivoryShade": c("ivoryShade", "#e4b898", 0.85), "glass": c("glass", "#5aa8d8", 0.15),
        "warm": mat("warmWin", "#d8bb80", 0.6, 0.0, "#ffc870", 1.5), "brass": c("brass", "#d39e56", 0.35, 1.0),
        "red": c("red", "#c8443e"), "flagB": c("flagB", "#2f5fa8"), "planter": c("planter", "#8a5a3a"),
        "flowerA": c("flowerA", "#e8c040"), "flowerB": c("flowerB", "#d8506a"), "bench": c("bench", "#a8703e", 0.6),
    }

    # ---------------- river ----------------
    water = pattern_mat("water", "#1f8fd0", "#5cc8e8", "noise", 0.6, 0.12)
    river = Batch()
    river.box((-91, -0.55, -45), (91, -0.5, 45), water)
    river.build("river")["noink"] = 1

    # ---------------- embankments, lamps, piers, arms, cables ----------------
    g = Batch()
    for shore in (-1, 1):
        z = shore * 29.0
        z0, z1 = (z - 31, z + 0.4) if shore < 0 else (z - 0.4, z + 28)
        g.box((-75, -1.2, z0), (75, 0.72, z1), M["stone"])
        g.box((-75, 0.71, z0), (75, 0.88, z1), M["paving"])
        g.box((-3.1, 0.82, z - 1.4), (3.1, DECK, z + 1.4), M["stone"])
        g.box((-3.18, DECK - 0.13, z - 1.46), (3.18, DECK, z + 1.46), M["ivoryShade"])
        bz = z - 1.0 * shore
        for x in (-23, -18, -13, -8, 8, 13, 18, 23):
            g.box((x - 0.24, 0.6, bz - 0.18), (x + 0.24, 1.21, bz + 0.18), M["ivoryShade"])
            g.box((x - 0.31, 1.18, bz - 0.24), (x + 0.31, 1.29, bz + 0.24), M["ivory"])
            g.beam((x, 1.28, bz), (x, 2.82, bz), 0.085, M["gunmetal"], 8, 0.045)
            g.box((x - 0.12, 2.70, bz - 0.11), (x + 0.12, 2.93, bz + 0.11), M["warm"])
            g.box((x - 0.145, 2.91, bz - 0.14), (x + 0.145, 2.99, bz + 0.14), M["gunmetal"])
    for z in (-8.7, 9.2):
        g.beam((0, -1.1, z), (0, 1.04, z), 0.78, M["ivoryShade"], 12, 0.57)
        for sx in (-1.28, 1.28):
            g.beam((0, 0.98, z), (sx, 2.0, z + 0.25), 0.21, M["steel"], 9, 0.12)
            g.beam((0, 0.98, z), (sx, 2.0, z - 0.71), 0.18, M["steel"], 9, 0.12)
        g.box((-0.90, 0.78, z - 0.65), (0.90, 1.03, z + 0.68), M["paving"])
        for x in (-2.25, 2.25):
            g.beam((x, 0.08, z), (x, 3.48, z), 0.12, M["steel"], 8, 0.09)
            g.beam((x, 3.34, z), (0, 1.16, z), 0.10, M["polished"], 8, 0.15)
    for s in (-1, 1):
        for off in (-0.15, -0.06, 0.06, 0.15):
            zs, ys = (-29, -20, -8.7, 0, 9.2, 20, 29), (2.87, 2.68, 3.43, 2.29, 3.43, 2.68, 2.87)
            g.path([(s * (2.24 + off), ys[i] + off * 0.5, zz) for i, zz in enumerate(zs)], 0.038, M["steel"], 6, 6)
    # approaches with rails
    for sign in (-1, 1):
        a, b = (-29, -23.97) if sign < 0 else (23.97, 29)
        g.box((-1.72, DECK - 0.36, a), (1.72, DECK, b), M["panels"])
        for x in (-RAIL, RAIL):
            g.beam((x, DECK + 1.05, a), (x, DECK + 1.05, b), 0.047, M["polished"])
            zz = a + 0.4
            while zz < b:
                g.beam((x, DECK + 0.02, zz), (x, DECK + 1.05, zz), 0.028, M["steel"], 6)
                zz += 0.85
    g.build("banks")

    # ---------------- town and cathedral ----------------
    t = Batch()
    for side in (-1, 1):
        for i in range(17):
            x, z = (i - 8) * 4.3 + (2 if side > 0 else 0), side * (35 + (i % 3) * 1.5)
            if side < 0 and abs(x) < 7.0:
                continue
            h = 2.65 + ((i * 13 + 5) % 7) * 0.57
            facade = [M["ivory"], M["ivoryShade"], M["stone"], M["paving"]][i % 4]
            t.box((x - 1.95, 0.82, z - 1.62), (x + 1.95, 0.82 + h, z + 1.62), facade)
            t.box((x - 2.1, 0.81 + h, z - 1.76), (x + 2.1, 1.07 + h, z + 1.76), M["steel"])
            t.box((x - 1.46, 1.07 + h, z - 1.35), (x + 1.38, 1.47 + h, z + 1.35), M["gunmetal"])
            facing = -side
            front = z + facing * 1.62
            for row in range(int(h / 0.90)):
                for col in (-1, 0, 1):
                    bx, py, d = x + col * 1.14, 1.21 + row * 0.91, facing * 0.04
                    t.box((bx - 0.37, py, min(front, front + d)), (bx + 0.37, py + 0.56, max(front, front + d)), M["ivoryShade"])
                    t.box((bx - 0.29, py + 0.06, front + d - 0.012), (bx + 0.29, py + 0.49, front + d + 0.012),
                          M["warm"] if (i + row + col) % 4 == 0 else M["glass"])
            if i % 2 == 0:
                tx, tz = x + 0.7, side * 32.7
                t.beam((tx, 0.8, tz), (tx, 2.37, tz), 0.11, M["embank"], 7, 0.074)
                t.ball((tx, 2.83, tz), 0.85, M["green"] if i % 4 else M["depthGreen"], (1.0, 1.14, 0.88), 8)
    dc = -39.5
    for lo, hi, m in (((-5.75, 0.86, -44.0), (5.75, 3.81, -35.95), "ivory"), ((-5.94, 3.78, -44.18), (5.94, 4.01, -35.74), "ivoryShade"),
                      ((-4.50, 3.97, -43.16), (4.50, 6.20, -36.30), "ivory"), ((-4.70, 5.99, -43.34), (4.70, 6.27, -36.08), "ivoryShade"),
                      ((-3.22, 0.87, -36.24), (3.22, 1.1, -35.36), "ivoryShade")):
        t.box(lo, hi, M[m])
    for x in (-4.7, -2.72, -1.70, -0.64, 0.64, 1.70, 2.72, 4.7):
        t.beam((x, 1.03, -35.84), (x, 3.77, -35.84), 0.19, M["ivory"], 10, 0.16)
    for x in (-4.55, 4.55):
        t.box((x - 0.75, 4.03, -38.89), (x + 0.75, 7.70, -36.31), M["ivoryShade"])
        t.box((x - 0.88, 7.44, -39.02), (x + 0.88, 7.73, -36.18), M["ivory"])
        t.ball((x, 7.73, -37.56), 0.69, M["copper"], (1, 0.93, 1), 12)
    t.beam((0, 6.03, dc), (0, 7.38, dc), 2.53, M["ivory"], 24)
    t.beam((0, 7.24, dc), (0, 7.56, dc), 2.68, M["ivoryShade"], 24)
    for i in range(16):
        a = i / 16 * 2 * math.pi
        t.beam((math.cos(a) * 2.43, 6.08, dc + math.sin(a) * 2.43), (math.cos(a) * 2.43, 7.33, dc + math.sin(a) * 2.43), 0.115, M["ivoryShade"])
    t.ball((0, 7.54, dc), 2.48, M["copper"], (1, 0.9, 1), 24)
    t.beam((0, 9.62, dc), (0, 10.37, dc), 0.30, M["ivoryShade"], 10, 0.23)
    t.beam((0, 10.33, dc), (0, 10.75, dc), 0.39, M["copper"], 12, 0.06)
    t.beam((0, 10.72, dc), (0, 11.18, dc), 0.032, M["brass"], 7)
    t.build("town")

    # ---------------- deck: 12 segments, each a part "deck/<i>" built around its own z = 0 ----------------
    n = HALF * 2 // ROW
    for i in range(n):
        zc = -HALF + ROW * (i + 0.5)
        p, a, b = Batch(), -ROW / 2, ROW / 2
        p.box((-1.72, DECK - 0.36, a - 0.03), (1.72, DECK - 0.07, b + 0.03), M["trim"])
        p.box((-1.59, DECK - 0.07, a - 0.03), (1.59, DECK, b + 0.03), M["panels"])
        p.box((-1.4, DECK - 0.43, a - 0.02), (1.4, DECK - 0.34, b + 0.02), M["steel"])
        for s in (-1, 1):
            x = s * RAIL
            p.box((x - 0.10, DECK - 0.10, a - 0.04), (x + 0.10, DECK + 0.045, b + 0.04), M["chamfer"])
            p.beam((x, DECK + 1.05, a - 0.07), (x, DECK + 1.05, b + 0.07), 0.047, M["polished"])
            for y in (0.18, 0.35, 0.52, 0.69, 0.86):
                p.beam((x, DECK + y, a - 0.045), (x, DECK + y, b + 0.045), 0.011, M["steel"], 6)
            for j in range(4):
                u = a + j + 0.5
                p.beam((x - s * 0.035, DECK + 0.03, u), (x, DECK + 1.05, u), 0.026, M["steel"], 6, 0.020)
                p.box((x - 0.071, DECK + 0.021, u - 0.088), (x + 0.071, DECK + 0.058, u + 0.088), M["gunmetal"])
        for j in range(4):
            u = a + j
            p.box((-1.58, DECK + 0.001, u), (1.58, DECK + 0.008, u + 0.026), M["trim"])
            p.box((-0.12, DECK + 0.002, u + 0.20), (0.12, DECK + 0.013, u + 0.56), M["chamfer"])
            p.beam((-1.52, DECK - 0.48, u), (1.52, DECK - 0.48, u + 0.87), 0.048, M["steel"], 6)
        side = 1 if i % 2 else -1
        lx = side * 1.48
        p.beam((lx, DECK, a + 1.0), (lx, DECK + 2.55, a + 1.0), 0.04, M["gunmetal"])
        p.box((lx - 0.11, DECK + 2.42, a + 0.89), (lx + 0.11, DECK + 2.66, a + 1.11), M["warm"])
        p.box((lx - 0.14, DECK + 2.66, a + 0.86), (lx + 0.14, DECK + 2.71, a + 1.14), M["gunmetal"])
        p.box((lx - 0.005, DECK + 2.0, a + 1.02), (lx + 0.005, DECK + 2.28, a + 1.45), M["red"] if i % 3 else M["flagB"])
        for s2 in (-1, 1):
            pz = a + (2.6 if s2 == side else 1.7)
            if any(abs(s2 * 1.36 - fx) < 0.6 and abs(zc + pz - fz) < 1.0 for fx, fz in FREE):
                continue
            p.box((s2 * 1.36 - 0.14, DECK, pz - 0.32), (s2 * 1.36 + 0.14, DECK + 0.3, pz + 0.32), M["planter"])
            for k in range(4):
                p.ball((s2 * 1.36, DECK + 0.36, pz - 0.24 + k * 0.16), 0.12, M["green"], (1, 1, 1), 8)
                p.ball((s2 * 1.36 + 0.05 * math.sin(k * 2 + i), DECK + 0.47, pz - 0.24 + k * 0.16), 0.045,
                       M["flowerA"] if k % 2 else M["flowerB"], (1, 1, 1), 6)
        if i % 2 == 0:
            bx, bz = -side * 1.36, a + 3.3
            p.box((bx - 0.2, DECK + 0.4, bz - 0.5), (bx + 0.2, DECK + 0.46, bz + 0.5), M["bench"])
            p.box((bx - side * 0.17 - 0.03, DECK + 0.46, bz - 0.5), (bx - side * 0.17 + 0.03, DECK + 0.85, bz + 0.5), M["bench"])
            for dz in (-0.42, 0.42):
                p.box((bx - 0.17, DECK, bz + dz - 0.03), (bx + 0.17, DECK + 0.4, bz + dz + 0.03), M["gunmetal"])
        bunt = [(-1.48, DECK + 2.5, a + 1.0), (0, DECK + 2.15, a + 1.0), (1.48, DECK + 2.5, a + 1.0)]
        p.path(bunt, 0.008, M["gunmetal"], 5, 4)
        for k in range(1, 10):
            u = k / 10
            qx, qy = -1.48 + 2.96 * u, DECK + 2.5 - 0.35 * (1 - (2 * u - 1) ** 2)
            p.tri(((qx - 0.08, qy, a + 1.0), (qx + 0.08, qy, a + 1.0), (qx, qy - 0.17, a + 1.0)), [M["red"], M["flagB"], M["brass"]][k % 3])
        o = p.build(f"deck{i}")
        part(f"deck/{i}", [o])

    # ---------------- light and sky ----------------
    S["sun"] = sun((-0.45, -0.6, -0.65), 4.0, "#fff0d8")
    w = S["sc"].world.node_tree
    bg = w.nodes["Background"]
    sky = w.nodes.new("ShaderNodeTexSky") if hasattr(bpy.types, "ShaderNodeTexSky") else None
    bg.inputs[0].default_value, bg.inputs[1].default_value = hexc("#88c8ff"), 1.15
    S["sky_bg"] = bg
    _ = sky
    # neutral view: characters keep their drawn colours, contrast and colour come from GRADE
    EXP = 0.6
    S["flat_cards"] = 2 ** -EXP
    vs = S["sc"].view_settings
    vs.view_transform, vs.exposure = "Standard", EXP
    try:
        vs.look = "None"
    except Exception:
        pass
    style.flat_materials()  # house style (scripts/blender/style.py); this exterior keeps its own sky light
    style.rick_palette()
    S["ink_k"], S["ink_color"] = style.INK_K, style.INK
    # aerial perspective: distant town and cathedral fade toward the horizon colour
    mist = bpy.data.materials.new("air")
    mist.use_nodes = True
    nt = mist.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    pv = nt.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Density"].default_value = 0.0012
    pv.inputs["Color"].default_value = hexc("#d8ecff")
    nt.links.new(pv.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    air = Batch()
    air.box((-90, -1, -60), (90, 30, 60), mist)
    ao = air.build("air")
    ao["noink"] = 1
    ao.visible_shadow = False


def relight(light):
    s, bg = S["sun"].data, S["sky_bg"]
    if light == "golden":
        s.energy, s.color = 4.5, hexc("#ffb070")[:3]
        bg.inputs[0].default_value, bg.inputs[1].default_value = hexc("#f0b890"), 0.9
    elif light == "night":
        s.energy, s.color = 0.3, hexc("#8090ff")[:3]
        bg.inputs[0].default_value, bg.inputs[1].default_value = hexc("#202848"), 0.5
    else:
        s.energy, s.color = 4.0, hexc("#fff0d8")[:3]
        bg.inputs[0].default_value, bg.inputs[1].default_value = hexc("#88c8ff"), 1.15


# outdoor grade (milder curve than the labor), baked in by render.py
