"""Gold coin for the filipiny station (round things bring money): filipiny-coin.

blender -b -P art/filipiny.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

reset_scene(192, 192)
gold = metal("gold", (1.0, 0.74, 0.3), roughness=0.16)

# coin body facing the camera
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1.0, depth=0.16, rotation=(math.radians(90), 0, 0))
coin = bpy.context.object
b = coin.modifiers.new("b", "BEVEL")
b.width, b.segments = 0.04, 4
bpy.ops.object.shade_smooth()
coin.data.materials.append(gold)
# raised rim and a raised star in the middle
bpy.ops.mesh.primitive_torus_add(major_radius=0.86, minor_radius=0.035, location=(0, -0.08, 0),
                                 rotation=(math.radians(90), 0, 0))
bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(gold)
t = bpy.data.curves.new("star", "FONT")
t.body = "★"
t.size = 1.1
t.align_x, t.align_y = "CENTER", "CENTER"
t.extrude = 0.03
t.bevel_depth = 0.01
star = bpy.data.objects.new("star", t)
bpy.context.collection.objects.link(star)
star.location = (0, -0.09, 0)
star.rotation_euler = (math.radians(90), 0, 0)
t.materials.append(gold)

pivot = bpy.data.objects.new("pivot", None)
bpy.context.collection.objects.link(pivot)
for o in bpy.data.objects:
    if o.type in {"MESH", "FONT"}:
        o.parent = pivot
pivot.rotation_euler = (0, 0, math.radians(-25))  # a slight turn so the edge catches light
reflection_world()
aero_rig()
ortho_camera(2.3)
export("filipiny-coin")
