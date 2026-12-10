# Blender pipeline

Renders chosen shots of a clip in Blender (EEVEE) instead of three.js: real lamp light, soft shadows, light through
windows, depth of field, ink outlines. Story, timing, cameras and characters stay in the TypeScript code; Blender only
draws the picture. Remotion puts the Blender frames into the clip with voice, captions and sound.

Why: the Ricks Clips comparison (2026-11-28) showed our three.js rooms look flat and plastic next to the reference.
The same room rendered in Blender came out much closer (warm lamp pools, depth, real shadows).

## How it works
1. **Export** (`export.mjs` + `src/lib/BlenderExport.tsx`): runs the clip's sets in Chrome for the chosen shots and
   writes `shots.json` (per frame: camera matrix, fov, focus point, every character and effect card with its matrix)
   and one PNG per distinct drawing (`cards/`).
2. **Set** (`sets/<place>.py`): the place rebuilt in Blender with the helpers in `kit.py`, same layout and metres as
   the three.js set (`src/videos/<clip>/<place>.ts`). `build()` makes it, `relight(light)` sets the sun per shot.
3. **Render** (`render.py`): builds each shot's place, places camera and cards per frame, writes
   `public/blender/<clip>/<clip frame>.jpg`.
4. **Clip**: `CodeShort` takes `plates={{ <shot id>: "blender/<clip>" }}` and shows those frames instead of the
   three.js render for these shots (example: `GestankBlenderShort` in `src/videos/gestank/GestankShort.tsx`).

## Commands (from the project root, on the Mac)
```bash
node scripts/blender/export.mjs GestankExport out/gestank_blender/export 5,7,14
```
```bash
blender -b -P scripts/blender/render.py -- out/gestank_blender/export out/gestank_blender/test --shots 5 --frames 600,650
```
```bash
blender -b -P scripts/blender/render.py -- out/gestank_blender/export public/blender/gestank --shots 5,7,14 --fast --step 2 --skip-existing
```
```bash
python3 scripts/render_short.py blender_v1 --short gestank_blender --draft
```

Options of `render.py`: `--scale` (percent of 1080x1920, default 50), `--samples` (EEVEE samples, default 48),
`--frames` (only these clip frames, for test stills), `--step 2` (every second frame), `--skip-existing` (resume).

## Speed (Apple M4, 16 GB, 50 % size)
| Mode | Per frame | Use |
|---|---|---|
| `--fast --step 2` | ~4.5 s, every 2nd frame (~2.3 s per clip frame) | drafts; set `plates` to `{ dir, step: 2 }` |
| `--fast` | ~4.5 s | final with smooth camera; looks almost the same as full |
| `--samples 32` (full: ray tracing, haze) | ~11 s | final when the window light shafts matter |
About 20 s per place to build the set (the very first run on a Mac compiles shaders for a few minutes once).
`--fast` = no ray tracing, no haze, 16 samples (measured 2026-11-28: 11 s -> 4.5 s, hardly visible).

## A new place in Blender
Copy `sets/parliament.py`, keep `build()` and `relight()`, write the room in three.js coordinates (x right, y up,
z toward the camera) with `box`, `cyl`, `ball`, `lamp`, `flame`, `sun`, `haze` from `kit.py`, materials from `mat` /
`pattern_mat` (dots, grain, noise). Name the file like the place in `projects/<clip>/shots.json`.
Rules: every set has visible light sources (lamps, candles, windows), lots of things lying around, no empty walls.

## Not done yet
- Only the parliament exists as a Blender set; the other Gestank places still render in three.js.
- Set animation (`tick()` in the TS sets: curtains, flicker) is not exported; Blender sets are static apart from cards.
- Character cards are flat drawings lit by the room; no real bounce light from them.
