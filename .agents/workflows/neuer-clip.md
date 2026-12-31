---
description: Make a new animated clip, story or explainer (short or long video) in the Ricks Clips look, entirely in code
---
1. Read `docs/PRODUCTION_STANDARD.md`. If section 0 says AKTIV, only steps 2 to 4 are allowed (text): stop after step 4 and tell Arman. Then read `AGENTS.md` and `.agents/skills/neuer-clip/SKILL.md`.
2. Ask Arman for the topic, or pitch at most three from the pool in `IDEAS.md` (`docs/THEMEN.md`), and the format: short (9:16, 45-90 s) or long video (16:9, 6-12 min).
3. Run `python3 scripts/new_short.py <name> --text --title "<title>"` (add `--long` for a long video): only the script. Run it again without `--text` before step 5.
4. Fill `projects/<name>/SCRIPT.md` following `.agents/skills/neuer-clip/roles/story-writer.md` and `docs/SKRIPT_HANDBUCH.md`; run `python3 scripts/script_check.py projects/<name>` until there is no FAIL, look at WARN, then take the role `.agents/skills/neuer-clip/roles/script-editor.md` (best in a new chat, input only `--lesen`), rewrite, read again. Show Arman the bare text. He approves the script; only after his yes to exactly this text add `Freigabe: Arman, YYYY-MM-DD` and `Freigabe-Text:` (fingerprint from the check); `--vor-stimme` must pass.
5. Make the voice and timings: `~/claud-clips-work/venv-qwen/bin/python scripts/tts.py projects/<name>/SCRIPT.md projects/<name>/voice`, `python3 scripts/words.py projects/<name>/voice`, `python3 scripts/new_short.py <name> --shots` (details: `docs/STIMME.md`).
6. `## Szenen` and `## Welt` were filled after his yes and before the voice. From them plan events, shots, camera and cuts in `projects/<name>/shots.json` following `docs/REGIE.md`. Check with `node scripts/kamera_pruefen.mjs <name>` and `python3 scripts/code_check.py <name>`.
7. Build each place following `.agents/skills/neuer-clip/roles/set-builder.md`, starting from `.agents/skills/neuer-clip/SETS.md`; register them in `src/videos/<name>/sets.ts`.
8. Render a storyboard (`WITH_PUBLIC=1 node scripts/stills.mjs <Comp> out/<name>_test/sb_ <frames> 0.3`), judge it with `.agents/skills/neuer-clip/roles/shot-judge.md`, fix shots under 8/10.
9. Write `projects/<name>/cues.json` and run `~/claud-clips-work/venv-qwen/bin/python scripts/mix_audio.py <name>`.
10. Draft: `python3 scripts/render_short.py v1 --short <name> --draft`; show Arman; then final: `python3 scripts/render_short.py final --short <name> --detach` (long: add `--chunk 3000`).
11. Move results to the T7: `python3 scripts/to_t7.py <name>`; add the lesson to `CHECKLIST.md`.
