// Horror Cartoon v2: shared palette, geometry and drawing primitives.
// Cinematic 2D folk horror: deep gradient nights, moon bloom, layered silhouettes,
// rim-lit faces, one warm lamp. Flat vector art, no images.
import { ctx, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line } from './lib.js';

export const P = {
  ink: '#05070C',
  night: '#070B16', night2: '#101A2E', night3: '#1C2740', plum: '#3A2438', horizon: '#5C3B44',
  wall: '#241A20', wallHi: '#35262C', wallLo: '#130E13', wallWarm: '#3A2826',
  floor: '#1E1512', floorHi: '#2C1F18', floorLo: '#120C0A',
  wood: '#4A2E22', woodHi: '#6E4830', woodLo: '#24120C',
  lamp: '#FFC46B', lamp2: '#FF8F3E', flame: '#FFF1C4',
  skin: '#C68A62', skinHi: '#E4AE84', skinLo: '#96603F',
  hair: '#120D14', hairHi: '#33243A',
  sari: '#8E2434', sariHi: '#C04552', sariLo: '#4C0F1B',
  blouse: '#2E1D28', boyShirt: '#3A5068', boyShirtHi: '#55708C', boyShorts: '#20283A',
  moon: '#EDE6D2', red: '#C33A48', gold: '#E8B04B', white: '#F7F2E7',
  green: '#527E58', grey: '#8A93A8', cold: '#6E8BB8',
};

export const FLOOR = 1380, GROUND = 1600;
export const PI = Math.PI;
export const rad = (d) => (d * PI) / 180;

export function rgba(hex, a) {
  const n = parseInt(String(hex).slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function fillRR(x, y, w, h, r, c) { rr(x, y, w, h, r); ctx.fillStyle = c; ctx.fill(); }
export function strokeRR(x, y, w, h, r, c, lw = 5) { rr(x, y, w, h, r); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); }
export function poly(pts, fill, lw = 0, stroke) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
export function vgrad(x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, c] of stops) g.addColorStop(at, c);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
export function hgrad(x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x + w, y);
  for (const [at, c] of stops) g.addColorStop(at, c);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
/** soft elliptical shading without filters */
export function shade(x, y, rx, ry, color, alpha = 1, rot = 0) {
  if (rx <= 0 || ry <= 0 || alpha <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color); g.addColorStop(0.62, color.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.5).toFixed(3)})`));
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.globalAlpha *= alpha; ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
}
/** deterministic plaster wall with tone patches and hairline cracks */
export function plaster(x, y, w, h, top, bottom, seed = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  vgrad(x, y, w, h, [[0, top], [1, bottom]]);
  for (let i = 0; i < 16; i++) {
    ctx.globalAlpha = 0.035;
    ell(x + rnd(i * 1.7 + seed) * w, y + rnd(i * 2.9 + seed) * h, 50 + rnd(i + seed) * 130, 30 + rnd(i + 7 + seed) * 80, i % 2 ? '#000' : '#fff');
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.26)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const sx = x + rnd(i + seed + 3) * w, sy = y + rnd(i + seed + 8) * h * 0.7;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 16, sy + 50 + rnd(i + seed) * 46); ctx.lineTo(sx + 2, sy + 100 + rnd(i + 5) * 50); ctx.stroke();
  }
  ctx.restore();
}
/** vertical wood planks with grain, clipped to a rect */
export function planks(x, y, w, h, cols, base, hi, lo, seed = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  vgrad(x, y, w, h, [[0, hi], [0.45, base], [1, lo]]);
  const pw = w / cols;
  for (let i = 1; i < cols; i++) {
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + i * pw, y); ctx.lineTo(x + i * pw, y + h); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,150,0.07)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + i * pw + 5, y); ctx.lineTo(x + i * pw + 5, y + h); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 20; i++) {
    const gx = x + 6 + rnd(i + seed) * (w - 12), gy = y + rnd(i + seed + 4) * h;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 5, gy + 30, gx - 2, gy + 70 + rnd(i) * 50); ctx.stroke();
  }
  ctx.restore();
}
