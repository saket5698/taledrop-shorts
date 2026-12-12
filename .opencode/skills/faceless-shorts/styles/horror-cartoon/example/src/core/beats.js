// Scare beats: the under-door shadow, the full-frame face, dawn aftermath, the print itself.
import { ctx, W, H, TAU, lerp, clamp, rnd, circle, ell, line } from './lib.js';
import { P, rgba, fillRR, strokeRR, poly, vgrad, hgrad, shade, plaster, planks, FLOOR, GROUND, rad, PI } from './base.js';
import * as FX from './fx.js';
import { door, lamp, pot, handprint } from './props.js';
import { head, shadowHand } from './people.js';
import { room } from './scenes.js';

/* ------------------------------- under the door ------------------------------- */
export function shadowWall(o = {}) {
  const t = o.t || 0, reach = clamp(o.reach ?? 0.5);
  // wall
  plaster(0, 0, W, 566, '#0E0B12', '#241C24', 6);
  shade(980, 300, 520, 460, 'rgba(255,150,60,0.14)', 1);
  // door bottom (cut off at the top of frame)
  fillRR(160, -420, 760, 970, 6, '#150E13');
  planks(190, -400, 700, 930, 5, '#3E2820', '#4C3226', '#21130E', 5);
  ctx.save(); ctx.beginPath(); ctx.rect(190, -400, 700, 930); ctx.clip();
  fillRR(190, 60, 700, 34, 3, '#171216');
  for (let i = 0; i < 5; i++) circle(260 + i * 140, 78, 7, '#241A1C');
  strokeRR(230, 180, 620, 300, 6, 'rgba(0,0,0,0.35)', 4);
  ctx.restore();
  strokeRR(190, -400, 700, 930, 5, 'rgba(0,0,0,0.55)', 6);
  // gap + light
  ctx.fillStyle = '#05060A'; ctx.fillRect(190, 540, 700, 22);
  ctx.save(); ctx.globalAlpha = 0.55 + 0.14 * Math.sin(t * 3.1);
  ctx.fillStyle = '#FFC46B'; ctx.fillRect(196, 543, 688, 7); ctx.restore();
  FX.glow(540, 560, 420, 'rgba(255,170,80,0.22)', 1);
  // floor
  vgrad(0, 564, W, H - 564, [[0, '#3A2A20'], [0.55, '#2C2018'], [1, '#1C120C']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  let yy = 592, step = 42;
  while (yy < H) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy + 2); ctx.stroke(); yy += step; step *= 1.17; }
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  for (let i = 0; i < 5; i++) { const x = 130 + i * 210; ctx.beginPath(); ctx.moveTo(x, 564); ctx.lineTo(x - 90, H); ctx.stroke(); }
  shade(300, 1520, 380, 90, 'rgba(255,150,60,0.22)', 1);
  // the arm and hand slide out of the gap
  shadowHand(540, 1130, 1.18, 0, 0.92 * reach);
  // creeping fog
  FX.fog(t, 1660, 170, 0.07);
  FX.vignette(0.72);
}

/* ------------------------------- the face ------------------------------- */
export function bigFace(o = {}) {
  const t = o.t || 0;
  const lx = o.light ?? 1;
  // background bokeh
  const bg = ctx.createRadialGradient(540 + lx * 120, 820, 60, 540, 900, 980);
  bg.addColorStop(0, '#2E2328'); bg.addColorStop(0.55, '#171018'); bg.addColorStop(1, '#07080D');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  FX.glow(540 + lx * 330, 1060, 380, 'rgba(255,150,60,0.30)', 1);
  FX.glow(540 - lx * 380, 760, 340, 'rgba(90,125,190,0.16)', 1);
  FX.softEll(240, 560, 150, 90, 'rgba(255,180,90,0.16)', 0.8);
  FX.softEll(880, 520, 190, 110, 'rgba(255,150,60,0.10)', 0.7);
  // shoulders / sari
  ctx.beginPath();
  ctx.moveTo(40, H + 60);
  ctx.bezierCurveTo(120, 1500, 300, 1350, 540, 1326);
  ctx.bezierCurveTo(780, 1350, 960, 1500, 1040, H + 60);
  ctx.closePath();
  const sg = ctx.createLinearGradient(100, 1320, 980, H);
  sg.addColorStop(0, P.sariHi); sg.addColorStop(0.5, P.sari); sg.addColorStop(1, P.sariLo);
  ctx.fillStyle = sg; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 5; ctx.stroke();
  // gold border of the pallu
  ctx.strokeStyle = P.gold; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(40, H + 60); ctx.bezierCurveTo(120, 1500, 300, 1350, 540, 1326); ctx.stroke();
  // necklace
  ctx.strokeStyle = P.gold; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(540, 1398, 96, PI * 0.16, PI * 0.84); ctx.stroke();
  circle(540, 1470, 13, P.gold);
  circle(539, 1468, 5, 'rgba(255,240,200,0.55)');
  // head with a slow breath
  const cy = 900 + Math.sin(t * 0.9) * 3;
  head(540, cy, 400, 1, { ...o, type: 'mother', neck: true, light: lx, lashes: true });
  // tear
  if (o.tear > 0) {
    const a = clamp(o.tear);
    ctx.save(); ctx.globalAlpha = a;
    const tx = 540 - 0.33 * 400 + 4, tyy = cy + 52;
    ctx.strokeStyle = 'rgba(215,235,255,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx, tyy); ctx.quadraticCurveTo(tx - 3, tyy + 30, tx - 4, tyy + 48); ctx.stroke();
    ell(tx - 4, tyy + 54, 7, 11, 'rgba(220,240,255,0.65)');
    ell(tx - 6, tyy + 51, 2.6, 4.4, 'rgba(255,255,255,0.85)');
    ctx.restore();
  }
  FX.dust(t, 18, [160, 300, 760, 900], 0.18);
  FX.vignette(0.58);
}

/* ------------------------------- dawn ------------------------------- */
export function morning(o = {}) {
  const t = o.t || 0;
  room({ t, dawn: true, mother: false, boy: false, lampOn: false, handprint: o.handprint, doorOpen: 0, doorGap: 0, rain: false });
  // long dawn light across the wall and floor
  FX.beam(120, 760, 420, 760, 760, FLOOR + 120, 220, FLOOR + 120, 'rgba(255,214,150,0.9)', 0.12);
  shade(300, 1430, 520, 200, 'rgba(255,220,170,0.14)', 1);
  FX.fog(t, 1470, 180, 0.04);
  FX.dust(t, 30, [120, 340, 780, 900], 0.30);
  FX.vignette(0.26);
}

/* ------------------------------- the print, macro ------------------------------- */
export function handprintClose(o = {}) {
  const t = o.t || 0;
  // wood macro: four wide vertical planks
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  vgrad(0, 0, W, H, [[0, '#5E3E2A'], [0.45, '#4A3126'], [1, '#2A1A12']]);
  for (let i = 1; i < 4; i++) {
    ctx.strokeStyle = 'rgba(0,0,0,0.40)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(i * 270, 0); ctx.lineTo(i * 270 + 8, H); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,215,170,0.10)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(i * 270 + 10, 0); ctx.lineTo(i * 270 + 18, H); ctx.stroke();
  }
  // grain
  ctx.strokeStyle = 'rgba(30,14,8,0.20)'; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = rnd(i + 3) * W, y = rnd(i + 9) * H;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y + 80, x - 4, y + 190 + rnd(i) * 160); ctx.stroke();
  }
  // knots
  for (let i = 0; i < 2; i++) {
    const kx = 160 + i * 700, ky = 1520 + i * 120;
    ctx.strokeStyle = 'rgba(25,12,6,0.35)'; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(kx, ky, 16 + k * 9, 24 + k * 13, 0.2, 0, TAU); ctx.stroke(); }
  }
  // raking dawn light from the left
  const lg = ctx.createLinearGradient(0, 0, W, H);
  lg.addColorStop(0, 'rgba(255,225,175,0.30)'); lg.addColorStop(0.5, 'rgba(255,225,175,0.08)'); lg.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // the print
  handprint(540, 930, 2.55, o.reveal ?? 1, t);
  // dust
  FX.dust(t, 22, [80, 200, 920, 1500], 0.30);
  FX.vignette(0.46);
}
