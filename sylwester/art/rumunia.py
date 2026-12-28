"""Brass listening horn (ear trumpet) for the rumunia station: rumunia-horn.

blender -b -P art/rumunia.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

reset_scene(320, 320)
brass = metal("brass", (1.0, 0.68, 0.26), roughness=0.14)
dark = glossy("inside", (0.03, 0.015, 0.005), subsurface=0, emission=0, roughness=0.3)

# a curved tube that flares into the bell: sweep a circle along a curve, radius grows
cu = bpy.data.curves.new("horn", "CURVE")
cu.dimensions = "3D"
cu.bevel_depth = 0.1
cu.bevel_resolution = 8
cu.use_fill_caps = False
sp = cu.splines.new("BEZIER")
pts = [(-1.0, -0.7), (-0.75, 0.0), (-0.1, 0.45), (0.85, 0.35)]
sp.bezier_points.add(len(pts) - 1)
for i, (bp, (x, z)) in enumerate(zip(sp.bezier_points, pts)):
    bp.co = (x, 0, z)
    bp.handle_left_type = bp.handle_right_type = "AUTO"
    bp.radius = (0.6, 0.8, 1.6, 6.0)[i]
horn = bpy.data.objects.new("horn", cu)
bpy.context.collection.objects.link(horn)
cu.materials.append(brass)
bpy.context.view_layer.objects.active = horn
horn.select_set(True)
bpy.ops.object.convert(target="MESH")
horn.modifiers.new("s", "SOLIDIFY").thickness = 0.02
bpy.ops.object.shade_smooth()

# dark opening of the bell, so it reads as a horn you listen into
bpy.ops.mesh.primitive_circle_add(vertices=64, radius=0.56, fill_type="NGON", location=(0.83, 0, 0.35),
                                  rotation=(0, math.radians(90), 0))
bpy.context.object.data.materials.append(dark)
# earpiece knob
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.1, location=(-1.0, 0, -0.72), segments=24, ring_count=12)
bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(brass)

pivot = bpy.data.objects.new("pivot", None)
bpy.context.collection.objects.link(pivot)
for o in bpy.data.objects:
    if o.type == "MESH":
        o.parent = pivot
pivot.rotation_euler = (0, 0, math.radians(-35))  # turn the bell a little toward the camera
reflection_world()
aero_rig()
ortho_camera(2.6)
export("rumunia-horn")
