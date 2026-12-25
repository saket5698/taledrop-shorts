// Environments: the rain-soaked village, the hut interior, door and window close-ups.
import { ctx, W, H, TAU, lerp, clamp, rnd, circle, ell, line } from './lib.js';
import { P, rgba, fillRR, strokeRR, poly, vgrad, hgrad, shade, plaster, planks, FLOOR, GROUND, rad, PI } from './base.js';
import * as FX from './fx.js';
import { windowPane, door, cot, table, pot, lamp, lantern, shelf, mat, herbs } from './props.js';
import { person, hoodSilhouette } from './people.js';

/* ------------------------------- village ------------------------------- */
function hut(x, y, w, h, o = {}) {
  const t = o.t || 0, dim = o.dim;
  // body
  vgrad(x, y, w, h, [[0, dim ? '#2E211E' : '#3E2C26'], [1, '#261915']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h);
  shade(x + w * 0.5, y + h, w * 0.55, 20, 'rgba(0,0,0,0.55)', 0.7);
  // stone base
  fillRR(x, y + h - 26, w, 26, 3, '#1E1310');
  ctx.strokeStyle = 'rgba(255,200,150,0.05)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 5, y + h - 26); ctx.lineTo(x + i * w / 5, y + h); ctx.stroke(); }
  // door
  fillRR(x + w * 0.44, y + h * 0.46, w * 0.17, h * 0.54, [5, 5, 0, 0], '#180D09');
  strokeRR(x + w * 0.42, y + h * 0.44, w * 0.21, h * 0.56, [6, 6, 0, 0], '#0C0706', 4);
  // warm door seam
  ctx.fillStyle = 'rgba(255,170,80,0.45)'; ctx.fillRect(x + w * 0.44, y + h - 4, w * 0.17, 3);
  // window
  const wx = x + w * 0.15, wy = y + h * 0.30, ww = w * 0.20, wh = h * 0.21;
  fillRR(wx - 4, wy - 4, ww + 8, wh + 8, 4, '#140B08');
  fillRR(wx, wy, ww, wh, 3, o.lit ? '#FFC46B' : '#241812');
  if (o.lit) {
    ctx.fillStyle = '#2A170C';
    ctx.fillRect(wx + ww * 0.46, wy, 3, wh); ctx.fillRect(wx, wy + wh * 0.52, ww, 3);
    FX.glow(wx + ww * 0.5, wy + wh * 0.5, ww * 2.4, 'rgba(255,170,80,0.22)', 1);
    shade(x + w * 0.5, y + h + 8, w * 0.45, 26, 'rgba(255,160,70,0.20)', 1);
  }
  // thatch roof
  const eaveY = y + 12, apexX = x + w * 0.5, apexY = y - h * 0.42;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.13, eaveY);
  ctx.lineTo(apexX, apexY);
  ctx.lineTo(x + w * 1.13, eaveY);
  ctx.lineTo(x + w * 0.99, eaveY + h * 0.15);
  ctx.lineTo(apexX, apexY + h * 0.07);
  ctx.lineTo(x + w * 0.01, eaveY + h * 0.15);
  ctx.closePath();
  const rg = ctx.createLinearGradient(0, apexY, 0, eaveY + h * 0.15);
  rg.addColorStop(0, '#4A3620'); rg.addColorStop(0.55, '#382615'); rg.addColorStop(1, '#241708');
  ctx.fillStyle = rg; ctx.fill();
  ctx.strokeStyle = '#150E08'; ctx.lineWidth = 5; ctx.stroke();
  // straw texture radiating from the ridge
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - w * 0.13, eaveY); ctx.lineTo(apexX, apexY); ctx.lineTo(x + w * 1.13, eaveY); ctx.lineTo(x + w * 0.99, eaveY + h * 0.15); ctx.lineTo(apexX, apexY + h * 0.07); ctx.lineTo(x + w * 0.01, eaveY + h * 0.15); ctx.closePath(); ctx.clip();
  // individual straw strands, angled down the slope
  for (let i = 0; i < 170; i++) {
    const u = rnd(i * 3 + 1);
    const yy = apexY + u * (eaveY + h * 0.10 - apexY);
    const half = 10 + u * w * 0.66;
    const xx = apexX + (rnd(i * 7 + 2) - 0.5) * 2 * half;
    const slope = (xx - apexX) / (w * 0.6);
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(96,72,42,0.42)' : i % 3 === 0 ? 'rgba(66,48,28,0.38)' : 'rgba(118,90,54,0.28)';
    ctx.lineWidth = 1.6 + rnd(i + 9) * 1.2;
    ctx.beginPath(); ctx.moveTo(xx, yy);
    ctx.lineTo(xx + slope * (7 + rnd(i + 4) * 9), yy + 10 + rnd(i + 6) * 10); ctx.stroke();
  }
  // shadowed course lines between straw layers
  for (let i = 1; i < 6; i++) {
    const u = i / 6;
    const yy = apexY + u * (eaveY - apexY);
    const hw = u * w * 0.62;
    ctx.strokeStyle = 'rgba(24,16,9,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(apexX - hw, yy); ctx.quadraticCurveTo(apexX, yy + 8, apexX + hw, yy); ctx.stroke();
  }
  // moonlit rim on the right slope
  ctx.strokeStyle = 'rgba(150,180,230,0.24)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(apexX, apexY); ctx.lineTo(x + w * 1.13, eaveY); ctx.stroke();
  ctx.restore();

  // straw fringe under the eaves
  ctx.strokeStyle = '#2A1C10'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const fx = x - w * 0.1 + i * w * 0.047;
    ctx.beginPath(); ctx.moveTo(fx, eaveY + 6); ctx.lineTo(fx - 3, eaveY + 16 + rnd(i + 4) * 10); ctx.stroke();
  }
  // smoke
  if (o.lit) {
    ctx.save(); ctx.globalAlpha = dim ? 0.10 : 0.16;
    for (let i = 0; i < 5; i++) FX.softEll(x + w * 0.68 + Math.sin(t * 0.55 + i) * 18, y - h * 0.5 - i * 44, 26 + i * 10, 14 + i * 5, 'rgba(150,165,190,0.8)', 0.55);
    ctx.restore();
  }
  // hanging lantern by the door
  if (o.lit && !dim && o.lantern !== false) {
    ctx.strokeStyle = '#1A120C'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w * 0.40, eaveY + 10); ctx.lineTo(x + w * 0.40, y + h * 0.40); ctx.stroke();
    lantern(x + w * 0.40, y + h * 0.40, 0.55, t, true);
  }
}

export function village(o = {}) {
  const t = o.t || 0;
  FX.sky([[0, '#04060E'], [0.40, '#0A1222'], [0.66, '#1C2740'], [0.85, '#3C2B3E'], [1, '#4A3344']]);
  FX.stars(t, 110, 1000, 0.55);
  FX.moon(815, 300, 64, { t });
  FX.clouds(t, { y: 300, n: 10, spread: 420, alpha: 0.50, speed: 6, color: 'rgba(40,52,80,0.55)' });
  FX.clouds(t, { y: 520, n: 7, spread: 260, alpha: 0.35, speed: 10, color: 'rgba(55,68,98,0.5)', scale: 0.7 });
  FX.ridge(1075, 170, '#0A101C', 2, { n: 8, rim: 'rgba(80,110,160,0.16)', rimW: 2 });
  FX.ridge(1160, 96, '#070B13', 9, { n: 7 });
  FX.fog(t, 1170, 190, 0.045);
  FX.treeSil(-70, 1390, 1.28, '#05080F', { seed: 3, hi: 'rgba(100,135,175,0.5)' });
  FX.treeSil(1160, 1385, 1.36, '#04060C', { seed: 8, hi: 'rgba(90,125,170,0.48)' });
  // second hut, deeper and dimmer
  hut(770, 1040, 230, 166, { t, lit: true, dim: true });
  // main hut
  hut(240, 985, 510, 380, { t, lit: true, lantern: !o.figure });
  // ground
  vgrad(0, 1330, W, H - 1330 + 40, [[0, '#141019'], [0.45, '#1D1618'], [1, '#0D090B']]);
  FX.bushes(1360, '#0A0D13', { n: 10 });
  // path
  ctx.beginPath(); ctx.moveTo(438, 1358); ctx.lineTo(648, 1358); ctx.lineTo(862, H + 30); ctx.lineTo(214, H + 30); ctx.closePath();
  ctx.save(); ctx.clip();
  vgrad(0, 1358, W, H - 1358, [[0, '#2A1E1A'], [1, '#160F0E']]);
  for (let i = 0; i < 9; i++) {
    const yy = 1390 + i * 62, ww = 90 + i * 34;
    ell(540, yy, ww, 16, i % 2 ? 'rgba(255,210,170,0.035)' : 'rgba(0,0,0,0.14)');
  }
  ctx.restore();
  // fence
  ctx.strokeStyle = '#2A1A12'; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const fx = 40 + i * 172, fh = 150 + rnd(i + 3) * 40;
    ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(fx, 1500 - fh); ctx.lineTo(fx + 4, 1508); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx + 4, 1508); ctx.lineTo(fx + 16, 1516); ctx.stroke();
  }
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(20, 1428); ctx.quadraticCurveTo(320, 1450, 540, 1440); ctx.quadraticCurveTo(820, 1428, 1060, 1446); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 1492); ctx.quadraticCurveTo(320, 1512, 540, 1500); ctx.quadraticCurveTo(820, 1490, 1060, 1506); ctx.stroke();
  // puddles with warm and moon reflections
  const puddle = (px, py, rx, ry, warm) => {
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.clip();
    vgrad(px - rx, py - ry, rx * 2, ry * 2, [[0, '#101018'], [1, '#07060A']]);
    if (warm) { shade(px, py, rx * 0.9, ry * 1.4, 'rgba(255,150,60,0.22)', 1); }
    shade(px - rx * 0.2, py, rx * 0.28, ry * 1.2, 'rgba(190,210,245,0.15)', 1);
    ctx.strokeStyle = 'rgba(200,220,250,0.12)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(px + Math.sin(t * 1.4 + i) * 3, py, rx * (0.55 + i * 0.25), ry * (0.5 + i * 0.2), 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
  };
  puddle(380, 1600, 150, 26, true);
  puddle(700, 1690, 190, 30, false);
  // the stranger on the path
  if (o.figure) {
    person({ type: 'stranger', x: 505, y: 1505, h: 390, dir: 1, mood: 'stern', look: [0, 0], light: 1, arms: { L: [-4, 6], R: [4, 6] }, t });
    FX.fog(t, 1462, 90, 0.10);
  }
  // rain: far and near layers
  FX.rain(t, { n: 70, alpha: 0.14, speed: 780, len: 26, w: 1.4 });
  FX.rain(t, { n: 42, alpha: 0.26, speed: 1250, len: 46, w: 2.4 });
  FX.splash(t, { y: 1620, n: 22, alpha: 0.22 });
  FX.fog(t, 1660, 180, 0.06);
  if (o.lightning) {
    const a = o.lightning;
    FX.bolt(330 + rnd(Math.floor(t * 4)) * 300, 200, 880, Math.floor(t * 3) + 2, a);
    ctx.fillStyle = `rgba(190,210,255,${0.16 * a})`; ctx.fillRect(0, 0, W, H);
  }
  FX.vignette(0.72);
}

/* ------------------------------- room ------------------------------- */
export function room(o = {}) {
  const t = o.t || 0, dawn = !!o.dawn;
  const wallTop = dawn ? '#4A474C' : '#140F16', wallBot = dawn ? '#6B6058' : '#2A2028';
  plaster(0, 0, W, FLOOR, wallTop, wallBot, 4);
  // wainscot along the bottom of the wall
  planks(0, 1168, W, 212, 16, dawn ? '#463A32' : '#2A1B18', dawn ? '#5E4C3E' : '#3A2620', dawn ? '#2E221A' : '#160D0C', 7);
  fillRR(0, 1168, W, 12, 2, dawn ? '#7A563A' : '#3E2A22');
  fillRR(0, 1168, W, 3, 1, 'rgba(255,210,160,0.10)');
  // side light pools
  if (!dawn) shade(760, 900, 520, 640, 'rgba(255,150,60,0.16)', 1);
  shade(70, 700, 460, 560, dawn ? 'rgba(255,220,160,0.20)' : 'rgba(90,125,190,0.10)', 1);
  // beams
  fillRR(-40, 40, W + 80, 52, 3, dawn ? '#4A4038' : '#120C10');
  fillRR(-40, 40, W + 80, 8, 3, 'rgba(255,210,160,0.06)');
  fillRR(-40, 214, W + 80, 18, 3, '#0E090D');
  fillRR(726, 40, 26, FLOOR - 40, 3, '#0E090D');
  // plaster cracks + hanging herbs
  herbs(520, 250, t);
  shelf(640, 250, 330);
  // window (cool key)
  windowPane(78, 302, 330, 424, { t, night: !dawn, rain: o.rain !== false, lightning: o.lightning, silhouette: o.windowFigure });
  // shaft from the window
  if (!dawn) {
    FX.beam(78, 720, 408, 720, 660, FLOOR + 40, 120, FLOOR + 40, 'rgba(110,145,205,0.10)', 1);
    FX.dust(t, 26, [120, 420, 480, 760], 0.28);
  } else {
    FX.beam(78, 726, 408, 726, 780, FLOOR + 90, 180, FLOOR + 90, 'rgba(255,225,170,0.9)', 0.16);
    ctx.save(); ctx.globalAlpha = 0.06;
    poly([[78, 726], [408, 726], [780, FLOOR + 90], [180, FLOOR + 90]], '#FFE8B0'); ctx.fill(); ctx.restore();
    FX.dust(t, 48, [140, 380, 640, 1000], 0.55);
  }
  // door
  door(770, 500, 276, 880, { t, night: !dawn, gapLight: o.doorGap ?? (dawn ? 0.0 : 0.30), handprint: o.handprint, handprintScale: o.handprintScale ?? 0.58, open: o.doorOpen });
  if (dawn && o.doorOpen) {
    // daylight wedge through the open door
    ctx.save(); ctx.globalAlpha = 0.22 * clamp(o.doorOpen); poly([[900, 520], [1046, 520], [1080, FLOOR + 80], [740, FLOOR + 80]], '#FFE0A0'); ctx.fill(); ctx.restore();
    shade(910, 1300, 260, 220, 'rgba(255,210,150,0.20)', 1);
  }
  // floor
  vgrad(0, FLOOR, W, H - FLOOR + 20, dawn ? [[0, '#5C4C3C'], [0.5, '#4C3E32'], [1, '#342820']] : [[0, '#241C1A'], [1, '#140E0D']]);
  ctx.strokeStyle = dawn ? 'rgba(40,30,22,0.45)' : 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const yy = FLOOR + 12 + i * 64;
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy + 4); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(90 + i * 190, FLOOR); ctx.lineTo(60 + i * 200, H); ctx.stroke(); }
  if (!dawn) shade(700, 1440, 330, 70, 'rgba(255,150,60,0.28)', 1);
  if (dawn) {
    // sun pool and long shadows
    shade(430, 1540, 340, 160, 'rgba(255,225,170,0.30)', 1);
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#2A1A10';
    poly([[120, 1390], [480, 1390], [640, 1660], [160, 1660]], '#2A1A10');
    poly([[640, 1390], [900, 1390], [1010, 1590], [700, 1590]], '#2A1A10');
    ctx.restore();
    // droplets leading from the door to the cot
    ctx.save(); ctx.fillStyle = 'rgba(40,30,24,0.30)';
    for (let i = 0; i < 7; i++) {
      const dx = 880 - i * 62, dy = 1430 + i * 26 + Math.sin(i * 1.7) * 10;
      ctx.beginPath(); ctx.ellipse(dx, dy, 5 - i * 0.3, 3 - i * 0.15, 0.4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  // rug
  mat(410, FLOOR + 26, 330, 210, dawn);
  // cot, table, lamp, pots
  cot(56, 1042, 432, 322, dawn);
  table(596, 1226, 300, 160);
  lamp(722, 1226, o.lampOn !== false, t, o.lampBoost || 0);
  pot(958, 1330, 0.78); pot(1008, 1332, 0.55);
  // characters
  const light = 1; // lamp on the right is the key
  if (o.boy) {
    if (o.boySit) person({ type: 'boy', pose: 'sit', x: o.boyX ?? 262, y: o.boyY ?? 1168, h: o.boyH ?? 540, dir: 1, t, mood: o.boyMood || 'scared', look: [0.6, -0.10], blink: o.blink, mouth: o.boyMouth, light, arms: o.boyArms });
    else person({ type: 'boy', x: o.boyX ?? 330, y: o.boyY ?? 1500, h: o.boyH ?? 580, dir: 1, t, mood: o.boyMood || 'scared', look: [0.6, -0.10], blink: o.blink, mouth: o.boyMouth, light, arms: o.boyArms });
  }
  if (o.mother !== false) {
    person({ type: 'mother', x: o.motherX ?? 568, y: GROUND, h: o.motherH ?? 900, dir: o.motherDir ?? -1, t, mood: o.motherMood || 'worried', look: o.motherLook, mouth: o.mouth, blink: o.blink, light, arms: o.motherArms });
  }
  if (o.lampOn !== false) FX.glow(722, 1120, 560, 'rgba(255,160,70,0.20)', 1);
  if (o.cold) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.38 * o.cold; ctx.fillStyle = '#7A96C8';
    ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
  }
  if (dawn) {
    FX.fog(t, 1480, 160, 0.05);
    FX.dust(t, 30, [140, 380, 700, 900], 0.4);
  }
  FX.vignette(dawn ? 0.38 : 0.62);
}

/* ------------------------------- door close-up ------------------------------- */
export function doorClose(o = {}) {
  const t = o.t || 0;
  plaster(0, 0, W, 1470, '#120D13', '#2A2028', 8);
  shade(-60, 1250, 760, 780, 'rgba(255,150,60,0.18)', 1);
  shade(1120, 1300, 560, 560, 'rgba(90,120,190,0.10)', 1);
  // wall props: a hanging bundle and a peg
  herbs(72, 600, t);
  ctx.strokeStyle = '#2A1A12'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1000, 470); ctx.lineTo(1060, 520); ctx.stroke();
  fillRR(1036, 512, 16, 120, 5, '#3A2418');
  // floor
  vgrad(0, 1450, W, H - 1450 + 30, [[0, '#1A1315'], [1, '#2A1D16']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const y = 1478 + i * 68; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.30)';
  for (let i = 0; i < 6; i++) { const x = 70 + i * 196; ctx.beginPath(); ctx.moveTo(x, 1450); ctx.lineTo(x - 40, H); ctx.stroke(); }
  shade(150, 1640, 360, 90, 'rgba(255,150,60,0.25)', 1);
  // the door
  const dx = 140, dy = 120, dw = 800, dh = 1330;
  door(dx, dy, dw, dh, { t, gapLight: 0.30 + (o.gapLight || 0), handprint: o.handprint, handprintScale: o.handprintScale || 0.30 });
  // lantern light rakes across the left of the slab; the right side falls into cold shadow
  ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
  const slabLight = ctx.createLinearGradient(dx, dy + dh, dx + dw * 0.85, dy);
  slabLight.addColorStop(0, 'rgba(255,168,92,0.22)');
  slabLight.addColorStop(0.42, 'rgba(255,168,92,0.06)');
  slabLight.addColorStop(0.78, 'rgba(6,8,16,0.22)');
  slabLight.addColorStop(1, 'rgba(4,6,14,0.42)');
  ctx.fillStyle = slabLight; ctx.fillRect(dx, dy, dw, dh);
  // wood grain + knots
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const gx = dx + 18 + rnd(i * 3.1) * (dw - 36);
    const gy = dy + 40 + rnd(i * 7.7 + 1) * (dh - 80);
    const gl = 60 + rnd(i * 2.3 + 2) * 150;
    ctx.strokeStyle = `rgba(20,10,8,${(0.05 + rnd(i * 5.9) * 0.09).toFixed(3)})`;
    ctx.lineWidth = 1.5 + rnd(i * 1.7) * 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 8 * (rnd(i) - 0.5), gy + gl * 0.5, gx + 3 * (rnd(i + 4) - 0.5), gy + gl);
    ctx.stroke();
  }
  for (let k = 0; k < 3; k++) {
    const kx = dx + dw * (0.24 + k * 0.26), ky = dy + dh * (0.44 + (k % 2) * 0.13);
    ell(kx, ky, 12 + k * 3, 20 + k * 4, 'rgba(24,12,9,0.35)');
    ell(kx, ky, 6, 11, 'rgba(10,5,4,0.35)');
  }
  // cold rim from the window behind the camera, and a shadow under the lintel
  const rim = ctx.createLinearGradient(dx + dw - 26, 0, dx + dw, 0);
  rim.addColorStop(0, 'rgba(120,150,210,0)');
  rim.addColorStop(1, 'rgba(120,150,210,0.14)');
  ctx.fillStyle = rim; ctx.fillRect(dx + dw - 26, dy, 26, dh);
  const lintel = ctx.createLinearGradient(0, dy, 0, dy + 90);
  lintel.addColorStop(0, 'rgba(0,0,0,0.42)'); lintel.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lintel; ctx.fillRect(dx, dy, dw, 90);
  ctx.restore();
  // shadow spilling under it
  if (o.shadow) {
    const a = o.shadow;
    ctx.save(); ctx.globalAlpha = 0.40 * a; ctx.shadowColor = 'rgba(3,4,8,0.9)'; ctx.shadowBlur = 40;
    ctx.fillStyle = '#04050A';
    ctx.beginPath();
    ctx.moveTo(455, 1452); ctx.lineTo(705, 1452);
    ctx.quadraticCurveTo(790, 1690, 900, H + 40);
    ctx.lineTo(180, H + 40);
    ctx.quadraticCurveTo(300, 1680, 455, 1452);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // floor lantern in the left foreground
  ctx.beginPath(); ctx.ellipse(96, 1690, 60, 18, 0, 0, TAU); ctx.fillStyle = '#2A180C'; ctx.fill();
  lamp(96, 1690, true, t, 0.6);
  FX.fog(t, 1840, 130, 0.05);
  FX.vignette(0.62);
}

/* ------------------------------- window close-up ------------------------------- */
export function windowClose(o = {}) {
  const t = o.t || 0;
  plaster(0, 0, W, H, '#0B0810', '#201824', 12);
  shade(540, 720, 760, 840, 'rgba(70,105,170,0.13)', 1);
  // deep reveal + glass
  fillRR(28, 156, 1024, 1160, 12, '#070509');
  windowPane(52, 200, 976, 1064, {
    t, night: true, rain: true,
    silhouette: o.silhouette, silhouetteX: 0.56, silhouetteH: 0.76,
    lightning: o.lightning,
  });
  // sill
  fillRR(20, 1268, 1040, 46, 7, '#2A1A12');
  fillRR(20, 1268, 1040, 10, 5, 'rgba(255,210,160,0.10)');
  // clay pot with a dry twig
  pot(214, 1266, 0.62);
  ctx.strokeStyle = '#2A1C12'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(214, 1160); ctx.lineTo(214, 1080); ctx.moveTo(214, 1118); ctx.lineTo(248, 1070); ctx.moveTo(214, 1104); ctx.lineTo(182, 1066); ctx.stroke();
  // folded cloth
  fillRR(760, 1238, 176, 30, 7, '#3A2228');
  fillRR(772, 1224, 152, 20, 7, '#542E36');
  fillRR(780, 1218, 136, 8, 5, 'rgba(255,190,150,0.08)');
  // a stub candle on the right
  fillRR(905, 1216, 34, 52, 4, '#D8C9A8');
  ell(922, 1212, 8, 12, '#FFCE7A');
  FX.glow(922, 1202, 150, 'rgba(255,175,85,0.28)', 1);

  // curtains: narrow drapes with folds clipped inside them
  const sway = Math.sin(t * 0.7) * 7;
  const curtain = (side) => {
    const inner = side < 0 ? 168 : W - 168;
    const outer = side < 0 ? -40 : W + 40;
    const edge = inner + side * (14 + sway * 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(outer, -20);
    ctx.lineTo(edge, -20);
    ctx.bezierCurveTo(edge - side * 14, 420, edge + side * 44, 880, edge - side * 8, H + 20);
    ctx.lineTo(outer, H + 20);
    ctx.closePath();
    const g = ctx.createLinearGradient(outer, 0, inner, 900);
    g.addColorStop(0, '#220A12'); g.addColorStop(0.55, '#381320'); g.addColorStop(1, '#57202E');
    ctx.fillStyle = g; ctx.fill();
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      const fx = outer + (inner - outer) * ((i + 0.5) / 6);
      ctx.strokeStyle = i % 2 ? 'rgba(255,180,140,0.06)' : 'rgba(0,0,0,0.36)';
      ctx.lineWidth = i % 2 ? 9 : 2.6;
      ctx.beginPath(); ctx.moveTo(fx, -20);
      ctx.bezierCurveTo(fx + side * 10, 400, fx - side * 18, 900, fx + side * 6, H + 20); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(232,176,75,0.20)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(edge, 0);
    ctx.bezierCurveTo(edge - side * 14, 420, edge + side * 44, 880, edge - side * 8, H); ctx.stroke();
    ctx.restore();
    // tieback
    ctx.save();
    ctx.translate(inner + side * 20, 790 + Math.sin(t * 0.5) * 4);
    ctx.rotate(side * 0.16);
    fillRR(-34, -8, 68, 16, 6, 'rgba(196,148,64,0.42)');
    ctx.restore();
  };
  curtain(-1); curtain(1);

  // warm lamp reflection on the glass
  shade(790, 720, 180, 300, 'rgba(255,170,80,0.12)', 1);
  // air at the bottom
  vgrad(0, 1460, W, H - 1460, [[0, 'rgba(4,5,9,0)'], [1, 'rgba(4,5,9,0.80)']]);
  FX.fog(t, 1700, 160, 0.05);
  FX.dust(t, 16, [160, 300, 760, 1000], 0.22);
  FX.vignette(0.68);
}

/* ------------------------------- hallway ------------------------------- */
export function hallway(o = {}) {
  const t = o.t || 0;
  const vx = 540, vy = 900;
  const backL = 382, backR = 698, backTop = 742, backBot = 1082;
  ctx.fillStyle = '#0B0810'; ctx.fillRect(0, 0, W, H);

  // ceiling
  poly([[0, 0], [W, 0], [backR, backTop], [backL, backTop]], '#070509');
  // side walls, graded toward the end
  const wallL = ctx.createLinearGradient(0, 0, backL, 0);
  wallL.addColorStop(0, '#2A2029'); wallL.addColorStop(0.6, '#1C1520'); wallL.addColorStop(1, '#120D16');
  ctx.fillStyle = wallL;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(backL, backTop); ctx.lineTo(backL, backBot); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  const wallR = ctx.createLinearGradient(W, 0, backR, 0);
  wallR.addColorStop(0, '#241B24'); wallR.addColorStop(0.6, '#19131D'); wallR.addColorStop(1, '#120D16');
  ctx.fillStyle = wallR;
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(backR, backTop); ctx.lineTo(backR, backBot); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  // floor
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H); ctx.lineTo(backR, backBot); ctx.lineTo(backL, backBot); ctx.closePath(); ctx.clip();
  vgrad(0, backBot, W, H - backBot, [[0, '#2A211C'], [0.5, '#241B17'], [1, '#160F0D']]);
  for (let i = 0; i < 10; i++) {
    const x0a = -220 + i * 160, x0b = -220 + (i + 1) * 160;
    const x1a = backL + i * ((backR - backL) / 10), x1b = backL + (i + 1) * ((backR - backL) / 10);
    poly([[x0a, H], [x0b, H], [x1b, backBot], [x1a, backBot]], i % 2 ? '#2A211C' : '#211813');
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0a, H); ctx.lineTo(x1a, backBot); ctx.stroke();
  }
  ctx.restore();

  // back wall + doorway
  poly([[backL, backTop], [backR, backTop], [backR, backBot], [backL, backBot]], '#1B141C');
  fillRR(backL + 10, backTop + 10, backR - backL - 20, 24, 3, '#120C12');
  fillRR(vx - 84, backTop + 68, 168, 272, [6, 6, 0, 0], '#020306');
  strokeRR(vx - 84, backTop + 68, 168, 272, [6, 6, 0, 0], '#0A060A', 8);
  strokeRR(vx - 76, backTop + 76, 152, 264, [4, 4, 0, 0], 'rgba(255,170,80,0.10)', 2);
  // faint light from the doorway
  shade(vx, backBot + 20, 190, 60, 'rgba(255,165,80,0.10)', 1);

  // wainscot on both side walls
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0, 1290); ctx.lineTo(backL, 1006); ctx.lineTo(backL, backBot); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  poly([[0, 1290], [backL, 1006], [backL, backBot], [0, H]], '#1A1217');
  for (let i = 1; i <= 5; i++) {
    const u = i / 6, x = backL * u;
    const yT = 1290 + (1006 - 1290) * u, yB = H + (backBot - H) * u;
    ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, yT); ctx.lineTo(x, yB); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,150,0.045)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 5, yT); ctx.lineTo(x + 5, yB); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,190,130,0.06)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 1290); ctx.lineTo(backL, 1006); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(W, 1290); ctx.lineTo(backR, 1006); ctx.lineTo(backR, backBot); ctx.lineTo(W, H); ctx.closePath(); ctx.clip();
  poly([[W, 1290], [backR, 1006], [backR, backBot], [W, H]], '#170F14');
  for (let i = 1; i <= 5; i++) {
    const u = i / 6, x = W + (backR - W) * u;
    const yT = 1290 + (1006 - 1290) * u, yB = H + (backBot - H) * u;
    ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, yT); ctx.lineTo(x, yB); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,150,0.045)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x - 5, yT); ctx.lineTo(x - 5, yB); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(W, 1290); ctx.lineTo(backR, 1006); ctx.strokeStyle = 'rgba(255,190,130,0.06)'; ctx.stroke();
  ctx.restore();

  // a door on the left wall
  const doorL = () => {
    poly([[26, 512], [206, 610], [206, 1216], [26, 1360]], '#0E090D');
    poly([[44, 536], [190, 624], [190, 1196], [44, 1330]], '#150E12');
    for (let i = 0; i < 2; i++) {
      const y0 = 650 + i * 260, y1 = 760 + i * 260;
      poly([[60, y0 - 12], [172, y0 + 22], [172, y1 + 22], [60, y1 - 12]], 'rgba(0,0,0,0.32)');
    }
    ctx.strokeStyle = 'rgba(255,170,80,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(206, 620); ctx.lineTo(206, 1210); ctx.stroke();
    circle(184, 940, 5, 'rgba(196,148,64,0.7)');
  };
  doorL();
  // a door on the right wall
  const doorR = () => {
    poly([[874, 610], [1054, 512], [1054, 1360], [874, 1216]], '#0D080C');
    poly([[890, 624], [1036, 536], [1036, 1330], [890, 1196]], '#140D12');
    ctx.strokeStyle = 'rgba(255,170,80,0.13)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(874, 620); ctx.lineTo(874, 1210); ctx.stroke();
    circle(896, 940, 5, 'rgba(196,148,64,0.6)');
  };
  doorR();

  // runner rug: side borders that converge, plus cross bands
  const rug = [[250, H], [830, H], [660, backBot], [420, backBot]];
  poly(rug, '#3A1520');
  poly([[270, H], [810, H], [652, backBot + 10], [428, backBot + 10]], '#4A1C26');
  ctx.strokeStyle = 'rgba(196,148,64,0.26)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(282, H - 10); ctx.lineTo(434, backBot + 22);
  ctx.moveTo(798, H - 10); ctx.lineTo(646, backBot + 22);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,176,75,0.15)'; ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const u = i / 6;
    ctx.beginPath();
    ctx.moveTo(250 + (420 - 250) * u, H + (backBot - H) * u);
    ctx.lineTo(830 + (660 - 830) * u, H + (backBot - H) * u);
    ctx.stroke();
  }

  // hanging lamp
  ctx.strokeStyle = '#120C0A'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(vx, 0); ctx.lineTo(vx, vy - 350); ctx.stroke();
  lantern(vx, vy - 350, 0.92, t, true);
  FX.glow(vx, vy - 270, 520, 'rgba(255,160,70,0.18)', 1);
  FX.beam(486, vy - 300, 594, vy - 300, 830, H, 250, H, 'rgba(255,190,110,0.8)', 0.10);
  shade(vx, 1420, 320, 100, 'rgba(255,150,60,0.18)', 1);

  // figure in the doorway
  if (o.figure) hoodSilhouette(vx, backBot - 10, 248, {
    eyes: o.figure > 0.35 ? 1 : 0, alpha: clamp(o.figure),
    rim: 'rgba(150,185,235,0.24)',
  });

  // dust in the lamp light + low fog
  FX.dust(t, 26, [230, 700, 620, 760], 0.30);
  FX.fog(t, 1600, 210, 0.09);
  // cobwebs: radial spokes with sagging arcs, one per top corner
  ctx.save();
  ctx.strokeStyle = 'rgba(190,200,220,0.07)'; ctx.lineWidth = 1.3;
  for (const s of [-1, 1]) {
    const ox = s < 0 ? 0 : W, oy = 6;
    const spokes = [[0.16, 1.0], [0.42, 0.92], [0.72, 0.86], [1.0, 0.72]];
    for (const [dx, dy] of spokes) {
      ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(ox + s * 270 * dx, oy + 250 * dy); ctx.stroke();
    }
    for (const rr of [0.34, 0.62, 0.9]) {
      ctx.beginPath();
      for (let i = 0; i < spokes.length; i++) {
        const [dx, dy] = spokes[i];
        const px = ox + s * 270 * dx * rr, py = oy + 250 * dy * rr;
        if (i === 0) ctx.moveTo(px, py);
        else {
          const [qx, qy] = spokes[i - 1];
          const ax = ox + s * 270 * qx * rr, ay = oy + 250 * qy * rr;
          ctx.quadraticCurveTo((ax + px) / 2 + s * 10, (ay + py) / 2 + 13, px, py);
        }
      }
      ctx.stroke();
    }
  }
  ctx.restore();
  FX.vignette(0.76);
}
