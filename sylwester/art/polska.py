"""Papal wax seals for the polska station: polska-seal and polska-seal-cracked.

blender -b -P art/polska.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *  # noqa: E402,F403
import bmesh, random  # noqa: E402
from mathutils import Vector  # noqa: E402


def seal(cracked: bool):
    reset_scene(256, 256)
    # deep red wax, glossy like the szkocja seal so the two stations match
    wax = glossy("wax", (0.32, 0.01, 0.015), subsurface=0.25, emission=0, roughness=0.12)
    gold = bpy.data.materials.new("gold")
    gold.use_nodes = True
    p = gold.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (1.0, 0.7, 0.28, 1)
    p.inputs["Metallic"].default_value = 1.0
    p.inputs["Roughness"].default_value = 0.2

    # irregular blob of wax, flattened, facing the camera
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.0, depth=0.22)
    blob = bpy.context.object
    rnd = random.Random(7)
    for v in blob.data.vertices:
        r = (v.co.x ** 2 + v.co.y ** 2) ** 0.5
        if r > 0.9:
            k = 1 + 0.06 * math.sin(math.atan2(v.co.y, v.co.x) * 9) + rnd.uniform(-0.02, 0.02)
            v.co.x *= k
            v.co.y *= k
    b = blob.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = 0.09, 6
    bpy.ops.object.shade_smooth()
    blob.data.materials.append(wax)

    # raised gold ring where the stamp pressed
    bpy.ops.mesh.primitive_torus_add(major_radius=0.66, minor_radius=0.045, location=(0, 0, 0.12))
    ring = bpy.context.object
    bpy.ops.object.shade_smooth()
    ring.data.materials.append(gold)

    if cracked:
        # cut the wax (and ring) along a slanted plane into two pieces and push them apart
        bpy.ops.object.select_all(action="DESELECT")
        blob.select_set(True)
        ring.select_set(True)
        bpy.context.view_layer.objects.active = blob
        bpy.ops.object.convert(target="MESH")  # apply bevel so the cut goes through it
        bpy.ops.object.join()
        whole = bpy.context.object
        normal = Vector((math.cos(math.radians(70)), math.sin(math.radians(70)), 0))
        for side, keep_outer in ((1, False), (-1, True)):
            piece = whole.copy()
            piece.data = whole.data.copy()
            bpy.context.collection.objects.link(piece)
            bm = bmesh.new()
            bm.from_mesh(piece.data)
            cut = bmesh.ops.bisect_plane(
                bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0.05, 0, 0),
                plane_no=normal, clear_outer=keep_outer, clear_inner=not keep_outer)
            edges = [e for e in cut["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
            bmesh.ops.holes_fill(bm, edges=edges)
            bm.to_mesh(piece.data)
            bm.free()
            piece.location = normal * 0.09 * side
            piece.rotation_euler = (0, math.radians(-5 * side), math.radians(4 * side))
        bpy.data.objects.remove(whole)

    pivot = bpy.data.objects.new("pivot", None)
    bpy.context.collection.objects.link(pivot)
    for o in bpy.data.objects:
        if o.type == "MESH":
            o.parent = pivot
    # face the camera (camera looks along +Y)
    pivot.rotation_euler = (math.radians(90), 0, 0)
    aero_rig()
    ortho_camera(2.6)
    export("polska-seal-cracked" if cracked else "polska-seal")


seal(False)
seal(True)
