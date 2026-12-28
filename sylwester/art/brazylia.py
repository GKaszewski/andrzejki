"""Brazylia station: glossy candy colour wheel. blender -b -P art/brazylia.py

Segment order MUST match COLORS in src/stations/brazylia.tsx: segment 0 starts at
12 o'clock and they run clockwise. The app spins this image around its centre, so the
wheel is centred and fills the frame.
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403
import bmesh  # noqa: E402

HEX = ["#ef4444", "#facc15", "#f8fafc", "#22c55e", "#f472b6", "#f97316", "#3b82f6", "#a855f7"]
N = len(HEX)
R = 1.0  # outer radius of the coloured area
GAP = 0.025


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def at(theta, r):
    """Point on the face (camera looks along +Y): theta clockwise from 12 o'clock."""
    return (r * math.sin(theta), 0, r * math.cos(theta))


def wedge(i, mat):
    a0, a1 = 2 * math.pi * i / N, 2 * math.pi * (i + 1) / N
    bm = bmesh.new()
    pad = GAP / R
    arc = [bm.verts.new(at(a0 + pad + (a1 - a0 - 2 * pad) * k / 24, R - GAP)) for k in range(25)]
    mid = (a0 + a1) / 2
    tip = bm.verts.new(at(mid, GAP / math.sin(math.pi / N)))
    face = bm.faces.new([tip] + arc)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in ext["geom"]:
        if isinstance(v, bmesh.types.BMVert):
            v.co.y -= 0.1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(f"w{i}")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(f"w{i}", me)
    bpy.context.collection.objects.link(ob)
    b = ob.modifiers.new("bevel", "BEVEL")
    b.width, b.segments, b.limit_method = 0.05, 6, "ANGLE"
    ob.modifiers.new("wn", "WEIGHTED_NORMAL")
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)


reset_scene(720, 720)
gold = bpy.data.materials.new("gold")
gold.use_nodes = True
g = gold.node_tree.nodes["Principled BSDF"]
g.inputs["Base Color"].default_value = (0.95, 0.7, 0.3, 1)
g.inputs["Metallic"].default_value = 1.0
g.inputs["Roughness"].default_value = 0.2

for i, h in enumerate(HEX):
    rgb = srgb(h)
    wedge(i, glossy(f"c{i}", rgb, subsurface=0.1, emission=0.05, roughness=0.25))

# gold backing disc shows through the gaps, and a rolled rim around the edge
bpy.ops.mesh.primitive_cylinder_add(radius=R, depth=0.05, vertices=128, location=(0, 0.04, 0),
                                    rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(gold)
bpy.ops.mesh.primitive_torus_add(major_radius=R + 0.035, minor_radius=0.06, major_segments=128,
                                 minor_segments=24, location=(0, -0.02, 0), rotation=(math.radians(90), 0, 0))
bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(gold)
# rivets on the rim, one per segment boundary
for i in range(N):
    x, _, z = at(2 * math.pi * i / N, R + 0.035)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, location=(x, -0.08, z))
    bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(gold)

aero_rig()
ortho_camera(2 * (R + 0.1))
export("brazylia-wheel")
