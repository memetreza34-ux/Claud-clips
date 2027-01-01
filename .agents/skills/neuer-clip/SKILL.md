---
name: neuer-clip
description: Make a new animated clip (true story, explainer, culture, science, thought experiment or humour) in the Ricks Clips look, built entirely in code (three.js sets in Remotion, flat 2D Pen characters, our own voice, captions and mix). Covers vertical shorts (45-90 s, 9:16) and long videos (6-12 min, 16:9). Use when Arman asks for topics, video ideas, a hook, a story or a script (text only, always allowed), a new clip, short, long video, test animation or a new set, or to fix the look of one. Never use AI image or video generators.
---

# Neuer Clip: short or long video, all in code

Works the same in Claude Code, Codex and Antigravity: every step is a script or a file edit, run from the project root.
Answer Arman in German, short and direct.

## Before anything else
Read `docs/PRODUCTION_STANDARD.md`. It overrules this file. **If its section 0 says AKTIV,
only text is allowed:** topics and scripts (step 2, started with `new_short.py <name> --text`). Do not scaffold a clip, voice or render, and tell Arman the lock is on.

## The look (never change without being asked)
Flat 2D cartoon people (round WHITE heads #fbf8f2, deadpan lidded eyes default, thin plum-ink outlines weighted down/shadow-side, soft bodies, thin dark stick limbs: `"figuren": "E"`, `docs/FIGUREN.md` 14, standard since 2027-01-01) standing and moving in a RICH, atmospheric 3D toy world (`whalefull`/Rick level): `this.addSkyDome()` + distance `fog` on exteriors (5-stop gradient dome, 3-tone clouds, HDR glowing sun halo), multi-depth 3D architecture/props (frames, sills, cornices, cutaways, pipes so `InkPass` draws crisp 2-3 px geometry lines), soft light pools, golden backlit long shadows, strong `LensBlur` (`cInf 10-15` in close/medium shots with blurred foreground edge props, `0` on wides). Max **2-4 deeply detailed sets** reused across diverse camera angles (`>= 20%` close-up/insert shots, diagonal/high/low/OTS) rather than 7-9 empty boxes. **Zero floating comic text badges** over heads (`"1858!"`, `"ALARM!"`) — only diegetic text (signs, headlines, dials, blackboards) and props in hands. No AI pictures, no photos, no Google Flow.
Measured rules: `vendor/claude-animated-shorts/references/reports/*.md` and `STYLE_BIBLE.md`. Lessons: `CHECKLIST.md` (archive, not binding). Picture recipe: `docs/WAL_REZEPT.md`.

## Where to work
On the Mac in `~/claud-clips-work/Claud-clips` (fast). Temp files in `~/claud-clips-work/tmp`, voice model and whisper
in `~/claud-clips-work/{venv-qwen,hf,whisper}` (`CLIPS_HOME`). When the clip is finished: `python3 scripts/to_t7.py <name>`
moves renders and audio to the external SSD T7 and copies the code to the T7 project; `--clean` then deletes the Mac
copies (ask Arman first). Never work from the T7 itself: every bundle is ~5x slower there.

## Fast path (library clip, the normal case)
`python3 scripts/make_clip.py <name> new --title "..."` -> fill SCRIPT.md (`docs/SKRIPT_HANDBUCH.md`), Arman approves it -> `... voice` (stops while the script check has a FAIL or the approval is missing) -> write shots.json from
`src/sets/LIBRARY.md` -> `... sheet` (look at out/<name>_test/sheet.jpg, fix shots.json, repeat) -> draft (`python3 scripts/render_short.py v1 --short <name> --draft`), Arman looks -> `... final`.
The picture comes straight from three.js. `... look` and `... final --blender` belong to the experimental Blender route:
use them only when Arman asks.
Claude writes only the IDEAS.md card, SCRIPT.md and shots.json. The detailed steps below are what make_clip.py runs.

## Steps (short and long)
1. **Scaffold** (needs the release; for the script alone use `--text` and start with step 2, later run it again without `--text`, SCRIPT.md stays): `python3 scripts/new_short.py <name> --title "..."` (short) or `... --long` (16:9 long video).
   It creates the project, timeline, set registry, a placeholder set, the composition and registers it; it renders at once.
2. **Topic and text** (role `roles/story-writer.md`): at most three cards from the pool in `IDEAS.md`
   (`docs/THEMEN.md`), Arman picks; then fill `projects/<name>/SCRIPT.md` in the order of `docs/SKRIPT_HANDBUCH.md` section 1: kind of video (`Videoart:`), research,
   core in one sentence, thread, five different openings, text. Then switch roles: `roles/script-editor.md` reads only
   `script_check.py projects/<name> --lesen`, you rebuild what it names, it reads again. No fixed formula, no required phrases,
   no thoughts about sets or cost while writing.
   `python3 scripts/script_check.py projects/<name>`: fix every FAIL; WARN are places to look at; REVIEW is answered by reading
   (`## Redaktion`). A clean check is no proof of a good script. Show Arman the bare text first; only after his explicit yes in chat
   to exactly this text set `Freigabe:` and `Freigabe-Text:` (fingerprint from the check), then write `## Szenen` and `## Welt`. Any later change of the spoken text needs a new yes.
3. **Voice** (only after `script_check.py projects/<name> --vor-stimme` passes): `$CLIPS_HOME/venv-qwen/bin/python scripts/tts.py projects/<name>/SCRIPT.md projects/<name>/voice`, then
   `python3 scripts/words.py projects/<name>/voice` (takes the recording over; without it the old one stays), then `python3 scripts/new_short.py <name> --shots`.
   Speech groups and pauses: table `## Sprachregie` in SCRIPT.md, never inside the spoken text. After any change: `tts.py ... --redo`, then `words.py` (`docs/STIMME.md`).
4. **Shot plan = the whole clip** (no set code): start from `## Szenen` in SCRIPT.md (what happens), then read ONLY `src/sets/LIBRARY.md` (places, angles, marks, people,
   boards), `docs/REGIE.md` and `docs/LICHT.md` (`look`, `light`, `licht`), then fill `projects/<name>/shots.json` (`"fassung": 2`): first `ereignisse` (what happens
   when), then per shot `ab` or `lines`, `place`, `light`, `mood`, `ambience`, `kamera` (steps), `motive`, `cast` (who on
   which mark, face/arms, `on` changes, `walk` to a mark), `crowd`, `text` for boards. Own people under top-level `"people"`.
   Work in the role `roles/director.md`: for every shot first whose moment it is and why the camera stands there (`blickwinkel`), then `richtung`, `reaktionen` (each person has a `wesen`),
   `mit` for every tool that touches something, `lesen` for every text people must read (`docs/FIGUREN.md` 8 to 11 and 14, `docs/LICHT.md` 9). Library angles are mostly frontal; do not take the first one by habit.
   Cut because something happens, not on a quota. Check: `node scripts/kamera_pruefen.mjs <name>` and `node scripts/plan_pruefen.mjs <name>`; read the hints, lines with UNGEPRÜFT are not passed. A wrong name or word stops the render
   with one clear list: fix exactly those lines. Do NOT read set files or `src/lib/room.ts` for a normal clip.
5. **Only if the story needs it**: a place the library lacks -> build it ONCE into the library (role
   `roles/set-builder.md`): `src/sets/<place>.ts` exporting a `PlaceDef` (build + 5-8 tested angles + marks with notes
   + boards), add it to `src/sets/index.ts`, check stills of every angle, run `node scripts/library_md.mjs`. Then every
   later clip can use it for free. A one-off gag for one clip: `extend(LIBRARY.<place>, { extra, tick })` passed as
   `places` in the clip's `sets.ts` (see `src/sets/clip.ts`); keep it small.
6. **Pre-flight & Storyboard**: run `python3 scripts/code_check.py <name>` first (fix every FAIL; look at everything it lists as NOT_CHECKED yourself). Then one still per shot in ONE call (the bundle is cached):
   `WITH_PUBLIC=1 node scripts/stills.mjs <Comp> out/<name>_test/sb_ <frame,frame,...> 0.3`. Then role
   look at the sheet yourself and fix weak shots in shots.json (other angle, mark, word). `roles/shot-judge.md` only
   for a brand-new place. Small fixes directly, not by an agent.
7. **Sound**: cues in `projects/<name>/cues.json` (a sound on every hit and move, see the header of
   `scripts/mix_audio.py`), then `$CLIPS_HOME/venv-qwen/bin/python scripts/mix_audio.py <name>`.
8. **Draft**: `python3 scripts/render_short.py v1 --short <name> --draft` (uses 1 Chrome tab by default to prevent split-screen glitches). Watch the actual rendered `.mp4` yourself (not only stills/sheets) and check `GLITCHES` in `short_qa.py` (`split_tiled`, `stagnant`, `strobe`) before calling it done.
9. **Final**: `python3 scripts/render_short.py final --short <name> --detach` (survives the session ending; log and
   .done marker in `../tmp`). Long videos add `--chunk 3000` (resumes after a crash). Check the QA lines in the log.
10. **To the T7**: `python3 scripts/to_t7.py <name>`; write the lesson of this clip into `CHECKLIST.md`.

## Camera and motion
Library clips: `docs/REGIE.md` sections 5 and 6 (only planned moves, hard cut by default). The rest here is for hand-built sets; `docs/REGIE.md` wins.
Mix wide/full establishing shots (`cInf: 0`), diagonal/low/high MS (`cInf: 8-12` + blurred edge foreground props at 0.35-0.55x focus distance), and tactile Close-Up/Insert shots (`fov 28-36`, `cInf: 12-16` with `focus: [x,y,z]`). Use `cut: true` for sharp angle/insert jumps inside a set, `whip: true` for fast Whip-Pan blur sweeps, `glide` moves (`~18-28 f`), push-ins on emphasis words, and smooth `kicks` on impacts — NEVER flat frontal theater-stage cameras every shot. Change places with a hard cut unless a crossfade, whip or fly-through tells something.
Characters: deadpan `neutral`/`stern` base eyes, 4-frame blinks on expression swaps via `blinkAt(f, seed, [beatFrames])`, `personSide` for side/3-4 walks (`bodySide`) and multi-level vertical placement (`y`), props attached to hands (no floating comic badges over faces!), `LiveCanvas` for animated boards, wind-up -> strike -> hit -> settle cleanly ahead of spoken words (`LEAD = 2`). Call `this.seedSun(id, az, el)` ONLY when key hits back of subject — preserve dramatic side (`day` 72°) or backlit sunset (`golden` 15°/9°) lighting!

## Cost and speed
A library clip costs: SCRIPT.md + shots.json (~150-300 lines of JSON) + ONE still round at scale 0.3 + fixes in
shots.json. No set agents, no shot-judge loop for library places (judge only a brand-new place once). New places: set
agent on a cheaper model (Sonnet in Claude, a small model elsewhere). A 63 s short
renders in about 9 minutes final on the Mac. Long videos: reuse sets across chapters and keep shots 2-8 s.
