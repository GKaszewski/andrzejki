"""Survachka (decorated cornel branch) for the bulgaria station: bulgaria-survachka.

blender -b -P art/bulgaria.py
"""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403


def branch(points, radius, mat):
    """A bezier tube through (x, z) points, tapering toward the end."""
    cu = bpy.data.curves.new("branch", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 6
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for bp, (x, z) in zip(sp.bezier_points, points):
        bp.co = (x, 0, z)
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    for i, bp in enumerate(sp.bezier_points):
        bp.radius = 1 - 0.55 * i / (len(points) - 1)
    o = bpy.data.objects.new("branch", cu)
    bpy.context.collection.objects.link(o)
    cu.materials.append(mat)
    return sp


def bead(loc, r, mat, lumpy=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=12)
    o = bpy.context.object
    if lumpy:  # popcorn
        d = o.modifiers.new("d", "DISPLACE")
        tex = bpy.data.textures.new("pop", "CLOUDS")
        tex.noise_scale = 0.08
        d.texture, d.strength = tex, 0.05
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)


def point_on(sp, t):
    """Approximate point along the spline's control polygon (good enough for decoration)."""
    pts = [p.co for p in sp.bezier_points]
    f = t * (len(pts) - 1)
    i = min(int(f), len(pts) - 2)
    a, b = pts[i], pts[i + 1]
    k = f - i
    return a.lerp(b, k)


reset_scene(400, 560)
wood = glossy("wood", (0.12, 0.045, 0.015), subsurface=0, emission=0, roughness=0.45, coat=0.4)
red = glossy("wool_red", (0.5, 0.01, 0.02), subsurface=0.3, emission=0, roughness=0.5, coat=0.3)
white = glossy("wool_white", (0.85, 0.82, 0.76), subsurface=0.3, emission=0, roughness=0.6, coat=0.2)
fig = glossy("fig", (0.2, 0.06, 0.02), subsurface=0.2, emission=0, roughness=0.4)
coin = metal("coin", (1.0, 0.75, 0.32), roughness=0.2)

# main stick with two side branches bent toward each other, like a real survachka
stem = branch([(0, -2.2), (0.05, -1.0), (0, 0.0)], 0.07, wood)
left = branch([(0, 0.0), (-0.7, 0.8), (-0.55, 1.7), (0, 2.1)], 0.05, wood)
right = branch([(0, 0.0), (0.7, 0.8), (0.55, 1.7), (0.05, 2.05)], 0.05, wood)

rnd = random.Random(3)
for sp in (left, right):
    for i in range(14):
        t = 0.08 + i / 15
        c = point_on(sp, t)
        mat = red if i % 2 else white
        bead((c.x + rnd.uniform(-0.04, 0.04), -0.05, c.z + rnd.uniform(-0.04, 0.04)),
             0.09, mat, lumpy=(mat is white))
    for t in (0.3, 0.7):
        c = point_on(sp, t)
        bead((c.x * 1.15, -0.12, c.z), 0.12, fig)
# coins hanging in the middle on a red thread
for i, z in enumerate((0.55, 1.05, 1.5)):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.15, depth=0.03, location=(0.02 * i, -0.1, z),
                                        rotation=(math.radians(90), 0, math.radians(15 * (i - 1))))
    o = bpy.context.object
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = 0.012, 3
    bpy.ops.object.shade_smooth()
    o.data.materials.append(coin)
branch([(0.0, 0.0), (0.02, 1.7)], 0.012, red)
# a wool tassel tied below the fork
for k in range(-2, 3):
    branch([(0.02 * k, -0.15), (0.09 * k, -0.7)], 0.018, red if k % 2 else white)

reflection_world()
aero_rig()
ortho_camera(4.9)
export("bulgaria-survachka")
