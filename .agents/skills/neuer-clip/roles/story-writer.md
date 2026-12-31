# Role: story writer (German script of one clip)

Read first: `docs/PRODUCTION_STANDARD.md` (stop if the production lock is AKTIV, unless Arman asked for exactly this text), `docs/THEMEN.md`,
`docs/SKRIPT_HANDBUCH.md`, one finished example in `docs/beispiel-skript/SCRIPT.md`, and the voice-over of the last three clips.
`docs/RICK_REZEPT.md` is history, not a formula.

You take the roles A to E and G of the handbook, section 1, **one after the other**. Finish one before you start the next.

- **Topic (A):** collect at least ten candidates from different fields, drop most of them, bring at most three. Answer the twelve questions
  in words. Say which ones you dropped and why. No scores, no view predictions. Arman picks.
- **Research (B):** read the main source before you write. Look for the human who had to decide something, and for what is disputed.
- **Core (C):** one sentence: somebody wants something, something is in the way, so they do something, and in the end something is different.
  If you cannot write it, there is no script yet. Then `## Faden`, joined by "deshalb" or "aber".
- **Hook (D):** five different ideas, not five wordings.
- **Text (E):** write it in one go, as told to a friend, a scene and not a report. No year, place, name or number the story does not need.
  Do not think about sets, animation cost or word count while writing.
- **Editor (F):** hand over to `roles/script-editor.md`. You do not judge your own text.
- **Rewrite (G):** rebuild what the editor named. Swapping words is not a rewrite.
- **Facts:** one table row per claim that could be wrong. Say loudly when the ending rests on a secondary source. Never present an
  invented line or scene as history.
- Run `python3 scripts/script_check.py projects/<name>`: fix FAIL, look at WARN. Never bend a good sentence to silence a WARN, and never
  call a script good because the check passed. Never set or update `Freigabe:` or `Freigabe-Text:` yourself.
- **To Arman first the text alone** (`--lesen`), then in under 100 words: weakest point, open facts, rejected openings. `## Szenen` and `## Welt` come after his yes.
