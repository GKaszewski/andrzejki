"""Grecja station: whole pomegranate, one aril (seed), smashed halves. blender -b -P art/grecja.py"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403
import bmesh  # noqa: E402

rnd = random.Random(7)


def skin():
    m = glossy("skin", (0.3, 0.01, 0.02), subsurface=0.1, emission=0, roughness=0.32)
    n, lk = m.node_tree.nodes, m.node_tree.links
    p = n["Principled BSDF"]
    noise = n.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.5
    noise.inputs["Detail"].default_value = 4
    ramp = n.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.16, 0.004, 0.012, 1)
    ramp.color_ramp.elements[1].color = (0.36, 0.02, 0.018, 1)
    lk.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    lk.new(ramp.outputs["Color"], p.inputs["Base Color"])
    return m


def aril_mat():
    m = glossy("aril", (0.62, 0.012, 0.03), subsurface=0.7, emission=0.04, roughness=0.08)
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Transmission Weight"].default_value = 0.25
    p.inputs["IOR"].default_value = 1.35
    return m


def pith_mat():
    return glossy("pith", (0.9, 0.72, 0.5), subsurface=0.4, emission=0, roughness=0.55, coat=0.2)


def body(name, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=96, ring_count=48)
    ob = bpy.context.object
    ob.name = name
    ob.scale = (1, 1, 0.92)
    # gentle six-sided faceting, like a real pomegranate
    for v in ob.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = 1 + 0.035 * math.cos(6 * a) * (1 - abs(v.co.z))
        v.co.x *= k
        v.co.y *= k
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return ob


def crown(parent_z, mat):
    """Ring of six pointed sepals around a short neck."""
    bpy.ops.mesh.primitive_cone_add(radius1=0.24, radius2=0.15, depth=0.14, location=(0, 0, parent_z + 0.03))
    neck = bpy.context.object
    bpy.ops.object.shade_smooth()
    neck.data.materials.append(mat)
    for i in range(6):
        a = i * math.pi / 3
        bpy.ops.mesh.primitive_cone_add(radius1=0.07, depth=0.18,
                                        location=(0.17 * math.cos(a), 0.17 * math.sin(a), parent_z + 0.14))
        c = bpy.context.object
        c.rotation_euler = (0, math.radians(40), a)
        bpy.ops.object.shade_smooth()
        c.data.materials.append(mat)


def aril(loc, scale=0.075, mat=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=24, ring_count=12, location=loc)
    a = bpy.context.object
    a.scale = (scale * rnd.uniform(0.85, 1.1), scale * rnd.uniform(0.85, 1.1), scale * 1.3)
    a.rotation_euler = (rnd.uniform(0, 3), rnd.uniform(0, 3), rnd.uniform(0, 3))
    bpy.ops.object.shade_smooth()
    a.data.materials.append(mat)
    return a


def half(name, x, tilt, mats):
    """Hemisphere cut along its equator, cut face toward the camera, packed with arils."""
    sk, pi, ar = mats
    ob = body(name, sk)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=(0, -1, 0), clear_outer=True)
    bm.to_mesh(ob.data)
    bm.free()
    # pith disc filling the cut
    bpy.ops.mesh.primitive_circle_add(radius=0.97, vertices=96, fill_type="NGON", location=(0, 0, 0),
                                      rotation=(math.radians(90), 0, 0))
    cap = bpy.context.object
    cap.scale = (1, 0.92, 1)
    cap.data.materials.append(pi)
    arils = []
    for _ in range(140):
        r = 0.88 * math.sqrt(rnd.random())
        a = rnd.uniform(0, 2 * math.pi)
        # leave thin membrane lines between the six chambers
        if abs(math.sin(3 * a)) < 0.12 and r > 0.15:
            continue
        arils.append(aril((r * math.cos(a), -0.03, 0.92 * r * math.sin(a)), 0.085, ar))
    group = [ob, cap] + arils
    for o in group:
        o.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.join()
    ob.location = (x, 0, 0)
    ob.rotation_euler = (math.radians(tilt[0]), 0, math.radians(tilt[1]))
    return ob


# --- whole fruit ---------------------------------------------------------------
reset_scene(720, 720)
body("fruit", skin())
crown(0.92, skin())
aero_rig()
ortho_camera(2.5)
bpy.context.scene.camera.location.z = 0.1
export("grecja-pomegranate")

# --- single aril (used ~70 times as scattered seeds, so small) ---------------------
reset_scene(96, 96)
a = aril((0, 0, 0), 1, aril_mat())
a.rotation_euler = (math.radians(15), math.radians(-20), 0)
a.scale = (0.8, 0.8, 1.05)
aero_rig()
ortho_camera(2.6)
export("grecja-seed")

# --- smashed: two halves on the floor, seen from the front and a little above ------
reset_scene(720, 360)
mats = (skin(), pith_mat(), aril_mat())
half("hl", -1.15, (-35, 25), mats)
half("hr", 1.15, (-35, -25), mats)
for _ in range(26):  # loose arils on the floor
    aril((rnd.uniform(-2.4, 2.4), rnd.uniform(-0.6, 0.2), rnd.uniform(-0.95, -0.7)), 0.08, mats[2])
aero_rig()
# the wide frame puts the cyan rim light right beside the loose arils, turning them
# magenta; switch it off here
for l in bpy.data.lights:
    if l.color[2] > 0.9 and l.color[0] < 0.5:
        l.energy = 0
ortho_camera(5.2)
export("grecja-smashed")
