// Horror Cartoon: the COMPONENT ZOO. Semi-realistic 2D cartoon people in a rain-soaked
// village hut, lit by one oil lamp. Flat shading, thick ink lines, gold only for the
// things that matter. Every scene is a pure function of (time, options).
import { ctx, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line } from './lib.js';

export const P = {
  ink: '#080A10',
  night: '#0C111B', night2: '#131A27', night3: '#1B2434',
  wall: '#2A2431', wallHi: '#3A3140', wallLo: '#1E1A24',
  floor: '#241C1A', floorHi: '#33261F', floorLo: '#171110',
  wood: '#4A3126', woodHi: '#6B4A34', woodLo: '#2C1D17',
  lamp: '#FFC46B', lamp2: '#FF9E3D',
  skin: '#C98F6B', skinHi: '#E3B18A', skinLo: '#A9704F',
  hair: '#17121A', hairHi: '#33263A',
  sari: '#8E2F3C', sariHi: '#B24350', sariLo: '#5E1D28',
  blouse: '#3A2430', boyShirt: '#3E5A78', boyShirtHi: '#537396', boyShorts: '#2A3145',
  moon: '#EDE6D2', red: '#C43B4A', gold: '#E8B04B', white: '#F6F1E6',
  green: '#6DB36A', grey: '#7C8496', fog: 'rgba(180,200,220,0.05)',
};
export const FLOOR = 1380;
export const GROUND = 1580;

const rad = (d) => d * Math.PI / 180;
const ink = P.ink;

/* ------------------------------ helpers ------------------------------ */
function fillRR(x, y, w, h, r, c) { rr(x, y, w, h, r); ctx.fillStyle = c; ctx.fill(); }
function strokeRR(x, y, w, h, r, c, lw = 5) { rr(x, y, w, h, r); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); }
function poly(pts, fill, lw = 5) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (lw) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function glow(x, y, r, c = 'rgba(255,180,90,0.16)', a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
export function vignette(a = 0.6) {
  const g = ctx.createRadialGradient(540, 960, 420, 540, 960, 1250);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
let NOISE = null;
function noiseCanvas() {
  if (NOISE) return NOISE;
  const c = document.createElement('canvas'); c.width = 270; c.height = 480;
  const x = c.getContext('2d'); const img = x.createImageData(270, 480);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(rnd(i * 0.37) * 255);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0); NOISE = c; return c;
}
export function grain(t, a = 0.035) {
  const c = noiseCanvas();
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'soft-light';
  const ox = (t * 41) % 270, oy = (t * 57) % 480;
  for (let x = -ox; x < W; x += 270) for (let y = -oy; y < H; y += 480) ctx.drawImage(c, x, y);
  ctx.restore();
}
function rainLines(t, x, y, w, h, n = 40, alpha = 0.3) {
  ctx.save(); ctx.strokeStyle = `rgba(180,205,230,${alpha})`; ctx.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const rx = x + rnd(i * 1.7) * w;
    const speed = 700 + rnd(i + 7) * 600;
    const ry = y + ((rnd(i + 13) * h + t * speed) % h);
    const len = 16 + rnd(i + 21) * 42;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + len); ctx.stroke();
  }
  ctx.restore();
}
function handSilhouette(x, y, s = 1, rot = 0, color = '#170C10') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-34, 86);
  ctx.bezierCurveTo(-50, 50, -54, 10, -56, -10);        // left palm
  ctx.bezierCurveTo(-68, -12, -82, -22, -88, -36);      // thumb
  ctx.bezierCurveTo(-92, -44, -84, -52, -76, -46);
  ctx.bezierCurveTo(-68, -40, -60, -34, -52, -32);
  ctx.bezierCurveTo(-50, -38, -48, -44, -46, -48);      // index base
  ctx.bezierCurveTo(-44, -70, -42, -104, -40, -118);
  ctx.bezierCurveTo(-39, -126, -29, -128, -26, -120);
  ctx.bezierCurveTo(-22, -100, -20, -66, -18, -46);
  ctx.bezierCurveTo(-16, -42, -12, -42, -10, -46);      // gap
  ctx.bezierCurveTo(-8, -74, -6, -124, -4, -142);       // middle
  ctx.bezierCurveTo(-3, -152, 8, -152, 9, -142);
  ctx.bezierCurveTo(11, -114, 12, -70, 14, -46);
  ctx.bezierCurveTo(16, -42, 20, -42, 22, -46);         // gap
  ctx.bezierCurveTo(24, -70, 26, -112, 28, -126);       // ring
  ctx.bezierCurveTo(30, -135, 40, -135, 41, -126);
  ctx.bezierCurveTo(42, -102, 42, -64, 44, -44);
  ctx.bezierCurveTo(46, -40, 50, -40, 52, -44);         // gap
  ctx.bezierCurveTo(54, -60, 56, -84, 58, -94);         // pinky
  ctx.bezierCurveTo(60, -102, 70, -102, 70, -94);
  ctx.bezierCurveTo(70, -74, 66, -44, 64, -26);
  ctx.bezierCurveTo(62, 10, 56, 56, 46, 80);            // right palm
  ctx.bezierCurveTo(42, 90, 38, 86, 34, 86);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}
function handprint(x, y, s = 1, a = 1) {
  ctx.save(); ctx.globalAlpha = a * 0.88;
  handSilhouette(x, y, s, 0, '#170C10');
  ctx.restore();
}

/* ------------------------------ people ------------------------------ */
function facePath(cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.86, cy - r * 0.05);
  ctx.bezierCurveTo(cx - r * 0.90, cy - r * 0.96, cx + r * 0.90, cy - r * 0.96, cx + r * 0.86, cy - r * 0.05);
  ctx.bezierCurveTo(cx + r * 0.84, cy + r * 0.56, cx + r * 0.45, cy + r * 0.99, cx, cy + r * 1.0);
  ctx.bezierCurveTo(cx - r * 0.45, cy + r * 0.99, cx - r * 0.84, cy + r * 0.56, cx - r * 0.86, cy - r * 0.05);
}
function arm(sx, sy, a1, a2, len1, len2, d, col, shade, w, o) {
  const kx = sx + Math.sin(rad(a1)) * len1 * d;
  const ky = sy + Math.cos(rad(a1)) * len1;
  const hx = kx + Math.sin(rad(a1 + a2)) * len2 * d;
  const hy = ky + Math.cos(rad(a1 + a2)) * len2;
  line([[sx, sy], [kx, ky]], ink, w + 8);
  line([[sx, sy], [kx, ky]], col, w);
  line([[kx, ky], [hx, hy]], ink, w + 8);
  line([[kx, ky], [hx, hy]], col, w);
  circle(hx, hy, w * 0.66, ink); circle(hx, hy, w * 0.52, shade);
  ell(hx - d * w * 0.42, hy + w * 0.10, w * 0.20, w * 0.34, shade, -0.5 * d);
  return [hx, hy];
}
function faceFeatures(cx, cy, r, d, o) {
  const mood = o.mood || 'calm';
  const look = o.look || [d * 0.25, 0];
  const blink = o.blink || 0;
  const mouth = o.mouth || 0;
  const open = mood === 'scared' ? 1.35 : mood === 'sleepy' ? 0.42 : 1;
  const eyeY = cy - r * 0.06, ex = r * 0.33;
  // brows
  for (const s of [-1, 1]) {
    const bx = cx + s * ex, by = eyeY - r * 0.29;
    ctx.beginPath();
    if (mood === 'worried' || mood === 'scared' || mood === 'sad') {
      ctx.moveTo(bx - s * r * 0.19, by + r * 0.03);
      ctx.quadraticCurveTo(bx, by - r * 0.11, bx + s * r * 0.19, by - r * 0.02);
    } else if (mood === 'stern') {
      ctx.moveTo(bx - s * r * 0.19, by - r * 0.03);
      ctx.quadraticCurveTo(bx, by + r * 0.03, bx + s * r * 0.19, by + r * 0.08);
    } else {
      ctx.moveTo(bx - s * r * 0.19, by);
      ctx.quadraticCurveTo(bx, by - r * 0.08, bx + s * r * 0.19, by);
    }
    ctx.strokeStyle = P.hair; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round'; ctx.stroke();
  }
  // eyes
  for (const s of [-1, 1]) {
    const exx = cx + s * ex, eyy = eyeY;
    const op = Math.max(0.05, open * (1 - blink * 0.95));
    ell(exx, eyy, r * 0.19, r * 0.115 * op, '#F7F1E6');
    if (blink < 0.6 && op > 0.12) {
      const ix = exx + look[0] * r * 0.05, iy = eyy + look[1] * r * 0.04;
      circle(ix, iy, r * 0.083, '#6B4428');
      circle(ix, iy, r * 0.043, '#120E0C');
      circle(ix - r * 0.02, iy - r * 0.02, r * 0.017, 'rgba(255,255,255,0.9)');
    }
    ctx.beginPath(); ctx.ellipse(exx, eyy - r * 0.015, r * 0.20, r * 0.12 * op, 0, Math.PI, TAU);
    ctx.strokeStyle = P.hair; ctx.lineWidth = r * 0.033; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(exx, eyy + r * 0.02, r * 0.17, r * 0.075 * op, 0, 0, Math.PI);
    ctx.strokeStyle = 'rgba(120,70,55,0.45)'; ctx.lineWidth = r * 0.018; ctx.stroke();
  }
  // nose
  ctx.beginPath(); ctx.moveTo(cx - d * r * 0.035, eyeY + r * 0.10);
  ctx.quadraticCurveTo(cx - d * r * 0.075, eyeY + r * 0.35, cx + d * r * 0.045, eyeY + r * 0.37);
  ctx.strokeStyle = P.skinLo; ctx.lineWidth = r * 0.038; ctx.lineCap = 'round'; ctx.stroke();
  // mouth
  const my = cy + r * 0.52;
  if (mouth > 0.05) {
    ctx.beginPath(); ctx.ellipse(cx, my, r * 0.13, r * 0.03 + mouth * r * 0.10, 0, 0, TAU);
    ctx.fillStyle = '#4A1E22'; ctx.fill();
  } else if (mood === 'scared') {
    ctx.beginPath(); ctx.ellipse(cx, my, r * 0.105, r * 0.10, 0, 0, TAU);
    ctx.fillStyle = '#3A161A'; ctx.fill();
  } else {
    ctx.beginPath();
    if (mood === 'sad' || mood === 'worried') {
      ctx.moveTo(cx - r * 0.14, my + r * 0.02);
      ctx.quadraticCurveTo(cx, my - r * 0.06, cx + r * 0.14, my + r * 0.02);
    } else if (mood === 'stern') {
      ctx.moveTo(cx - r * 0.14, my); ctx.lineTo(cx + r * 0.14, my);
    } else {
      ctx.moveTo(cx - r * 0.13, my - r * 0.01);
      ctx.quadraticCurveTo(cx, my + r * 0.05, cx + r * 0.13, my - r * 0.01);
    }
    ctx.strokeStyle = '#7A3A3A'; ctx.lineWidth = r * 0.042; ctx.lineCap = 'round'; ctx.stroke();
  }
}
function head(cx, cy, r, d, o = {}) {
  const type = o.type || 'mother';
  // neck (tapered)
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.30, cy + r * 0.80);
  ctx.lineTo(cx + r * 0.30, cy + r * 0.80);
  ctx.lineTo(cx + r * 0.46, cy + r * 1.62);
  ctx.lineTo(cx - r * 0.46, cy + r * 1.62);
  ctx.closePath();
  ctx.fillStyle = P.skinLo; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, r * 0.03); ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.22; ell(cx, cy + r * 0.94, r * 0.28, r * 0.11, '#3A1E1E'); ctx.restore();
  // ears
  if (type !== 'stranger') for (const s of [-1, 1]) {
    ell(cx + s * r * 0.88, cy + r * 0.06, r * 0.16, r * 0.24, P.skin);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, r * 0.032); ctx.stroke();
  }
  // hair / hood behind
  if (type === 'mother') {
    circle(cx - d * r * 0.70, cy - r * 0.62, r * 0.38, P.hair);
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.18, r * 1.02, r * 1.0, 0, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fillStyle = P.hair; ctx.fill();
  } else if (type === 'boy') {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.22, r * 1.04, r * 0.98, 0, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fillStyle = P.hair; ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.05, r * 1.38, r * 1.42, 0, 0, TAU);
    ctx.fillStyle = '#0E0B12'; ctx.fill();
  }
  // face
  facePath(cx, cy, r);
  if (type === 'stranger') {
    ctx.fillStyle = '#221A24'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = r * 0.05; ctx.stroke();
  } else {
    const fg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    fg.addColorStop(0, P.skinHi); fg.addColorStop(0.55, P.skin); fg.addColorStop(1, P.skinLo);
    ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(3, r * 0.05); ctx.stroke();
  }
  // hair front
  if (type === 'mother') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.90, cy - r * 0.18);
    ctx.bezierCurveTo(cx - r * 0.92, cy - r * 0.98, cx + r * 0.92, cy - r * 0.98, cx + r * 0.90, cy - r * 0.18);
    ctx.bezierCurveTo(cx + r * 0.55, cy - r * 0.50, cx + r * 0.20, cy - r * 0.58, cx, cy - r * 0.50);
    ctx.bezierCurveTo(cx - r * 0.20, cy - r * 0.58, cx - r * 0.55, cy - r * 0.50, cx - r * 0.90, cy - r * 0.18);
    ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill();
    ell(cx - d * r * 0.82, cy - r * 0.04, r * 0.12, r * 0.37, P.hair);
    ell(cx + d * r * 0.82, cy - r * 0.04, r * 0.12, r * 0.37, P.hair);
  } else if (type === 'boy') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.95, cy - r * 0.20);
    ctx.lineTo(cx - r * 0.80, cy - r * 0.70);
    ctx.lineTo(cx - r * 0.55, cy - r * 0.50);
    ctx.lineTo(cx - r * 0.35, cy - r * 0.82);
    ctx.lineTo(cx - r * 0.05, cy - r * 0.55);
    ctx.lineTo(cx + r * 0.25, cy - r * 0.85);
    ctx.lineTo(cx + r * 0.50, cy - r * 0.52);
    ctx.lineTo(cx + r * 0.78, cy - r * 0.72);
    ctx.lineTo(cx + r * 0.95, cy - r * 0.20);
    ctx.bezierCurveTo(cx + r * 0.50, cy - r * 0.50, cx - r * 0.50, cy - r * 0.50, cx - r * 0.95, cy - r * 0.20);
    ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.02, r * 1.18, r * 1.20, 0, Math.PI * 0.92, Math.PI * 2.08);
    ctx.strokeStyle = '#0E0B12'; ctx.lineWidth = r * 0.36; ctx.stroke();
  }
  // features
  if (type === 'stranger') {
    for (const s of [-1, 1]) {
      ell(cx + s * r * 0.30, cy - r * 0.05, r * 0.14, r * 0.06, 'rgba(255,196,107,0.92)');
      circle(cx + s * r * 0.30, cy - r * 0.05, r * 0.025, '#FFF3C4');
    }
    ctx.beginPath(); ctx.moveTo(cx - r * 0.12, cy + r * 0.52); ctx.lineTo(cx + r * 0.12, cy + r * 0.52);
    ctx.strokeStyle = '#0E0B12'; ctx.lineWidth = r * 0.05; ctx.stroke();
  } else {
    faceFeatures(cx, cy, r, d, o);
    if (type === 'mother') {
      circle(cx, cy - r * 0.52, r * 0.045, P.red);
      circle(cx - r * 0.92, cy + r * 0.36, r * 0.058, P.gold);
      circle(cx + r * 0.92, cy + r * 0.36, r * 0.058, P.gold);
    }
  }
}

/**
 * A semi-realistic cartoon person standing on (x, y). o = { type: 'mother' | 'boy' | 'stranger',
 * h, dir, mood, look, mouth (0..1 speaking), blink (0..1), arms: {L:[a1,a2], R:[a1,a2]},
 * lean, hold: (x,y) => prop at the front hand }
 */
export function person(o = {}) {
  const h = o.h || 820, d = o.dir || 1, x = o.x || 540, y = o.y || GROUND;
  const type = o.type || 'mother';
  const r = h * (type === 'boy' ? 0.085 : 0.071);
  const headCY = y - h + r * 1.08;
  const shY = headCY + r * 1.58;
  const waistY = y - h * 0.50;
  const hipY = y - h * 0.455;
  const armW = Math.max(14, r * 0.52);
  const sway = Math.sin((o.t || 0) * 1.25) * 3;
  const arms = o.arms || { L: [-10 + sway, 18], R: [12 - sway, 22] };
  // contact shadow, so nobody floats above the floor
  const sg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.0);
  sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.fillStyle = sg;
  ctx.beginPath(); ctx.ellipse(x, y - 4, r * 1.9, r * 0.42, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.save();
  if (o.lean) { ctx.translate(x, y); ctx.rotate(rad((o.lean || 0) * d)); ctx.translate(-x, -y); }
  if (type === 'mother') {
    // sari skirt
    ctx.beginPath();
    ctx.moveTo(x - r * 1.15, waistY); ctx.lineTo(x + r * 1.15, waistY);
    ctx.quadraticCurveTo(x + r * 1.70, y - h * 0.22, x + r * 1.58, y);
    ctx.lineTo(x - r * 1.58, y);
    ctx.quadraticCurveTo(x - r * 1.70, y - h * 0.22, x - r * 1.15, waistY);
    ctx.closePath(); ctx.fillStyle = P.sari; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = P.sariLo; ctx.lineWidth = 4;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(x + k * r * 0.60, waistY + 10);
      ctx.quadraticCurveTo(x + k * r * 0.95, y - h * 0.2, x + k * r * 1.12, y - 8); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - r * 1.58, y - 14); ctx.quadraticCurveTo(x, y - 6, x + r * 1.58, y - 14);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 9; ctx.stroke();
    // blouse
    ctx.beginPath();
    ctx.moveTo(x - r * 1.42, shY); ctx.lineTo(x + r * 1.42, shY);
    ctx.lineTo(x + r * 1.15, waistY); ctx.lineTo(x - r * 1.15, waistY);
    ctx.closePath(); ctx.fillStyle = P.blouse; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke();
    // pallu
    ctx.beginPath();
    ctx.moveTo(x + d * r * 0.65, shY - r * 0.12); ctx.lineTo(x + d * r * 1.45, shY + r * 0.22);
    ctx.lineTo(x - d * r * 0.80, waistY + r * 0.28); ctx.lineTo(x - d * r * 1.15, waistY - r * 0.05);
    ctx.closePath(); ctx.fillStyle = P.sariHi; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + d * r * 0.65, shY - r * 0.12); ctx.lineTo(x - d * r * 1.15, waistY - r * 0.05);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 6; ctx.stroke();
    // sleeve caps + arms
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + s * d * r * 1.30, shY + r * 0.10, r * 0.42, r * 0.30, s * 0.2, 0, TAU);
      ctx.fillStyle = P.blouse; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
    }
    arm(x - d * r * 1.22, shY + r * 0.12, arms.L[0], arms.L[1], h * 0.17, h * 0.15, d, P.skin, P.skinLo, armW, o);
    const hand = arm(x + d * r * 1.22, shY + r * 0.12, arms.R[0], arms.R[1], h * 0.17, h * 0.15, d, P.skin, P.skinLo, armW, o);
    head(x + d * r * 0.06, headCY, r, d, { ...o, type });
    if (o.hold) o.hold(hand[0], hand[1]);
  } else if (type === 'boy') {
    // legs
    for (const s of [-1, 1]) {
      const lx = x + s * r * 0.48;
      line([[lx, hipY], [lx + s * r * 0.10, y - h * 0.045]], ink, armW + 8);
      line([[lx, hipY], [lx + s * r * 0.10, y - h * 0.045]], P.skin, armW);
      ell(lx + s * r * 0.16, y - h * 0.025, r * 0.28, r * 0.12, '#1A1418');
    }
    fillRR(x - r * 0.92, hipY - r * 0.25, r * 1.84, h * 0.15, r * 0.12, P.boyShorts);
    fillRR(x - r * 0.82, shY, r * 1.64, waistY - shY + r * 0.3, r * 0.22, P.boyShirt);
    ctx.beginPath(); ctx.moveTo(x - r * 0.22, shY); ctx.lineTo(x, shY + r * 0.32); ctx.lineTo(x + r * 0.22, shY);
    ctx.strokeStyle = P.boyShirtHi; ctx.lineWidth = r * 0.08; ctx.stroke();
    arm(x - d * r * 0.82, shY + r * 0.12, arms.L[0], arms.L[1], h * 0.16, h * 0.14, d, P.skin, P.skinLo, armW, o);
    const hand = arm(x + d * r * 0.82, shY + r * 0.12, arms.R[0], arms.R[1], h * 0.16, h * 0.14, d, P.skin, P.skinLo, armW, o);
    head(x + d * r * 0.04, headCY, r, d, { ...o, type });
    if (o.hold) o.hold(hand[0], hand[1]);
  } else {
    ctx.beginPath();
    ctx.moveTo(x - r * 1.25, shY); ctx.lineTo(x + r * 1.25, shY);
    ctx.quadraticCurveTo(x + r * 1.55, y - h * 0.2, x + r * 1.35, y);
    ctx.lineTo(x - r * 1.35, y);
    ctx.quadraticCurveTo(x - r * 1.55, y - h * 0.2, x - r * 1.25, shY);
    ctx.closePath(); ctx.fillStyle = '#141019'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#241C2A'; ctx.lineWidth = 4;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.6, shY + 20); ctx.lineTo(x + k * r * 0.8, y - 10); ctx.stroke(); }
    arm(x - d * r * 1.1, shY + r * 0.12, arms.L[0], arms.L[1], h * 0.18, h * 0.16, d, '#141019', '#141019', armW, o);
    const hand = arm(x + d * r * 1.1, shY + r * 0.12, arms.R[0], arms.R[1], h * 0.18, h * 0.16, d, '#141019', '#141019', armW, o);
    head(x + d * r * 0.04, headCY, r, d, { ...o, type });
    if (o.hold) o.hold(hand[0], hand[1]);
  }
  ctx.restore();
}
/** a huge close-up head; used for the fear beat */
export function bigHead(x, y, r, o = {}) { head(x, y, r, o.dir || 1, o); }

/* ------------------------------ props ------------------------------ */
export function windowPane(x, y, w, h, o = {}) {
  const t = o.t || 0, night = o.night !== false;
  fillRR(x - 22, y - 22, w + 44, h + 44, 12, '#1A1218');
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (night) { g.addColorStop(0, '#0A1020'); g.addColorStop(1, '#1A2438'); }
  else { g.addColorStop(0, '#8FA6C0'); g.addColorStop(1, '#D8C9A8'); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (night) {
    circle(x + w * 0.72, y + h * 0.22, 40, P.moon);
    glow(x + w * 0.72, y + h * 0.22, 130, 'rgba(230,235,255,0.12)', 1);
    for (let i = 0; i < 10; i++) circle(x + rnd(i + 2) * w, y + rnd(i + 9) * h * 0.55, 2.5, 'rgba(240,235,215,0.8)');
  } else {
    ell(x + w * 0.3, y + h * 0.25, 62, 22, 'rgba(255,255,255,0.75)');
    ell(x + w * 0.4, y + h * 0.21, 42, 24, 'rgba(255,255,255,0.75)');
  }
  // distant hills / trees
  ctx.fillStyle = night ? '#0A0F18' : '#6A7A6A';
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.72);
  ctx.lineTo(x + w * 0.18, y + h * 0.58); ctx.lineTo(x + w * 0.34, y + h * 0.70);
  ctx.lineTo(x + w * 0.52, y + h * 0.54); ctx.lineTo(x + w * 0.70, y + h * 0.68);
  ctx.lineTo(x + w, y + h * 0.60); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  if (o.rain) rainLines(t, x, y, w, h, 42, 0.26);
  if (o.silhouette) {
    ctx.save(); ctx.globalAlpha = 0.85 * o.silhouette; ctx.fillStyle = '#05060A';
    ell(x + w * 0.5, y + h * 0.86, w * 0.24, h * 0.22, '#05060A');
    circle(x + w * 0.5, y + h * 0.66, w * 0.13, '#05060A');
    ctx.restore();
  }
  // mullions
  ctx.fillStyle = '#241A20';
  ctx.fillRect(x + w / 2 - 8, y, 16, h); ctx.fillRect(x, y + h / 2 - 8, w, 16);
  ctx.strokeStyle = '#0E0A10'; ctx.lineWidth = 10; ctx.strokeRect(x, y, w, h);
  // curtains
  ctx.fillStyle = '#3A1E24';
  ctx.beginPath(); ctx.moveTo(x - 26, y - 20); ctx.lineTo(x + 34, y - 20); ctx.lineTo(x + 8, y + h + 20); ctx.lineTo(x - 34, y + h + 20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w + 26, y - 20); ctx.lineTo(x + w - 34, y - 20); ctx.lineTo(x + w - 8, y + h + 20); ctx.lineTo(x + w + 34, y + h + 20); ctx.closePath(); ctx.fill();
  if (o.lightning) { ctx.fillStyle = `rgba(220,235,255,${o.lightning})`; ctx.fillRect(x, y, w, h); }
}
export function door(x, y, w, h, o = {}) {
  const night = o.night !== false;
  fillRR(x - 28, y - 28, w + 56, h + 56, 10, '#1A1218');
  fillRR(x, y, w, h, [10, 10, 0, 0], night ? '#3A261E' : '#6B4A34');
  ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 4, y); ctx.lineTo(x + i * w / 4, y + h); ctx.stroke(); }
  strokeRR(x + w * 0.12, y + h * 0.08, w * 0.76, h * 0.36, 8, 'rgba(0,0,0,0.35)', 4);
  strokeRR(x + w * 0.12, y + h * 0.52, w * 0.76, h * 0.36, 8, 'rgba(0,0,0,0.35)', 4);
  circle(x + w * 0.82, y + h * 0.5, 12, '#C9A24A');
  if (o.shadow) {
    ctx.save(); ctx.globalAlpha = 0.72 * o.shadow; ctx.fillStyle = '#05060A';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5 + Math.sin((o.t || 0) * 1.4) * w * 0.14, y + h + 8, w * 0.40, 18, 0, 0, TAU);
    ctx.fill(); ctx.restore();
  }
  if (o.handprint) handprint(x + w * 0.56, y + h * 0.42, o.handprintScale || 0.8, o.handprint);
  if (o.open) {
    ctx.save(); ctx.globalAlpha = o.open; ctx.fillStyle = '#FFE3A3';
    ctx.beginPath(); ctx.moveTo(x + w * 0.55, y + 20); ctx.lineTo(x + w, y + 20); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w * 0.55, y + h); ctx.closePath();
    ctx.fill(); ctx.restore();
  }
}
export function cot(x, y, w, h, dawn) {
  ctx.fillStyle = '#2E1D17';
  ctx.fillRect(x + 24, y + h - 30, 18, 110); ctx.fillRect(x + w - 42, y + h - 30, 18, 110);
  fillRR(x, y + h * 0.42, w, 40, 8, '#4A3126');
  fillRR(x + 10, y + h * 0.24, w - 20, h * 0.22, 12, dawn ? '#8A7A68' : '#5A4A44');
  fillRR(x + 10, y + h * 0.34, w - 20, h * 0.20, 12, dawn ? '#7A4A44' : '#4A2A30');
  ell(x + 78, y + h * 0.26, 62, 24, dawn ? '#D8C9B8' : '#8A7A78');
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 60 + i * 80, y + h * 0.4); ctx.lineTo(x + 50 + i * 80, y + h * 0.54); ctx.stroke(); }
}
export function table(x, y, w, h) {
  ctx.fillStyle = '#2E1D17';
  ctx.fillRect(x + w * 0.12, y, 16, h); ctx.fillRect(x + w * 0.82, y, 16, h);
  fillRR(x, y - 22, w, 26, 6, '#4A3126');
  fillRR(x + w * 0.06, y + 4, w * 0.88, 12, 4, '#2C1D17');
}
export function lamp(x, y, on = true, t = 0, boost = 0) {
  ell(x, y, 42, 14, '#8A6A2A');
  fillRR(x - 16, y - 62, 32, 62, 8, '#C9A24A');
  ctx.beginPath(); ctx.ellipse(x, y - 104, 34, 56, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,200,120,0.16)'; ctx.fill();
  ctx.strokeStyle = '#8A6A2A'; ctx.lineWidth = 3; ctx.stroke();
  if (on) {
    const f = (0.82 + 0.18 * Math.sin(t * 9.3) + 0.08 * Math.sin(t * 17.1)) * (1 + 0.22 * boost);
    ell(x, y - 108, 10 * f, 23 * f, '#FFD98A');
    ell(x, y - 111, 5 * f, 12 * f, '#FFF3C4');
    glow(x, y - 100, 190 + 140 * boost, `rgba(255,180,90,${0.22 + 0.16 * boost})`, 1);
  }
}
export function pot(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -40, 34, 46, 0, 0, TAU); ctx.fillStyle = '#5A3A2A'; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
  fillRR(-22, -96, 44, 20, 6, '#3A261E');
  ctx.restore();
}
function tree(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#0A0E14'; ctx.lineWidth = 18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -240); ctx.stroke();
  ctx.lineWidth = 10;
  for (const [a, b] of [[-80, -180], [80, -170], [-50, -260], [55, -250]]) {
    ctx.beginPath(); ctx.moveTo(0, -190); ctx.lineTo(a, b); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) ell(-70 + rnd(i) * 150, -230 - rnd(i + 4) * 100, 50 + rnd(i + 8) * 40, 34 + rnd(i + 12) * 26, '#0A0E14');
  ctx.restore();
}
function hut(x, y, w, h, o = {}) {
  const t = o.t || 0;
  // body
  fillRR(x, y, w, h, 10, '#3A2A24');
  ctx.strokeStyle = '#1A1218'; ctx.lineWidth = 6; ctx.stroke();
  // thatch roof
  ctx.beginPath(); ctx.moveTo(x - 60, y + 10); ctx.lineTo(x + w * 0.5, y - 150); ctx.lineTo(x + w + 60, y + 10);
  ctx.lineTo(x + w + 30, y + 50); ctx.lineTo(x + w * 0.5, y - 90); ctx.lineTo(x - 30, y + 50); ctx.closePath();
  ctx.fillStyle = '#4A3620'; ctx.fill(); ctx.strokeStyle = '#1A1218'; ctx.lineWidth = 6; ctx.stroke();
  // roof texture
  ctx.strokeStyle = '#5E4628'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x - 30 + i * (w + 60) / 7, y + 20); ctx.lineTo(x + w * 0.5, y - 120 + i * 8); ctx.stroke(); }
  // door
  fillRR(x + w * 0.42, y + h * 0.42, w * 0.2, h * 0.58, [8, 8, 0, 0], '#1A1218');
  // window glow
  if (o.lit) {
    fillRR(x + w * 0.14, y + h * 0.30, w * 0.18, h * 0.22, 6, '#FFC46B');
    glow(x + w * 0.23, y + h * 0.41, 150, 'rgba(255,180,90,0.20)', 1);
  }
  // chimney smoke
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#9AA3B8';
  for (let i = 0; i < 5; i++) {
    const sy = y - 170 - i * 46, sx = x + w * 0.72 + Math.sin(t * 0.7 + i) * 22;
    ell(sx, sy, 22 + i * 6, 14 + i * 4, '#9AA3B8');
  }
  ctx.restore();
}

/* ------------------------------ scenes ------------------------------ */
/** the hut interior: window, door, cot, lamp, mother and boy */
export function room(o = {}) {
  const t = o.t || 0, dawn = !!o.dawn;
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
  if (dawn) { g.addColorStop(0, '#46506A'); g.addColorStop(1, '#6E6A6E'); }
  else { g.addColorStop(0, '#15111C'); g.addColorStop(1, '#2A2431'); }
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, FLOOR + 300);
  // plaster patches
  ctx.save(); ctx.globalAlpha = 0.028;
  for (let i = 0; i < 18; i++) ell(rnd(i) * W, rnd(i + 50) * FLOOR, 60 + rnd(i + 100) * 130, 30 + rnd(i + 150) * 80, i % 2 ? '#000' : '#fff');
  ctx.restore();
  // cracks
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const sx = 70 + i * 210, sy = 110 + rnd(i) * 190;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 26, sy + 68); ctx.lineTo(sx + 8, sy + 136); ctx.stroke();
  }
  // beams
  ctx.fillStyle = '#120E14'; ctx.fillRect(-300, 54, W + 600, 44); ctx.fillRect(-300, 224, W + 600, 24);
  // window + door
  windowPane(70, 330, 330, 420, { night: !dawn, t, rain: o.rain !== false, lightning: o.lightning, silhouette: o.windowFigure });
  door(770, 500, 280, 880, { t, open: o.doorOpen || 0, handprint: o.handprint, night: !dawn });
  // floor
  ctx.fillStyle = dawn ? '#5A4636' : '#241C1A'; ctx.fillRect(-300, FLOOR, W + 600, H - FLOOR + 300);
  ctx.strokeStyle = dawn ? '#6E5440' : '#33261F'; ctx.lineWidth = 3;
  for (let y = FLOOR + 50; y < H + 200; y += 70) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  ell(540, 1490, 310, 78, dawn ? '#7A4A44' : '#3A2026');
  // cot, table, lamp, pots
  cot(80, 1070, 400, 300, dawn);
  table(620, 1240, 250, 140);
  lamp(745, 1240, o.lampOn !== false, t, o.lampBoost || 0);
  pot(960, 1330, 0.8); pot(1020, 1330, 0.6);
  // characters: boy first, so the mother's hand can rest on his shoulder
  if (o.boy) {
    person({ type: 'boy', x: o.boyX ?? 330, y: o.boyY ?? 1500, h: o.boyH ?? 600, dir: 1, t,
      mood: o.boyMood || 'scared', look: [0.6, -0.15], blink: o.boyBlink ?? o.blink, mouth: o.boyMouth,
      arms: o.boyArms || { L: [-6, 10], R: [6, 14] } });
  }
  if (o.mother !== false) {
    person({ type: 'mother', x: o.motherX ?? 560, y: GROUND, h: 900, dir: o.motherDir ?? -1, t,
      mood: o.motherMood || 'worried', look: o.motherLook, mouth: o.mouth, blink: o.blink,
      arms: o.motherArms || (o.boy ? { L: [-12, 18], R: [34, 26] } : undefined) });
  }
  if (o.lampOn !== false) glow(745, 1130, 560, 'rgba(255,180,90,0.22)', 0.9);
  if (o.cold) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.38 * o.cold; ctx.fillStyle = '#7A96C8';
    ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
  }
  if (dawn) {
    ctx.save(); ctx.globalAlpha = 0.20; ctx.beginPath();
    ctx.moveTo(80, 330); ctx.lineTo(400, 330); ctx.lineTo(700, FLOOR); ctx.lineTo(180, FLOOR);
    ctx.closePath(); ctx.fillStyle = '#FFE3A3'; ctx.fill(); ctx.restore();
    // dust motes
    for (let i = 0; i < 22; i++) circle(120 + rnd(i) * 620, 400 + rnd(i + 8) * 800, 2.2, 'rgba(255,240,200,0.45)');
  }
  vignette(dawn ? 0.32 : 0.60);
}

/** close-up of the wooden door: warm light in the gap, a shadow spilling in, a handprint on the wood */
export function doorClose(o = {}) {
  const t = o.t || 0;
  // --- wall ---
  const g = ctx.createLinearGradient(0, 0, 0, 1460);
  g.addColorStop(0, '#100D15'); g.addColorStop(0.55, '#2A2230'); g.addColorStop(1, '#171219');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1460);
  ctx.save(); ctx.globalAlpha = 0.035;
  for (let i = 0; i < 14; i++) ell(rnd(i) * W, rnd(i + 20) * 1200, 60 + rnd(i + 40) * 120, 30 + rnd(i + 60) * 70, i % 2 ? '#000' : '#fff');
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const sx = 26 + i * 60, sy = 250 + i * 190;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 22, sy + 80); ctx.lineTo(sx + 4, sy + 150); ctx.stroke();
  }
  glow(-40, 1250, 780, 'rgba(255,170,80,0.20)', 1);
  glow(1120, 1300, 520, 'rgba(90,120,190,0.10)', 1);

  // --- floor ---
  const fg = ctx.createLinearGradient(0, 1450, 0, H);
  fg.addColorStop(0, '#1C1518'); fg.addColorStop(1, '#2E221C');
  ctx.fillStyle = fg; ctx.fillRect(0, 1450, W, H - 1450);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const y = 1480 + i * 70; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.30)';
  for (let i = 0; i < 6; i++) { const x = 60 + i * 200; ctx.beginPath(); ctx.moveTo(x, 1450); ctx.lineTo(x - 30, H); ctx.stroke(); }

  // --- door frame + slab ---
  fillRR(96, 84, 888, 1370, 10, '#150E13');
  fillRR(140, 128, 800, 1312, 8, '#4A3126');
  ctx.save(); ctx.beginPath(); ctx.rect(140, 128, 800, 1312); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(140 + i * 133, 128); ctx.lineTo(140 + i * 133, 1440); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,190,120,0.08)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(146 + i * 133, 128); ctx.lineTo(146 + i * 133, 1440); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 30; i++) {
    const x = 150 + rnd(i + 3) * 780, y = 140 + rnd(i + 7) * 1280;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y + 40, x - 2, y + 80); ctx.stroke();
  }
  ctx.restore();
  strokeRR(190, 190, 700, 480, 10, 'rgba(0,0,0,0.45)', 5);
  strokeRR(190, 730, 700, 500, 10, 'rgba(0,0,0,0.45)', 5);
  ctx.strokeStyle = 'rgba(255,200,140,0.10)'; ctx.lineWidth = 2;
  ctx.strokeRect(196, 196, 688, 468); ctx.strokeRect(196, 736, 688, 488);
  fillRR(806, 748, 28, 56, 8, '#A9842F');
  circle(820, 748, 17, '#C9A24A'); circle(820, 748, 7, '#8A6A2A');
  const dg = ctx.createLinearGradient(0, 1100, 0, 1440);
  dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = dg; ctx.fillRect(140, 1100, 800, 340);

  // --- gap under the door ---
  ctx.fillStyle = '#05060A'; ctx.fillRect(140, 1440, 800, 20);
  if (o.gapLight) {
    ctx.save(); ctx.globalAlpha = o.gapLight; ctx.fillStyle = '#FFC46B';
    ctx.fillRect(140, 1440, 800, 20); ctx.restore();
  }

  // --- shadow spilling out of the gap ---
  if (o.shadow) {
    ctx.save(); ctx.globalAlpha = 0.32 * o.shadow;
    ctx.shadowColor = 'rgba(5,6,10,0.8)'; ctx.shadowBlur = 38;
    ctx.fillStyle = '#05060A';
    ctx.beginPath();
    ctx.moveTo(500, 1452); ctx.lineTo(700, 1452);
    ctx.quadraticCurveTo(760, 1700, 820, 1920);
    ctx.lineTo(240, 1920);
    ctx.quadraticCurveTo(320, 1690, 500, 1452);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  if (o.handprint) handprint(690, 640, 1.2, o.handprint);

  vignette(0.55);
}

/** window close-up: rain, lightning, a silhouette outside */
export function windowClose(o = {}) {
  const t = o.t || 0;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0A0E18'); g.addColorStop(1, '#1A1620');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  windowPane(90, 260, 900, 980, { night: true, t, rain: true, silhouette: o.silhouette, lightning: o.lightning });
  // sill
  fillRR(60, 1240, 960, 40, 8, '#2C1D17');
  // curtain movement
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#3A1E24';
  const sway = Math.sin(t * 1.2) * 18;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(110 + sway, 0); ctx.lineTo(60, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1080, 0); ctx.lineTo(970 - sway, 0); ctx.lineTo(1020, 1920); ctx.lineTo(1080, 1920); ctx.closePath(); ctx.fill();
  ctx.restore();
  vignette(0.6);
}

/** a dark corridor with a figure at the end */
export function hallway(o = {}) {
  const t = o.t || 0;
  // walls
  ctx.fillStyle = '#14101A'; ctx.fillRect(0, 0, W, H);
  const vx = 540, vy = 900;
  // floor
  poly([[0, H], [W, H], [700, 1010], [380, 1010]], '#241C1A', 0);
  // ceiling
  poly([[0, 0], [W, 0], [700, 900], [380, 900]], '#0E0B12', 0);
  // side walls
  poly([[0, 0], [380, 900], [380, 1010], [0, H]], '#1E1824', 0);
  poly([[W, 0], [700, 900], [700, 1010], [W, H]], '#1A141F', 0);
  // back wall
  poly([[380, 900], [700, 900], [700, 1010], [380, 1010]], '#2A2028', 0);
  // floorboards converging
  ctx.strokeStyle = '#33261F'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(0 + i * 180, H); ctx.lineTo(vx + (i - 3) * 40, 1010); ctx.stroke();
  }
  // doors on the side walls
  const sideDoor = (x0, x1, y0, y1) => { poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], '#0E0B12', 4); };
  sideDoor(40, 150, 520, 1120); sideDoor(170, 260, 660, 1050);
  sideDoor(930, 1040, 520, 1120); sideDoor(820, 910, 660, 1050);
  // lamp at the end
  const lx = 540, ly = 860;
  glow(lx, ly, 260, 'rgba(255,180,90,0.20)', 1);
  ell(lx, ly, 16, 10, '#FFC46B');
  // figure at the end
  if (o.figure) {
    const a = o.figure;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#05060A';
    ell(540, 930, 54, 110, '#05060A'); circle(540, 800, 38, '#05060A');
    ctx.restore();
  }
  // foreground vignette
  vignette(0.72);
}

/** an exterior village at night, rain, a lit hut, a figure on the path */
export function village(o = {}) {
  const t = o.t || 0;
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
  g.addColorStop(0, '#080C18'); g.addColorStop(0.6, '#141A2A'); g.addColorStop(1, '#1E1A24');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  circle(820, 260, 66, P.moon);
  glow(820, 260, 230, 'rgba(230,235,255,0.12)', 1);
  // clouds
  ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#2A3040';
  for (let i = 0; i < 7; i++) {
    const cx = ((rnd(i) * W + t * 9 * (i % 2 ? 1 : -1)) % W + W) % W;
    ell(cx, 150 + rnd(i + 10) * 300, 180, 48, '#2A3040');
  }
  ctx.restore();
  // hills
  poly([[-100, 920], [180, 740], [420, 900], [650, 710], [900, 880], [1180, 780], [1180, 1420], [-100, 1420]], '#0E131C', 0);
  // trees
  tree(110, 1160, 1.2); tree(960, 1120, 1.4); tree(820, 1190, 0.9);
  // hut
  hut(290, 980, 470, 380, { t, lit: true });
  // path
  ctx.beginPath(); ctx.moveTo(430, 1380); ctx.lineTo(650, 1380); ctx.lineTo(840, 1920); ctx.lineTo(240, 1920);
  ctx.closePath(); ctx.fillStyle = '#2A2020'; ctx.fill();
  // fence
  ctx.strokeStyle = '#2C1D17'; ctx.lineWidth = 10;
  for (let i = 0; i < 6; i++) { const fx = 60 + i * 190; ctx.beginPath(); ctx.moveTo(fx, 1300); ctx.lineTo(fx, 1450); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(40, 1350); ctx.lineTo(1060, 1350); ctx.stroke();
  // figure
  if (o.figure) {
    person({ type: 'stranger', x: 620, y: 1480, h: 430, dir: 1, mood: 'stern', look: [0, 0], arms: { L: [-12, 10], R: [12, 8] } });
  }
  rainLines(t, 0, 0, W, H, 100, 0.22);
  if (o.lightning) { ctx.fillStyle = `rgba(210,225,255,${o.lightning * 0.22})`; ctx.fillRect(0, 0, W, H); }
  vignette(0.62);
}

/** low view of the door: a thin shadow slides out of the gap and reaches across the floor */
export function shadowWall(o = {}) {
  const t = o.t || 0, reach = o.reach ?? 0.5;
  // wall + door
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#0E0B12'); g.addColorStop(1, '#241C24');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
  fillRR(180, -320, 720, 860, 10, '#150E13');
  fillRR(210, -300, 660, 840, 8, '#3A261E');
  ctx.save(); ctx.beginPath(); ctx.rect(210, -300, 660, 840); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(210 + i * 132, -300); ctx.lineTo(210 + i * 132, 540); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,190,120,0.07)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(216 + i * 132, -300); ctx.lineTo(216 + i * 132, 540); ctx.stroke(); }
  ctx.restore();
  // gap under the door + warm light
  ctx.fillStyle = '#05060A'; ctx.fillRect(210, 540, 660, 24);
  ctx.save(); ctx.globalAlpha = 0.5 + 0.16 * Math.sin(t * 3.1);
  ctx.fillStyle = '#FFC46B'; ctx.fillRect(218, 540, 644, 7); ctx.restore();
  glow(540, 560, 380, 'rgba(255,180,90,0.22)', 1);

  // floor
  const fg = ctx.createLinearGradient(0, 564, 0, H);
  fg.addColorStop(0, '#3A2A20'); fg.addColorStop(0.55, '#2E221A'); fg.addColorStop(1, '#20160F');
  ctx.fillStyle = fg; ctx.fillRect(0, 564, W, H - 564);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  let yy = 596, step = 44;
  while (yy < H) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); yy += step; step *= 1.17; }
  ctx.strokeStyle = 'rgba(0,0,0,0.30)';
  for (let i = 0; i < 5; i++) { const x = 120 + i * 210; ctx.beginPath(); ctx.moveTo(x, 564); ctx.lineTo(x - 80, H); ctx.stroke(); }
  glow(980, 1520, 720, 'rgba(255,170,80,0.16)', 1);

  // the shadow: a long thin arm with a splayed hand
  ctx.save(); ctx.globalAlpha = 0.86;
  ctx.shadowColor = 'rgba(5,6,10,0.85)'; ctx.shadowBlur = 26;
  const slide = reach * 24;
  ctx.translate(0, slide);
  ctx.fillStyle = '#05060A';
  ctx.beginPath();
  ctx.moveTo(480, 574);
  ctx.quadraticCurveTo(452, 820, 458, 1060);
  ctx.quadraticCurveTo(462, 1180, 474, 1260);
  ctx.lineTo(516, 1260);
  ctx.quadraticCurveTo(528, 1160, 532, 1010);
  ctx.quadraticCurveTo(540, 790, 570, 574);
  ctx.closePath(); ctx.fill();
  handSilhouette(500, 1340, 1.2, Math.PI, '#05060A');
  ctx.restore();

  // creeping fog
  ctx.save(); ctx.globalAlpha = 0.05; ctx.fillStyle = '#B4C8DC';
  for (let i = 0; i < 5; i++) ell(120 + i * 230, 1500 + Math.sin(t * 0.5 + i) * 20, 190, 40, '#B4C8DC');
  ctx.restore();
  vignette(0.70);
}

/** the mother's face fills the frame */
export function bigFace(o = {}) {
  const t = o.t || 0;
  const g = ctx.createRadialGradient(300, 700, 80, 540, 900, 900);
  g.addColorStop(0, '#2A2028'); g.addColorStop(1, '#080A10');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // shoulders / sari
  ctx.beginPath(); ctx.ellipse(540, 1760, 430, 300, 0, 0, TAU); ctx.fillStyle = P.sari; ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(540, 1760, 430, 300, 0, Math.PI, TAU); ctx.strokeStyle = P.gold; ctx.lineWidth = 10; ctx.stroke();
  // neck
  fillRR(430, 1340, 220, 240, 60, P.skinLo);
  // head
  head(540, 900, 420, o.dir || 1, { ...o, type: 'mother' });
  glow(120, 860, 520, 'rgba(255,180,90,0.16)', 1);
  // a tear
  if (o.tear) {
    ctx.save(); ctx.globalAlpha = o.tear; ctx.fillStyle = 'rgba(220,235,255,0.7)';
    ell(400, 1010, 8, 20, 'rgba(220,235,255,0.7)', 0.2); ctx.restore();
  }
  vignette(0.6);
}

/** dawn: the same room, empty, a handprint on the door */
export function morning(o = {}) {
  room({ t: o.t || 0, dawn: true, mother: false, boy: false, lampOn: false, handprint: o.handprint, handprintScale: 0.8, doorOpen: 0.18, rain: false });
  // low fog
  ctx.save(); ctx.globalAlpha = 0.05; ctx.fillStyle = '#D8E4F0';
  for (let i = 0; i < 4; i++) ell(180 + i * 260, 1500 + Math.sin((o.t || 0) * 0.4 + i) * 14, 220, 40, '#D8E4F0');
  ctx.restore();
  vignette(0.26);
}

/** final beat: the handprint on the inside of the door, in dawn light */
export function handprintClose(o = {}) {
  const t = o.t || 0;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#5E3E2C'); g.addColorStop(0.5, '#4A3126'); g.addColorStop(1, '#2E1D17');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // planks
  ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 5;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 216, 0); ctx.lineTo(i * 216, H); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,200,150,0.07)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 216 + 8, 0); ctx.lineTo(i * 216 + 8, H); ctx.stroke(); }
  // grain
  ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = rnd(i + 5) * W, y = rnd(i + 11) * H;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y + 50, x - 3, y + 110); ctx.stroke();
  }
  // panel edge
  strokeRR(120, 160, 840, 1500, 12, 'rgba(0,0,0,0.40)', 6);
  // dawn light
  const lg = ctx.createLinearGradient(0, 0, W, H);
  lg.addColorStop(0, 'rgba(255,220,170,0.24)'); lg.addColorStop(0.55, 'rgba(255,220,170,0.05)'); lg.addColorStop(1, 'rgba(0,0,0,0.20)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  // the print
  handprint(540, 860, 1.9, o.reveal ?? 1);
  // dust motes
  for (let i = 0; i < 18; i++) circle(100 + rnd(i) * 880, 200 + rnd(i + 6) * 1400, 2.2, 'rgba(255,240,200,0.40)');
  vignette(0.42);
}

/* ------------------------------ cards / captions ------------------------------ */
function wrap(text, maxW, font) {
  ctx.font = font; const words = String(text || '').toUpperCase().split(/\s+/); const lines = []; let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (ctx.measureText(next).width > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur); return lines;
}
export function titleOverlay(title, t, dur = 1.6) {
  const a = Math.min(clamp(t / 0.3), clamp((dur - t) / 0.45));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(4,6,12,0.42)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 34px Inter'; ctx.fillStyle = P.gold; ctx.letterSpacing = '10px'; ctx.fillText('TALEDROP', 540, 700);
  ctx.letterSpacing = '0px';
  const lines = wrap(title, 860, '900 84px Inter');
  lines.forEach((ln, i) => {
    ctx.font = '900 84px Inter'; ctx.lineWidth = 16; ctx.strokeStyle = '#04060C'; ctx.lineJoin = 'round';
    ctx.strokeText(ln, 540, 830 + i * 100); ctx.fillStyle = P.white; ctx.fillText(ln, 540, 830 + i * 100);
  });
  ctx.font = '800 30px Inter'; ctx.fillStyle = '#C9C2B5';
  ctx.fillText('A HORROR SHORT STORY', 540, 830 + lines.length * 100 + 40);
  ctx.restore();
}
export function endOverlay(a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#04060C'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 110px Inter'; ctx.fillStyle = P.white; ctx.fillText('THE END', 540, 840);
  ctx.font = '800 34px Inter'; ctx.fillStyle = P.gold; ctx.letterSpacing = '8px'; ctx.fillText('TALEDROP', 540, 950); ctx.letterSpacing = '0px';
  ctx.font = '700 30px Inter'; ctx.fillStyle = '#9AA3B8'; ctx.fillText('Follow for more stories', 540, 1030);
  ctx.restore();
}

export const CAPLOOK = { font: '900 84px Inter', y: 1600, maxW: 940, fg: P.white, hi: '#FFC94A' };
export function captionBar(words, x, y, sc = 1, look = CAPLOOK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = look.font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = 20, ws = words.map((w) => ctx.measureText(w.txt).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const fit = Math.min(1, (look.maxW || 940) / (tw + 80)); ctx.scale(fit, fit);
  fillRR(-tw / 2 - 50, -78, tw + 100, 156, 24, 'rgba(4,6,12,0.58)');
  let cx = -tw / 2;
  words.forEach((w, i) => {
    ctx.lineWidth = 14; ctx.strokeStyle = '#04060C'; ctx.lineJoin = 'round';
    ctx.strokeText(w.txt, cx, 4);
    ctx.fillStyle = w.hi ? look.hi : look.fg; ctx.fillText(w.txt, cx, 4);
    cx += ws[i] + sp;
  });
  ctx.restore();
}



