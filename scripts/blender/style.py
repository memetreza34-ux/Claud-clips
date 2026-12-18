# House style for every Blender set (the Ricks-Clips look), in ONE place so places stop drifting apart:
# flat painted materials (no plastic shine), heavy plum ink on all geometry, ink lines on room edges, neutral view,
# one colour grade. A set builds its geometry and lights, then calls style.finish(exp, ambient). Tune per set only
# the exposure and ambient light, and check every still with `python3 scripts/look_check.py` (numbers vs. reference).
# Rules measured 2026-12-12 (scripts/look_ref.json): bright reference shots sit at saturation ~33 (max ~43), so the
# palette carries the colour, not the grade; strong look = clear flat colour areas + thick lines.
import bpy

from kit import S, box, mat

INK = "#241726"     # outline colour (reference core #201628-#2f1d28), also kit.ink()
INK_K = 1.25        # outline thickness on set geometry (2026-12-13: 1.9 drew room edges heavier than the reference)
SPEC = 0.08         # specular level on non-metal materials: matte paint
ROUGH = 0.85        # minimum roughness on non-metal materials
# 2026-12-13 (2nd pass, measured vs 38 reference frames): ours was too bright (Y .67 vs .42), had no deep darks
# (p2 .19 vs .09), 16 % neon-pure pixels (ref 0.1 %) and flat light. Rick's colours glow because bright light pools
# and a bloom sit on deeper, saturated surfaces: so no blue black-lift, less grade saturation, a soft highlight bloom.
GRADE = ("format=gbrp,split[a][b];[b]curves=all='0/0 0.72/0 1/1',gblur=sigma=22[g];[a][g]blend=all_mode=screen:all_opacity=0.6,"
         "curves=master='0/0 0.2/0.14 0.5/0.47 0.8/0.84 1/0.98',"
         "eq=saturation=1.12:contrast=1.04,vignette=angle=0.45,noise=alls=3:allf=t")

# Palette rule measured 2026-12-13 from all 38 reference frames (k-means): large surfaces are muted and warm
# (wood #c5936e, cream #ebe7e1/#ccb7a1, dusty blue #b5c7d6, lilac #928c9f, saturation 0.15-0.45); strong colours
# (#3d69e1 blue, #debd3c yellow, #b8191a red, #278d9b teal) cover < 10 % of the frame; shadows lean violet (#3f384b).
# rick_palette() applies it to every set material: saturation clamped, pure primaries pulled toward these hues.
SAT_SURFACE, SAT_ACCENT = 1.0, 1.0  # 2026-12-13 Arman: "knallharte, leuchtende Farben, nix Mildes" -> no clamp
EXP_SHIFT = -0.15 # 2026-12-13: palette pass made every room pale; reference midtones sit lower
# light contrast (applied per shot after the set's relight): weaker, violet-blue fill and ambient so shadows get deep
# and coloured (reference: warm key + blue/purple shadows), stronger warm key so light pools glow
AMB_K, AMB_TINT = 0.75, (0.66, 0.64, 1.0)
FILL_K, FILL_TINT = 0.7, (0.72, 0.72, 1.0)
KEY_K = 1.3
V_SURF = 0.95     # brightest a large non-accent surface may be
# 2026-12-13 2nd pass: our frames had saturation p75 .92 / p90 .97 (every surface maxed), Rick's bright rooms
# p75 .46-.59 / p90 .69-.85 with 16-43 % near-neutral area: strong colour sits on few hues next to calm cream/white,
# that is what makes it glow. Large surfaces capped here; accents (named per set) stay at full strength.
S_SURF = 0.72
SKIP = ("edgeInk", "flame", "ink", "card", "haze", "air", "body", "fx")


def room_edges(x0=-4.0, x1=4.0, z0=-3.0, z1=3.0, h=3.2, w=0.03):
    """drawn ink lines where floor, walls and ceiling meet (back wall at z0, side walls at x0/x1); the reference
    draws every room edge, inverted-hull outlines cannot (the room is seen from inside)"""
    m = mat("edgeInk", INK, 1.0)
    for lo, hi in (((x0, 0, z0), (x1, w, z0 + w)), ((x0, h - w, z0), (x1, h, z0 + w)),
                   ((x0 + w, 0, z0), (x0 + 2 * w, w, z1)), ((x1 - 2 * w, 0, z0), (x1 - w, w, z1)),
                   ((x0 + w, h - w, z0), (x0 + 2 * w, h, z1)), ((x1 - 2 * w, h - w, z0), (x1 - w, h, z1)),
                   ((x0, 0, z0), (x0 + 1.3 * w, h, z0 + 1.3 * w)), ((x1 - 1.3 * w, 0, z0), (x1, h, z0 + 1.3 * w))):
        box(*lo, *hi, m, 0)["noink"] = 1


def flat_materials(skip=("flame", "edgeInk")):
    """matte paint on everything except metal and glowing parts"""
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.startswith(skip):
            continue
        b = m.node_tree.nodes.get("Principled BSDF")
        if not b or b.inputs["Metallic"].default_value > 0.5 or b.inputs["Emission Strength"].default_value > 0.5:
            continue
        if "Specular IOR Level" in b.inputs:
            b.inputs["Specular IOR Level"].default_value = SPEC
        b.inputs["Roughness"].default_value = max(ROUGH, b.inputs["Roughness"].default_value)


def _muted(rgba, accent):
    import colorsys
    r, g, b = rgba[:3]
    # linear -> display-ish for the HSV decision, back afterwards
    r, g, b = (max(0.0, c) ** (1 / 2.2) for c in (r, g, b))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    s = min(s, SAT_ACCENT if accent else SAT_SURFACE)
    if not accent:
        s = min(s, S_SURF)
        v = min(v, V_SURF)
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, s, v)
    return (r ** 2.2, g ** 2.2, b ** 2.2, rgba[3] if len(rgba) > 3 else 1.0)


def rick_palette(accents=()):
    """clamp every set material to the reference palette; materials whose name starts with one of `accents` may
    stay strong (the < 10 % accent colours: a sign, a cup, the toast)"""
    for m in bpy.data.materials:
        if not m.use_nodes or m.name.startswith(SKIP):
            continue
        acc = m.name.startswith(tuple(accents))
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                n.inputs["Base Color"].default_value = _muted(n.inputs["Base Color"].default_value, acc)
            elif n.type == "MIX" and getattr(n, "data_type", "") == "RGBA":
                for k in (6, 7):
                    n.inputs[k].default_value = _muted(n.inputs[k].default_value, acc)
            elif n.type == "RGB":
                n.outputs[0].default_value = _muted(n.outputs[0].default_value, acc)


def finish(exp=1.0, ambient=(0.8, 0.78, 0.86), ambient_k=0.8, accents=()):
    """call at the end of a set's build(): flat materials, ink weight, neutral view at exposure exp, ambient light.
    Characters (flat cards) keep their drawn colours: exposure brightens the room, not the drawings."""
    flat_materials()
    rick_palette(accents)
    S["ink_k"], S["ink_color"] = INK_K, INK
    S["flat_cards"] = 2 ** -(exp + EXP_SHIFT)
    vs = S["sc"].view_settings
    vs.view_transform, vs.exposure = "Standard", exp + EXP_SHIFT
    try:
        vs.look = "None"
    except Exception:
        pass
    bg = S["sc"].world.node_tree.nodes["Background"]
    amb = tuple(a * t for a, t in zip(ambient, AMB_TINT))
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*amb, 1), ambient_k * AMB_K


def contrast():
    """call after every relight(): fill lights weaker and cooler, key (sun) stronger"""
    for o in S["world"].objects:
        if o.type != "LIGHT":
            continue
        d = o.data
        if o.name.startswith("fill"):
            d.energy *= FILL_K
            if "c0" not in o:  # relight() sets energies, not colours: tint from the built colour, once
                o["c0"] = list(d.color)
            d.color = tuple(c * t for c, t in zip(o["c0"], FILL_TINT))
        elif o.name.startswith("sun"):
            d.energy *= KEY_K
