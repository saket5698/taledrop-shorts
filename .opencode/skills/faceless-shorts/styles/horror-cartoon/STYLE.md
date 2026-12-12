# Horror Cartoon: English folk-horror shorts, 9:16

Slow-burn dread in a rain-soaked village hut. Semi-realistic 2D cartoon people — a mother in a deep-red sari, a small
boy, a tall hooded stranger — lit by one oil lamp. Wooden doors, wet windows, long shadows, a handprint that should not
be there. One picture per clause, a twist in the last two lines.
Example: `example/` = **THE MIDNIGHT VISITOR** (10 shots, ~34 s). Sheet: `style-sheet.png`.

## 1. Rules
- **The lamp is the only warm light.** Everything else is cold blue, brown or black. Keep faces readable: skin is warm,
  the room is cold, the highlight word is gold.
- **One picture per clause.** Cut every 1.5–3 s. The eyes react first (look, then mood), then the body.
- **Semi-realistic, not chibi.** Proper head-to-body proportions, ears, nose, lips, hairline, a bindi and earrings for
  the mother. No stick figures, no black silhouettes for the leads.
- **PG-13 dread, no gore.** No blood, no injury, no harm to children. Every supernatural claim is framed as “the story
  says” or “the legend says”.
- **Rain and shadows move on every shot.** Rain streaks, lamp flicker, a shadow sliding under the door, a curtain
  breathing, a handprint fading in.
- Captions: 1–3 words, Inter Black, white with a thick ink outline, ONE gold word, y 1600 (auto-shrinks to fit).
- Narration: calm deep English male, `edge:en-US-GuyNeural`, speed 0.92. Music `"tension"`, ambience `"rain"`.
  Sounds: creak, knock, thunder, heartbeat, whisper, thud — soft and low.
- Sources: two folklore/culture references per script, listed in `script.json`.

## 2. Kit (`example/src/core/kit.js`, `import * as K`)
- `K.person({ type: 'mother' | 'boy' | 'stranger', x, y: K.GROUND, h, dir, mood, look: [x, y], mouth (0..1),
  blink (0..1), arms: { L: [a1, a2], R: [a1, a2] }, lean, hold: (x, y) => prop })`
  Moods: `calm`, `worried`, `scared`, `sad`, `stern`, `sleepy`.
- `K.bigHead(x, y, r, { type, mood, look, blink, mouth })` close-ups; `K.bigFace({ mood, look, blink, mouth, tear })`
  for the full-frame fear beat.
- `K.hoodSilhouette(cx, feetY, h, { alpha, ink })` draws the hooded stranger as a clean silhouette for wet windows
  and distant paths: egg-shaped hood with a soft peak, sloped shoulders, belted waist, flared tattered hem. Rim light
  only on the moon side, so the inside stays a void. Keep `silhouette` under 1 for a fade-in.
- `K.shadowHand(x, y, s, rot, alpha)` for the shadow that stretches along a wall or under a door.
- Scenes: `K.room({ t, night, mother, boy, lampOn, motherMood, boyMood, handprint, doorOpen, dawn, lightning })`,
  `K.village({ t, figure, lightning })` (the hut lantern hides itself when `figure` is on the path so the stranger
  stays the focal point), `K.doorClose({ t, shadow, handprint, handprintScale, gapLight })`,
  `K.windowClose({ t, silhouette, lightning })` (the figure is always a hooded silhouette at 0.76 of the pane
  height), `K.hallway({ t, figure })`, `K.shadowWall({ t, reach })`, `K.morning({ t, handprint })`.
- Pieces: `windowPane`, `door`, `cot`, `table`, `lamp`, `pot`, `handprint(x, y, s, reveal, t, ink)`. The optional `ink` lets the end card tint the print dark red.
- Cards: `titleOverlay(title, t, dur)`, `endOverlay(a)`, `captionBar(words, x, y, sc)`, `CAPLOOK`.
- Effects: `vignette(a)`, `grain(t, a)`, `glow(x, y, r, color, alpha)`.

## 3. QA pitfalls we've hit
- Faces vanish in the dark → keep the lamp glow behind the mother, and use `mood: 'scared'` sparingly (wide eyes read
  better than a scream face).
- Figures too small in the room → `h: 900` for the mother at `K.GROUND`; `h: 560` for the boy on the cot.
- A door that fills the frame leaves no room for captions → `K.doorClose` keeps the slab above y 1550.
- Long captions run off screen → keep chunks to 1–3 words; the bar auto-shrinks but small text is hard to read.
- The end card should land in the last ~2.4 s, after the final line, not over it.
