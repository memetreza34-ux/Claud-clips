@AGENTS.md

Start with the handover: `git fetch origin`, then `git show origin/main:START-HERE.md`.

Binding rules and the production lock: `docs/PRODUCTION_STANDARD.md`. Read it before any work on clips.

Claude Code: the skill is `/neuer-clip` (`.claude/skills/neuer-clip` links to `.agents/skills/neuer-clip`); the helper agents in `.claude/agents/` (set-builder, shot-judge, story-writer) wrap the shared roles.
