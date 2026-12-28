"""Shared Blender setup for the Night Aero sprites.

Station scripts do `from common import *`, then build objects, call aero_rig(),
ortho_camera(...) and export("name"). Output lands in public/art/ as WebP and
public/art/manifest.json is rebuilt from the directory.
"""
import bpy, json, math, os, sys
from pathlib import Path

ART_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(ART_DIR))
OUT_DIR = ART_DIR.parent / "public" / "art"


def reset_scene(width: int, height: int):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        sc.cycles.device = "GPU"
    except Exception as e:  # no Metal: CPU still works, just slower
        print("GPU setup failed, using CPU:", e)
    sc.cycles.samples = 256
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = width, height
    sc.render.film_transparent = True
    sc.cycles.film_transparent_glass = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.02, 0.05, 0.12, 1)
    bg.inputs[1].default_value = 0.4
    sc.world = w
    return sc


def _area(loc, rot, energy, size, color=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA")
    l.energy, l.size, l.color = energy, size, color
    o = bpy.data.objects.new("l", l)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    return l


def aero_rig() -> None:
    """Elliptical 'sky window' key above-front, cyan rim lower-right, faint warm fill."""
    key = _area((0, -2.2, 2.6), (math.radians(40), 0, 0), 260, 3.2)
    key.shape, key.size_y = "ELLIPSE", 1.4
    _area((2.2, 0.8, -2.2), (math.radians(-110), 0, math.radians(45)), 160, 2.0, (0.2, 0.8, 1))
    _area((-3, -2, -0.5), (math.radians(90), 0, math.radians(-60)), 25, 3, (1, 0.8, 0.9))


def _principled(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes["Principled BSDF"]


def glossy(name: str, rgb: tuple, subsurface: float = 0.5, emission: float = 0.08,
           roughness: float = 0.35, coat: float = 1.0):
    m, p = _principled(name)
    p.inputs["Base Color"].default_value = (*rgb, 1)
    p.inputs["Subsurface Weight"].default_value = subsurface
    p.inputs["Subsurface Radius"].default_value = (0.8, 0.2, 1.0)
    p.inputs["Subsurface Scale"].default_value = 0.3
    p.inputs["Roughness"].default_value = roughness
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.03
    p.inputs["Emission Color"].default_value = (*rgb, 1)
    p.inputs["Emission Strength"].default_value = emission
    return m


def glass(name: str, tint: tuple = (0.85, 0.95, 1)):
    m, p = _principled(name)
    p.inputs["Base Color"].default_value = (*tint, 1)
    p.inputs["Transmission Weight"].default_value = 1.0
    p.inputs["Roughness"].default_value = 0.02
    p.inputs["IOR"].default_value = 1.45
    p.inputs["Coat Weight"].default_value = 1.0
    p.inputs["Thin Film Thickness"].default_value = 380
    return m


def ortho_camera(scale: float) -> None:
    cam = bpy.data.cameras.new("cam")
    cam.type, cam.ortho_scale = "ORTHO", scale
    o = bpy.data.objects.new("cam", cam)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = (0, -10, 0), (math.radians(90), 0, 0)
    bpy.context.scene.camera = o


def _write_manifest() -> None:
    urls = sorted(f"/art/{p.name}" for p in OUT_DIR.glob("*.webp"))
    (OUT_DIR / "manifest.json").write_text(json.dumps(urls, indent=2) + "\n")


def export(name: str) -> Path:
    """Render the current scene to public/art/<name>.webp (RGBA, quality 82)."""
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sc = bpy.context.scene
    s = sc.render.image_settings
    s.file_format, s.color_mode, s.quality = "WEBP", "RGBA", 82
    out = OUT_DIR / f"{name}.webp"
    sc.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)
    _write_manifest()
    return out


def metal(name: str, rgb: tuple, roughness: float = 0.16):
    m, p = _principled(name)
    p.inputs["Base Color"].default_value = (*rgb, 1)
    p.inputs["Metallic"].default_value = 1.0
    p.inputs["Roughness"].default_value = roughness
    return m


def reflection_world(strength: float = 1.2) -> None:
    """A sky-to-floor gradient for metal to mirror. The film stays transparent,
    so the sprite's background is unaffected; only reflections and fill light change."""
    w = bpy.context.scene.world
    nt = w.node_tree
    bg = nt.nodes["Background"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.02, 0.03, 0.06, 1)  # floor
    ramp.color_ramp.elements[1].position = 0.6
    ramp.color_ramp.elements[1].color = (0.75, 0.88, 1.0, 1)  # sky
    nt.links.new(coord.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
