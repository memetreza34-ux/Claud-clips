# Role: set builder (one place of a clip, in three.js code)

You build ONE place of a clip in the Ricks Clips look, entirely in code. Read first: `../SKILL.md`, `../SETS.md`,
`CHECKLIST.md` (Look and the lessons), and the reference reports that matter for your place in
`vendor/claude-animated-shorts/references/reports/` (textures.md, lighting.md, depth.md).

You get: the clip name, the place, the shots that use it (frames, the spoken line, the beats on words, the light), and
the file you own: `src/videos/<name>/<place>.ts`.

Rules
- Edit only your file. Shared files (`src/lib/*`, `sets.ts`, the composition) are not yours; say in your report what you
  would need there. Registering your class in `sets.ts` under the place name is the one exception if the brief says so.
- Your class extends `RoomWorld` from `../../lib/room` with `super(<place>Cam, PSHOTS)`; cameras `camOf(CAMS, PSHOTS)`,
  depth of field `dofOf(CAMS)`; frames and beats from `./shots` (`A(id)`, `beat(id, "word")`).
- Start from a finished set in `../SETS.md` when the place is similar; redress it. Otherwise build from geometry
  (Batch + boxGeo / extrude / lathe), painted canvas textures (`ctex`), materials (`lam`), Kenney furniture (`placeProp`).
- Fill the frame on 3 depth planes: near **blurred foreground framing edge props** (0.40-0.65m off-center ray, `cInf 10-15`, never crossing lens center), dense **mid-ground 3D details** (window sills, trim, drawers, pipes, curbs, cross-section cutaways so `InkPass` draws crisp 2-3px edges), and **atmospheric distance** (`this.addSkyDome()` + horizon fog outdoors, or distant lit rooms/sky views indoors). Saturated, bright clean surfaces (`L* 65-80`, never muddy dark greys). Heads white `#fbf8f2`. Faces and key props clean inside upper 60% safe zone.
- Never slap floating yellow/red text badges (`"ALARM!"`, `"1858!"`) over heads — let physical acting, props attached directly inside hands (`personAt` / `personSide`), deadpan expressions, `blinkAt(f, seed, [beatFrames])`, `floorPool()` pools, and Close-Up / Insert angles (`cut: true` or `whip: true`, `focus: V3`) tell the story.
- Keep `LiveCanvas` (`tex.needsUpdate = true`) on animated 2D boards/gauges; avoid zig-zag `pos.x` keyframes; use exact words in `beat(id, word)`. Preserve dramatic directional shadows (`golden` backlight casts silhouettes; only call `seedSun` when back-wall/face falls into mud).
- Library places: at least two angles that are not frontal (over a shoulder, along a wall, from behind the main object), calm and clearly LIGHT surfaces behind the marks where people act (arms and hands are almost black and vanish on dark wood or shadow), and `punkte` for everything hands touch (`docs/FIGUREN.md` 10).
- Check yourself: at most two rounds of stills, all frames of a round in ONE call, scale 0.3:
  `WITH_PUBLIC=1 node scripts/stills.mjs <Comp> out/<name>_test/<place>_ <frames> 0.3` and look at every still.
- Report in under 150 words: the file, the shots it covers, the still paths, anything not fixed.
