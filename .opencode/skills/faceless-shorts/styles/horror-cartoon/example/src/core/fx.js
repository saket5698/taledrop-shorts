// Cinematic atmosphere: skies, moon, clouds, ridges, rain, fog, embers, lightning.
// Everything here is a pure function of (time, options); no images, no filters.
import { ctx, W, H, TAU, clamp, lerp, rnd } from './lib.js';

const PI = Math.PI;

/* ------------------------------- light ------------------------------- */
export function glow(x, y, r, color = 'rgba(255,170,90,0.18)', a = 1) {
  if (r <= 0 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(0.35, color.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.45).toFixed(3)})`));
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
export function softEll(x, y, rx, ry, color, alpha = 1, rot = 0) {
  if (rx <= 0 || ry <= 0 || alpha <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color); g.addColorStop(0.55, color.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.55).toFixed(3)})`));
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.globalAlpha *= alpha; ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
}
/** volumetric wedge of light (a window shaft, a lamp cone) */
export function beam(x0, y0, x1, y1, x2, y2, x3, y3, color, alpha = 0.12) {
  if (alpha <= 0) return;
  const g = ctx.createLinearGradient((x0 + x3) / 2, (y0 + y3) / 2, (x1 + x2) / 2, (y1 + y2) / 2);
  g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

/* ------------------------------- sky ------------------------------- */
export function sky(stops, y0 = -300, y1 = H + 300) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, c] of stops) g.addColorStop(at, c);
  ctx.fillStyle = g; ctx.fillRect(-300, y0, W + 600, y1 - y0);
}
export function stars(t, n = 90, yMax = 900, alpha = 0.5) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 3.1) * W, y = rnd(i * 7.7 + 2) * yMax;
    const tw = 0.55 + 0.45 * Math.sin(t * (0.7 + rnd(i) * 1.6) + i);
    const s = 1 + rnd(i + 5) * 1.6;
    ctx.globalAlpha = alpha * tw * (1 - y / (yMax * 2.4));
    ctx.fillStyle = '#DCE6FF'; ctx.fillRect(x, y, s, s);
  }
  ctx.restore();
}
export function moon(x, y, r, o = {}) {
  const t = o.t || 0;
  glow(x, y, r * 7.2, 'rgba(190,210,255,0.10)', 1);
  glow(x, y, r * 3.1, 'rgba(210,225,255,0.16)', 1);
  glow(x, y, r * 1.55, 'rgba(235,240,255,0.24)', 1);
  // disc with a soft terminator
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#F6F0DC'); g.addColorStop(0.75, '#E7DFC6'); g.addColorStop(1, '#C9C3AE');
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  ctx.globalAlpha = 0.10; ctx.fillStyle = '#8E8A7C';
  for (let i = 0; i < 5; i++) ell(x - r * 0.5 + rnd(i + 3) * r, y - r * 0.4 + rnd(i + 9) * r * 0.9, r * (0.18 + rnd(i) * 0.16), r * (0.12 + rnd(i + 2) * 0.12), '#8E8A7C');
  ctx.restore();
  // a thin cloud veil drifting across the disc
  const vx = x + Math.sin(t * 0.11) * r * 0.5;
  softEll(vx - r * 0.35, y + r * 0.18, r * 1.7, r * 0.26, 'rgba(40,52,78,0.32)', 0.32, -0.05);
  softEll(vx + r * 0.55, y - r * 0.22, r * 1.2, r * 0.18, 'rgba(52,64,92,0.30)', 0.24, 0.03);
}
function ell(x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
export function clouds(t, o = {}) {
  const y = o.y ?? 330, n = o.n ?? 9, spread = o.spread ?? 340, speed = o.speed ?? 7;
  const color = o.color ?? 'rgba(44,55,82,0.55)', alpha = o.alpha ?? 0.5, scale = o.scale ?? 1;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? 1 : -1;
    const cx = ((rnd(i * 2.3) * (W + 500) + t * speed * dir) % (W + 500)) - 220;
    const cy = y + (rnd(i + 11) - 0.5) * spread;
    const rx = (150 + rnd(i + 4) * 200) * scale, ry = (34 + rnd(i + 8) * 44) * scale;
    softEll(cx, cy, rx, ry, color, alpha * (0.6 + rnd(i + 2) * 0.5), (rnd(i + 7) - 0.5) * 0.12);
    softEll(cx - rx * 0.35, cy + ry * 0.25, rx * 0.7, ry * 0.8, color, alpha * 0.55);
  }
  ctx.restore();
}
export function ridge(yBase, amp, color, seed = 1, o = {}) {
  const n = o.n ?? 9;
  ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, yBase);
  const step = (W + 600) / n;
  for (let i = 0; i <= n; i++) {
    const x = -300 + i * step;
    const y = yBase - amp * (0.25 + rnd(seed + i * 1.7) * 0.95) - (i % 2 ? amp * 0.12 : 0);
    if (i === 0) ctx.lineTo(x, y);
    else {
      const px = -300 + (i - 0.5) * step;
      const py = yBase - amp * (0.15 + rnd(seed + i * 2.9) * 0.75);
      ctx.quadraticCurveTo(px, py, x, y);
    }
  }
  ctx.lineTo(W + 300, H + 300); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  if (o.rim) {
    ctx.strokeStyle = o.rim; ctx.lineWidth = o.rimW ?? 2.4;
    ctx.beginPath(); ctx.moveTo(-300, yBase);
    for (let i = 0; i <= n; i++) {
      const x = -300 + i * step;
      const y = yBase - amp * (0.25 + rnd(seed + i * 1.7) * 0.95) - (i % 2 ? amp * 0.12 : 0);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
export function treeSil(x, y, s, color = '#060A10', o = {}) {
  const seed = o.seed ?? 7;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round';
  // trunk + roots
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.bezierCurveTo(-6, -80, 8, -200, -2, -320); ctx.stroke();
  ctx.lineWidth = 12;
  for (const [a, b, c, d] of [[-70, 10, -34, -110], [74, 12, 30, -96], [-110, 14, -64, -40], [104, 16, 60, -34]]) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(a * 0.5, -20, a, b); ctx.stroke();
  }
  // boughs
  ctx.lineWidth = 15;
  const boughs = [[-4, -300, -150, -390], [2, -300, 140, -380], [-6, -250, -190, -290], [0, -260, 180, -300], [-2, -340, -40, -430]];
  for (const [x1, y1, x2, y2] of boughs) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 40, x2, y2); ctx.stroke(); }
  // canopy blobs
  // canopy: layered leaf clusters with gaps of sky between them
  ctx.save();
  ctx.globalAlpha = 0.55;
  const under = [[-150, -400, 120, 70], [-20, -455, 150, 80], [140, -420, 120, 66], [-190, -330, 80, 48], [190, -335, 84, 50]];
  for (const [bx, by, rx, ry] of under) { ctx.beginPath(); ctx.ellipse(bx, by, rx, ry, (rnd(seed + by) - 0.5) * 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
  const clumps = [
    [-170, -430, 54, 30], [-110, -470, 62, 34], [-46, -500, 58, 32], [20, -505, 64, 34], [86, -486, 58, 32],
    [150, -452, 54, 30], [-215, -368, 42, 24], [-130, -388, 46, 26], [-30, -416, 48, 28], [70, -420, 50, 28],
    [168, -392, 44, 26], [216, -348, 38, 22], [-70, -440, 40, 22], [118, -448, 42, 24], [-2, -462, 44, 24]
  ];
  for (const [bx, by, rx, ry] of clumps) {
    ctx.beginPath(); ctx.ellipse(bx + (rnd(seed + bx) - 0.5) * 20, by, rx, ry, (rnd(seed + by) - 0.5) * 0.4, 0, TAU); ctx.fill();
  }
  // fine twigs between boughs and canopy
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  for (const [x1, y1, x2, y2] of [[-150, -390, -196, -420], [140, -380, 186, -408], [-190, -290, -218, -318], [180, -300, 210, -326], [-40, -430, -76, -462], [40, -432, 76, -466]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }

  // hanging roots
  ctx.lineWidth = 2.4; ctx.globalAlpha = 0.85;
  for (let i = 0; i < 9; i++) {
    const rx0 = -170 + i * 44, ry0 = -390 + rnd(i + seed) * 30, len = 50 + rnd(i + 3 + seed) * 90;
    ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.quadraticCurveTo(rx0 + 6, ry0 + len * 0.6, rx0 - 4, ry0 + len); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // moonlit leaf speckle
  if (o.hi) {
    ctx.fillStyle = o.hi;
    for (let i = 0; i < 46; i++) {
      const bx = -220 + rnd(i * 5 + seed) * 440, by = -540 + rnd(i * 9 + seed) * 220;
      ctx.globalAlpha = 0.25 + rnd(i + seed) * 0.45;
      ctx.fillRect(bx, by, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
export function bushes(y, color = '#070B12', o = {}) {
  const n = o.n ?? 12;
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = -100 + rnd(i * 3.7) * (W + 200);
    const r = 40 + rnd(i + 4) * 70, ry = r * (0.5 + rnd(i + 8) * 0.25);
    ctx.beginPath(); ctx.ellipse(x, y + rnd(i + 2) * 30, r * 1.5, ry, 0, 0, TAU); ctx.fill();
  }
}

/* ------------------------------- weather ------------------------------- */
export function rain(t, o = {}) {
  const n = o.n ?? 80, alpha = o.alpha ?? 0.22, speed = o.speed ?? 1000, slant = o.slant ?? 7;
  const len = o.len ?? 34, w = o.w ?? 2, color = o.color ?? '180,205,235';
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = speed * (0.65 + rnd(i * 1.3) * 0.7);
    const x = -60 + rnd(i * 2.1) * (W + 120);
    const y = -80 + ((rnd(i * 3.3 + 5) * (H + 160) + t * sp) % (H + 160));
    const l = len * (0.6 + rnd(i + 7) * 0.9);
    ctx.strokeStyle = `rgba(${color},${alpha * (0.5 + rnd(i + 11) * 0.6)})`;
    ctx.lineWidth = w * (0.6 + rnd(i + 3) * 0.8);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - slant, y + l); ctx.stroke();
  }
  ctx.restore();
}
export function splash(t, o = {}) {
  const y = o.y ?? 1620, n = o.n ?? 26, alpha = o.alpha ?? 0.25;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const period = 0.55 + rnd(i + 4) * 0.5;
    const ph = ((t + rnd(i) * period) % period) / period;
    if (ph > 0.55) continue;
    const x = 30 + rnd(i * 2.4 + 1) * (W - 60);
    const r = 3 + ph * 14;
    ctx.globalAlpha = alpha * (1 - ph / 0.55);
    ctx.strokeStyle = 'rgba(190,215,240,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, y + rnd(i + 2) * 40, r, r * 0.32, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
export function fog(t, y = 1500, h = 260, alpha = 0.10, color = 'rgba(150,175,205,1)') {
  softEll(W * 0.25 + Math.sin(t * 0.4) * 40, y, 420, h * 0.55, color, alpha);
  softEll(W * 0.7 + Math.cos(t * 0.33) * 50, y + h * 0.2, 470, h * 0.62, color, alpha * 0.9);
  softEll(W * 0.5, y + h * 0.42, 620, h * 0.5, color, alpha * 0.7);
}
export function fireflies(t, n = 16, box = [80, 1050, 1000, 200], color = 'rgba(255,205,120,1)') {
  const [x0, y0, x1, y1] = box;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = 0.25 + rnd(i) * 0.35;
    const x = x0 + rnd(i * 3.3) * (x1 - x0) + Math.sin(t * sp + i) * 26;
    const y = y0 + rnd(i * 7.1) * (y1 - y0) + Math.cos(t * sp * 0.8 + i * 2) * 18;
    const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
    glow(x, y, 16, color, 0.35 * a);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,235,180,1)';
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
export function dust(t, n = 30, box = [120, 400, 620, 800], alpha = 0.4) {
  const [x0, y0, w, h] = box;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd(i * 2.7) * w + Math.sin(t * 0.5 + i) * 9;
    const y = y0 + ((rnd(i * 4.1) * h - t * (14 + rnd(i) * 20)) % h + h) % h;
    ctx.globalAlpha = alpha * (0.3 + rnd(i + 3) * 0.7);
    ctx.fillStyle = 'rgba(255,240,205,1)';
    ctx.beginPath(); ctx.arc(x, y, 1.6 + rnd(i + 6) * 1.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
export function bolt(x, y0, y1, seed = 3, alpha = 1) {
  const steps = 11;
  const pts = [[x, y0]];
  let cxx = x;
  for (let i = 1; i <= steps; i++) {
    cxx += (rnd(seed + i) - 0.5) * 74;
    pts.push([cxx, y0 + (y1 - y0) * (i / steps)]);
  }
  // two short forks leaving the main channel
  const forks = [];
  for (const bi of [4, 7]) {
    const b = pts[bi];
    const dir = rnd(seed + bi * 5) > 0.5 ? 1 : -1;
    forks.push([[b[0], b[1]], [b[0] + dir * (40 + rnd(seed + bi) * 70), b[1] + 70 + rnd(seed + bi + 2) * 80], [b[0] + dir * (24 + rnd(seed + bi + 3) * 60), b[1] + 140 + rnd(seed + bi + 4) * 70]]);
  }
  const seg = (a, b, w, al, col) => {
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore();
  };
  const draw = (w, al, col) => {
    for (let i = 1; i < pts.length; i++) {
      const taper = 1 - 0.55 * (i / pts.length);
      seg(pts[i - 1], pts[i], w * taper, al, col);
    }
    for (const fk of forks) {
      for (let i = 1; i < fk.length; i++) seg(fk[i - 1], fk[i], w * 0.55 * (1 - 0.5 * (i / fk.length)), al * 0.7, col);
    }
  };
  draw(11, 0.10 * alpha, '#BFD4FF');
  draw(3.6, 0.40 * alpha, '#E8F0FF');
  draw(1.3, 0.85 * alpha, '#FFFFFF');
}

export function rainGlass(t, x, y, w, h, n = 26) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i < n; i++) {
    const dx = x + rnd(i * 3.1) * w;
    const speed = 20 + rnd(i + 2) * 55;
    const dy = y + ((rnd(i * 5.7) * h + t * speed) % h);
    const len = 10 + rnd(i + 4) * 26;
    ctx.strokeStyle = `rgba(220,235,255,${0.10 + rnd(i) * 0.16})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx - 2, dy + len); ctx.stroke();
    ctx.fillStyle = 'rgba(230,242,255,0.28)';
    ctx.beginPath(); ctx.ellipse(dx, dy + len, 1.8, 3.6, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------- grade ------------------------------- */
export function vignette(a = 0.6) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(W * 0.5, H * 0.46, H * 0.22, W * 0.5, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.6, `rgba(0,0,0,${a * 0.30})`); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
let GRAIN = null;
function grainCanvas() {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480;
  const x = c.getContext('2d'); const img = x.createImageData(270, 480);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0); return c;
}
export function grain(t, a = 0.035) {
  if (a <= 0) return;
  if (!GRAIN) GRAIN = grainCanvas();
  const ox = Math.floor(rnd(Math.floor(t * 24)) * 270), oy = Math.floor(rnd(Math.floor(t * 24) + 7) * 480);
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay';
  for (let x = -ox; x < W; x += 270) for (let y = -oy; y < H; y += 480) ctx.drawImage(GRAIN, x, y);
  ctx.restore();
}
