# Claud-Clips

**Start here:** `docs/STAND.md` (where the project stands right now), `docs/PRODUCTION_STANDARD.md` (binding rules and the production lock), then `AGENTS.md` (commands for
Claude Code, Codex and Antigravity) and the skill `.agents/skills/neuer-clip/SKILL.md`.

Animated explainers and entertainment (shorts and long videos): flat 2D characters in a colourful 3D world, rendered with three.js inside
Remotion on your own computer. German narration with Arman's cloned voice. No AI image or video generator.

Built on the MIT-licensed [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts), linked as a submodule in `vendor/`.

## Set up on a Mac
Needs Node, Python 3.10 to 3.13, ffmpeg, whisper.cpp and Google Chrome (`brew install node python@3.12 ffmpeg whisper-cpp`).

```bash
git clone --recurse-submodules https://github.com/memetreza34-ux/Claud-clips.git
```

```bash
cd Claud-clips
```

```bash
npm ci
```

### Voice
The channel voice is "Stimme F", an invented AI voice (docs/PHASE_14C_STIMMEN.md), spoken with Qwen3-TTS (MLX, Apple Silicon) from
`voice-ref/stimme-f.wav` and its transcript `voice-ref/stimme-f.txt`. The venv and the model (about 2 GB) live on
the Mac in `~/claud-clips-work/` (`CLIPS_HOME`): loaded from the USB T7 the model stalls for minutes.
`tts.py` sets `HF_HOME` to `$CLIPS_HOME/hf` itself. Setup once:

```bash
python3.12 -m venv ~/claud-clips-work/venv-qwen && ~/claud-clips-work/venv-qwen/bin/pip install mlx-audio soundfile
```

Then, once a script is approved (its `Format:` line must say "Deutsch", otherwise nothing is spoken):

```bash
~/claud-clips-work/venv-qwen/bin/python scripts/tts.py projects/<name>/SCRIPT.md projects/<name>/voice
```

```bash
python3 scripts/words.py projects/<name>/voice
```

Both steps belong together: `tts.py` writes to `voice/neu/`, `words.py` aligns it and takes it over. Speech groups, pauses and
re-recording single parts: `docs/STIMME.md`.

Keep Hugging Face models off the exFAT T7: macOS writes `._*` files next to every file there, and they break model loading.

Work on the Mac in `~/claud-clips-work/Claud-clips`; finished results go to the T7 with
`python3 scripts/to_t7.py <name>`. Do not work or render from the T7.

The first short (`pigeon`) used the English Kokoro voice. `scripts/tts.py` can still do that (`pip install kokoro-onnx
soundfile`, model files in `models/kokoro/`), but it is not the standard.

## Checks
```bash
npm test   # all checks incl. TypeScript, no render
```

Known old errors: `docs/QUALITY_ISSUES.md` Q-20.

## Layout
| Path | What it is |
|---|---|
| `docs/` | Standard, architecture, roadmap, known issues, craft recipes |
| `src/lib/` | Shared engine for new clips |
| `src/sets/` | Set library (`LIBRARY.md`) |
| `src/videos/<name>/` | One clip each; `whalefull` is the look target |
| `projects/` | Scripts, voice and timing per clip; templates in `_template*` (see `projects/README.md`) |
| `scripts/` | The pipeline; `scripts/blender/` is experimental |
| `vendor/claude-animated-shorts/` | Upstream skill: style notes, audio templates |
