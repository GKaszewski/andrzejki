"""Szkocja station: sealed envelope with a wax "H" (Hogmanay). blender -b -P art/szkocja.py"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403
import bmesh  # noqa: E402

W, H = 720, 520
EW, EH = 2.4, 1.6  # envelope width / height


def paper():
    m = glossy("paper", (0.92, 0.72, 0.42), subsurface=0.2, emission=0, roughness=0.6, coat=0.15)
    n, lk = m.node_tree.nodes, m.node_tree.links
    p = n["Principled BSDF"]
    noise = n.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 60
    noise.inputs["Detail"].default_value = 8
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    lk.new(noise.outputs["Fac"], bump.inputs["Height"])
    lk.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


def slab(name, verts, depth, y, mat):
    """Flat polygon in the XZ plane, given thickness toward the camera."""
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, z in verts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in ext["geom"]:
        if isinstance(v, bmesh.types.BMVert):
            v.co.y -= depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    b = ob.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = 0.012, 3
    me.materials.append(mat)
    return ob


reset_scene(W, H)
pm = paper()
hw, hh = EW / 2, EH / 2
body = slab("body", [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)], 0.03, 0, pm)
# side and bottom flaps (slightly darker crease shading comes from their own bevels)
slab("left", [(-hw, -hh), (0, -0.05), (-hw, hh)], 0.012, -0.03, pm)
slab("right", [(hw, -hh), (hw, hh), (0, -0.05)], 0.012, -0.03, pm)
slab("bottom", [(-hw, -hh), (hw, -hh), (0, 0.02)], 0.012, -0.042, pm)
slab("top", [(-hw, hh), (0, -0.12), (hw, hh)], 0.012, -0.054, pm)

# wax seal: irregular blob with a raised ring and an embossed H
wax = glossy("wax", (0.32, 0.005, 0.01), subsurface=0.3, emission=0, roughness=0.22)
bpy.ops.mesh.primitive_cylinder_add(radius=0.34, depth=0.08, vertices=96, location=(0, -0.11, -0.1),
                                    rotation=(math.radians(90), 0, 0))
seal = bpy.context.object
for v in seal.data.vertices:  # wobbly poured edge
    a = math.atan2(v.co.y, v.co.x)
    k = 1 + 0.06 * math.sin(5 * a) + 0.03 * math.sin(11 * a + 1)
    v.co.x *= k
    v.co.y *= k
b = seal.modifiers.new("bevel", "BEVEL")
b.width, b.segments = 0.035, 5
seal.modifiers.new("sub", "SUBSURF").levels = 1
bpy.ops.object.shade_smooth()
seal.data.materials.append(wax)
bpy.ops.mesh.primitive_torus_add(major_radius=0.24, minor_radius=0.018, location=(0, -0.155, -0.1),
                                 rotation=(math.radians(90), 0, 0))
bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(wax)
bpy.ops.object.text_add(location=(0, -0.15, -0.1), rotation=(math.radians(90), 0, 0))
t = bpy.context.object
t.data.body = "H"
t.data.align_x, t.data.align_y = "CENTER", "CENTER"
t.data.size = 0.3
t.data.extrude = 0.02
t.data.bevel_depth = 0.006
t.data.materials.append(wax)

# a little tilt so the envelope doesn't look like a flat sticker
pivot = bpy.data.objects.new("pivot", None)
bpy.context.collection.objects.link(pivot)
for o in bpy.data.objects:
    if o.type in {"MESH", "FONT"}:
        o.parent = pivot
pivot.rotation_euler = (math.radians(8), math.radians(-6), 0)
aero_rig()
ortho_camera(2.95)
export("szkocja-envelope")
