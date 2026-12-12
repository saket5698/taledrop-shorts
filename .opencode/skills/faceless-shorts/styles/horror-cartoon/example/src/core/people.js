// People: rim-lit semi-realistic cartoon faces and bodies. Mother, boy, hooded stranger.
import { ctx, W, H, TAU, lerp, clamp, rnd, circle, ell, line } from './lib.js';
import { P, rgba, fillRR, poly, vgrad, hgrad, shade, rad, PI } from './base.js';

const MOOD = {
  calm:    { inner: 0.00, outer: 0.06, arch: 0.30, eye: 1.00, lid: 0.00, mouth: 0.00 },
  worried: { inner: 0.30, outer: 0.04, arch: 0.40, eye: 1.05, lid: 0.10, mouth: -0.26 },
  scared:  { inner: 0.52, outer: 0.10, arch: 0.50, eye: 1.20, lid: 0.22, mouth: 0.30 },
  sad:     { inner: 0.40, outer: -0.06, arch: 0.34, eye: 1.02, lid: 0.30, mouth: -0.30 },
  stern:   { inner: -0.34, outer: -0.04, arch: 0.22, eye: 0.94, lid: -0.06, mouth: 0.02 },
  sleepy:  { inner: 0.06, outer: 0.10, arch: 0.20, eye: 0.74, lid: 0.55, mouth: 0.04 },
};

function faceShape(cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx - 0.66 * r, cy - 0.30 * r);
  ctx.bezierCurveTo(cx - 0.76 * r, cy - 0.80 * r, cx - 0.40 * r, cy - 1.02 * r, cx, cy - 1.02 * r);
  ctx.bezierCurveTo(cx + 0.40 * r, cy - 1.02 * r, cx + 0.76 * r, cy - 0.80 * r, cx + 0.66 * r, cy - 0.30 * r);
  ctx.bezierCurveTo(cx + 0.68 * r, cy + 0.06 * r, cx + 0.58 * r, cy + 0.38 * r, cx + 0.38 * r, cy + 0.60 * r);
  ctx.bezierCurveTo(cx + 0.26 * r, cy + 0.78 * r, cx + 0.13 * r, cy + 0.88 * r, cx, cy + 0.90 * r);
  ctx.bezierCurveTo(cx - 0.13 * r, cy + 0.88 * r, cx - 0.26 * r, cy + 0.78 * r, cx - 0.38 * r, cy + 0.60 * r);
  ctx.bezierCurveTo(cx - 0.58 * r, cy + 0.40 * r, cx - 0.68 * r, cy + 0.06 * r, cx - 0.66 * r, cy - 0.30 * r);
  ctx.closePath();
}

function eye(cx, cy, w, eh0, o, side) {
  const m = MOOD[o.mood] || MOOD.calm;
  const open = clamp((1 - (o.blink || 0)) * m.eye, 0.05, 1.2);
  const eh = eh0 * open;
  const look = o.look || [0, 0];
  const ix = cx + look[0] * w * 0.30;
  const iy = cy + look[1] * eh * 0.55 + eh * 0.12;
  shade(cx, cy - eh * 0.1, w * 1.15, eh * 1.9, 'rgba(45,20,24,0.55)', 0.35);
  // sclera almond
  ctx.beginPath();
  ctx.moveTo(cx - w, cy);
  ctx.quadraticCurveTo(cx - w * 0.44, cy - eh * 1.42, cx, cy - eh * 1.18);
  ctx.quadraticCurveTo(cx + w * 0.44, cy - eh * 1.42, cx + w, cy);
  ctx.quadraticCurveTo(cx + w * 0.38, cy + eh * 0.96, cx, cy + eh * 0.90);
  ctx.quadraticCurveTo(cx - w * 0.38, cy + eh * 0.96, cx - w, cy);
  ctx.closePath();
  ctx.fillStyle = '#EFE3D0'; ctx.fill();
  ctx.save(); ctx.clip();
  // iris
  const ir = w * 0.43 * (m.eye > 1.1 ? 1.04 : 1);
  const ig = ctx.createRadialGradient(ix - ir * 0.28, iy - ir * 0.3, ir * 0.05, ix, iy, ir);
  ig.addColorStop(0, '#A2602E'); ig.addColorStop(0.55, '#5C2A12'); ig.addColorStop(1, '#2A1107');
  ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fillStyle = ig; ctx.fill();
  ctx.beginPath(); ctx.arc(ix, iy, ir * 0.40, 0, TAU); ctx.fillStyle = '#0D0705'; ctx.fill();
  if (eh > 4) {
    ctx.beginPath(); ctx.arc(ix - ir * 0.30, iy - ir * 0.34, Math.max(1.8, ir * 0.21), 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    ctx.beginPath(); ctx.arc(ix + ir * 0.30, iy + ir * 0.30, Math.max(1.2, ir * 0.09), 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  }
  // shadow under the upper lid
  ctx.fillStyle = 'rgba(35,20,22,0.22)';
  ctx.fillRect(cx - w, cy - eh * 1.6, w * 2, eh * 0.62);
  ctx.restore();
  // upper lid
  ctx.beginPath();
  ctx.moveTo(cx - w, cy);
  ctx.quadraticCurveTo(cx - w * 0.44, cy - eh * 1.42, cx, cy - eh * 1.18);
  ctx.quadraticCurveTo(cx + w * 0.44, cy - eh * 1.42, cx + w, cy);
  ctx.strokeStyle = '#0C0709'; ctx.lineWidth = Math.max(1.6, w * 0.082); ctx.lineCap = 'round'; ctx.stroke();
  // lower lid
  ctx.beginPath(); ctx.moveTo(cx - w * 0.94, cy + eh * 0.08);
  ctx.quadraticCurveTo(cx, cy + eh * 1.20, cx + w * 0.94, cy + eh * 0.08);
  ctx.strokeStyle = 'rgba(65,32,30,0.55)'; ctx.lineWidth = Math.max(1, w * 0.030); ctx.stroke();
  // lashes
  if (o.lashes && open > 0.5) {
    ctx.strokeStyle = '#0C0709'; ctx.lineWidth = Math.max(1.4, w * 0.028); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = -0.32 + i * 0.26;
      const px = cx + side * w * (0.62 + i * 0.13), py = cy - eh * (0.42 + 0.30 * Math.cos(a));
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + side * w * 0.16, py - eh * 0.30); ctx.stroke();
    }
  }
}

function brow(cx, cy, w, side, mood) {
  const m = MOOD[mood] || MOOD.calm;
  const innerX = cx - side * w, outerX = cx + side * w;
  const innerY = cy - m.inner * w, outerY = cy - m.outer * w;
  ctx.beginPath();
  ctx.moveTo(outerX, outerY);
  ctx.quadraticCurveTo(cx, cy - m.arch * w, innerX, innerY);
  ctx.strokeStyle = P.hair; ctx.lineWidth = Math.max(2.2, w * 0.13); ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,170,0.10)'; ctx.lineWidth = Math.max(1, w * 0.04);
  ctx.beginPath(); ctx.moveTo(outerX, outerY - w * 0.05); ctx.quadraticCurveTo(cx, cy - (m.arch + 0.05) * w, innerX, innerY - w * 0.04); ctx.stroke();
}

function lips(cx, cy, w, mood, open) {
  const m = MOOD[mood] || MOOD.calm;
  const o = clamp(Math.max(open, m.mouth), 0, 1);
  const drop = m.mouth < 0 ? -m.mouth * w * 0.55 : 0;
  const cyC = cy + drop;
  if (o > 0.07) {
    const ry = w * (0.10 + 0.52 * o);
    // cavity
    ctx.beginPath(); ctx.ellipse(cx, cyC + w * 0.07, w * 0.72, ry, 0, 0, TAU);
    ctx.fillStyle = '#280B0B'; ctx.fill();
    ctx.save(); ctx.clip();
    // teeth
    ctx.fillStyle = 'rgba(240,230,214,0.88)';
    ctx.fillRect(cx - w, cyC - ry, w * 2, ry * 0.50);
    // tongue
    ctx.beginPath(); ctx.ellipse(cx, cyC + ry * 0.95, w * 0.46, ry * 0.52, 0, 0, TAU);
    ctx.fillStyle = '#7A3134'; ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(40,12,12,0.85)'; ctx.lineWidth = Math.max(1.4, w * 0.040);
    ctx.beginPath(); ctx.ellipse(cx, cyC + w * 0.07, w * 0.72, ry, 0, 0, TAU); ctx.stroke();
    // lower lip highlight
    ctx.beginPath(); ctx.ellipse(cx, cyC + w * 0.07 + ry * 1.18, w * 0.52, w * 0.11, 0, 0, TAU);
    ctx.fillStyle = '#A8585E'; ctx.fill();
    return;
  }
  // closed lips
  ctx.beginPath();
  ctx.moveTo(cx - w, cyC);
  ctx.quadraticCurveTo(cx - w * 0.52, cyC - w * 0.34, cx - w * 0.16, cyC - w * 0.16);
  ctx.quadraticCurveTo(cx, cyC - w * 0.30, cx + w * 0.16, cyC - w * 0.16);
  ctx.quadraticCurveTo(cx + w * 0.52, cyC - w * 0.34, cx + w, cyC);
  ctx.quadraticCurveTo(cx, cyC + w * 0.14, cx - w, cyC);
  ctx.closePath(); ctx.fillStyle = '#8E444A'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cyC + w * 0.18, w * 0.62, w * 0.16, 0, 0, TAU);
  ctx.fillStyle = '#A8585E'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - w, cyC); ctx.quadraticCurveTo(cx, cyC + w * 0.10, cx + w, cyC);
  ctx.strokeStyle = 'rgba(50,18,18,0.7)'; ctx.lineWidth = Math.max(1.2, w * 0.035); ctx.stroke();
}

function motherHair(cx, cy, r, d, light = 1) {
  // crown with a soft, slightly arched hairline
  const crown = new Path2D();
  crown.moveTo(cx - 0.78 * r, cy - 0.30 * r);
  crown.bezierCurveTo(cx - 0.86 * r, cy - 0.88 * r, cx - 0.36 * r, cy - 1.08 * r, cx, cy - 1.08 * r);
  crown.bezierCurveTo(cx + 0.36 * r, cy - 1.08 * r, cx + 0.86 * r, cy - 0.88 * r, cx + 0.78 * r, cy - 0.30 * r);
  crown.bezierCurveTo(cx + 0.72 * r, cy - 0.44 * r, cx + 0.48 * r, cy - 0.60 * r, cx + 0.14 * r, cy - 0.64 * r);
  crown.quadraticCurveTo(cx, cy - 0.66 * r, cx - 0.14 * r, cy - 0.64 * r);
  crown.bezierCurveTo(cx - 0.48 * r, cy - 0.60 * r, cx - 0.72 * r, cy - 0.44 * r, cx - 0.78 * r, cy - 0.30 * r);
  crown.closePath();
  ctx.fillStyle = P.hair; ctx.fill(crown);

  // side panels frame the face from temple to jaw, tucked over the ear line
  for (const s of [-1, 1]) {
    const lock = new Path2D();
    lock.moveTo(cx + s * 0.72 * r, cy - 0.46 * r);
    lock.bezierCurveTo(cx + s * 0.84 * r, cy - 0.22 * r, cx + s * 0.86 * r, cy + 0.10 * r, cx + s * 0.80 * r, cy + 0.30 * r);
    lock.quadraticCurveTo(cx + s * 0.76 * r, cy + 0.40 * r, cx + s * 0.72 * r, cy + 0.28 * r);
    lock.bezierCurveTo(cx + s * 0.74 * r, cy + 0.04 * r, cx + s * 0.70 * r, cy - 0.22 * r, cx + s * 0.60 * r, cy - 0.46 * r);
    lock.closePath();
    ctx.fillStyle = P.hair; ctx.fill(lock);
  }

  // soft sheen and strands following the skull, clipped to the crown
  ctx.save(); ctx.clip(crown);
  const sheen = ctx.createLinearGradient(cx - r, cy - 1.1 * r, cx + r, cy);
  sheen.addColorStop(0, 'rgba(86,64,96,0.00)');
  sheen.addColorStop(0.42, 'rgba(86,64,96,0.24)');
  sheen.addColorStop(0.58, 'rgba(86,64,96,0.10)');
  sheen.addColorStop(1, 'rgba(86,64,96,0.00)');
  ctx.fillStyle = sheen; ctx.fillRect(cx - r, cy - 1.2 * r, 2 * r, 1.2 * r);
  ctx.strokeStyle = 'rgba(96,74,108,0.30)'; ctx.lineWidth = Math.max(2, r * 0.022); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const o = (0.06 + i * 0.12) * r;
    ctx.beginPath(); ctx.moveTo(cx + d * 0.02 * r, cy - 1.04 * r);
    ctx.bezierCurveTo(cx + d * (o + 0.12 * r), cy - 0.92 * r, cx + d * (o + 0.30 * r), cy - 0.70 * r, cx + d * (o + 0.34 * r), cy - 0.50 * r);
    ctx.stroke();
  }
  ctx.restore();
}
function boyHair(cx, cy, r, d, light = 1) {
  ctx.beginPath();
  ctx.moveTo(cx - 0.80 * r, cy - 0.10 * r);
  ctx.bezierCurveTo(cx - 0.90 * r, cy - 0.90 * r, cx - 0.36 * r, cy - 1.10 * r, cx, cy - 1.10 * r);
  ctx.bezierCurveTo(cx + 0.38 * r, cy - 1.10 * r, cx + 0.90 * r, cy - 0.90 * r, cx + 0.80 * r, cy - 0.10 * r);
  ctx.bezierCurveTo(cx + 0.58 * r, cy - 0.34 * r, cx + 0.44 * r, cy - 0.46 * r, cx + 0.20 * r, cy - 0.50 * r);
  ctx.lineTo(cx + 0.14 * r, cy - 0.36 * r); ctx.lineTo(cx + 0.02 * r, cy - 0.50 * r);
  ctx.lineTo(cx - 0.10 * r, cy - 0.34 * r); ctx.lineTo(cx - 0.22 * r, cy - 0.50 * r);
  ctx.bezierCurveTo(cx - 0.48 * r, cy - 0.46 * r, cx - 0.62 * r, cy - 0.26 * r, cx - 0.80 * r, cy - 0.10 * r);
  ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill();
  ctx.strokeStyle = 'rgba(110,88,120,0.4)'; ctx.lineWidth = Math.max(1, r * 0.012);
  ctx.beginPath(); ctx.moveTo(cx - 0.2 * r, cy - 1.02 * r); ctx.quadraticCurveTo(cx + d * 0.24 * r, cy - 0.78 * r, cx + d * 0.30 * r, cy - 0.52 * r); ctx.stroke();
  // rim light on the crown
  ctx.strokeStyle = 'rgba(255,196,128,0.26)'; ctx.lineWidth = Math.max(1.4, r * 0.018);
  ctx.beginPath(); ctx.moveTo(cx, cy - 1.08 * r);
  ctx.bezierCurveTo(cx + light * 0.38 * r, cy - 1.08 * r, cx + light * 0.86 * r, cy - 0.84 * r, cx + light * 0.80 * r, cy - 0.24 * r);
  ctx.stroke();
}

/** the head; r is the half-height of the face */
export function head(cx, cy, r, d = 1, o = {}) {
  const type = o.type || 'mother';
  const light = o.light ?? -1;          // -1 lit from the left
  if (o.neck !== false && type !== 'stranger') {
    const nb = (o.neckTo ?? 1.22) * r;
    // neck + shadow under the jaw
    const ng = ctx.createLinearGradient(cx - r * 0.26, 0, cx + r * 0.30, 0);
    ng.addColorStop(0, P.skinHi); ng.addColorStop(0.55, P.skin); ng.addColorStop(1, P.skinLo);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.17, cy + r * 0.52);
    ctx.quadraticCurveTo(cx - r * 0.20, cy + r * 0.90, cx - r * 0.26, cy + nb);
    ctx.lineTo(cx + r * 0.26, cy + nb);
    ctx.quadraticCurveTo(cx + r * 0.20, cy + r * 0.90, cx + r * 0.17, cy + r * 0.52);
    ctx.closePath(); ctx.fillStyle = ng; ctx.fill();
    // jaw shadow across the top of the neck
    shade(cx, cy + r * 0.60, r * 0.30, r * 0.16, 'rgba(58,24,18,0.70)', 0.75);
    shade(cx, cy + r * 0.72, r * 0.16, r * 0.10, 'rgba(40,16,12,0.45)', 0.6);
    // sternocleidomastoid hints
    ctx.strokeStyle = 'rgba(90,42,32,0.22)'; ctx.lineWidth = Math.max(1.4, r * 0.012);
    ctx.beginPath(); ctx.moveTo(cx - r * 0.22, cy + r * 0.72); ctx.quadraticCurveTo(cx - r * 0.20, cy + r * 1.0, cx - r * 0.24, cy + nb - r * 0.04); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + r * 0.22, cy + r * 0.72); ctx.quadraticCurveTo(cx + r * 0.20, cy + r * 1.0, cx + r * 0.24, cy + nb - r * 0.04); ctx.stroke();
    // collarbone hint
    if (o.collarbone) {
      ctx.strokeStyle = 'rgba(90,45,35,0.28)'; ctx.lineWidth = Math.max(1.2, r * 0.010);
      ctx.beginPath(); ctx.moveTo(cx - r * 0.26, cy + nb - r * 0.06);
      ctx.quadraticCurveTo(cx - r * 0.42, cy + nb + r * 0.02, cx - r * 0.50, cy + nb + r * 0.08); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + r * 0.26, cy + nb - r * 0.06);
      ctx.quadraticCurveTo(cx + r * 0.42, cy + nb + r * 0.02, cx + r * 0.50, cy + nb + r * 0.08); ctx.stroke();
    }
  }
  if (type === 'stranger') {
    // hood
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.30, cy + r * 0.95);
    ctx.bezierCurveTo(cx - r * 1.45, cy - r * 0.35, cx - r * 0.95, cy - r * 1.35, cx, cy - r * 1.42);
    ctx.bezierCurveTo(cx + r * 0.95, cy - r * 1.35, cx + r * 1.45, cy - r * 0.35, cx + r * 1.30, cy + r * 0.95);
    ctx.lineTo(cx + r * 0.72, cy + r * 0.88);
    ctx.bezierCurveTo(cx + r * 0.76, cy - r * 0.30, cx + r * 0.55, cy - r * 0.90, cx, cy - r * 0.94);
    ctx.bezierCurveTo(cx - r * 0.55, cy - r * 0.90, cx - r * 0.76, cy - r * 0.30, cx - r * 0.72, cy + r * 0.88);
    ctx.closePath(); ctx.fillStyle = '#0A0B12'; ctx.fill();
    // rim
    ctx.strokeStyle = 'rgba(120,160,215,0.30)'; ctx.lineWidth = Math.max(2, r * 0.03);
    ctx.beginPath(); ctx.moveTo(cx - r * 1.26, cy + r * 0.9);
    ctx.bezierCurveTo(cx - r * 1.40, cy - r * 0.3, cx - r * 0.92, cy - r * 1.32, cx, cy - r * 1.40); ctx.stroke();
    // shadowed face
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.06, r * 0.62, r * 0.78, 0, 0, TAU);
    ctx.fillStyle = '#070810'; ctx.fill();
    // eyes
    if (o.eyes !== false) {
      const ew = r * 0.13, eh = r * 0.055;
      for (const s of [-1, 1]) {
        ell(cx + s * r * 0.27, cy - r * 0.02, ew, eh, 'rgba(255,186,92,0.95)');
        ell(cx + s * r * 0.27, cy - r * 0.02, ew * 0.45, eh * 0.55, '#FFF4D6');
        shade(cx + s * r * 0.27, cy - r * 0.02, ew * 2.4, eh * 2.6, 'rgba(255,165,70,0.55)', 0.8);
      }
    }
    return;
  }
  // ears
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + s * r * 0.76, cy + r * 0.02, r * 0.075, r * 0.13, 0, 0, TAU);
    ctx.fillStyle = P.skin; ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,30,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    // inner fold on the visible outer edge
    ctx.strokeStyle = 'rgba(120,66,48,0.40)'; ctx.lineWidth = Math.max(1, r * 0.008);
    ctx.beginPath(); ctx.arc(cx + s * r * 0.755, cy + r * 0.03, r * 0.050, s > 0 ? -1.15 : 2.0, s > 0 ? 1.15 : 4.28);
    ctx.stroke();
  }
  // face
  faceShape(cx, cy, r);
  const fg = ctx.createLinearGradient(cx + light * r, cy - r * 0.6, cx - light * r, cy + r * 0.8);
  fg.addColorStop(0, P.skinHi); fg.addColorStop(0.55, P.skin); fg.addColorStop(1, P.skinLo);
  ctx.fillStyle = fg; ctx.fill();
  // cheek shading
  shade(cx - light * r * 0.42, cy + r * 0.30, r * 0.34, r * 0.26, 'rgba(110,55,40,0.35)', 0.8);
  shade(cx + light * r * 0.30, cy + r * 0.24, r * 0.22, r * 0.16, 'rgba(200,105,90,0.22)', 0.9);
  // forehead highlight
  shade(cx + light * r * 0.22, cy - r * 0.62, r * 0.30, r * 0.16, 'rgba(255,225,190,0.30)', 0.7);
  // brows
  brow(cx - r * 0.33, cy - r * 0.34, r * 0.20, -1, o.mood);
  brow(cx + r * 0.33, cy - r * 0.34, r * 0.20, 1, o.mood);
  // eyes
  eye(cx - r * 0.33, cy - r * 0.08, r * 0.19, r * 0.085, { ...o, lashes: type === 'mother' }, -1);
  eye(cx + r * 0.33, cy - r * 0.08, r * 0.19, r * 0.085, { ...o, lashes: type === 'mother' }, 1);
  // nose: soft bridge, tip, nostrils
  const nx = cx + light * r * 0.015;
  ctx.strokeStyle = 'rgba(120,62,44,0.42)'; ctx.lineWidth = Math.max(1.3, r * 0.012); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(nx, cy - r * 0.02);
  ctx.bezierCurveTo(nx + light * r * 0.02, cy + r * 0.14, nx - r * 0.02, cy + r * 0.26, nx - r * 0.10, cy + r * 0.29);
  ctx.quadraticCurveTo(cx, cy + r * 0.315, nx + r * 0.10, cy + r * 0.29);
  ctx.stroke();
  shade(nx + light * r * 0.06, cy + r * 0.13, r * 0.03, r * 0.14, 'rgba(255,225,190,0.35)', 0.7);
  shade(cx - r * 0.09, cy + r * 0.30, r * 0.035, r * 0.018, 'rgba(50,20,16,0.55)', 0.8);
  shade(cx + r * 0.09, cy + r * 0.30, r * 0.035, r * 0.018, 'rgba(50,20,16,0.55)', 0.8);
  // lips
  lips(cx, cy + r * 0.54, r * 0.185, o.mood, o.mouth);
  // chin / jaw shading
  shade(cx, cy + r * 0.79, r * 0.17, r * 0.09, 'rgba(85,40,32,0.32)', 0.65);
  shade(cx - light * r * 0.30, cy + r * 0.58, r * 0.16, r * 0.10, 'rgba(80,35,28,0.22)', 0.7);
  // rim light on the face edge
  ctx.save(); faceShape(cx, cy, r); ctx.clip();
  const rim = ctx.createLinearGradient(cx + light * r * 1.02, cy, cx - light * r * 0.55, cy);
  rim.addColorStop(0, 'rgba(255,186,108,0.55)');
  rim.addColorStop(0.16, 'rgba(255,186,108,0)');
  rim.addColorStop(0.80, 'rgba(120,160,225,0)');
  rim.addColorStop(1, 'rgba(130,170,235,0.26)');
  ctx.fillStyle = rim; ctx.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
  ctx.restore();
  // hair
  if (type === 'mother') motherHair(cx, cy, r, d, light);
  else if (type === 'boy') boyHair(cx, cy, r, d, light);
  // accessories
  if (type === 'mother') {
    if (o.bindi !== false) {
      circle(cx + d * r * 0.02, cy - r * 0.55, r * 0.035, P.red);
      circle(cx + d * r * 0.02 - r * 0.01, cy - r * 0.56, r * 0.012, '#E86A72');
    }
    for (const s of [-1, 1]) {
      ctx.strokeStyle = P.gold; ctx.lineWidth = Math.max(1.6, r * 0.018);
      ctx.beginPath(); ctx.arc(cx + s * r * 0.76, cy + r * 0.16, r * 0.055, -0.4, PI * 1.1); ctx.stroke();
    }
  }
}
export function bigHead(x, y, r, o = {}) { head(x, y, r, o.dir || 1, o); }

/* ------------------------------- hands & arms ------------------------------- */
function hand(x, y, r, ang, col, hi, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const edge = 'rgba(30,12,10,0.35)';
  const spread = o.relax ? 0.66 : 1;      // fanned vs. resting fingers
  const curl = o.relax ? 0.84 : 1;
  // palm: narrower at the wrist, wider at the knuckles
  ctx.beginPath();
  ctx.moveTo(-0.48 * r, 0.04 * r);
  ctx.bezierCurveTo(-0.68 * r, 0.42 * r, -0.54 * r, 0.80 * r, -0.16 * r, 0.92 * r);
  ctx.bezierCurveTo(0.16 * r, 1.02 * r, 0.52 * r, 0.82 * r, 0.56 * r, 0.42 * r);
  ctx.bezierCurveTo(0.60 * r, 0.18 * r, 0.56 * r, 0.00 * r, 0.48 * r, -0.06 * r);
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 1.4; ctx.stroke();
  // four fingers, spread or relaxed
  const f = [
    [-0.36, 0.00, -0.60, 0.50, -0.72, 0.98, 0.115],
    [-0.12, -0.02, -0.16, 0.64, -0.16, 1.18, 0.120],
    [0.14, -0.02, 0.24, 0.62, 0.30, 1.12, 0.115],
    [0.38, 0.02, 0.58, 0.50, 0.70, 0.94, 0.100],
  ];
  for (const [bx, by, cx0, cy0, tx, ty, fr] of f) {
    ctx.beginPath(); ctx.moveTo(bx * r, by * r);
    ctx.quadraticCurveTo((bx + (cx0 - bx) * spread) * r, cy0 * r,
      (bx + (tx - bx) * spread) * r, ty * curl * r);
    ctx.strokeStyle = edge; ctx.lineWidth = fr * r * 2 + 2.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = fr * r * 2; ctx.stroke();
  }
  // thumb
  ctx.beginPath(); ctx.moveTo(-0.44 * r, 0.30 * r);
  ctx.quadraticCurveTo(-0.44 * r - r * 0.40 * spread, 0.34 * r, -0.44 * r - r * 0.52 * spread, 0.30 * r + r * 0.38 * curl);
  ctx.strokeStyle = edge; ctx.lineWidth = r * 0.30; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.235; ctx.stroke();
  // knuckle creases + highlight
  ctx.strokeStyle = 'rgba(90,45,35,0.30)'; ctx.lineWidth = Math.max(1, r * 0.045);
  ctx.beginPath(); ctx.moveTo(-0.28 * r, 0.36 * r); ctx.quadraticCurveTo(0, 0.46 * r, 0.28 * r, 0.36 * r); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,190,0.20)'; ctx.lineWidth = Math.max(1, r * 0.055);
  ctx.beginPath(); ctx.moveTo(-0.34 * r, 0.50 * r); ctx.quadraticCurveTo(-0.08 * r, 0.60 * r, 0.14 * r, 0.52 * r); ctx.stroke();
  ctx.restore();
}
/** a tapered, shaded limb segment with rounded ends */
function limb(x1, y1, x2, y2, w1, w2, col, hi, lo, lit = 1) {
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;             // normal to the segment
  const a = Math.atan2(dy, dx), p = Math.PI / 2;
  const edge = 'rgba(22,9,9,0.50)';
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
    ctx.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
    ctx.arc(x2, y2, w2 / 2, a + p, a + 3 * p, false);
    ctx.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
    ctx.arc(x1, y1, w1 / 2, a + p, a + 3 * p, false);
    ctx.closePath();
  };
  // volume: the edge facing the lamp keeps the highlight, the other falls away
  const s = nx * lit >= 0 ? 1 : -1;
  const g = ctx.createLinearGradient(x1 + nx * s * w1 / 2, y1 + ny * s * w1 / 2,
                                     x1 - nx * s * w1 / 2, y1 - ny * s * w1 / 2);
  g.addColorStop(0, hi); g.addColorStop(0.42, col); g.addColorStop(1, lo);
  ctx.save();
  path(); ctx.fillStyle = edge; ctx.fill();
  ctx.translate(-dx / L * 1.2, -dy / L * 1.2);
  path(); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  // lit rim
  ctx.save(); path(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,214,170,0.30)'; ctx.lineWidth = Math.max(2, w1 * 0.14);
  ctx.beginPath();
  ctx.moveTo(x1 + nx * s * w1 * 0.36, y1 + ny * s * w1 * 0.36);
  ctx.lineTo(x2 + nx * s * w2 * 0.34, y2 + ny * s * w2 * 0.34);
  ctx.stroke();
  ctx.restore();
}
function arm(sx, sy, a1, a2, len1, len2, d, col, hi, w, o) {
  const kx = sx + Math.sin(rad(a1)) * len1 * d;
  const ky = sy + Math.cos(rad(a1)) * len1;
  const hx = kx + Math.sin(rad(a1 + a2)) * len2 * d;
  const hy = ky + Math.cos(rad(a1 + a2)) * len2;
  const edge = 'rgba(22,9,9,0.55)';
  const lo = o.lo || '#8A4E38';
  const lit = o.lit ?? 1;
  limb(sx, sy, kx, ky, w * 1.02, w * 0.86, col, hi, lo, lit);
  limb(kx, ky, hx, hy, w * 0.84, w * 0.58, col, hi, lo, lit);
  if (o.bangles) {
    for (const k of [0.78, 0.86]) {
      ctx.save(); ctx.translate(kx + (hx - kx) * k, ky + (hy - ky) * k);
      ctx.rotate(Math.atan2(hy - ky, hx - kx));
      ctx.strokeStyle = P.gold; ctx.lineWidth = Math.max(2, w * 0.16);
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.42, w * 0.26, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
  const ang = Math.atan2(hy - ky, hx - kx) - PI / 2;
  hand(hx, hy, w * 0.54, ang, col, hi, { relax: o.relax });
  return [hx, hy];
}

/* ------------------------------- bodies ------------------------------- */
export function person(o = {}) {
  const h = o.h || 820, d = o.dir || 1, x = o.x || 540, y = o.y || 1600;
  const type = o.type || 'mother';
  const r = h * (type === 'boy' ? 0.082 : type === 'stranger' ? 0.060 : 0.071);
  // contact shadow
  const sg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.1);
  sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(x, y - 2, r * 2.0, r * 0.36, 0, 0, TAU); ctx.fill(); ctx.restore();
  const t = o.t || 0;
  const sway = Math.sin(t * 1.1) * 2;
  const arms = o.arms || { L: [-8 + sway, 14], R: [10 - sway, 18] };
  if (type === 'stranger') { strangerBody(x, y, h, r, d, o, arms, t); return; }
  if (type === 'boy' && o.pose === 'sit') { boySit(x, y, h, r, d, o); return; }
  if (type === 'boy') { boyStand(x, y, h, r, d, o, arms); return; }
  motherStand(x, y, h, r, d, o, arms);
}

function motherStand(x, y, h, r, d, o, arms) {
  const headCY = y - h + r * 1.08;
  const shY = headCY + r * 1.34;
  const waistY = y - h * 0.50, hipY = y - h * 0.46;
  // skirt
  const sg = ctx.createLinearGradient(x - r * 1.8, 0, x + r * 1.9, 0);
  sg.addColorStop(0, P.sariHi); sg.addColorStop(0.42, P.sari); sg.addColorStop(1, P.sariLo);
  ctx.beginPath();
  ctx.moveTo(x - r * 1.12, waistY); ctx.lineTo(x + r * 1.12, waistY);
  ctx.quadraticCurveTo(x + r * 1.74, y - h * 0.20, x + r * 1.60, y);
  ctx.lineTo(x - r * 1.60, y);
  ctx.quadraticCurveTo(x - r * 1.74, y - h * 0.20, x - r * 1.12, waistY);
  ctx.closePath(); ctx.fillStyle = sg; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  // folds
  ctx.strokeStyle = 'rgba(60,10,20,0.55)'; ctx.lineWidth = r * 0.07;
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath(); ctx.moveTo(x + k * r * 0.55, waistY + r * 0.2);
    ctx.quadraticCurveTo(x + k * r * 0.95, y - h * 0.22, x + k * r * 1.18, y - r * 0.15); ctx.stroke();
  }
  // gold hem + dot border
  ctx.strokeStyle = P.gold; ctx.lineWidth = r * 0.13;
  ctx.beginPath(); ctx.moveTo(x - r * 1.58, y - r * 0.14); ctx.quadraticCurveTo(x, y - r * 0.05, x + r * 1.58, y - r * 0.14); ctx.stroke();
  ctx.fillStyle = 'rgba(232,176,75,0.55)';
  for (let i = 0; i < 12; i++) circle(x - r * 1.5 + i * r * 0.27, y - r * 0.34, r * 0.022, 'rgba(232,176,75,0.55)');
  // blouse: sloped shoulders, a soft waist and a narrow neckline
  const bg = ctx.createLinearGradient(x - r * 1.4, 0, x + r * 1.4, 0);
  bg.addColorStop(0, '#2A1720'); bg.addColorStop(0.55, '#4A2C38'); bg.addColorStop(1, '#5A3644');
  ctx.beginPath();
  ctx.moveTo(x - r * 0.30, shY - r * 0.04);
  ctx.quadraticCurveTo(x - r * 0.62, shY + r * 0.02, x - r * 0.94, shY + r * 0.20);
  ctx.quadraticCurveTo(x - r * 1.12, shY + r * 0.30, x - r * 1.10, shY + r * 0.58);
  ctx.lineTo(x - r * 1.02, waistY);
  ctx.lineTo(x + r * 1.02, waistY);
  ctx.lineTo(x + r * 1.10, shY + r * 0.58);
  ctx.quadraticCurveTo(x + r * 1.12, shY + r * 0.30, x + r * 0.94, shY + r * 0.20);
  ctx.quadraticCurveTo(x + r * 0.62, shY + r * 0.02, x + r * 0.30, shY - r * 0.04);
  ctx.quadraticCurveTo(x, shY + r * 0.22, x - r * 0.30, shY - r * 0.04);
  ctx.closePath();
  ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; ctx.stroke();
  // bust + waist shading
  shade(x, shY + r * 0.88, r * 0.86, r * 0.34, 'rgba(18,8,12,0.26)', 0.8);
  shade(x + r * 0.52, shY + r * 0.98, r * 0.42, r * 0.58, 'rgba(255,160,110,0.08)', 0.7);
  // neckline trim
  ctx.beginPath(); ctx.moveTo(x - r * 0.30, shY - r * 0.02); ctx.quadraticCurveTo(x, shY + r * 0.26, x + r * 0.30, shY - r * 0.02);
  ctx.strokeStyle = '#2E1822'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(232,176,75,0.55)'; ctx.lineWidth = r * 0.026;
  ctx.beginPath(); ctx.moveTo(x - r * 0.28, shY + r * 0.02); ctx.quadraticCurveTo(x, shY + r * 0.24, x + r * 0.28, shY + r * 0.02); ctx.stroke();
  // pallu: over the near shoulder, across the chest, to the opposite hip
  const px = x + d * r * 0.78;
  ctx.beginPath();
  ctx.moveTo(px, shY + r * 0.02);
  ctx.quadraticCurveTo(px + d * r * 0.30, shY + r * 0.20, px + d * r * 0.18, shY + r * 0.52);
  ctx.lineTo(x - d * r * 0.86, waistY + r * 0.34);
  ctx.lineTo(x - d * r * 1.16, waistY - r * 0.06);
  ctx.quadraticCurveTo(px - d * r * 0.20, shY + r * 0.40, px - d * r * 0.12, shY + r * 0.04);
  ctx.closePath();
  const pg = ctx.createLinearGradient(px, shY, x - d * r, waistY);
  pg.addColorStop(0, P.sariHi); pg.addColorStop(1, P.sari);
  ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.40)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = P.gold; ctx.lineWidth = r * 0.050;
  ctx.beginPath(); ctx.moveTo(px + d * r * 0.10, shY + r * 0.18); ctx.lineTo(x - d * r * 1.14, waistY - r * 0.06); ctx.stroke();
  // necklace
  ctx.strokeStyle = P.gold; ctx.lineWidth = Math.max(2, r * 0.028);
  ctx.beginPath(); ctx.arc(x, shY + r * 0.20, r * 0.42, PI * 0.18, PI * 0.82); ctx.stroke();
  circle(x, shY + r * 0.62, r * 0.052, P.gold);
  // arms, then sleeve caps over the shoulder joint
  const armW = Math.max(15, r * 0.62);
  arm(x - d * r * 0.98, shY + r * 0.50, arms.L[0], arms.L[1], h * 0.165, h * 0.145, d, P.skin, P.skinHi, armW, { bangles: true, lit: 1, lo: '#8E543C', relax: true });
  const handPos = arm(x + d * r * 0.98, shY + r * 0.50, arms.R[0], arms.R[1], h * 0.165, h * 0.145, d, P.skin, P.skinHi, armW, { bangles: true, lit: 1, lo: '#8E543C', relax: true });
  for (const [s, aa] of [[-1, arms.L[0]], [1, arms.R[0]]]) {
    ctx.save();
    ctx.translate(x + s * d * r * 0.98, shY + r * 0.50);
    ctx.rotate(-rad(aa) * d);
    const cw = r * 0.35, top = -r * 0.44;
    const capG = ctx.createLinearGradient(0, top, 0, r * 0.40);
    capG.addColorStop(0, '#54313F'); capG.addColorStop(0.55, '#3A202B'); capG.addColorStop(1, '#2A1520');
    ctx.beginPath();
    ctx.moveTo(-cw, top + r * 0.10);
    ctx.quadraticCurveTo(-cw, top, -cw * 0.70, top - r * 0.05);
    ctx.quadraticCurveTo(0, top - r * 0.13, cw * 0.70, top - r * 0.05);
    ctx.quadraticCurveTo(cw, top, cw, top + r * 0.10);
    ctx.lineTo(cw * 0.94, r * 0.32);
    ctx.quadraticCurveTo(0, r * 0.44, -cw * 0.94, r * 0.32);
    ctx.closePath();
    ctx.fillStyle = capG; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 2.2; ctx.stroke();
    // hem crease and a soft fold
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-cw * 0.80, r * 0.24); ctx.quadraticCurveTo(0, r * 0.35, cw * 0.80, r * 0.24); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,130,0.13)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-cw * 0.62, top + r * 0.10); ctx.quadraticCurveTo(-cw * 0.30, top - r * 0.02, -cw * 0.10, top + r * 0.02); ctx.stroke();
    ctx.restore();
  }
  head(x + d * r * 0.05, headCY, r, d, { ...o, type: 'mother', neckTo: o.neckTo ?? 1.30, collarbone: true });
  if (o.hold) o.hold(handPos[0], handPos[1]);
  // warm rim from the lamp on the near edge, cool edge on the far side
  ctx.save(); ctx.globalAlpha = 0.32;
  line([[x + r * 1.12, shY + r * 0.34], [x + r * 1.04, waistY], [x + r * 1.50, y - 14]], 'rgba(255,186,108,0.85)', r * 0.09);
  ctx.globalAlpha = 0.20;
  line([[x - r * 1.12, shY + r * 0.40], [x - r * 1.02, waistY], [x - r * 1.40, y - 34]], 'rgba(120,160,225,0.8)', r * 0.07);
  ctx.restore();
}

/** short t-shirt sleeve, drawn over the top of the arm */
function sleeve(x, y, r, d, aa, fill, hi) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-rad(aa) * d);
  const cw = r * 0.33, top = -r * 0.30, hem = r * 0.26;
  ctx.beginPath();
  ctx.moveTo(-cw, top + r * 0.08);
  ctx.quadraticCurveTo(-cw, top, -cw * 0.60, top - r * 0.04);
  ctx.quadraticCurveTo(0, top - r * 0.10, cw * 0.60, top - r * 0.04);
  ctx.quadraticCurveTo(cw, top, cw, top + r * 0.08);
  ctx.lineTo(cw * 0.92, hem);
  ctx.quadraticCurveTo(0, hem + r * 0.12, -cw * 0.92, hem);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,235,200,0.16)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-cw * 0.55, top + r * 0.04); ctx.quadraticCurveTo(-cw * 0.20, top - r * 0.05, 0, top - r * 0.04); ctx.stroke();
  ctx.restore();
}
function boyStand(x, y, h, r, d, o, arms) {
  const headCY = y - h + r * 1.12;
  const shY = headCY + r * 1.62, hipY = y - h * 0.46;
  // legs, tapered from thigh to ankle
  for (const s of [-1, 1]) {
    const lx = x + s * r * 0.44;
    limb(lx, hipY, lx + s * r * 0.10, y - r * 0.12, r * 0.44, r * 0.30, P.skin, P.skinHi, '#8E543C', 1);
    ell(lx + s * r * 0.18, y - r * 0.06, r * 0.30, r * 0.13, '#1A1210');
  }
  fillRR(x - r * 0.90, hipY - r * 0.18, r * 1.80, h * 0.15, r * 0.10, P.boyShorts);
  fillRR(x - r * 0.76, shY + r * 0.04, r * 1.52, hipY - shY + r * 0.26, r * 0.22, P.boyShirt);
  // side shading + fold
  ctx.save(); ctx.beginPath(); ctx.rect(x - r * 0.78, shY + r * 0.04, r * 1.56, hipY - shY + r * 0.30); ctx.clip();
  shade(x - r * 0.60, shY + r * 0.9, r * 0.34, r * 1.0, 'rgba(10,22,34,0.30)', 0.7);
  ctx.strokeStyle = 'rgba(255,220,180,0.07)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + r * 0.30, shY + r * 0.5); ctx.quadraticCurveTo(x + r * 0.34, shY + r * 1.4, x + r * 0.26, hipY);
  ctx.stroke();
  ctx.restore();
  // collar
  ctx.beginPath(); ctx.moveTo(x - r * 0.22, shY + r * 0.04); ctx.lineTo(x, shY + r * 0.30); ctx.lineTo(x + r * 0.22, shY + r * 0.04);
  ctx.strokeStyle = P.boyShirtHi; ctx.lineWidth = r * 0.070; ctx.stroke();
  // buttons
  for (let i = 0; i < 3; i++) circle(x + d * r * 0.05, shY + r * 0.48 + i * r * 0.34, r * 0.033, 'rgba(230,230,235,0.5)');
  arm(x - d * r * 0.70, shY + r * 0.30, arms.L[0], arms.L[1], h * 0.15, h * 0.13, d, P.skin, P.skinHi, Math.max(12, r * 0.54), { lit: 1, lo: '#8E543C', relax: true });
  arm(x + d * r * 0.70, shY + r * 0.30, arms.R[0], arms.R[1], h * 0.15, h * 0.13, d, P.skin, P.skinHi, Math.max(12, r * 0.54), { lit: 1, lo: '#8E543C', relax: true });
  sleeve(x - d * r * 0.70, shY + r * 0.30, r, d, arms.L[0], P.boyShirt, P.boyShirtHi);
  sleeve(x + d * r * 0.70, shY + r * 0.30, r, d, arms.R[0], P.boyShirt, P.boyShirtHi);
  head(x + d * r * 0.04, headCY, r, d, { ...o, type: 'boy', lashes: false, neckTo: o.neckTo ?? 1.30 });
}

function boySit(x, y, h, r, d, o) {
  // y = seat surface (cot mattress)
  const hipY = y - r * 0.10;
  const torso = h * 0.30;
  const shY = hipY - torso;
  const headCY = shY - r * 1.14;
  // legs hanging toward the viewer
  for (const s of [-1, 1]) {
    const lx = x + s * r * 0.46;
    limb(lx, hipY + r * 0.08, lx + s * r * 0.06, hipY + r * 1.40, r * 0.44, r * 0.30, P.skin, P.skinHi, '#8E543C', 1);
    // knee crease
    ctx.strokeStyle = 'rgba(90,45,32,0.28)'; ctx.lineWidth = Math.max(1.5, r * 0.035);
    ctx.beginPath(); ctx.moveTo(lx - r * 0.16, hipY + r * 1.02); ctx.quadraticCurveTo(lx, hipY + r * 1.06, lx + r * 0.16, hipY + r * 1.02); ctx.stroke();
    ell(lx + s * r * 0.08, hipY + r * 1.46, r * 0.30, r * 0.13, '#1A1210');
  }
  fillRR(x - r * 0.80, hipY - r * 0.28, r * 1.60, r * 0.52, r * 0.14, P.boyShorts);
  fillRR(x - r * 0.76, shY + r * 0.04, r * 1.52, torso + r * 0.16, r * 0.22, P.boyShirt);
  ctx.save(); ctx.beginPath(); ctx.rect(x - r * 0.78, shY + r * 0.04, r * 1.56, torso + r * 0.10); ctx.clip();
  shade(x - r * 0.56, shY + r * 0.8, r * 0.32, r * 0.9, 'rgba(10,22,34,0.30)', 0.7);
  ctx.restore();
  // collar + buttons
  ctx.beginPath(); ctx.moveTo(x - r * 0.22, shY + r * 0.04); ctx.lineTo(x, shY + r * 0.28); ctx.lineTo(x + r * 0.22, shY + r * 0.04);
  ctx.strokeStyle = P.boyShirtHi; ctx.lineWidth = r * 0.070; ctx.stroke();
  for (let i = 0; i < 2; i++) circle(x + d * r * 0.04, shY + r * 0.44 + i * r * 0.32, r * 0.032, 'rgba(230,230,235,0.5)');
  // arms folded into the lap, hands meeting over the thighs
  const la = d > 0 ? { L: [2, 54], R: [-2, -54] } : { L: [-2, -54], R: [2, 54] };
  arm(x - d * r * 0.68, shY + r * 0.34, la.L[0], la.L[1], h * 0.16, h * 0.105, d, P.skin, P.skinHi, Math.max(12, r * 0.54), { lit: 1, lo: '#8E543C', relax: true });
  arm(x + d * r * 0.68, shY + r * 0.34, la.R[0], la.R[1], h * 0.16, h * 0.105, d, P.skin, P.skinHi, Math.max(12, r * 0.54), { lit: 1, lo: '#8E543C', relax: true });
  sleeve(x - d * r * 0.68, shY + r * 0.34, r, d, la.L[0], P.boyShirt, P.boyShirtHi);
  sleeve(x + d * r * 0.68, shY + r * 0.34, r, d, la.R[0], P.boyShirt, P.boyShirtHi);
  head(x + d * r * 0.04, headCY, r, d, { ...o, type: 'boy', lashes: false, neckTo: o.neckTo ?? 1.30 });
}

function strangerBody(x, y, h, r, d, o, arms, t) {
  const headCY = y - h + r * 1.15;
  const shY = headCY + r * 1.60;
  // long coat, dissolving into fog at the hem
  const cg = ctx.createLinearGradient(x - r * 1.8, 0, x + r * 1.8, 0);
  cg.addColorStop(0, '#11131C'); cg.addColorStop(0.45, '#080A11'); cg.addColorStop(1, '#04050A');
  ctx.beginPath();
  ctx.moveTo(x - r * 1.15, shY);
  ctx.lineTo(x + r * 1.15, shY);
  ctx.quadraticCurveTo(x + r * 1.55, y - h * 0.35, x + r * 1.30, y - r * 0.05);
  ctx.lineTo(x + r * 0.62, y + r * 0.06); ctx.lineTo(x + r * 0.30, y - r * 0.05);
  ctx.lineTo(x, y + r * 0.05); ctx.lineTo(x - r * 0.30, y - r * 0.05);
  ctx.lineTo(x - r * 0.62, y + r * 0.06); ctx.lineTo(x - r * 1.30, y - r * 0.05);
  ctx.quadraticCurveTo(x - r * 1.55, y - h * 0.35, x - r * 1.15, shY);
  ctx.closePath(); ctx.fillStyle = cg; ctx.fill();
  // coat folds
  ctx.strokeStyle = 'rgba(90,120,170,0.10)'; ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * r * 0.5, shY + r * 0.2); ctx.quadraticCurveTo(x + i * r * 0.65, y - h * 0.3, x + i * r * 0.70, y - r * 0.1); ctx.stroke(); }
  // arms
  arm(x - d * r * 1.10, shY + r * 0.12, arms.L[0], arms.L[1], h * 0.18, h * 0.16, d, '#0A0C13', '#3A4A62', Math.max(12, r * 0.52), {});
  arm(x + d * r * 1.10, shY + r * 0.12, arms.R[0], arms.R[1], h * 0.18, h * 0.16, d, '#0A0C13', '#3A4A62', Math.max(12, r * 0.52), {});
  // shoulders
  ctx.beginPath(); ctx.ellipse(x, shY + r * 0.10, r * 1.28, r * 0.42, 0, PI, TAU); ctx.fillStyle = '#0C0E16'; ctx.fill();
  head(x + d * r * 0.03, headCY, r, d, { ...o, type: 'stranger', neckTo: o.neckTo ?? 1.44 });
  // cool rim + warm rim from the hut
  ctx.save(); ctx.globalAlpha = 0.35;
  ctx.strokeStyle = 'rgba(140,175,230,0.7)'; ctx.lineWidth = r * 0.08;
  ctx.beginPath(); ctx.moveTo(x - r * 1.15, shY + r * 0.3); ctx.quadraticCurveTo(x - r * 1.52, y - h * 0.34, x - r * 1.28, y - r * 0.1); ctx.stroke();
  ctx.restore();
  // fog at the hem
  for (let i = 0; i < 5; i++) {
    const fx = x - r * 1.2 + i * r * 0.6, fy = y + Math.sin(t * 0.6 + i) * 6;
    shade(fx, fy, r * 0.55, r * 0.12, 'rgba(150,175,205,0.30)', 0.5);
  }
}

/** full-body silhouette for windows and distant paths */
export function hoodSilhouette(cx, feetY, h, o = {}) {
  const headR = h * 0.068;
  const w = h * 0.142;
  const topY = feetY - h;
  const hoodCY = topY + headR * 1.30;
  const shoulderY = topY + h * 0.165;
  const waistY = topY + h * 0.54;
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  const ink = o.ink || '#04050A';
  ctx.fillStyle = ink;

  // cloak: sloped shoulders, belted waist, flared tattered hem
  ctx.beginPath();
  ctx.moveTo(cx - w * 1.18, feetY);
  ctx.bezierCurveTo(cx - w * 1.26, feetY - h * 0.16, cx - w * 0.98, waistY + h * 0.12, cx - w * 0.94, waistY);
  ctx.bezierCurveTo(cx - w * 0.90, waistY - h * 0.10, cx - w * 1.06, topY + h * 0.29, cx - w * 0.86, shoulderY);
  ctx.quadraticCurveTo(cx - w * 0.52, shoulderY + h * 0.008, cx - headR * 1.00, hoodCY + headR * 0.80);
  // hood: an egg with a soft peak, widest at the cheeks
  ctx.bezierCurveTo(cx - headR * 1.34, hoodCY + headR * 0.05, cx - headR * 1.10, topY + headR * 0.16, cx - headR * 0.12, topY - headR * 0.02);
  ctx.quadraticCurveTo(cx + headR * 0.22, topY - headR * 0.12, cx + headR * 0.30, topY + headR * 0.02);
  ctx.bezierCurveTo(cx + headR * 1.10, topY + headR * 0.16, cx + headR * 1.34, hoodCY + headR * 0.05, cx + headR * 1.00, hoodCY + headR * 0.80);
  ctx.quadraticCurveTo(cx + w * 0.54, shoulderY + h * 0.008, cx + w * 0.88, shoulderY);
  ctx.bezierCurveTo(cx + w * 1.04, topY + h * 0.30, cx + w * 0.92, waistY - h * 0.08, cx + w * 0.95, waistY);
  ctx.bezierCurveTo(cx + w * 0.99, waistY + h * 0.12, cx + w * 1.26, feetY - h * 0.16, cx + w * 1.20, feetY);
  // ragged hem
  ctx.lineTo(cx + w * 0.92, feetY - h * 0.030);
  ctx.lineTo(cx + w * 0.66, feetY - h * 0.004);
  ctx.lineTo(cx + w * 0.40, feetY - h * 0.034);
  ctx.lineTo(cx + w * 0.12, feetY + h * 0.002);
  ctx.lineTo(cx - w * 0.14, feetY - h * 0.038);
  ctx.lineTo(cx - w * 0.40, feetY - h * 0.006);
  ctx.lineTo(cx - w * 0.64, feetY - h * 0.032);
  ctx.lineTo(cx - w * 0.90, feetY - h * 0.004);
  ctx.lineTo(cx - w * 1.18, feetY);
  ctx.closePath();
  ctx.fill();

  // fabric folds: long, broken, only where the cloth turns
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(26,38,60,0.50)';
  ctx.lineWidth = Math.max(1.7, h * 0.0055);
  for (const f of [[-0.72, 0.06, -0.58, -0.02], [-0.20, 0.04, -0.12, 0.03], [0.34, 0.02, 0.44, -0.02], [0.78, 0.04, 0.68, 0.02]]) {
    ctx.beginPath();
    ctx.moveTo(cx + w * f[0], shoulderY + h * 0.10);
    ctx.quadraticCurveTo(cx + w * (f[0] + f[2]), waistY, cx + w * (f[0] + f[1]), feetY - h * 0.06);
    ctx.stroke();
  }
  // sleeve seams suggest arms without breaking the silhouette
  ctx.strokeStyle = 'rgba(22,32,52,0.55)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * w * 0.84, shoulderY + h * 0.02);
    ctx.quadraticCurveTo(cx + s * w * 0.90, waistY - h * 0.05, cx + s * w * 0.80, waistY + h * 0.03);
    ctx.stroke();
  }

  // face void
  ctx.beginPath(); ctx.ellipse(cx, hoodCY + headR * 0.24, headR * 0.50, headR * 0.66, 0, 0, TAU);
  ctx.fillStyle = '#010205'; ctx.fill();

  // eyes
  if (o.eyes) {
    const a = clamp(o.eyes);
    for (const s of [-1, 1]) {
      ell(cx + s * headR * 0.23, hoodCY + headR * 0.05, headR * 0.075, headR * 0.030, `rgba(255,190,96,${0.95 * a})`);
      shade(cx + s * headR * 0.23, hoodCY + headR * 0.05, headR * 0.34, headR * 0.20, 'rgba(255,165,70,0.40)', 0.65 * a);
    }
  }

  // rim light: moon side of the hood, shoulder and robe, fading toward the hem
  if (o.rim) {
    const g = ctx.createLinearGradient(0, topY, 0, feetY - h * 0.08);
    g.addColorStop(0, o.rim); g.addColorStop(0.42, o.rim); g.addColorStop(1, 'rgba(180,205,245,0)');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(1.6, h * 0.0045); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + headR * 0.28, topY + headR * 0.01);
    ctx.bezierCurveTo(cx + headR * 1.10, topY + headR * 0.16, cx + headR * 1.34, hoodCY + headR * 0.05, cx + headR * 1.00, hoodCY + headR * 0.80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + headR * 1.00, hoodCY + headR * 0.78);
    ctx.quadraticCurveTo(cx + w * 0.54, shoulderY + h * 0.008, cx + w * 0.88, shoulderY);
    ctx.bezierCurveTo(cx + w * 1.04, topY + h * 0.30, cx + w * 0.92, waistY - h * 0.08, cx + w * 0.95, waistY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.95, waistY);
    ctx.bezierCurveTo(cx + w * 0.99, waistY + h * 0.12, cx + w * 1.26, feetY - h * 0.16, cx + w * 1.20, feetY);
    ctx.stroke();
  }
  ctx.restore();
}

/** a long arm + splayed hand for the under-door shadow; (x,y) = wrist */
export function shadowHand(x, y, s = 1, rot = 0, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const path = new Path2D();
  // forearm: wide at the door, tapering to the wrist
  path.moveTo(-36, -470);
  path.bezierCurveTo(-32, -360, -22, -220, -26, -110);
  path.lineTo(26, -110);
  path.bezierCurveTo(20, -210, 34, -360, 36, -470);
  path.closePath();
  // palm between wrist and knuckles
  path.moveTo(-38, -106);
  path.bezierCurveTo(-52, -86, -56, -52, -50, -34);
  path.bezierCurveTo(-44, -16, -14, -8, 8, -10);
  path.bezierCurveTo(38, -12, 52, -30, 50, -52);
  path.bezierCurveTo(48, -84, 38, -102, 36, -106);
  path.closePath();

  // five splayed fingers, tapered to rounded tips
  const finger = (x0, y0, cx0, cy0, x1, y1, r0, r1) => {
    const L = [], R = [], N = 10;
    let tipAng = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = 1 - u;
      const px = v * v * x0 + 2 * v * u * cx0 + u * u * x1;
      const py = v * v * y0 + 2 * v * u * cy0 + u * u * y1;
      const tx = 2 * v * (cx0 - x0) + 2 * u * (x1 - cx0);
      const ty = 2 * v * (cy0 - y0) + 2 * u * (y1 - cy0);
      const len = Math.hypot(tx, ty) || 1, nx = -ty / len, ny = tx / len;
      const r = lerp(r0, r1, u);
      L.push([px + nx * r, py + ny * r]); R.push([px - nx * r, py - ny * r]);
      if (i === N) tipAng = Math.atan2(ny, nx);
    }
    path.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i <= N; i++) path.lineTo(L[i][0], L[i][1]);
    path.arc(x1, y1, r1, tipAng, tipAng + PI, true);
    for (let i = N; i >= 0; i--) path.lineTo(R[i][0], R[i][1]);
    path.closePath();
  };
  finger(-38, -34, -52, 10, -58, 92, 16, 11);
  finger(-12, -34, -14, 24, -10, 118, 17, 12);
  finger(14, -34, 28, 22, 36, 104, 16, 11);
  finger(38, -34, 58, 6, 70, 72, 14, 10);
  finger(-44, -58, -78, -44, -102, -6, 18, 13);

  // soft penumbra then a darker core
  ctx.fillStyle = '#03040A';
  ctx.save(); ctx.filter = 'blur(11px)'; ctx.globalAlpha = 0.32 * alpha; ctx.fill(path); ctx.restore();
  ctx.save(); ctx.filter = 'blur(1.2px)'; ctx.globalAlpha = 0.94 * alpha; ctx.fill(path); ctx.restore();
  ctx.restore();
}
