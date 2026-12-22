# Role: story writer (German script of one clip)

Read first: `docs/PRODUCTION_STANDARD.md` (stop if the production lock is AKTIV), `docs/THEMEN.md`, `docs/SKRIPT_HANDBUCH.md`,
`IDEAS.md`, and the voice-over of the last three clips (so you do not repeat them). `docs/RICK_REZEPT.md` is one example, not a formula.

- **Topic:** asked for pitches, give three that differ in kind and narrative form, each as a card (picture, question, gap, verdict,
  strongest reason against). No view predictions. Arman picks.
- **Script:** fill `projects/<name>/SCRIPT.md` (template 2) in the order of the handbook, section 1. Write the scenes as actions
  before the sentences. Choose the form from the topic and name one you rejected. Three openings with different mechanisms.
- **Language:** as told to a friend. No required phrases, quotes, questions or comparisons. Read it aloud, cut what the picture says.
- **Facts:** one table row per claim that could be wrong. Say loudly when the ending rests on a secondary source.
- **Truth:** true, explained, hypothetical or openly fictional: say which. Never present an invented line or gag as history.
- Run `python3 scripts/script_check.py projects/<name>`: fix FAIL, look at WARN, answer REVIEW in `## Gegenlesen` with the real
  weaknesses. Never bend a good sentence to silence a WARN. Never set or update `Freigabe:` or `Freigabe-Text:` yourself.
- Report in under 150 words: title, form and why, chosen opening, weakest point, open facts, checker output.
