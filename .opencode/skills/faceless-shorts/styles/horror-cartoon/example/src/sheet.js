// The Horror Cartoon style sheet, drawn with the style's own kit.
import { ctx } from './core/lib.js';
import { startBoard, panel, frame, cell, small, swatches, rules } from './core/board.js';
import * as K from './core/kit.js';
const { P } = K;

const cv = document.getElementById('cv');
await document.fonts.load('900 40px Inter'); await document.fonts.load('800 40px Inter');
startBoard(cv, { title: 'HORROR CARTOON: VIDEO STYLE SHEET', accent: P.gold });

// 1 · hero frame
let b = panel(20, 80, 560, 520, 1, 'HERO FRAME');
frame(b.x + 6, b.y, 240, () => {
  K.room({ t: 1.2, night: true, mother: true, boy: true, lampOn: true, motherMood: 'scared', boyMood: 'scared', rain: true, blink: 0 });
  K.captionBar([{ txt: 'Someone' }, { txt: 'is' }, { txt: 'outside.', hi: 1 }], 540, K.CAPLOOK.y, 1.05);
});
small('SEMI-REALISTIC\nCARTOON FACES', b.x + 270, b.y + 40, 'left', 17);
small('ONE OIL LAMP,\nONE DARK ROOM', b.x + 270, b.y + 130, 'left', 17);
small('RAIN, SHADOWS,\nWOODEN DOORS', b.x + 270, b.y + 220, 'left', 17);
small('GOLD = WARNING,\nRED = DREAD', b.x + 270, b.y + 310, 'left', 17);

// 2 · palette
b = panel(590, 80, 660, 520, 2, 'PALETTE');
const yy = swatches(b, [['NIGHT', P.night], ['WALL', P.wall], ['WOOD', P.wood], ['SARI', P.sari], ['SKIN', P.skin], ['GOLD', P.gold], ['MOON', P.moon], ['DREAD', P.red]]);
['COLOUR LIVES IN THE LAMP, THE SARI AND THE RAIN.', 'PEOPLE ARE WARM; THE ROOM IS COLD.', 'GOLD IS ONLY FOR WARNINGS AND KEY WORDS.']
  .forEach((t, i) => small(t, b.x + 4, yy + 20 + i * 40, 'left', 16, '#E6E7EA'));
ctx.fillStyle = P.wall; ctx.beginPath(); ctx.roundRect(b.x, yy + 140, b.w, 150, 14); ctx.fill();
['calm', 'worried', 'scared', 'sad', 'stern'].forEach((m, i) => cell(b.x + 70 + i * 120, yy + 195, 0.30, () => K.bigHead(0, 0, 120, { type: 'mother', mood: m }), m.toUpperCase(), 82));

// 3 · components
b = panel(1260, 80, 640, 520, 3, 'COMPONENTS');
ctx.fillStyle = P.wall; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill();
const gx = (i) => b.x + 80 + i * 150, gy = (r) => b.y + 130 + r * 200;
cell(gx(0), gy(0) + 90, 0.36, () => K.person({ type: 'mother', x: 0, y: 0, h: 620, mood: 'worried', dir: 1 }), 'MOTHER', 26);
cell(gx(1), gy(0) + 90, 0.36, () => K.person({ type: 'boy', x: 0, y: 0, h: 620, mood: 'scared', dir: 1 }), 'BOY', 26);
cell(gx(2), gy(0) + 90, 0.36, () => K.person({ type: 'stranger', x: 0, y: 0, h: 620, mood: 'stern', dir: 1 }), 'STRANGER', 26);
cell(gx(3), gy(0), 0.42, () => K.bigHead(0, -20, 130, { type: 'mother', mood: 'scared' }), 'CLOSE-UP', 92);
cell(gx(0), gy(1) + 40, 0.45, () => K.lamp(0, 60, true, 1.2), 'OIL LAMP', 50);
cell(gx(1), gy(1) + 40, 0.55, () => { K.pot(0, 60, 0.8); }, 'POTS', 50);
cell(gx(2), gy(1) + 40, 0.45, () => { K.captionBar([{ txt: 'Run.', hi: 1 }], 0, 0, 1); }, 'CAPTION', 50);
cell(gx(3), gy(1) + 40, 0.45, () => { K.doorClose({ t: 1, handprint: 1 }); }, 'HANDPRINT', 50);

// 4 · scenes
b = panel(20, 610, 760, 456, 4, 'SCENES');
const sw = 170, sx = (i) => b.x + 24 + i * (sw + 38);
frame(sx(0), b.y, sw, () => K.village({ t: 1, figure: true }));
frame(sx(1), b.y, sw, () => K.room({ t: 1, night: true, mother: true, boy: true, lampOn: true, rain: true }));
frame(sx(2), b.y, sw, () => K.doorClose({ t: 1, shadow: 0.8, handprint: 0.8 }));
frame(sx(3), b.y, sw, () => K.windowClose({ t: 1, silhouette: 0.8 }));
['(A) VILLAGE', '(B) ROOM', '(C) DOOR', '(D) WINDOW'].forEach((t, i) => small(t, sx(i) + sw / 2, b.y + sw * 16 / 9 + 26, 'center', 14));

// 5 · more scenes
b = panel(790, 610, 520, 456, 5, 'NIGHT SCENES');
ctx.fillStyle = P.wall; ctx.fillRect(b.x, b.y, b.w, b.h - 10);
const sw2 = 150, sx2 = (i) => b.x + 30 + i * (sw2 + 28);
frame(sx2(0), b.y + 10, sw2, () => K.hallway({ t: 1, figure: 0.9 }));
frame(sx2(1), b.y + 10, sw2, () => K.shadowWall({ t: 1, reach: 1 }));
frame(sx2(2), b.y + 10, sw2, () => K.morning({ t: 1, handprint: 0.8 }));
['(E) HALLWAY', '(F) SHADOW', '(G) MORNING'].forEach((t, i) => small(t, sx2(i) + sw2 / 2, b.y + sw2 * 16 / 9 + 34, 'center', 13));

// 6 · rules
b = panel(1320, 610, 580, 456, 6, 'RULES');
rules(b, ['ONE PICTURE PER CLAUSE: CUT EVERY 1-2 S.', 'FACE FIRST: THE EYES TELL THE STORY.', 'THE LAMP IS THE ONLY WARM LIGHT.', 'RAIN AND SHADOWS MOVE ON EVERY SHOT.', 'GOLD CAPTIONS, ONE HIGHLIGHTED WORD.', 'NO GORE. DREAD, NOT BLOOD.', 'SOFT SOUND: CREAK, KNOCK, THUNDER.'], b.y + 26, 17, 52);
window.SHEET_READY = true;
