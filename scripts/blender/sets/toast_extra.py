# Blender extras of the toast clip (src/videos/toast/sets.ts, extra()): the three-metre table with a ladder in the labor
# and the toast that falls off it. Parts "tower" and "turmToast" are moved and shown by the export like in three.js.
import math

import bpy

from kit import T, box, link, mat, part
from labor import toast

TX, TZ, TOP = 0.95, 0.75, 3.0


def extend(place):
    if place != "labor":
        return
    wood, dark = mat("tallWood", "#ffc21a", 0.6), mat("tallDark", "#e0402a", 0.6)  # vivid: built after style.finish
    objs = [box(TX - 0.36, TOP - 0.05, TZ - 0.3, TX + 0.36, TOP, TZ + 0.3, wood)]
    for dx in (-0.31, 0.27):
        for dz in (-0.25, 0.21):
            objs.append(box(TX + dx, 0, TZ + dz, TX + dx + 0.04, TOP - 0.05, TZ + dz + 0.04, dark))
    for y in (0.9, 1.9):
        objs.append(box(TX - 0.31, y, TZ - 0.25, TX + 0.31, y + 0.04, TZ - 0.21, dark))
    lz0, lz1 = TZ + 1.0, TZ + 0.32
    tilt = math.atan2(lz0 - lz1, TOP)
    for dx in (-0.18, 0.15):
        bpy.ops.mesh.primitive_cube_add(size=1, location=T(TX + dx, 1.525 * math.cos(tilt), lz0 - 1.525 * math.sin(tilt)))
        o = bpy.context.object
        o.scale = (0.036, 0.036, 3.05)
        o.rotation_euler = (-tilt, 0, 0)
        o.data.materials.append(wood)
        objs.append(link(o))
    for i in range(1, 10):
        t = i / 10
        objs.append(box(TX - 0.18, t * TOP * 0.98 - 0.012, lz0 + (lz1 - lz0) * t - 0.012, TX + 0.17, t * TOP * 0.98 + 0.012,
                        lz0 + (lz1 - lz0) * t + 0.012, wood, 0))
    part("tower", objs)
    part("turmToast", toast())
