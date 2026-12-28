"""Czechy station: whole apple + four cut halves (seen face-on). blender -b -P art/czechy.py"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403
import bmesh  # noqa: E402

SIZE = 720
CAM = 2.6  # ortho scale; the apple is ~2.1 wide

# (radius, height) from the bottom pole to the top pole; the dips at both ends are the
# calyx and stem dimples
PROFILE = [(0.0, -0.74), (0.14, -0.8), (0.38, -0.9), (0.66, -0.78), (0.88, -0.48),
           (1.0, -0.05), (0.98, 0.35), (0.84, 0.7), (0.56, 0.9), (0.26, 0.86), (0.1, 0.72), (0.0, 0.62)]


def apple_mesh(name="apple", segments=64):
    bm = bmesh.new()
    rings = []
    for r, z in PROFILE:
        if r == 0:
            rings.append([bm.verts.new((0, 0, z))])
            continue
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z))
                      for a in (2 * math.pi * i / segments for i in range(segments))])
    for lo, hi in zip(rings, rings[1:]):
        if len(lo) == 1:
            for i in range(segments):
                bm.faces.new((lo[0], hi[(i + 1) % segments], hi[i]))
        elif len(hi) == 1:
            for i in range(segments):
                bm.faces.new((lo[i], lo[(i + 1) % segments], hi[0]))
        else:
            for i in range(segments):
                j = (i + 1) % segments
                bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    sub = ob.modifiers.new("s", "SUBSURF")
    sub.levels = sub.render_levels = 2
    bpy.ops.object.modifier_apply(modifier="s")
    bpy.ops.object.shade_smooth()
    return ob


def skin_material():
    """Red apple skin, blushing to yellow-green near the stem, with faint vertical streaks."""
    m = glossy("skin", (0.42, 0.012, 0.01), subsurface=0.15, emission=0, roughness=0.3)
    nt = m.node_tree
    n, lk = nt.nodes, nt.links
    p = n["Principled BSDF"]
    coord = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    lk.new(coord.outputs["Object"], sep.inputs[0])
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.62
    ramp.color_ramp.elements[0].color = (0.42, 0.012, 0.01, 1)
    ramp.color_ramp.elements[1].position = 0.92
    ramp.color_ramp.elements[1].color = (0.55, 0.32, 0.03, 1)
    lk.new(sep.outputs["Z"], ramp.inputs[0])
    # noise squashed vertically reads as streaks running from stem to base
    squash = n.new("ShaderNodeVectorMath")
    squash.operation = "MULTIPLY"
    squash.inputs[1].default_value = (7, 7, 0.6)
    lk.new(coord.outputs["Object"], squash.inputs[0])
    wave = n.new("ShaderNodeTexNoise")
    wave.inputs["Scale"].default_value = 1.5
    wave.inputs["Detail"].default_value = 3
    lk.new(squash.outputs["Vector"], wave.inputs["Vector"])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 0.45
    lk.new(ramp.outputs["Color"], mix.inputs["A"])
    lk.new(wave.outputs["Color"], mix.inputs["B"])
    lk.new(mix.outputs["Result"], p.inputs["Base Color"])
    return m


def blob(name, loc, scale, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=48, ring_count=24, location=loc, rotation=rot)
    o = bpy.context.object
    o.name, o.scale = name, scale
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o


def stem_and_leaf():
    curve = bpy.data.curves.new("stem", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.035
    curve.bevel_resolution = 6
    sp = curve.splines.new("BEZIER")
    sp.bezier_points.add(1)
    a, b = sp.bezier_points
    a.co, a.handle_left, a.handle_right = (0, 0, 0.66), (0, 0, 0.55), (0, 0, 0.85)
    b.co, b.handle_left, b.handle_right = (0.16, 0, 1.12), (0.04, 0, 1.06), (0.25, 0, 1.17)
    for p in (a, b):
        p.handle_left_type = p.handle_right_type = "FREE"
    o = bpy.data.objects.new("stem", curve)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(glossy("stem", (0.12, 0.05, 0.015), subsurface=0, emission=0, roughness=0.6, coat=0.3))
    leaf_mat = glossy("leaf", (0.03, 0.22, 0.02), subsurface=0.3, emission=0, roughness=0.3)
    # leaf lies roughly in the camera plane (XZ) so it reads as a leaf, not an edge
    leaf = blob("leaf", (0.4, -0.08, 1.02), (0.34, 0.025, 0.14), leaf_mat, rot=(math.radians(20), math.radians(-22), 0))
    for v in leaf.data.vertices:  # taper toward the tip
        if v.co.x > 0.2:
            v.co.z *= max(0.05, 1 - (v.co.x - 0.2) * 1.1)


def whole_apple():
    reset_scene(SIZE, SIZE)
    a = apple_mesh()
    a.data.materials.append(skin_material())
    stem_and_leaf()
    aero_rig()
    ortho_camera(CAM)
    cam = bpy.context.scene.camera
    cam.location, cam.rotation_euler = (0, -10, 1.7), (math.radians(80), 0, 0)
    for o in bpy.data.objects:
        if o.type != "CAMERA" and o.type != "LIGHT":
            o.location.z -= 0.12
    export("czechy-apple")


def heart_mesh(name, size, mat, parent):
    bm = bmesh.new()
    pts = []
    for i in range(64):
        t = 2 * math.pi * i / 64
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append(bm.verts.new((x * size, y * size, 0)))
    f = bm.faces.new(pts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]:
        v.co.z += 0.03
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    bev = o.modifiers.new("b", "BEVEL")
    bev.width, bev.segments = 0.012, 3
    o.parent = parent
    o.location.z = 0.002
    return o


def cut_half(core):
    reset_scene(SIZE, SIZE)
    # the cut face lies on z=0 and faces +Z; the pivot turns it toward the camera (-Y)
    pivot = bpy.data.objects.new("pivot", None)
    bpy.context.collection.objects.link(pivot)
    pivot.rotation_euler = (math.radians(90), 0, 0)

    a = apple_mesh()
    bm = bmesh.new()
    bm.from_mesh(a.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
                           plane_co=(0, 0, -0.05), plane_no=(0, 0, 1), clear_outer=True)
    bm.to_mesh(a.data)
    bm.free()
    a.data.materials.append(skin_material())
    a.location.z = 0.05
    a.parent = pivot
    radius = max(math.hypot(v.co.x, v.co.y) for v in a.data.vertices if abs(v.co.z + 0.05) < 0.02)

    flesh = glossy("flesh", (0.95, 0.84, 0.5), subsurface=0.6, emission=0, roughness=0.42, coat=0.6)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=radius - 0.035, depth=0.02, location=(0, 0, 0))
    disc = bpy.context.object
    bpy.ops.object.shade_smooth()
    disc.data.materials.append(flesh)
    disc.parent = pivot

    core_ring = glossy("core", (0.72, 0.56, 0.26), subsurface=0.5, emission=0, roughness=0.5, coat=0.4)
    chamber = glossy("chamber", (0.5, 0.33, 0.1), subsurface=0.3, emission=0, roughness=0.5, coat=0.5)
    seed = glossy("seed", (0.06, 0.018, 0.005), subsurface=0, emission=0, roughness=0.18)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.36, depth=0.006, location=(0, 0, 0.011))
    ring = bpy.context.object
    bpy.ops.object.shade_smooth()
    ring.data.materials.append(core_ring)
    ring.parent = pivot

    def chambers(n):
        for i in range(n):
            ang = 2 * math.pi * i / n + math.pi / 2
            c, s = math.cos(ang), math.sin(ang)
            blob("ch", (0.18 * c, 0.18 * s, 0.012), (0.16, 0.06, 0.008), chamber, rot=(0, 0, ang), parent=pivot)
            blob("seed", (0.2 * c, 0.2 * s, 0.02), (0.075, 0.042, 0.03), seed, rot=(0, 0, ang), parent=pivot)

    if core in ("star", "worm"):
        chambers(5)
    elif core == "cross":
        chambers(4)
        for ang in (0, math.pi / 2):
            blob("arm", (0, 0, 0.012), (0.34, 0.022, 0.006), chamber, rot=(0, 0, ang + math.pi / 4), parent=pivot)
    elif core == "heart":
        heart_mesh("heart", 0.019, glossy("heart", (0.55, 0.02, 0.12), subsurface=0.4, emission=0.05, roughness=0.25), pivot)

    if core == "worm":
        body = glossy("worm", (0.15, 0.55, 0.05), subsurface=0.5, emission=0, roughness=0.25)
        dark = glossy("eye", (0.01, 0.01, 0.01), subsurface=0, emission=0, roughness=0.1)
        white = glossy("eyewhite", (0.9, 0.9, 0.9), subsurface=0, emission=0, roughness=0.2)
        for i in range(6):
            t = i / 5
            x, y = 0.25 + 0.38 * t, -0.42 + 0.1 * math.sin(t * 5)
            blob("seg", (x, y, 0.07), (0.085 - 0.006 * i,) * 2 + (0.07,), body, parent=pivot)
        hx, hy = 0.2, -0.43
        blob("head", (hx, hy, 0.1), (0.11, 0.11, 0.1), body, parent=pivot)
        for dx in (-0.045, 0.045):
            blob("ew", (hx + dx, hy + 0.04, 0.19), (0.035,) * 3, white, parent=pivot)
            blob("ep", (hx + dx, hy + 0.055, 0.215), (0.016,) * 3, dark, parent=pivot)

    aero_rig()
    ortho_camera(CAM)
    export(f"czechy-core-{core}")


whole_apple()
for core in ("star", "cross", "heart", "worm"):
    cut_half(core)
