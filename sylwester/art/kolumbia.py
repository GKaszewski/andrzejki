"""Vintage suitcase for the kolumbia station: kolumbia-suitcase.

blender -b -P art/kolumbia.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403


def box(loc, size, mat, bevel=0.06, segments=6):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = bevel, segments
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


reset_scene(256, 256)
leather = glossy("leather", (0.28, 0.06, 0.02), subsurface=0, emission=0, roughness=0.35, coat=0.8)
strap = glossy("strap", (0.1, 0.035, 0.012), subsurface=0, emission=0, roughness=0.4, coat=0.5)
brass = bpy.data.materials.new("brass")
p = brass.node_tree.nodes["Principled BSDF"]
p.inputs["Base Color"].default_value = (1.0, 0.72, 0.3, 1)
p.inputs["Metallic"].default_value = 1.0
p.inputs["Roughness"].default_value = 0.18
sticker_a = glossy("sticker_a", (0.0, 0.25, 0.55), subsurface=0, emission=0, roughness=0.3)
sticker_b = glossy("sticker_b", (0.6, 0.45, 0.02), subsurface=0, emission=0, roughness=0.3)

# body (x = width, z = height, y = depth toward camera is negative)
box((0, 0, 0), (2.0, 0.7, 1.35), leather, bevel=0.14, segments=8)
# two straps over the front, with brass buckles
for x in (-0.55, 0.55):
    box((x, -0.36, 0), (0.2, 0.04, 1.4), strap, bevel=0.015, segments=3)
    box((x, -0.39, 0.25), (0.26, 0.03, 0.2), brass, bevel=0.02, segments=3)
# brass corner caps
for x in (-0.9, 0.9):
    for z in (-0.58, 0.58):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.09, location=(x, -0.31, z), segments=24, ring_count=12)
        bpy.ops.object.shade_smooth()
        bpy.context.object.data.materials.append(brass)
# handle on top
bpy.ops.mesh.primitive_torus_add(major_radius=0.3, minor_radius=0.055, location=(0, 0, 0.72),
                                 rotation=(math.radians(90), 0, 0))
bpy.ops.object.shade_smooth()
handle = bpy.context.object
handle.scale = (1, 0.7, 1)
handle.data.materials.append(strap)
# travel stickers: a round one and a tilted label
bpy.ops.mesh.primitive_cylinder_add(radius=0.2, depth=0.02, location=(-0.05, -0.36, -0.3),
                                    rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(sticker_a)
box((0.05, -0.36, 0.3), (0.34, 0.02, 0.22), sticker_b, bevel=0.02, segments=2).rotation_euler = (0, math.radians(-12), 0)

pivot = bpy.data.objects.new("pivot", None)
bpy.context.collection.objects.link(pivot)
for o in bpy.data.objects:
    if o.type == "MESH":
        o.parent = pivot
pivot.rotation_euler = (math.radians(8), 0, math.radians(-18))
aero_rig()
ortho_camera(2.7)
export("kolumbia-suitcase")
