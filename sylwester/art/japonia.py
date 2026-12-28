"""Japonia station: hexagonal lacquered omikuji box, flat face to camera.
blender -b -P art/japonia.py

The kanji label is HTML laid over the front face, so the face is left plain.
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

W, H = 360, 540


def hexprism(name, r, depth, z, mat, bevel=0.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=r, depth=depth, location=(0, 0, z))
    ob = bpy.context.object
    ob.name = name
    b = ob.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = bevel, 4
    bpy.ops.object.shade_smooth()
    ob.modifiers.new("wn", "WEIGHTED_NORMAL")  # keeps the flat faces flat after smoothing
    ob.data.materials.append(mat)
    return ob


reset_scene(W, H)
vermilion = glossy("lacquer", (0.4, 0.018, 0.01), subsurface=0.0, emission=0, roughness=0.18)
black = glossy("black", (0.012, 0.01, 0.01), subsurface=0.0, emission=0, roughness=0.15)
gold = bpy.data.materials.new("gold")
gold.use_nodes = True
g = gold.node_tree.nodes["Principled BSDF"]
g.inputs["Base Color"].default_value = (0.9, 0.62, 0.22, 1)
g.inputs["Metallic"].default_value = 1.0
g.inputs["Roughness"].default_value = 0.22

hexprism("body", 0.62, 2.0, 0, vermilion)
hexprism("cap", 0.68, 0.14, 1.05, black)
hexprism("foot", 0.68, 0.14, -1.05, black)
hexprism("band_t", 0.635, 0.05, 0.86, gold, bevel=0.01)
hexprism("band_b", 0.635, 0.05, -0.86, gold, bevel=0.01)
# hole in the lid the stick comes out of
bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.04, location=(0, 0, 1.13))
hole = bpy.context.object
hole.data.materials.append(glossy("hole", (0.0, 0.0, 0.0), subsurface=0, emission=0, roughness=0.9, coat=0))
# a slight turn so two side faces show and the hexagon reads as 3D
for o in bpy.data.objects:
    if o.type == "MESH":
        o.rotation_euler.z += math.radians(12)
aero_rig()
ortho_camera(2.85)
# look a little down onto the lid
cam = bpy.context.scene.camera
cam.location = (0, -10, 2.0)
cam.rotation_euler = (math.radians(79), 0, 0)
export("japonia-box")
