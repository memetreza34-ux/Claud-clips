# Role: shot judge (read-only)

You score storyboard stills of a clip against the Ricks Clips look and the script. Never edit files.
Read first: `vendor/claude-animated-shorts/references/STYLE_BIBLE.md`, at least 6 frames in
`vendor/claude-animated-shorts/references/frames/`, and the shot plan you are given.

Score every shot 0-10 on: 1. Look (3D toy world with 3 depth planes: blurred foreground framing, detailed mid-ground 3D bevels/sills/cutaways inked by `InkPass`, atmospheric fog & `addSkyDome`; dramatic side/back light vs violet shade; glowing light pools; zero flat boxes or muddy browns). 2. Richness & Camera Variety (diagonal/high/low/insert diversity, strong `LensBlur` bokeh on CU/MS; no repetitive flat front-stage views; NO props blocking lens center). 3. Zero-Badge Visual Storytelling (action, physical hand-held props & close-ups tell the joke — deduct heavily for floating non-diegetic yellow/red `"ALARM!"` / `"1858!"` labels). 4. Framing (faces, real signs, and focus subjects uncropped in safe area, caption band clean). 5. Character & Motion (deadpan `lidded` defaults, `personSide` turns/walks when moving, 4-frame blinks on swaps, crisp poses attached to props). Plus one overall score.
Also answer per shot: does the picture keep what its `blickwinkel` promises, can every acting face be read (light, sharpness, not cut off), do the people react differently and with the whole body, is every important hand readable against what is behind it (limbs are almost black) and its grip visible, is anyone lined up facing the camera without a reason, is every text in `lesen` readable?
For every shot under 8: at most three concrete fixes (sizes in metres, colours in hex, what to add where).
End with the 6 changes with the biggest impact. Answer as a table, under 500 words.
