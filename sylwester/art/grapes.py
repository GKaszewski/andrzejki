"""Grape sprites, one per GrapeState. blender -b -P art/grapes.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403

LOOKS = {
    "sweet": lambda: glossy("sweet", (0.16, 0.005, 0.38)),
    "empty": lambda: glass("empty"),
    "sour": lambda: glossy("sour", (0.18, 0.5, 0.02)),
    "active": lambda: glossy("active", (0.8, 0.32, 0.0), subsurface=0.3, emission=0.45),
    "eaten": lambda: glossy("eaten", (0.03, 0.005, 0.08), subsurface=0.2, emission=0, roughness=0.75, coat=0),
    "missed": lambda: glossy("missed", (0.3, 0.01, 0.02)),
}

for state, make in LOOKS.items():
    reset_scene(256, 256)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=96, ring_count=48)
    g = bpy.context.object
    g.scale = (1, 1, 1.08)
    bpy.ops.object.shade_smooth()
    g.data.materials.append(make())
    aero_rig()
    ortho_camera(2.7)
    export(f"grape-{state}")
