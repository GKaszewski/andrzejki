# Night Aero Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the Sylwester PWA in a glossy "Night Aero" look (glass panels, gel buttons, glowing titles) and replace flat grapes and station objects with Blender-rendered sprites.

**Architecture:** The visual system lives in CSS classes in `src/index.css`, used only through the shared components in `src/components/ui.tsx` and `layout.tsx`. Rendered art is produced by headless Blender scripts in `art/` that share one lighting/material module and write WebP files plus a manifest to `public/art/`. The service worker precaches everything in that manifest.

**Tech Stack:** React 19, Vite 7, Tailwind 4, TypeScript, Bun, Blender 5.2.2 (headless Python, `~/Applications/Blender.app/Contents/MacOS/Blender`).

**Spec:** `docs/superpowers/specs/2026-12-28-night-aero-redesign-design.md`

## Global Constraints

- Background stays: the indigo radial gradient and animated `Sparkles` in `Layout`. No rendered background.
- Station logic, fortunes, storage, routing and Polish copy do not change. The QR print page (`src/screens/print.tsx`) is not restyled.
- Inter stays as the font. No letter-spaced uppercase labels, no gold gradient text.
- Buttons and panels are pure CSS. No rendered button images.
- Form fields stay at 16px font or larger (iOS zoom).
- Rendered assets: WebP, total ≤ 2 MB, rendered at 3× their largest displayed CSS size.
- Every file in `public/art/` is precached by the service worker so stations work offline.
- `animate-fade-in-up` is used only for result reveals and toasts.
- Commits never get a Claude co-author line.
- Checkpoint 1 after Task 4, checkpoint 2 after Task 5: stop and wait for the owner's approval.

## Starting Point

The approved spike is uncommitted in the working tree. It touches `src/index.css` (the `aero-*` classes), `ui.tsx`, `layout.tsx`, `home.tsx` and `grape.tsx` (sprites from `/spike/`), and adds `public/spike/`. Task 1 builds on these edits. Do not revert them.

## Verification Commands

There is no unit-test framework. Use these checks instead:

- **Gate:** `bun run build && bun run lint`. Expected: build succeeds; lint reports no errors.
- **Art check:** `bun scripts/check-art.ts` (created in Task 2). Expected: `art ok: N files, X KB`.
- **Visual check:** `bun run dev --port 5199`, then open the screen in Chrome at 390 px width and take a screenshot.

## Review Focus

1. **First visit offline.** A guest scans a station QR for the first time after the Wi-Fi dies. Its sprites must load from the precache. This is pinned by the manifest check in Task 2 and the offline check in Task 8.
2. **Sprites still loading on slow Wi-Fi.** Grapes and hero objects must keep their size (no layout jump) and stay tappable before the image arrives. Every `<img>` sprite gets explicit `width`/`height` and a fallback background. This is pinned in Task 2, Step 4.
3. **Readability on the gel buttons.** White text on the mint and aqua gels must stay readable in bright light. It uses a dark text-shadow and a darker lower half. This is pinned by a visual check in Task 1.
4. **Reduced motion.** With `prefers-reduced-motion`, `Sparkles` and rotating or floating sprites must stop. This is pinned in Task 1, Step 3.
5. **Finale tap targets.** At midnight the rendered "active" grape must be obvious and at least 44 px tall. This is pinned by a visual check in Task 7.

---

### Task 1: Visual system (CSS + shared components)

**Files:**
- Modify: `src/index.css`. Turn the spike `aero-*` block into the final classes listed below.
- Modify: `src/components/ui.tsx`, `src/components/layout.tsx`, `src/components/sparkles.tsx`
- Modify: every importer of `GoldButton`/`GhostButton` (16 files under `src/stations` and `src/screens`)

**Interfaces:**
- Produces: CSS classes `aero-glass`, `aero-btn`, `aero-btn-aqua`, `aero-btn-green`, `aero-btn-glass`, `aero-title`, `aero-label`.
- Produces components: `PrimaryButton` (green gel), `ActionButton` (aqua gel), `SecondaryButton` (glass), `Card` (uses `aero-glass`), `Hint`, `Toast` (uses `aero-glass`). All button components take `ButtonHTMLAttributes<HTMLButtonElement>`.

- [ ] **Step 1: Finalize the CSS.** Keep the spike's `aero-glass`, `aero-btn`, `aero-btn-green`, `aero-btn-glass` and `aero-title` values. Move the aqua gradient into its own `aero-btn-aqua` class, so `aero-btn` is only the shape and shine. Add `.aero-label { font-size: .875rem; font-weight: 600; color: rgb(186 230 253); }`. Remove the `/* SPIKE */` marker. Make the green and aqua gels' lower half darker if white text fails the visual check.
- [ ] **Step 2: Rename the buttons.** In `ui.tsx`, `GoldButton` becomes `PrimaryButton` and `GhostButton` becomes `SecondaryButton`. Add `ActionButton`. Update all importers. Use `ActionButton` for in-station actions ("Zakręć kołem", "Podpal kukłę" and similar). Keep `PrimaryButton` for "Sprawdź swój los", "Odbierz winogrono" and the midnight button. After this, `rg "GoldButton|GhostButton" src` must print nothing.
- [ ] **Step 3: Reduced motion.** In `sparkles.tsx`, when `matchMedia("(prefers-reduced-motion: reduce)").matches`, draw one static frame and do not start the animation loop. In `index.css`, add a `@media (prefers-reduced-motion: reduce)` rule that sets `animation: none` on `.animate-float, .animate-spin-slow, .animate-pulse`.
- [ ] **Step 4: Layout.** Keep the spike's header (glowing title, sentence-case subtitle) and back button (`aero-btn aero-btn-glass`). Change the back button's label from "← 🍇" to "← Winogrona".
- [ ] **Step 5: Gate.** Run `bun run build && bun run lint`. Expected: no errors.
- [ ] **Step 6: Visual check.** Open the home screen and one station intro at 390 px wide. White text must be readable on all three button types.
- [ ] **Step 7: Commit.** `git commit -m "feat(sylwester): night aero visual system"`

### Task 2: Art pipeline + grapes

**Files:**
- Create: `art/common.py`, `art/grapes.py`, `scripts/check-art.ts`, `art/README.md` (how to run, in 5 lines)
- Create (generated, committed): `public/art/grape-*.webp`, `public/art/manifest.json`
- Modify: `src/components/grape.tsx`
- Delete: `public/spike/`
- Reference for the materials and lights that already look right: `/private/tmp/claude-501/s/462346898937/scratchpad/blender/spike.py`. Copy what you need from it into `common.py`; it may be gone after a reboot.

**Interfaces:**
- `art/common.py` produces:
  - `reset_scene(width: int, height: int) -> Scene`: empty scene, Cycles, transparent film, transparent glass.
  - `aero_rig() -> None`: elliptical key light above the front, cyan rim light from the lower right, faint warm fill. Every sprite uses this rig.
  - `glossy(name: str, rgb: tuple, subsurface: float = 0.5, emission: float = 0.08) -> Material`
  - `glass(name: str, tint: tuple = (0.85, 0.95, 1)) -> Material`
  - `ortho_camera(scale: float) -> None`
  - `export(name: str) -> Path`: renders, then writes `public/art/<name>.webp` (quality 82, RGBA) and rewrites `public/art/manifest.json`.
  - At import, the module puts its own directory on `sys.path`, so station scripts can `from common import *`.
- `public/art/manifest.json` is a JSON array of URL paths, for example `["/art/grape-sweet.webp", …]`, sorted. It is rebuilt from the directory contents on every `export`.
- `scripts/check-art.ts`: exit 1 if any manifest entry is missing, if any `public/art/*.webp` is not in the manifest, or if the total size exceeds `2 * 1024 * 1024` bytes. Otherwise print `art ok: N files, X KB`.
- `Grape` keeps its props. Every `GrapeState` renders `<img src="/art/grape-<state>.webp" width={size} height={size}>`.

- [ ] **Step 1: Write `scripts/check-art.ts`, then run it.** Expected: it fails because `public/art/manifest.json` is missing.
- [ ] **Step 2: Write `common.py` and `grapes.py`.** `grapes.py` renders 6 sprites at 256×256 (grapes are shown at up to 64 px):

  | State | Look |
  |---|---|
  | `sweet` | glossy violet (from the spike) |
  | `empty` | clear glass (from the spike) |
  | `sour` | glossy lime |
  | `active` | glowing gold, with emission at about 1.5 |
  | `eaten` | dim violet at 40% value, matte |
  | `missed` | glossy dark red |

  Run: `~/Applications/Blender.app/Contents/MacOS/Blender -b -P art/grapes.py`
- [ ] **Step 3: Check the art.** `bun scripts/check-art.ts` must print `art ok: 6 files`. Look at each sprite with the Read tool on the PNG Blender saved.
- [ ] **Step 4: Switch `Grape` to sprites.** Map every state to a sprite. The home screen's "not found" state is `eaten` today; change it to use `empty`, by adding an `"empty"` member to `GrapeState` and using it in `home.tsx`. Give the sprite wrapper a fallback background (`rounded-full bg-white/10`) so the grape keeps its size and stays tappable before the image loads. Remove the SVG gradient code and `FILLS`.
- [ ] **Step 5: Gate and visual check.** Look at the home screen with 5 grapes found, and at the finale "ready" view.
- [ ] **Step 6: Commit.** Include `art/`, `scripts/check-art.ts`, `public/art/` and the deleted `public/spike/`. Message: `feat(sylwester): blender art pipeline and rendered grapes`

### Task 3: Screens sweep (home, calendar, station shell, finale chrome)

**Files:**
- Modify: `src/screens/home.tsx`, `src/screens/calendar.tsx`, `src/screens/station.tsx`, `src/screens/finale.tsx` (styling only; Task 7 renders the finale's objects)

- [ ] **Step 1: Restyle.** In each file:
  - Replace `uppercase tracking-*` labels with `aero-label`.
  - Turn amber/gold text colours into white or sky (`text-sky-100`/`text-sky-200`); titles use `aero-title`.
  - Turn ad-hoc `bg-white/5 border …` boxes into `Card` or `aero-glass`.
  - Remove `animate-fade-in-up` except on result reveals and toasts.
  - Remove emojis from headings and buttons. Keep flags in result rows and the result's own emoji.
- [ ] **Step 2: Check.** Run `rg "tracking-widest|tracking-\[|from-amber|text-amber" src/screens src/components`. It must print nothing, apart from `print.tsx`.
- [ ] **Step 3: Gate and visual check.** Look at home (0 found and 5 found), calendar, a station intro, a station result, and finale ready.
- [ ] **Step 4: Commit.** `feat(sylwester): apply night aero to screens`

### Task 4: Station chrome sweep

**Files:** Modify all 12 `src/stations/*.tsx`.

- [ ] **Step 1: Apply the same rules as Task 3, Step 1, to every station's text, boxes and buttons.** Do not touch the drawn objects (SVGs and big emojis); Tasks 5 and 6 replace those.
- [ ] **Step 2: Check.** Run `rg "tracking-widest|tracking-\[|from-amber" src/stations`. It must print nothing.
- [ ] **Step 3: Gate and visual check of all 12 stations.** Use the URLs `/?s=omikuji`, `kolory`, `talerze`, `granat`, `kukla`, `walizka`, `hogmanay`, `skok`, `lewiatan`, `zwierzeta`, `jablko`, `surwa`. Clear progress with `/?reset` between runs.
- [ ] **Step 4: Commit.** `feat(sylwester): apply night aero to stations`
- [ ] **Step 5: CHECKPOINT 1.** Push nothing. Give the owner the dev URL and a screenshot of each screen. Stop until they approve. While waiting, Task 5's Blender script may be written but not wired in.

### Task 5: Czechy, the first rendered station (template)

**Files:**
- Create: `art/czechy.py`
- Modify: `src/stations/czechy.tsx`, replacing the `Section` SVG and the whole-apple SVG

**Interfaces:**
- Consumes: `common.py` from Task 2.
- Produces these sprites. The apple is shown at about 240 px, so render at 720×720:

  | Sprite | Look |
  |---|---|
  | `czechy-apple` | glossy red apple with stem and leaf |
  | `czechy-core-star` | cut half seen from above, pale flesh, 5-point seed star |
  | `czechy-core-cross` | cut half with a 4-arm seed cross |
  | `czechy-core-heart` | cut half with a heart-shaped core |
  | `czechy-core-worm` | cut half with a star core and a small cartoon worm |

- [ ] **Step 1: Model and render.** Run `Blender -b -P art/czechy.py`, then `bun scripts/check-art.ts`. Expected: OK, total under 2 MB.
- [ ] **Step 2: Wire in the sprites.** The slicing interaction stays exactly as it is. Swap the SVGs for `<img>` sprites with explicit `width`/`height`. The two halves are the same core sprite: the right half is mirrored with `scale-x-[-1]`.
- [ ] **Step 3: Gate and visual check.** Play the station through, once for each core. Force each core by temporarily editing the seed in localStorage.
- [ ] **Step 4: Commit.** `feat(sylwester): rendered apple for czechy station`
- [ ] **Step 5: CHECKPOINT 2.** Show the owner the station. If they ask for changes to lighting or gloss, make them in `common.py` and re-render the grapes too. Stop until they approve.

### Task 6: Remaining stations (one commit each)

Each station follows Task 5's pattern: write `art/<station>.py`, export the sprites, swap them in for the SVG or emoji object, keep the interaction, run the gate and art check, play it through, and commit `feat(sylwester): rendered <thing> for <station> station`. Hero objects are rendered at 720 px; small repeated sprites (shards, seeds, coins) at 192 px.

Order, most-played first. The spec allows stopping partway: unfinished stations keep their current objects.

| # | Station | Sprites | What stays HTML/emoji |
|---|---|---|---|
| 1 | dania | `dania-plate`, `dania-shard-1…5` | tap counter |
| 2 | grecja | `grecja-pomegranate`, `grecja-half-l`, `grecja-half-r`, `grecja-seed` | threshold label, counter |
| 3 | japonia | `japonia-box` (lacquered omikuji box), `japonia-slip` (rolled paper) | the unrolled fortune text stays HTML on paper styling |
| 4 | brazylia | `brazylia-wheel` (8 glossy segments in the `COLORS` order, starting at 12 o'clock) | spin is CSS rotation of the one sprite |
| 5 | szkocja | `szkocja-envelope`, `szkocja-envelope-open` | mission text |
| 6 | polska | `polska-seal`, `polska-seal-cracked` | Leviathan emojis in results |
| 7 | ekwador | `ekwador-dummy`, `ekwador-flame` | textarea, burn mask animation |
| 8 | kolumbia | `kolumbia-suitcase` | boarding pass (moves to an `aero-glass` card) |
| 9 | czechy | done in Task 5 | |
| 10 | bulgaria | `bulgaria-survachka` | verse |
| 11 | rumunia | `rumunia-horn` (listening horn) | animals stay emoji inside a glass bubble (`aero-glass rounded-full`) |
| 12 | filipiny | `filipiny-coin` (used in the result and as a falling decoration) | jump meter |

For brazylia, the wheel's segment order must match the `COLORS` array, or the spin will land on the wrong colour. Check it by spinning 3 times and comparing the colour under the pointer with the result text.

### Task 7: Finale objects

**Files:** Create `art/finale.py`. Modify `src/screens/finale.tsx`.

- [ ] **Step 1: Render.** `finale-clock` is a Puerta del Sol style clock face at 720 px, with no hands. The hands stay CSS on top of it, if the finale shows time; otherwise it's a static header image. `finale-glass` is a champagne flute at 480 px.
- [ ] **Step 2: Wire in and restyle.** Put the clock in the ready and countdown views, and the champagne glass in the summary. The active grape (Task 2 sprite) at `size={64}` must stand out from the others. Keep `scale-110 animate-pulse`.
- [ ] **Step 3: Check.** Run the practice round (the finale "trening") end to end. Every grape must be tappable at 390 px width.
- [ ] **Step 4: Commit.** `feat(sylwester): rendered finale clock and glass`

### Task 8: Offline precache

**Files:** Modify `public/sw.js`.

- [ ] **Step 1: Precache the art.** In `install`, after the app shell is cached, fetch `/art/manifest.json` and `cache.addAll()` its entries. Bump `CACHE` to `"sylwester-v2"`, so old caches are deleted in `activate`.
- [ ] **Step 2: Offline check.** Run `bun run build && bun run preview`. Open `/` once, then turn on "Offline" in Chrome DevTools and open `/?s=talerze`, a station not visited before. Its sprites must show.
- [ ] **Step 3: Final check.** Run `bun scripts/check-art.ts` and note the total KB in the commit message.
- [ ] **Step 4: Commit.** `feat(sylwester): precache rendered art for offline play`
