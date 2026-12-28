"""Año Viejo dummy and a flame for the ekwador station: ekwador-dummy, ekwador-flame.

blender -b -P art/ekwador.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403


def part(prim, loc, scale, mat, rot=(0, 0, 0), **kw):
    getattr(bpy.ops.mesh, f"primitive_{prim}_add")(location=loc, rotation=rot, **kw)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def capsule(a, b, r, mat):
    """A rounded limb from point a to point b (x, z in the camera plane)."""
    ax, az = a
    bx, bz = b
    length = math.hypot(bx - ax, bz - az)
    angle = math.atan2(bx - ax, bz - az)
    mid = ((ax + bx) / 2, 0, (az + bz) / 2)
    o = part("cylinder", mid, (r, r, length / 2), mat, rot=(0, angle, 0), vertices=32)
    for end in (a, b):
        part("uv_sphere", (end[0], 0, end[1]), (r, r, r), mat, segments=32, ring_count=16)
    return o


# ---- dummy -------------------------------------------------------------------
reset_scene(448, 640)
papier = glossy("papier", (0.42, 0.24, 0.11), subsurface=0.2, emission=0, roughness=0.45, coat=0.4)
straw = glossy("straw", (0.45, 0.28, 0.05), subsurface=0, emission=0, roughness=0.5, coat=0.5)
band = glossy("band", (0.05, 0.03, 0.02), subsurface=0, emission=0, roughness=0.3)
shirt = glossy("shirt", (0.3, 0.015, 0.01), subsurface=0, emission=0, roughness=0.4, coat=0.5)
jeans = glossy("jeans", (0.012, 0.025, 0.07), subsurface=0, emission=0, roughness=0.6, coat=0.3)
black = glossy("black", (0.01, 0.01, 0.01), subsurface=0, emission=0, roughness=0.2)
white = glossy("white", (0.9, 0.9, 0.88), subsurface=0, emission=0, roughness=0.2)

# head + painted face (button eyes with crosses, a moustache)
part("uv_sphere", (0, 0, 2.05), (0.48, 0.42, 0.52), papier, segments=48, ring_count=24)
for x in (-0.17, 0.17):
    part("uv_sphere", (x, -0.37, 2.12), (0.09, 0.04, 0.09), white, segments=24, ring_count=12)
    for a in (45, -45):
        part("cube", (x, -0.41, 2.12), (0.075, 0.01, 0.014), black, rot=(0, math.radians(a), 0))
for side in (-1, 1):
    part("uv_sphere", (0.11 * side, -0.38, 1.9), (0.14, 0.05, 0.05), black,
         rot=(0, math.radians(-18 * side), 0), segments=24, ring_count=12)
# straw hat
part("cylinder", (0, 0, 2.46), (0.78, 0.78, 0.035), straw, vertices=64)
part("cylinder", (0, 0, 2.64), (0.4, 0.4, 0.2), straw, vertices=64)
part("cylinder", (0, 0, 2.5), (0.41, 0.41, 0.05), band, vertices=64)
# body: shirt torso, sleeves, papier-mache hands
part("uv_sphere", (0, 0, 1.0), (0.62, 0.42, 0.72), shirt, segments=48, ring_count=24)
for side in (-1, 1):
    capsule((0.5 * side, 1.5), (1.0 * side, 0.75), 0.15, shirt)
    part("uv_sphere", (1.05 * side, 0, 0.62), (0.15, 0.15, 0.15), papier, segments=24, ring_count=12)
    # legs and shoes
    capsule((0.24 * side, 0.45), (0.3 * side, -0.85), 0.19, jeans)
    part("uv_sphere", (0.33 * side, -0.08, -1.05), (0.24, 0.3, 0.13), black, segments=24, ring_count=12)

aero_rig()
ortho_camera(4.5)
bpy.context.scene.camera.location.z = 0.75
export("ekwador-dummy")

# ---- flame: nested glowing teardrops (toy flame, not a simulation) -------------
reset_scene(256, 320)
# AgX desaturates bright emission to pastel; a flame needs the raw colours
bpy.context.scene.view_settings.view_transform = "Standard"
bpy.context.scene.view_settings.look = "None"


def teardrop(scale, rgb, strength, y):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(0, y, 0))
    o = bpy.context.object
    for v in o.data.vertices:
        if v.co.z > 0:  # pull the top half up into a point
            k = v.co.z
            v.co.z = k * 2.2
            v.co.x *= (1 - k) ** 1.4 + 0.02
            v.co.y *= (1 - k) ** 1.4 + 0.02
    o.scale = scale
    bpy.ops.object.shade_smooth()
    m = bpy.data.materials.new(f"flame{y}")
    nodes = m.node_tree.nodes
    nodes.remove(nodes["Principled BSDF"])
    e = nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*rgb, 1)
    e.inputs["Strength"].default_value = strength
    m.node_tree.links.new(e.outputs[0], nodes["Material Output"].inputs[0])
    o.data.materials.append(m)


teardrop((0.9, 0.9, 0.9), (1.0, 0.12, 0.0), 1.0, 0.0)
teardrop((0.62, 0.62, 0.7), (1.0, 0.42, 0.0), 1.1, -0.3)
teardrop((0.34, 0.34, 0.42), (1.0, 0.85, 0.35), 1.3, -0.6)
ortho_camera(3.3)
bpy.context.scene.camera.location.z = 0.5
export("ekwador-flame")
