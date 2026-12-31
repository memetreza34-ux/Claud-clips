@AGENTS.md

Start with the handover: `git fetch origin`, then `git show origin/main:START-HERE.md`.

Binding rules and the production lock: `docs/PRODUCTION_STANDARD.md`. Read it before any work on clips.

Claude Code: the skill is `/neuer-clip` (`.claude/skills/neuer-clip` links to `.agents/skills/neuer-clip`); the helper agents in `.claude/agents/` (set-builder, shot-judge, story-writer, script-editor) wrap the shared roles.

Writer and editor are two roles. Without subagents, let a new chat read `script_check.py projects/<name> --lesen` as editor, or write `Gelesen von: gleicher Chat`.
