# Night Aero redesign

## Intent

The app (a 12-station QR scavenger hunt for a New Year's Eve party on 31 Dec 2026)
currently looks like generic AI-made UI: indigo gradient, gold gradient text, frosted
cards, tiny spaced-out caps labels, sparkles, fade-in on everything, emoji decoration.
The owner likes Frutiger Aero / early-2000s "rendered" design: glossy, bubbly, rich in
detail. Goal: make the app look like it was made on purpose in that style, for this party.

## Goals

- One coherent "Night Aero" look on every screen: glass panels with a top shine, glossy
  gel buttons, white glowing titles, over the existing night-sky gradient and animated
  sparkles.
- Rendered (Blender) imagery where the eye lands: the grapes and the main object of
  each station.
- Stations feel rich and tactile; the interactions themselves stay the same.

## Non-goals

- No change to station logic, fortunes, storage, routing, or the copy cleaned up earlier.
- No live 3D in the browser (no three.js/WebGL). Renders are static images.
- The QR print page stays plain and printer-friendly (it is for a mono printer).

## Anti-goals (failure even if it "works")

- Looks like a theme swap: glossy frame but flat emoji objects in the stations.
- Slow on party Wi-Fi or breaks offline play.
- Text hard to read over the busy background.
- Not finished by the evening of 31 Dec.

## Constraints

- Phones first (iOS Safari and Android Chrome); PWA with service worker caching.
- Form fields stay ≥16px (iOS zoom).
- Total image budget: ~2 MB for all rendered assets, WebP, sized for 3x phone screens
  at their displayed size. The service worker must precache them so stations work offline.
- Blender 5.2.2 in `~/Applications`, driven headless by Python scripts.
- Deadline: usable by 31 Dec 2026 evening.

## Approaches considered

1. **Reskin the frame only** (background, panels, buttons, titles, grapes). Fast, but
   stations keep flat emoji objects and look unfinished next to the frame.
2. **Reskin + rendered station objects** *(chosen)*. Frame reskin plus a Blender-rendered
   hero object per station. Most work, but this is where the "rendered, rich in detail"
   feel actually comes from, and stations are where guests spend their time.
3. **Middle ground**: frame reskin plus glossy icons replacing heading/button emojis,
   station objects mostly untouched.

Picked: 2, by the owner, after seeing the spike (aurora background + rendered grapes +
gel buttons / glass panels on the home screen). After seeing it, the owner preferred the
original background (indigo radial gradient + animated `Sparkles`) over the rendered
aurora, and kept the new glass UI, gel buttons and gloss.

## Design

### Visual system (CSS, owned by `src/index.css` + `src/components/ui.tsx`)

The owner approved the gel buttons, glass panels and gloss as built in the spike
(`aero-*` classes in `src/index.css`). The work here is to make that spike production code
and apply it everywhere, not to redesign it. Buttons and panels stay pure CSS (no
rendered button images).

- Background: unchanged. The current indigo radial gradient and animated `Sparkles`
  in `Layout` stay (owner's choice). No rendered background.
- `aero-glass` panel: translucent navy, bright 1px top inner highlight, top-half gloss,
  soft cyan outer glow, backdrop blur. Used by `Card`, result rows, toasts.
- Gel buttons: aqua (default action), mint green (primary / midnight), glass (secondary).
  `GoldButton` / `GhostButton` are renamed to reflect role (`PrimaryButton`,
  `SecondaryButton`) and restyled; all call sites updated.
- Type: Inter stays. Titles white with cyan glow (`aero-title`); labels sentence-case,
  semibold, sky-blue. No more letter-spaced caps or gold gradients.
- Motion: drop the blanket `animate-fade-in-up`; keep it only for result reveals and toasts.
- Emojis in headings and buttons are removed or replaced by small rendered icons
  where an icon is still useful (bell for midnight, calendar). Flags in result rows stay
  (they carry meaning).

### Rendered assets

Scripts live in `sylwester/art/` (committed), one Python file per asset group, run with
`Blender -b -P art/<file>.py`. Output goes to `public/art/*.webp`. A shared
`art/common.py` holds the lighting rig, glossy/glass materials, and WebP export, so every
asset shares the same light and gloss.

| Where | Asset(s) |
|---|---|
| Grapes | sweet (violet), empty (glass), sour (lime), active (glowing gold), eaten (dim), missed (red) |
| Finale | Puerta del Sol style clock face (static), champagne glass |
| Japonia | lacquered omikuji box, rolled paper slip |
| Brazylia | glossy colour wheel (single image, rotated in CSS) |
| Dania | porcelain plate whole + 4–6 shard sprites |
| Grecja | pomegranate whole + split halves + seed sprite |
| Ekwador | paper dummy (stylised), flame sprite sequence or glow sprite |
| Kolumbia | glossy suitcase; boarding pass stays HTML on a glass card |
| Szkocja | wax-sealed envelope closed + open |
| Filipiny | coin sprite (for the "round things" tradition), jump meter stays HTML |
| Polska | three wax/stone seals intact + cracked |
| Rumunia | glossy ear / listening horn; animals stay emoji in a glass bubble |
| Czechy | apple whole + cut halves (star / cross / heart / worm cores) |
| Bułgaria | decorated survachka branch |

Animated interactions (shattering, splitting, cutting) are done in the app by swapping
or transforming the rendered sprites, as today with SVG.

### Order of work

1. Visual system (CSS + shared components) and grapes. Ship-able on its own.
   **Checkpoint 1:** owner reviews every screen in the new frame before any station render.
2. First station (Czechy apple suggested) end to end. **Checkpoint 2:** owner approves its
   lighting and gloss; `art/common.py` is then fixed as the template for the rest.
   Blender scripts for later stations may be written while a checkpoint is pending.
3. Remaining stations, one at a time, most-played first. Each is done when its hero object is rendered
   and the screen uses only the new components.
4. Finale.
5. Precache assets in the service worker; check total size and offline load.

If time runs short, step 1 alone is a complete look; unfinished stations keep their
current objects inside the new frame.

## Left to the builder

- Exact colours/gradients within the aesthetic, render resolutions, sprite counts.
- Which stations count as "most played" for ordering.
- How each station animates its sprites.
