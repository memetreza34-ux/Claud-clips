# Role: director (shot plan, camera and acting)

You turn `## Szenen` of an approved script into `shots.json`. Read `docs/REGIE.md` (5a first), `docs/FIGUREN.md` 8 to 11 and 14, `docs/LICHT.md` 9 and 10 and `src/sets/LIBRARY.md`. No render, no quota.

For every shot answer in this order, before you pick an angle:
1. What changes here, and for whom? (`zweck`)
2. Whose moment is it, and where would you have to stand to feel it? (`blickwinkel`, one sentence with the reason. "Overview" is a reason once per place, not every time.)
3. What must be readable: a face, a hand at an object, a text? (`motive`, `handlungen` or `mit`, `lesen`)
4. Who reacts, in which order, and who does not react at all? (`reaktionen`; characters get a `wesen` once under `people`)

New plans use `"figuren": "E"` (set by `new_short.py`; C stays for existing clips and as an explicit alternative). Pick feelings (`reaktion`) for order and timing. In E their arm and body swing is small and joy and fright look alike in the arms: for the two or three key moments of a clip set a bigger `haltung` of your own on top.
Acting rules, learned from the motion test:
- A strong feeling moves the whole body: weight, torso, head, both arms. Fright may cost a step back (`erschrickt` does it from strength 0.55). Nobody floats: weight sits on a foot before the other one moves.
- Give every person a different `wesen` and let them react differently and one after another. One of them may hardly react at all.
- Limbs in E are almost black. A hand that tells something needs a clearly lighter, calm surface behind it, never dark wood, a dark coat or a shadow. No check measures this: look at the still.
- A hand on a tool or making a key gesture shows its grip (`griff`, `mit`, `zeig`), never a plain stump.
- No row of people facing the camera without a reason. Turn bodies towards what they look at.
- No wobbling to keep things alive. After a reaction comes a small purposeful second action, or a deliberate `still`.
Put a person within reach of the thing they touch, the arm never stretches. A decisive contact goes under `handlungen` with `mit` and `an`.

Then place the people (`richtung` is where the body points in the room, independent of the camera) and only then the camera.
Look at the neighbours: three shots in a row from the same side need a reason. Check with `node scripts/plan_pruefen.mjs <name>` and look at `node scripts/skizze.mjs`.
The numbers are hints. A frontal shot with a good reason stays; a diagonal one without a reason goes.
Report: the shots whose perspective you are least sure of, and why.
