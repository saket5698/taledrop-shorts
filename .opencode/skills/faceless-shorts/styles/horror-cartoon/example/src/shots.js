// GENERIC HORROR CARTOON shot list. visual_labels are injected by scripts/generate_shots.py.
// 10 shots, one per narration line. Labels pick the scene; a suffix picks the mood.
//   VILLAGE_RAIN Â· ROOM_LAMP Â· DOOR_KNOCK Â· WINDOW_RAIN Â· HALLWAY_DARK
//   FACE_FEAR Â· SHADOW_REACH Â· MORNING_EMPTY Â· END_CARD
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, T } from './core/timing.js';
import * as K from './core/kit.js';
const LABELS = ["VILLAGE_RAIN","ROOM_LAMP","DOOR_KNOCK","FACE_FEAR","WINDOW_SHADOW","HALLWAY_DARK","SHADOW_REACH","ROOM_QUIET","MORNING_EMPTY","MORNING_EMPTY"];

const kind = (lab) => String(lab).toUpperCase().split(/[_\s-]+/)[0];
function moodOf(lab, fallback = 'worried') {
  const l = String(lab).toUpperCase();
  if (/FEAR|SCARE|TERROR|PANIC/.test(l)) return 'scared';
  if (/SAD|GRIEF|TEAR|LOSS/.test(l)) return 'sad';
  if (/STERN|ANGRY|DARK|HARD/.test(l)) return 'stern';
  if (/CALM|QUIET|STILL/.test(l)) return 'calm';
  return fallback;
}
const blinkAt = (t) => ((t % 3.4) < 0.12 ? 1 : 0);
function flashAt(t) {
  const c = t % 6.2;
  if (c > 1.30 && c < 1.58) return 1 - Math.abs(c - 1.44) / 0.14;
  if (c > 4.00 && c < 4.14) return 0.7;
  return 0;
}

export function buildShots(script = {}) {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  for (let i = 0; i < LABELS.length; i++) {
    const lab = LABELS[i], k = kind(lab), st = cut(i), last = i === LABELS.length - 1;
    const cam = k === 'FACE' ? [540, 880] : k === 'WINDOW' ? [540, 800] : k === 'DOOR' ? [540, 900]
      : k === 'HALLWAY' ? [540, 900] : k === 'SHADOW' ? [540, 900] : k === 'VILLAGE' ? [540, 980] : [540, 1020];
    const zoom = k === 'FACE' ? 0.045 : k === 'DOOR' ? 0.10 : k === 'WINDOW' ? 0.08
      : k === 'HALLWAY' ? 0.12 : k === 'SHADOW' ? 0.09 : k === 'VILLAGE' ? 0.07 : 0.06;

    add({
      id: `S${String(i + 1).padStart(2, '0')}`, at: st, cam, zoom, note: lab,
      draw(lt, d, t) {
        const flash = flashAt(t), blink = blinkAt(t);
        const mouth = 0.15 + 0.35 * Math.max(0, Math.sin(t * 5.7));
        if (k === 'VILLAGE') {
          K.village({ t, figure: i > 0, lightning: flash });
          if (i === 0) K.titleOverlay(script.title || 'The Midnight Visitor', lt, 1.55);
        } else if (k === 'DOOR') {
          K.doorClose({ t, shadow: 0.35 + 0.65 * eio(seg(lt, 0.10, 1.20)),
            handprint: eob(seg(lt, 1.30, 2.10)), creak: eio(seg(lt, 0.20, 1.00)), gapLight: 0.10 });
        } else if (k === 'WINDOW') {
          K.windowClose({ t, silhouette: eio(seg(lt, 0.35, 1.60)), lightning: flash });
        } else if (k === 'HALLWAY') {
          K.hallway({ t, figure: eio(seg(lt, 0.30, 1.80)) });
        } else if (k === 'FACE') {
          K.bigFace({ t, mood: moodOf(lab, 'scared'), look: [Math.sin(lt * 1.2) * 0.3, -0.15], blink,
            mouth: Math.max(0, Math.sin(t * 5.2)) * 0.35,
            tear: /TEAR|SAD/.test(lab) ? eio(seg(lt, 0.5, 1.5)) : 0 });
        } else if (k === 'SHADOW') {
          K.shadowWall({ t, reach: eio(seg(lt, 0.15, 1.50)) });
        } else if (k === 'MORNING') {
          K.morning({ t, handprint: eio(seg(lt, 0.60, 1.80)) });
        } else if (k === 'END') {
          K.endOverlay(1);
        } else {
          K.room({ t, night: true, mother: true, boy: true, lampOn: true, rain: true, lightning: flash,
            motherX: i % 2 ? 600 : 500, motherDir: -1, motherMood: moodOf(lab, 'worried'),
            boyX: 300, boyY: 1340, boyMood: 'scared', blink, mouth });
        }
        K.grain(t, 0.03);
        if (last) K.endOverlay(clamp((lt - (d - 1.55)) / 0.55));
      },
    });

    cue(st, 'whoosh', { gain: 0.22 });
    if (k === 'DOOR') { cue(st + 0.15, 'creak', { gain: 0.55 }); cue(st + 0.70, 'knock', { gain: 0.60 }); }
    if (k === 'WINDOW') cue(st + 0.20, 'thunder', { gain: 0.45 });
    if (k === 'FACE' || k === 'SHADOW') cue(st + 0.12, 'heartbeat', { gain: 0.50 });
    if (k === 'MORNING') cue(st + 0.40, 'sparkle', { gain: 0.12 });
    if (k === 'VILLAGE') cue(st + 0.20, 'whisper', { gain: 0.30 });
  }
  cue(Math.max(0, T.dur - 1.35), 'thud', { gain: 0.35 });
  return { shots: S, cues: CUES };
}

