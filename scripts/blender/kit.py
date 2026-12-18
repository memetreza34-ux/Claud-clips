# Shared Blender helpers for the Claud-Clips Blender pipeline (scripts/blender/README.md): scene and render setup,
# painted-look materials, geometry helpers written in the clip's three.js coordinates (x right, y up, z toward the
# camera; T() converts to Blender's z-up), practical lamps, ink outlines, and the card pool that places the clip's
# 2D character and effect drawings per frame from the export (scripts/blender/export.mjs).
import math

import bpy
from mathutils import Matrix, Vector

S = {}  # scene state: sc, world, cards collections, FLAME, INK, pools

# three.js (y up) -> Blender (z up): (x, y, z) -> (x, -z, y)
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
SU = 0.00216  # metres per design unit of the character canvas (src/videos/pigeon/cast.ts)


def T(x, y, z):
    return Vector((x, -z, y))


def hexc(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (a,)


# ---------------- scene ----------------
def setup(scale=50, samples=48, fast=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for k in ("body_me", "fx_me"):  # meshes of the last place are gone after the reset (clips with several places)
        S.pop(k, None)
    sc = bpy.context.scene
    engines = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, scale
    sc.render.film_transparent = False
    sc.render.use_persistent_data = True
    ee = sc.eevee
    for k, v in (("taa_render_samples", samples), ("use_raytracing", not fast), ("use_shadows", True), ("volumetric_tile_size", "4"),
                 ("volumetric_samples", 64), ("use_volumetric_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 8)):
        if hasattr(ee, k):
            try:
                setattr(ee, k, v)
            except Exception:
                pass
    vs = sc.view_settings
    looks = {i.identifier for i in vs.bl_rna.properties["view_transform"].enum_items}
    vs.view_transform = "Standard" if "Standard" in looks else "AgX"
    try:
        vs.look = "Medium High Contrast"
    except Exception:
        pass
    vs.exposure = 1.35
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 92
    cw, cc = bpy.data.collections.new("World"), bpy.data.collections.new("Cards")
    sc.collection.children.link(cw)
    sc.collection.children.link(cc)
    w = bpy.data.worlds.new("W")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.09, 0.06, 0.16, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.2
    S.update(sc=sc, world=cw, cards=cc, pool=[], mats={}, imgs={}, fast=fast)
    S["FLAME"] = mat("flame", "#ffb050", 1.0, 0.0, "#ffb050", 18.0)
    cd = bpy.data.cameras.new("cam")
    cd.sensor_fit = "VERTICAL"
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = 2.8
    cam = bpy.data.objects.new("cam", cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    S["cam"] = cam
    return sc


# ---------------- materials ----------------
def mat(name, color, rough=0.75, metal=0.0, emit=None, emit_k=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = hexc(emit)
        b.inputs["Emission Strength"].default_value = emit_k
    return m


def pattern_mat(name, base, accent, kind, scale=10.0, rough=0.8):
    """procedural painted look: dots (wallpaper, leather buttons), grain (wood), noise (carpet)"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value = hexc(base)
    mix.inputs[7].default_value = hexc(accent)
    if kind == "dots":
        vo = nt.nodes.new("ShaderNodeTexVoronoi")
        vo.inputs["Scale"].default_value = scale
        vo.inputs["Randomness"].default_value = 0.0
        nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.10
        ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
        ramp.color_ramp.elements[1].position = 0.13
        ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
        nt.links.new(vo.outputs["Distance"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], mix.inputs["Factor"])
    elif kind == "grain":
        wv = nt.nodes.new("ShaderNodeTexWave")
        wv.inputs["Scale"].default_value = scale
        wv.inputs["Distortion"].default_value = 6.0
        wv.inputs["Detail"].default_value = 3.0
        nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
        nt.links.new(wv.outputs["Fac"], mix.inputs["Factor"])
    elif kind in ("tiles", "checker"):
        # tiles: square tiles with light grout (accent = grout); checker: two-colour floor squares
        if kind == "tiles":
            tx = nt.nodes.new("ShaderNodeTexBrick")
            tx.offset = 0.0
            tx.inputs["Scale"].default_value = scale
            tx.inputs["Mortar Size"].default_value = 0.025
            tx.inputs["Brick Width"].default_value = 0.5
            tx.inputs["Row Height"].default_value = 0.5
            tx.inputs["Color1"].default_value = (0, 0, 0, 1)
            tx.inputs["Color2"].default_value = (0.08, 0.08, 0.08, 1)
            tx.inputs["Mortar"].default_value = (1, 1, 1, 1)
            # walls: brick runs in its own (u, v) = (along the wall, up), for back (x) and side walls (y) alike
            sep, add, comb = nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeMath"), nt.nodes.new("ShaderNodeCombineXYZ")
            nt.links.new(tc.outputs["Object"], sep.inputs[0])
            nt.links.new(sep.outputs[0], add.inputs[0])
            nt.links.new(sep.outputs[1], add.inputs[1])
            nt.links.new(add.outputs[0], comb.inputs[0])
            nt.links.new(sep.outputs[2], comb.inputs[1])
            nt.links.new(comb.outputs[0], tx.inputs["Vector"])
            nt.links.new(tx.outputs["Color"], mix.inputs["Factor"])
            nt.links.new(mix.outputs[2], b.inputs["Base Color"])
            return m
        else:
            tx = nt.nodes.new("ShaderNodeTexChecker")
            tx.inputs["Scale"].default_value = scale
            tx.inputs["Color1"].default_value = (1, 1, 1, 1)
            tx.inputs["Color2"].default_value = (0, 0, 0, 1)
        nt.links.new(tc.outputs["Object"], tx.inputs["Vector"])
        nt.links.new(tx.outputs["Color"], mix.inputs["Factor"])
    else:
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = scale
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        nt.links.new(nz.outputs["Fac"], mix.inputs["Factor"])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    return m


def emissive(name, color, k):
    m = mat(name, color, 0.9, 0.0, color, k)
    return m


# ---------------- geometry (three.js coordinates) ----------------
def bevel(o, w=0.008):
    md = o.modifiers.new("bev", "BEVEL")
    md.width = w
    md.segments = 2
    md.limit_method = "ANGLE"


def link(o, coll=None):
    for c in o.users_collection:
        c.objects.unlink(o)
    (coll or S["world"]).objects.link(o)
    return o


def spin(o, ang):
    """turn a box() object about its own vertical axis (box() bakes world coordinates, so rotation_euler would
    swing it around the world origin)"""
    from mathutils import Matrix
    c = sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices)
    o.data.transform(Matrix.Translation(c) @ Matrix.Rotation(ang, 4, "Z") @ Matrix.Translation(-c))
    return o


def box(x0, y0, z0, x1, y1, z1, m, bev=0.006):
    a, b = T(x0, y0, z0), T(x1, y1, z1)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(a + b) / 2)
    o = bpy.context.object
    o.scale = (abs(b.x - a.x), abs(b.y - a.y), abs(b.z - a.z))
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    if bev and min(o.dimensions) > 3 * bev:
        bevel(o, bev)
    return link(o)


def cyl(r, h, x, y, z, m, seg=16, r2=None):
    """upright cylinder (cone if r2), base at y"""
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=T(x, y + h / 2, z))
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return link(o)


def ball(r, x, y, z, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=10, location=T(x, y, z))
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return link(o)


def lamp(x, y, z, watts, color="#ffc070", radius=0.03):
    ld = bpy.data.lights.new("lamp", "POINT")
    ld.energy = watts
    ld.color = hexc(color)[:3]
    ld.shadow_soft_size = radius
    o = bpy.data.objects.new("lamp", ld)
    o.location = T(x, y, z)
    S["world"].objects.link(o)
    return o


def flame(x, y, z, r=0.014):
    o = ball(r, x, y, z, S["FLAME"])
    o.scale = (0.6, 0.6, 1.5)
    return o


def sun(direction3, energy, color):
    """sun light travelling along direction3 (three.js coordinates)"""
    sd = bpy.data.lights.new("sun", "SUN")
    sd.energy = energy
    sd.color = hexc(color)[:3]
    sd.angle = math.radians(1.5)
    o = bpy.data.objects.new("sun", sd)
    S["world"].objects.link(o)
    o.rotation_euler = T(*direction3).normalized().to_track_quat("-Z", "Y").to_euler()
    return o


def haze(center3, size, density=0.012, color="#ffe2c0"):
    if S.get("fast"):
        return None
    bpy.ops.mesh.primitive_cube_add(size=1, location=T(*center3))
    hz = bpy.context.object
    hz.scale = size
    m = bpy.data.materials.new("haze")
    m.use_nodes = True
    m.node_tree.nodes.remove(m.node_tree.nodes["Principled BSDF"])
    pv = m.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Density"].default_value = density
    pv.inputs["Color"].default_value = hexc(color)
    m.node_tree.links.new(pv.outputs[0], m.node_tree.nodes["Material Output"].inputs["Volume"])
    hz.data.materials.append(m)
    link(hz)
    hz.visible_shadow = False
    hz["noink"] = 1
    return hz


def ink(color=None):
    """cartoon outlines: an inverted-hull shell (back faces only) on every world mesh"""
    m = bpy.data.materials.new("ink")
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = hexc(color or S.get("ink_color", "#241626"))
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1.0
    m.use_backface_culling = True
    for o in list(S["world"].objects):
        if o.type != "MESH" or o.get("noink") or (o.data.materials and o.data.materials[0] == S["FLAME"]):
            continue
        o.data.materials.append(m)
        sm = o.modifiers.new("ink", "SOLIDIFY")
        sm.thickness = S.get("ink_k", 1.0) * max(0.007, min(0.02, 0.007 + 0.008 * max(o.dimensions) / 2))
        sm.offset = 1.0
        sm.use_flip_normals = True
        sm.use_rim = False
        sm.material_offset = len(o.data.materials) - 1


# ---------------- cards from the export ----------------
def _plane(name, x0, x1, y0, y1):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, (u, v) in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = (u, v)
    me.materials.append(None)
    return me


def _card_mat(key, path, body, soft):
    m = S["mats"].get(key)
    if m:
        return m
    img = bpy.data.images.load(path, check_existing=True)
    m = bpy.data.materials.new("card")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = img
    tx.interpolation = "Cubic"
    nt.links.new(tx.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(tx.outputs["Alpha"], b.inputs["Alpha"])
    nt.links.new(tx.outputs["Color"], b.inputs["Emission Color"])
    # characters are lit by the room but keep their drawn colours; effect drawings (badges, puffs) are unlit
    b.inputs["Emission Strength"].default_value = 0.5 if body else 0.62
    if not body and S.get("flat_cards"):
        b.inputs["Emission Strength"].default_value = S["flat_cards"]
    if body and S.get("flat_cards"):
        # sets with flat_cards: characters show their drawn colours exactly (like the three.js cards), the room light
        # does not tint them; they still cast shadows
        b.inputs["Emission Strength"].default_value = S["flat_cards"]
        nt.links.remove(nt.links[[l.to_socket for l in nt.links].index(b.inputs["Base Color"])])
        b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Roughness"].default_value = 0.9
    if not body:
        b.inputs["Base Color"].default_value = (0, 0, 0, 1)
        nt.links.remove(nt.links[[l.to_socket for l in nt.links].index(b.inputs["Base Color"])])
    if hasattr(m, "surface_render_method"):
        m.surface_render_method = "BLENDED" if soft else "DITHERED"
    S["mats"][key] = m
    return m


def place_cards(cards, files, card_dir):
    """put this frame's drawings in place (three.js world matrices from the export)"""
    if "body_me" not in S:
        S["body_me"] = _plane("body", -300 * SU, 300 * SU, (975 - 1000) * SU, 975 * SU)
        S["fx_me"] = _plane("fx", -0.5, 0.5, -0.5, 0.5)
    pool = S["pool"]
    while len(pool) < len(cards):
        o = bpy.data.objects.new("card", S["body_me"])
        S["cards"].objects.link(o)
        o.material_slots[0].link = "OBJECT"
        pool.append(o)
    for i, o in enumerate(pool):
        if i >= len(cards):
            o.hide_render = True
            continue
        c = cards[i]
        o.hide_render = False
        o.data = S["body_me"] if c["body"] else S["fx_me"]
        o.material_slots[0].link = "OBJECT"
        o.material_slots[0].material = _card_mat(c["k"], f"{card_dir}/{files[c['k']]}", c["body"], c.get("soft"))
        e = c["m"]
        o.matrix_world = C @ Matrix([[e[col * 4 + row] for col in range(4)] for row in range(4)])
        o.visible_shadow = bool(c["body"])


def place_camera(frame):
    cam = S["cam"]
    e = frame["cam"]
    cam.matrix_world = C @ Matrix([[e[col * 4 + row] for col in range(4)] for row in range(4)])
    cam.data.angle_y = math.radians(frame["fov"])
    cam.data.dof.focus_distance = max(0.3, (T(*frame["focus"]) - cam.matrix_world.translation).length)


# ---------------- moving parts ----------------
def part(name, objs):
    """register objects as the three.js part `name` (w.parts in the TS set). Build them in three.js world coordinates
    as they stand when the part's group is at the origin; place_parts moves them like the group each frame."""
    S.setdefault("parts", {})[name] = [(o, o.matrix_world.copy()) for o in objs]


def place_parts(parts):
    reg = S.get("parts", {})
    for p in parts:
        for o, base in reg.get(p["n"], []):
            e = p["m"]
            M = Matrix([[e[col * 4 + row] for col in range(4)] for row in range(4)])
            o.matrix_world = C @ M @ C.inverted() @ base
            o.hide_render = not p["v"]
