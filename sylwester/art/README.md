# Art

Blender scripts that render the app's sprites into `public/art/` (WebP) and rebuild `public/art/manifest.json`.

- Run one: `~/Applications/Blender.app/Contents/MacOS/Blender -b -P art/grapes.py`
- Shared lights, materials and export live in `art/common.py`.
- Check names and size budget (≤ 2 MB): `bun scripts/check-art.ts`
