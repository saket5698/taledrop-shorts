// CINEMATIC HORROR shot list. visual_labels are injected by scripts/generate_shots.py.
// 10 shots, one per narration line. The first token picks the scene:
//   VILLAGE · ROOM · DOOR · WINDOW · HALLWAY · FACE · SHADOW · HAND/PRINT · MORNING · END
// A second token picks the beat (DOOR_HAND, DOOR_PRINT, WINDOW_HOOD, SHADOW_REACH, ...).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, T } from './core/timing.js';
import * as K from './core/kit.js';
const LABELS = ["VILLAGE_RAIN","ROOM_LAMP","DOOR_KNOCK","FACE_FEAR","WINDOW_HOOD","HALLWAY_DARK","SHADOW_REACH","DOOR_PRINT","MORNING_EMPTY","END_CARD"];

const kind = (lab) => String(lab).toUpperCase().split(/[_\s-]+/)[0];
const has = (lab, s) => String(lab).toUpperCase().includes(s);
function moodOf(lab, fallback = 'worried') {
  const l = String(lab).toUpperCase();
  if (/FEAR|SCARE|TERROR|PANIC/.test(l)) return 'scared';
  if (/SAD|GRIEF|TEAR|LOSS/.test(l)) return 'sad';
  if (/STERN|ANGRY|DARK|HARD/.test(l)) return 'stern';
  if (/CALM|QUIET|STILL/.test(l)) return 'calm';
  return fallback;
}
const blinkAt = (t) => ((t % 3.7) < 0.13 ? 1 : 0);
function flashAt(t) {
  const c = t % 7.1;
  if (c > 1.4 && c < 1.7) return 1 - Math.abs(c - 1.55) / 0.15;
  if (c > 4.6 && c < 4.75) return 0.7;
  return 0;
}

export function buildShots(script = {}) {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  for (let i = 0; i < LABELS.length; i++) {
    const lab = LABELS[i], U = String(lab).toUpperCase(), k = kind(lab);
    const st = cut(i), last = i === LABELS.length - 1;
    let cam = [540, 960], zoom = 0.07, shake = 0;
    if (k === 'VILLAGE') { cam = [540, 980]; zoom = 0.10; }
    else if (k === 'ROOM') { cam = [520, 940]; zoom = 0.075; }
    else if (k === 'DOOR') { cam = [540, 860]; zoom = 0.11; }
    else if (k === 'WINDOW') { cam = [540, 740]; zoom = 0.09; }
    else if (k === 'FACE') { cam = [540, 880]; zoom = 0.05; }
    else if (k === 'SHADOW') { cam = [540, 1020]; zoom = 0.09; }
    else if (k === 'HALLWAY') { cam = [540, 940]; zoom = 0.12; }
    else if (k === 'HAND' || k === 'PRINT') { cam = [540, 900]; zoom = 0.07; }
    else if (k === 'MORNING') { cam = [540, 980]; zoom = 0.07; }
    else if (k === 'END') { cam = [540, 960]; zoom = 0.06; }
    if (has(U, 'KNOCK')) shake = 1.1;
    if (has(U, 'THUNDER')) shake = 0.8;

    add({
      id: `S${String(i + 1).padStart(2, '0')}`, at: st, cam, zoom, shake, note: lab,
      draw(lt, d, t) {
        const flash = flashAt(t), blink = blinkAt(t);
        const mood = moodOf(lab, 'scared');
        const mouth = 0.10 + 0.30 * Math.max(0, Math.sin(t * 5.1));
        if (k === 'VILLAGE') {
          K.village({ t, figure: !has(U, 'EMPTY'), lightning: flash });
          if (i === 0) K.titleOverlay(script.title || 'The Midnight Visitor', lt, 1.7);
        } else if (k === 'ROOM') {
          K.room({ t, night: true, mother: true, boy: true, boySit: true, lampOn: true, rain: true, lightning: flash,
            motherX: 492, motherDir: -1, motherMood: mood, mouth, blink,
            boyX: 262, boyY: 1168, boyMood: 'scared', boyBlink: blink, boyMouth: 0.06, light: 1 });
        } else if (k === 'DOOR') {
          if (has(U, 'PRINT') || has(U, 'HANDPRINT')) {
            K.handprintClose({ t, reveal: eio(seg(lt, 0.10, 1.15)) });
          } else {
            K.doorClose({ t,
              shadow: 0.25 + 0.75 * eio(seg(lt, 0.10, 1.30)),
              handprint: has(U, 'HAND') ? eob(seg(lt, 1.10, 2.10)) : 0,
              gapLight: 0.22 + 0.10 * Math.sin(t * 4.7) });
          }
        } else if (k === 'WINDOW') {
          K.windowClose({ t, silhouette: eio(seg(lt, 0.12, 0.85)), lightning: flash });
        } else if (k === 'HALLWAY') {
          K.hallway({ t, figure: eio(seg(lt, 0.12, 1.05)) });
        } else if (k === 'FACE') {
          K.bigFace({ t, mood, look: [Math.sin(lt * 1.1) * 0.30, -0.12], blink,
            mouth: Math.max(0, Math.sin(t * 5.3)) * 0.30,
            tear: /TEAR|SAD/.test(U) ? eio(seg(lt, 0.5, 1.5)) : 0, light: 1 });
        } else if (k === 'SHADOW') {
          K.shadowWall({ t, reach: eio(seg(lt, 0.10, 1.40)) });
        } else if (k === 'HAND' || k === 'PRINT') {
          K.handprintClose({ t, reveal: eio(seg(lt, 0.10, 1.20)) });
        } else if (k === 'MORNING') {
          K.morning({ t, handprint: eio(seg(lt, 0.40, 1.70)) });
        } else if (k === 'END') {
          K.morning({ t, handprint: 1 });
          K.endOverlay(clamp((lt - Math.max(0.8, d - 2.40)) / 0.55));
        } else {
          K.room({ t, night: true, mother: true, boy: true, boySit: true, lampOn: true, rain: true, lightning: flash,
            motherX: 492, motherDir: -1, motherMood: mood, mouth, blink, boyX: 262, boyY: 1168, light: 1 });
        }
        if (last && k !== 'END') K.endOverlay(clamp((lt - (d - 2.40)) / 0.55));
      },
    });

    cue(st, 'whoosh', { gain: 0.20 });
    if (k === 'DOOR') {
      cue(st + 0.10, 'creak', { gain: 0.55 });
      if (has(U, 'KNOCK')) cue(st + 0.70, 'knock', { gain: 0.62 });
      if (has(U, 'HAND') || has(U, 'PRINT')) cue(st + 1.10, 'thud', { gain: 0.30 });
    }
    if (k === 'WINDOW') cue(st + 0.18, 'thunder', { gain: 0.45 });
    if (k === 'FACE' || k === 'SHADOW') cue(st + 0.12, 'heartbeat', { gain: 0.50 });
    if (k === 'MORNING') cue(st + 0.40, 'sparkle', { gain: 0.12 });
    if (k === 'VILLAGE') cue(st + 0.20, 'whisper', { gain: 0.28 });
  }
  cue(Math.max(0, T.dur - 1.30), 'thud', { gain: 0.32 });
  return { shots: S, cues: CUES };
}

