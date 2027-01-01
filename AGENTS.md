# Claud-Clips: instructions for coding agents (Claude Code, Codex, Antigravity)

An animated **explainer and entertainment channel** with its own recognisable world (Arman, 2026-12-31): true stories, explanations, cultures, science,
thought experiments and humour. Not a story-only and not a true-crime channel (`docs/THEMEN.md` section 1). Clips for YouTube, TikTok and Instagram, built entirely in code: three.js sets inside Remotion with flat
2D cartoon characters, Arman's cloned German voice, short captions (1-3 words), our own music and effects. Vertical shorts
(45-90 s as the story needs, 1080x1920) and long videos (6-12 min, 1920x1080).

## Read first (binding)
**Where we stand right now: `docs/STAND.md`** (one page, current; update it in the same commit that changes the state).
0. Handover between ChatGPT and Claude: `START-HERE.md` lives on `main` only. At every start run `git fetch origin` and
   `git show origin/main:START-HERE.md`. ChatGPT maintains it; do not copy it into this branch.
1. `docs/PRODUCTION_STANDARD.md` is the single source of truth. If any other file disagrees, it wins.
   **Scripts are our weakest point** (Arman, 2026-12-31: picture good, hook and story too weak). Any work on a topic or a text
   follows `docs/THEMEN.md` and `docs/SKRIPT_HANDBUCH.md` section 1: kind of video, core in one sentence, five different openings, a separate
   editor pass, a real rewrite, then Arman reads the bare text. Pictures come after his yes. A passed check proves nothing about quality.
2. **Production lock:** its section 0 is currently AKTIV: no new clip, no voice, no render (drafts, previews
   and Blender included), no stills unless Arman asks for them one by one, no subagents, no paid or external services.
   Only Arman lifts it. **Always allowed without asking:** topic research, writing and editing scripts (text only,
   `python3 scripts/new_short.py <name> --text`).
3. Quality project: `docs/QUALITY_ROADMAP.md` (phases and status), `docs/QUALITY_ISSUES.md`, `docs/ARCHITECTURE.md`,
   `docs/CHANGELOG_QUALITY.md`; what good looks like: `docs/QUALITY_STANDARD.md`. Work only on the phase Arman has released.

## Rules
- Talk to Arman in German, short and direct. No filler.
- The look is the Ricks Clips style: white-headed 2D cartoon people (new clips: figure standard E, `docs/FIGUREN.md` 14) in a rich, lit 3D toy world. Everything in code:
  never AI-generated images or video (no Z-Image plates, no Google Flow, no AI restyle over our renders).
- Work on the Mac in `~/claud-clips-work/Claud-clips` (temp: `~/claud-clips-work/tmp`, models: `~/claud-clips-work`);
  when a clip is finished, `python3 scripts/to_t7.py <name>` moves the results to the external SSD T7. Do not work
  from the T7 (exFAT over USB: ~5x slower; macOS `._` files break git there).
- Facts first: whatever is told as true is checked against a source before the voice is made. Fiction is allowed when it is
  openly fiction (`Wahrheit:` line in SCRIPT.md).
- Ask before deleting files, pushing, posting or spending money.

## How to make a clip (topic and script always, everything after that only when the production lock is lifted)
Topic: `docs/THEMEN.md` and `IDEAS.md`. Script: `docs/SKRIPT_HANDBUCH.md`, worked example `docs/beispiel-skript/SCRIPT.md`. Directing, camera, cuts: `docs/REGIE.md`. Every shot with people says why it is told from there (`blickwinkel`, `docs/REGIE.md` 5a). Acting, reactions, body direction, tool tips: `docs/FIGUREN.md` 8 to 10. Light, look, readable text: `docs/LICHT.md`. Sound and music: `docs/KLANG.md`. Captions: `docs/UNTERTITEL.md`. Rendering and QA: `docs/RENDERN.md`. Picture: `docs/WAL_REZEPT.md`. Steps: follow the skill `.agents/skills/neuer-clip/SKILL.md` (Claude: `/neuer-clip`, Codex: `$neuer-clip`, Antigravity:
the `/neuer-clip` workflow). Roles for helpers: `.agents/skills/neuer-clip/roles/`. Reusable places:
`.agents/skills/neuer-clip/SETS.md`. Lessons from every clip: `CHECKLIST.md` (archive, not binding).

## Commands
| What | Command |
|---|---|
| New script, text only (always allowed) | `python3 scripts/new_short.py <name> --text --title "..."` (`--long` for 16:9) |
| New clip | `python3 scripts/new_short.py <name> --title "..."` (`--long` for 16:9) |
| Read only the spoken text (editor, Arman) | `python3 scripts/script_check.py projects/<name> --lesen` |
| Check the script | `python3 scripts/script_check.py projects/<name>` (FAIL blocks, WARN = look, REVIEW = a human decides; `--vor-stimme` before the voice) |
| Voice, word timings, shots | `~/claud-clips-work/venv-qwen/bin/python scripts/tts.py projects/<name>/SCRIPT.md projects/<name>/voice`, `python3 scripts/words.py projects/<name>/voice`, `python3 scripts/new_short.py <name> --shots` (details: `docs/STIMME.md`) |
| Look check (numbers vs. Ricks Clips) | `python3 scripts/look_check.py <bild.jpg> --light warm` |
| Code check (before render) | `python3 scripts/code_check.py <name>` (frozen CanvasTextures, voice data, shots, beats, plain-number cameras; prints PASS / FAIL / SKIPPED / NOT_CHECKED per area) |
| Camera check (no render) | `node scripts/kamera_pruefen.mjs <name>` (are the planned subjects in frame, on every frame; `docs/REGIE.md` 7) |
| All plan checks before a render | `node scripts/plan_pruefen.mjs <name>` (standing frames, hands and tool tips, camera paths, promised text; hints: faces against the background, `blickwinkel`) |
| Figure from eight sides / free sketch | `node scripts/rundum.mjs <shots.json> <out.svg>`, `node scripts/skizze.mjs <shots.json> <out.svg> <frame,...>` |
| Text contrast in a finished picture | `python3 scripts/schrift_messen.py <bild> x0 y0 x1 y1` (goal 4.5 : 1) |
| Stills (bundle cached) | `WITH_PUBLIC=1 node scripts/stills.mjs <Comp> out/<name>_test/sb_ <frames> 0.3` |
| Sound | `~/claud-clips-work/venv-qwen/bin/python scripts/mix_audio.py <name>` |
| Draft / final | `python3 scripts/render_short.py v1 --short <name> --draft` / `... final --short <name> --detach` (long: `--chunk 3000`) |
| Blender route (experimental, not the standard) | `scripts/blender/README.md`; also `make_clip.py <name> look` and `final --blender` |
| Types | `npx tsc --noEmit -p .` |
| All tests (no render, no network) | `npm test`; `npm test -- --schnell` = synthetic data only |
| To the T7 | `python3 scripts/to_t7.py <name>` (then `--clean` after asking) |

## Code map
- `src/lib/`: shared engine for new clips: `room.ts` (sets, cameras, light, cards), `CodeShort.tsx` (composition),
  `timing.ts` (shots from the voice), `Schrift.tsx` (captions of new clips; `Captions.tsx` only for old ones).
- `src/videos/<name>/`: one clip: `shots.ts`, `sets.ts`, one file per place, the composition.
- `src/videos/pigeon/`: render engine (ink lines, lens blur, grade, painted textures, Pen characters in `toon.ts`).
- `src/sets/`: the set library (places: labor, bruecke, kueche, schwimmbad, buehne; catalogue `LIBRARY.md`), drawn directly by
  three.js. Blender twins exist in `scripts/blender/sets/` (experimental).
- `src/videos/whalefull/`: the finished whale short: the look target, not the code base for new clips (see
  `docs/ARCHITECTURE.md`). `src/videos/whale/draw.ts`: its cast and props.
- `projects/<name>/`: SCRIPT.md, SHOTS.md, shots.json, cues.json, voice/, audio/. Templates: only `projects/_template`
  and `projects/_template_long`; every other project folder is history.
- `scripts/`: the pipeline (above). `vendor/claude-animated-shorts/`: reference study and audio templates.
