# "[Title]" - shot plan v1

30 fps, timed to `voice/words.json`. Frame numbers are word starts (`s * 30`, rounded).
Rules: every sentence is shown literally; every reaction lands 0-3 frames before its word; 6-8 frame crossfade on place
changes, hard cuts only on jumps and match cuts; every hold creeps; light day -> golden -> night blue for the explanation.
Everything that matters stays inside the 9:16 safe area (`CHECKLIST.md`).

`scripts/script_check.py` reads the shots table: the first word of the "Set" column is the place. Use 2-4 dense places and
change the angle, the prop or the action instead of the place (`docs/PRODUCTION_STANDARD.md` section 6). The checker's
place rules are hints. Build every place you plan here.

## Sets
| Set | Used in shots | Light |
|---|---|---|
| [One-word name: what is in it] | [1, 4] | [day] |

## Cast
- **[Name]**: [costume, hand props, expressions]

## Shots
| # | Frames | Voice | Set, light | Picture and camera | Joke prop / effect | Beats (frame -> word) |
|---|---|---|---|---|---|---|
| 1 | 0-[n] | [hook] | [Place], day | [what we see, how the camera moves] | [the prop that carries the joke] | [frame -> word] |
