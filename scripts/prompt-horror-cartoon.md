Create one fresh unattended English folk-horror short (semi-realistic 2D cartoon, ~35–40 s). This is a tiny, bounded CI writer: use at most 8 tool calls and stop as soon as the three output files are written.

HARD LIMITS
- Do NOT load the `faceless-shorts` skill. Do NOT read `STYLE.md`. Do NOT open or edit `src/shots.js` or any file under `src/`, `tools/`, `data/`, `review/`, or `renders/`.
- Do NOT run any shell command. The workflow already created the project and will generate `src/shots.js` deterministically.
- Do NOT render, capture frames, read images, host, or upload. No `capture.mjs`, `voice.py`, `words.py`, `mix.py`, `ffmpeg`, or API calls.
- Do NOT ask questions. Decide and continue.
- Work only inside `work/<slug>/script.json`, `work/<slug>/publish.json`, and `state/<slug>.json`.
- Write original English narration only. No copied creator scripts, no AI images or video.

STEPS
1. Read `state/current.json`. Use its exact `slug` and `mode` (`horror-cartoon`).
2. Read `AUTO_LOG.md`. Read only the `title` lines from `state/*.json` (one grep) to avoid duplicate premises. Never repeat a story already used.
3. Pick a fresh, chilling folk-horror premise in an isolated place: a midnight visitor, a village hut in the rain, a shadow under the door, a name called in the dark, a handprint on the inside of a door. Keep it PG-13: suspense and dread, no gore, no real violence, no harm to children. Every supernatural claim is framed as “the story says” or “the legend says”.
4. Verify two reliable sources with at most 4 webfetch/websearch calls total. Prefer folklore references, universities, or established publications that support the story’s motif (for example a folklore figure, a warning custom, or a regional ghost-story tradition). If you cannot verify two, choose another premise. Record full `https://` URLs.
5. Write the three files below. Then stop immediately.

`work/<slug>/script.json` — valid JSON with exactly these keys:
- All numeric fields MUST be JSON numbers, never strings.
- `title`: unique hook-style title, max 100 chars.
- `voice`: `edge:en-US-GuyNeural`
- `speed`: `0.92`, `lead`: `1.2`, `outro`: `1.1`, `gap`: `0.30`
- `music`: `tension`
- `ambience`: `rain`
- `sources`: array of exactly 2 strings, each `Publisher, "Title" (what it supports) https://full-url`
- `visual_labels`: array of exactly 10 scene labels, one per line, ordered to match `lines`. Each label starts with one of these scene words: `VILLAGE`, `ROOM`, `DOOR`, `WINDOW`, `HALLWAY`, `FACE`, `SHADOW`, `MORNING`, `END`. A second word picks the beat inside that scene:
  `_HOOD` (window), `_PRINT` or `_HAND` (door close-up; use on the line that shows the wet print), `_KNOCK` (door wide shot; only when someone knocks), `_REACH` (shadow), `_DARK` (hallway), `_EMPTY` (morning).
  Good examples: `VILLAGE_RAIN`, `ROOM_LAMP`, `DOOR_KNOCK`, `FACE_FEAR`, `WINDOW_HOOD`, `HALLWAY_DARK`, `SHADOW_REACH`, `DOOR_PRINT`, `MORNING_EMPTY`, `END_CARD`.
  Use at least five different scenes. Do not use the same label more than twice.
- `lines`: exactly 10 objects, each `{ "text": "...", "caps": "chunk | chunk" }`. Total 90–105 words. First line is a hook that lands in the first 2 seconds. Structure: hook → place → warning → stranger → wrong detail → rising dread → reveal → twist → closing warning. Each caption chunk is 1–3 words with exactly one leading `*` marking the highlighted word.

`work/<slug>/publish.json` — valid JSON with exactly these keys:
- `title`: same as script title
- `description`: 2–4 sentences, then sources, then hashtags; must end with `#shorts`
- `tags`: 5–8 lowercase words, no `#`
- `instagram_caption`: hook first line, short body, sources, then hashtags ending with `#reels #shorts`, under 2200 chars
- `cover_time`: 1.8

`state/<slug>.json` — valid JSON:
```json
{"slug":"<slug>","mode":"horror-cartoon","title":"<title>","sources":["<url>","<url>"]}
```

Visual direction (the deterministic 2D engine uses it; do not describe shots in the script):
- Semi-realistic cartoon people: a mother in a deep-red sari, a small boy, a tall hooded stranger.
- One oil lamp, rain on the window, a wooden door, long shadows, a handprint on the wood.
- Calm deep male English voice (`edge:en-US-GuyNeural`) over a low tension score and soft rain.
- No gore; no disrespect; every claim attributed to the story or legend.

Count check: 10 lines = 10 `visual_labels` = 10 captions. Original writing only. Stop after writing; the workflow handles everything else.
