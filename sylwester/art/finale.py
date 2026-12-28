"""Finale sprites: finale-clock (Puerta del Sol style face, no hands) and finale-glass.

blender -b -P art/finale.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]


def facing(o):
    """Rotate an object built in the XY plane to face the camera (which looks along +Y)."""
    o.rotation_euler.x = math.radians(90)


# ---- clock ------------------------------------------------------------------
reset_scene(360, 360)
face = glossy("face", (0.9, 0.88, 0.82), subsurface=0, emission=0, roughness=0.3, coat=0.8)
ink = glossy("ink", (0.01, 0.01, 0.012), subsurface=0, emission=0, roughness=0.3)
gold = metal("gold", (1.0, 0.72, 0.3), roughness=0.15)

bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=1.0, depth=0.06)
facing(bpy.context.object)
bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(face)
for r, w in ((1.06, 0.07), (0.8, 0.012)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=w, major_segments=128, location=(0, -0.04, 0))
    facing(bpy.context.object)
    bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(gold)
# minute ticks
for i in range(60):
    a = math.radians(i * 6)
    big = i % 5 == 0
    bpy.ops.mesh.primitive_cube_add(location=(math.sin(a) * 0.9, -0.035, math.cos(a) * 0.9))
    t = bpy.context.object
    t.scale = (0.008 if not big else 0.016, 0.004, 0.035 if not big else 0.06)
    t.rotation_euler = (0, a, 0)
    t.data.materials.append(ink)
# roman numerals, upright like on the Puerta del Sol clock
for i, numeral in enumerate(ROMAN):
    a = math.radians(i * 30)
    cu = bpy.data.curves.new(numeral, "FONT")
    cu.body = numeral
    cu.size = 0.17
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    cu.extrude = 0.005
    o = bpy.data.objects.new(numeral, cu)
    bpy.context.collection.objects.link(o)
    o.location = (math.sin(a) * 0.64, -0.04, math.cos(a) * 0.64)
    facing(o)
    cu.materials.append(ink)
# centre boss the CSS hands pivot on
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(0, -0.06, 0), segments=24, ring_count=12)
bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(gold)
reflection_world(0.8)
aero_rig()
ortho_camera(2.3)
export("finale-clock")

# ---- champagne flute ----------------------------------------------------------
reset_scene(240, 480)
glass_mat = glass("flute")
wine = glossy("champagne", (0.9, 0.55, 0.06), subsurface=0, emission=0.08, roughness=0.05)
p = wine.node_tree.nodes["Principled BSDF"]
p.inputs["Transmission Weight"].default_value = 0.6


def lathe(name, profile, mat, thickness=None, smooth=True):
    """Spin an (r, z) profile around Z."""
    me = bpy.data.meshes.new(name)
    verts = [(r, 0, z) for r, z in profile]
    edges = [(i, i + 1) for i in range(len(verts) - 1)]
    me.from_pydata(verts, edges, [])
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    s = o.modifiers.new("screw", "SCREW")
    s.steps = s.render_steps = 64
    if thickness:
        o.modifiers.new("solid", "SOLIDIFY").thickness = thickness
    if smooth:
        o.modifiers.new("sub", "SUBSURF").levels = 2
    o.data.materials.append(mat)
    for poly in o.data.polygons:
        poly.use_smooth = True
    return o


# foot, stem and bowl of the flute
lathe("flute", [(0.0, -1.6), (0.45, -1.58), (0.42, -1.54), (0.06, -1.5), (0.04, -0.6),
                (0.12, -0.45), (0.24, 0.1), (0.27, 0.9), (0.26, 1.3)], glass_mat, thickness=0.02)
# champagne filling most of the bowl
lathe("wine", [(0.0, -0.44), (0.08, -0.43), (0.15, -0.3), (0.215, 0.1), (0.238, 0.5), (0.245, 0.75), (0.0, 0.75)], wine,
      smooth=False)
# a few bubbles rising
for i, z in enumerate((-0.2, 0.05, 0.3, 0.5, 0.65)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.022 - i * 0.002, location=(0.03 * (-1) ** i, -0.05, z),
                                         segments=16, ring_count=8)
    bpy.context.object.data.materials.append(glass_mat)
reflection_world(1.0)
aero_rig()
ortho_camera(3.4)
export("finale-glass")
