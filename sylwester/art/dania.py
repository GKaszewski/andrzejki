"""Dania station: Delft-style porcelain plate, face-on. blender -b -P art/dania.py

The app cuts this one image into wedges for the shards, so it must stay face-on and
centred: the plate's rim touches the image edge.
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403
import bmesh  # noqa: E402
import numpy as np  # noqa: E402

SIZE = 720
TEX = 1024
# (radius, depth) from the centre outward: flat well, slope, raised rim with a rolled lip
PROFILE = [(0.0, 0.0), (0.55, 0.0), (0.68, 0.03), (0.8, 0.09), (0.92, 0.12), (0.97, 0.11), (1.0, 0.08)]


def plate_mesh(segments=128):
    bm = bmesh.new()
    rings = []
    for r, z in PROFILE:
        if r == 0:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z))
                          for a in (2 * math.pi * i / segments for i in range(segments))])
    for lo, hi in zip(rings, rings[1:]):
        for i in range(segments):
            j = (i + 1) % segments
            if len(lo) == 1:
                bm.faces.new((lo[0], hi[i], hi[j]))
            else:
                bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    me = bpy.data.meshes.new("plate")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("plate", me)
    bpy.context.collection.objects.link(ob)
    sol = ob.modifiers.new("thick", "SOLIDIFY")
    sol.thickness = 0.04
    ob.modifiers.new("sub", "SUBSURF").levels = 2
    for p in me.polygons:
        p.use_smooth = True
    return ob


def delft_texture():
    """Cobalt pattern on white: double rim band, scalloped border, eight-petal rosette."""
    y, x = np.mgrid[-1:1:TEX * 1j, -1:1:TEX * 1j]
    r = np.hypot(x, y)
    a = np.arctan2(y, x)
    ink = np.zeros_like(r)
    band = lambda lo, hi: ((r > lo) & (r < hi)).astype(float)
    ink = np.maximum(ink, band(0.9, 0.94))
    ink = np.maximum(ink, band(0.84, 0.855))
    scallop = 0.76 + 0.035 * np.cos(a * 24)
    ink = np.maximum(ink, ((r > scallop - 0.012) & (r < scallop + 0.012)).astype(float))
    ink = np.maximum(ink, band(0.52, 0.535))
    # rosette: eight petals plus a centre dot
    petal = 0.36 * np.abs(np.cos(a * 4)) ** 0.6
    ink = np.maximum(ink, ((r < petal) & (r > 0.06)).astype(float) * 0.85)
    ink = np.maximum(ink, (r < 0.045).astype(float))
    # small dots between the scallops
    dots = (np.abs(r - 0.66) < 0.02) & (np.cos(a * 16) > 0.92)
    ink = np.maximum(ink, dots.astype(float))
    white = np.array([0.95, 0.96, 0.98])
    blue = np.array([0.02, 0.09, 0.45])
    rgb = white * (1 - ink[..., None]) + blue * ink[..., None]
    img = bpy.data.images.new("delft", TEX, TEX)
    img.pixels = np.dstack([rgb, np.ones_like(r)])[::-1].ravel()
    return img


def porcelain(img):
    m = bpy.data.materials.new("porcelain")
    m.use_nodes = True
    n, lk = m.node_tree.nodes, m.node_tree.links
    p = n["Principled BSDF"]
    coord = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    # object XY in [-1, 1] → UV [0, 1]
    mp.inputs["Location"].default_value = (0.5, 0.5, 0)
    mp.inputs["Scale"].default_value = (0.5, 0.5, 1)
    tex = n.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "EXTEND"
    lk.new(coord.outputs["Object"], mp.inputs["Vector"])
    lk.new(mp.outputs["Vector"], tex.inputs["Vector"])
    lk.new(tex.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.25
    p.inputs["Coat Weight"].default_value = 1.0
    p.inputs["Coat Roughness"].default_value = 0.02
    p.inputs["Subsurface Weight"].default_value = 0.15
    return m


reset_scene(SIZE, SIZE)
plate = plate_mesh()
plate.data.materials.append(porcelain(delft_texture()))
# face the camera (camera looks along +Y), tilted a touch so the rim catches light
plate.rotation_euler = (math.radians(-90), 0, 0)
aero_rig()
ortho_camera(2.08)
export("dania-plate")
