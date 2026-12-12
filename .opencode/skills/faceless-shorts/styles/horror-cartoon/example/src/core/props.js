// Props: windows, doors, furniture, lamps. All vector, all pure functions of time/options.
import { ctx, W, H, TAU, lerp, clamp, rnd, circle, ell, line } from './lib.js';
import { P, rgba, fillRR, strokeRR, poly, vgrad, hgrad, shade, plaster, planks, FLOOR, GROUND, PI } from './base.js';
import * as FX from './fx.js';
import { hoodSilhouette } from './people.js';

/* ------------------------------- window ------------------------------- */
export function windowPane(x, y, w, h, o = {}) {
  const t = o.t || 0, night = o.night !== false;
  const s = Math.min(w, h);
  fillRR(x - 22, y - 22, w + 44, h + 44, 12, '#0A070C');
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (night) {
    vgrad(x, y, w, h, [[0, '#070E1C'], [0.55, '#12203A'], [1, '#1C2438']]);
    FX.stars(t, 30, y + h * 0.5, 0.7);
    const mx = x + w * 0.72, my = y + h * 0.19, mr = s * 0.075;
    circle(mx, my, mr, P.moon);
    FX.glow(mx, my, mr * 5, 'rgba(200,220,255,0.10)', 1);
    // thin cloud across the moon
    FX.softEll(mx - mr * 2.4 + Math.sin(t * 0.2) * mr * 2, my + mr * 0.3, mr * 4.4, mr * 0.7, 'rgba(38,52,78,0.5)', 0.6, -0.05);
    // far hills and trees
    poly([[x, y + h * 0.84], [x + w * 0.15, y + h * 0.74], [x + w * 0.32, y + h * 0.82], [x + w * 0.5, y + h * 0.70], [x + w * 0.68, y + h * 0.81], [x + w * 0.84, y + h * 0.76], [x + w, y + h * 0.80], [x + w, y + h], [x, y + h]], '#070B12');
    for (let i = 0; i < 4; i++) {
      const tx = x + w * (0.12 + i * 0.26), ty = y + h * (0.78 + rnd(i + 3) * 0.1);
      poly([[tx, ty], [tx + w * 0.02, ty - h * 0.12], [tx + w * 0.05, ty - h * 0.06], [tx + w * 0.06, ty - h * 0.14], [tx + w * 0.09, ty]], '#060910');
    }
    FX.rain(t, { n: 46, alpha: 0.20, speed: 900, len: 26, w: 1.6 });
    if (o.silhouette) {
      const sx = x + w * (o.silhouetteX ?? 0.5), sy = y + h * 1.02, sh = h * (o.silhouetteH ?? 0.62);
      FX.glow(sx, sy - sh * 0.82, sh * 0.30, 'rgba(190,215,255,0.16)', 1);
      hoodSilhouette(sx, sy, sh, { eyes: 0.55 + 0.45 * o.silhouette, alpha: o.silhouette, rim: 'rgba(190,215,250,0.34)' });
    }
    if (o.lightning) {
      ctx.save(); ctx.globalAlpha = 0.55 * o.lightning; ctx.fillStyle = '#BFD6FF'; ctx.fillRect(x, y, w, h); ctx.restore();
    }
  } else {
    vgrad(x, y, w, h, [[0, '#7C90AC'], [0.6, '#A9B4BE'], [1, '#D6C9A8']]);
    FX.softEll(x + w * 0.28, y + h * 0.24, w * 0.3, h * 0.07, 'rgba(255,250,235,0.8)', 0.8);
    FX.softEll(x + w * 0.42, y + h * 0.2, w * 0.24, h * 0.06, 'rgba(255,250,235,0.7)', 0.7);
    poly([[x, y + h * 0.74], [x + w * 0.2, y + h * 0.62], [x + w * 0.4, y + h * 0.72], [x + w * 0.6, y + h * 0.58], [x + w * 0.8, y + h * 0.7], [x + w, y + h * 0.63], [x + w, y + h], [x, y + h]], '#7E8878');
    poly([[x, y + h * 0.84], [x + w * 0.3, y + h * 0.76], [x + w * 0.6, y + h * 0.84], [x + w, y + h * 0.78], [x + w, y + h], [x, y + h]], '#6A7466');
  }
  // glass sheen + droplets
  hgrad(x, y, w, h, [[0, 'rgba(220,235,255,0.10)'], [0.35, 'rgba(220,235,255,0.02)'], [1, 'rgba(0,0,0,0.10)']]);
  FX.rainGlass(t, x, y, w, h, Math.round(14 + w / 40));
  ctx.strokeStyle = 'rgba(220,235,255,0.16)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w * 0.08, y + h * 0.95); ctx.lineTo(x + w * 0.30, y + h * 0.05); ctx.stroke();
  ctx.restore();
  // mullions
  ctx.fillStyle = '#1B1116';
  ctx.fillRect(x + w / 2 - 7, y, 14, h); ctx.fillRect(x, y + h * 0.47 - 7, w, 14);
  ctx.strokeStyle = '#0A060A'; ctx.lineWidth = 12; ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
  ctx.strokeStyle = 'rgba(255,190,130,0.06)'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  // deep sill
  fillRR(x - 34, y + h + 6, w + 68, 30, 6, '#1A0F0D');
  fillRR(x - 34, y + h, w + 68, 18, 5, '#3A2419');
  shade(x + w * 0.5, y + h + 24, w * 0.6, 18, 'rgba(0,0,0,0.6)', 0.6);
}

/* ------------------------------- door ------------------------------- */
export function door(x, y, w, h, o = {}) {
  const t = o.t || 0, night = o.night !== false;
  // recessed frame
  fillRR(x - 22, y - 22, w + 44, h + 44, 8, night ? '#0D080C' : '#3A2A1E');
  strokeRR(x - 22, y - 22, w + 44, h + 44, 8, night ? 'rgba(255,190,130,0.06)' : 'rgba(255,220,170,0.16)', 3);
  // slab
  planks(x, y, w, h, 5, night ? '#3E2820' : '#6B4A34', night ? '#4C3226' : '#7E5A40', night ? '#21130E' : '#3E2618', 3);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  // iron bands + studs
  const band = (by, bh) => {
    fillRR(x, by, w, bh, 3, '#171216');
    ctx.strokeStyle = 'rgba(255,190,130,0.10)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, by + 3); ctx.lineTo(x + w, by + 3); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      circle(x + w * (0.1 + i * 0.16), by + bh / 2, Math.max(5, w * 0.017), '#241A1C');
      circle(x + w * (0.1 + i * 0.16) - 1.5, by + bh / 2 - 1.5, Math.max(2, w * 0.007), 'rgba(255,200,150,0.25)');
    }
  };
  band(y + h * 0.14, Math.max(16, h * 0.035));
  band(y + h * 0.82, Math.max(16, h * 0.035));
  // rail shadows
  strokeRR(x + w * 0.10, y + h * 0.32, w * 0.80, h * 0.34, 6, 'rgba(0,0,0,0.38)', 4);
  strokeRR(x + w * 0.10, y + h * 0.32, w * 0.80, h * 0.34, 6, 'rgba(255,200,150,0.05)', 2);
  // ring handle
  const hx = x + w * 0.84, hy = y + h * 0.53;
  fillRR(hx - w * 0.035, hy - h * 0.035, w * 0.07, h * 0.07, 4, '#9A7A38');
  ctx.strokeStyle = '#C9A24A'; ctx.lineWidth = Math.max(4, w * 0.012);
  ctx.beginPath(); ctx.arc(hx, hy + h * 0.035, Math.max(8, w * 0.035), -0.2, PI + 0.2); ctx.stroke();
  // keyhole
  circle(hx, hy + h * 0.11, Math.max(4, w * 0.012), '#0A0606');
  poly([[hx - w * 0.010, hy + h * 0.11], [hx + w * 0.010, hy + h * 0.11], [hx + w * 0.006, hy + h * 0.145], [hx - w * 0.006, hy + h * 0.145]], '#0A0606');
  ctx.restore();
  strokeRR(x, y, w, h, [8, 8, 0, 0], 'rgba(0,0,0,0.55)', 6);
  strokeRR(x + 4, y + 4, w - 8, h - 4, [6, 6, 0, 0], 'rgba(255,190,130,0.07)', 2);
  // light seam under the door
  if (o.gapLight) {
    const fl = 0.75 + 0.25 * Math.sin(t * 5.2) * Math.sin(t * 2.1);
    ctx.save(); ctx.globalAlpha = clamp(o.gapLight) * fl;
    const g = ctx.createLinearGradient(x, y + h, x, y + h + h * 0.12);
    g.addColorStop(0, 'rgba(255,190,110,0.9)'); g.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y + h, w, h * 0.12);
    ctx.fillStyle = '#FFC46B'; ctx.fillRect(x, y + h - 5, w, 6);
    ctx.restore();
  }
  if (o.open) ctx.save();
  if (o.open) {
    ctx.globalAlpha = o.open; ctx.fillStyle = '#FFE3A3';
    ctx.beginPath(); ctx.moveTo(x + w * 0.55, y + 16); ctx.lineTo(x + w, y + 16); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w * 0.55, y + h); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (o.handprint) handprint(x + w * 0.54, y + h * 0.56, (o.handprintScale || 0.82) * (w / 280), o.handprint, t);
  if (o.shadow) {
    ctx.save(); ctx.globalAlpha = 0.65 * o.shadow; ctx.fillStyle = '#05060A';
    const sx = x + w * 0.5 + Math.sin(t * 1.3) * w * 0.05;
    ell(sx, y + h + 10, w * 0.30, 12, '#05060A');
    ell(sx - w * 0.10, y + h + 22, w * 0.10, 8, '#05060A');
    ell(sx + w * 0.10, y + h + 24, w * 0.10, 8, '#05060A');
    ctx.restore();
  }
}

/* ------------------------------ furniture ------------------------------ */
export function cot(x, y, w, h, dawn) {
  const wood = dawn ? '#5A4030' : '#3A2419', woodHi = dawn ? '#7A5840' : '#553522';
  const frameY = y + h * 0.44, floorY = y + h * 1.04;
  // under-bed shadow
  shade(x + w * 0.5, floorY - 8, w * 0.55, 28, 'rgba(0,0,0,0.55)', 0.7);
  // legs + frame
  fillRR(x + 22, frameY + 16, 20, floorY - frameY - 16, 4, wood);
  fillRR(x + w - 42, frameY + 16, 20, floorY - frameY - 16, 4, wood);
  fillRR(x + 22, frameY + 16, 7, floorY - frameY - 16, 3, woodHi);
  fillRR(x, frameY, w, 30, 5, wood);
  fillRR(x, frameY, w, 9, 4, woodHi);
  // headboard + footboard
  fillRR(x - 4, y + h * 0.10, 18, h * 0.40, 5, wood);
  fillRR(x - 4, y + h * 0.10, 6, h * 0.40, 3, woodHi);
  fillRR(x - 4, y + h * 0.10, w * 0.10, 14, 4, woodHi);
  fillRR(x + w - 14, y + h * 0.16, 16, h * 0.34, 5, wood);
  fillRR(x + w - 14, y + h * 0.16, 5, h * 0.34, 3, woodHi);
  // mattress
  fillRR(x + 10, y + h * 0.24, w - 20, h * 0.22, 12, dawn ? '#9A8A78' : '#5A4842');
  strokeRR(x + 10, y + h * 0.24, w - 20, h * 0.22, 12, 'rgba(0,0,0,0.25)', 2);
  // blanket over the lower half
  ctx.beginPath();
  ctx.moveTo(x + 16, y + h * 0.30);
  ctx.quadraticCurveTo(x + w * 0.50, y + h * 0.26, x + w - 16, y + h * 0.30);
  ctx.lineTo(x + w - 10, y + h * 0.50);
  ctx.quadraticCurveTo(x + w * 0.50, y + h * 0.56, x + 10, y + h * 0.50);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, y + h * 0.28, 0, y + h * 0.55);
  bg.addColorStop(0, dawn ? '#8A5A50' : '#5A2A34'); bg.addColorStop(1, dawn ? '#6A4038' : '#3A1A22');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2; ctx.stroke();
  // folds
  ctx.strokeStyle = dawn ? 'rgba(60,36,28,0.35)' : 'rgba(0,0,0,0.32)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const fx = x + w * (0.28 + i * 0.15);
    ctx.beginPath(); ctx.moveTo(fx, y + h * 0.31);
    ctx.quadraticCurveTo(fx + 8, y + h * 0.40, fx - 4, y + h * 0.49); ctx.stroke();
  }
  // pillow at the head
  ctx.save();
  ctx.translate(x + w * 0.17, y + h * 0.272); ctx.rotate(-0.05);
  fillRR(-w * 0.145, -h * 0.062, w * 0.29, h * 0.124, h * 0.034, dawn ? '#D8C9B8' : '#8A7A78');
  fillRR(-w * 0.145, -h * 0.062, w * 0.29, h * 0.046, h * 0.030, dawn ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.10)');
  strokeRR(-w * 0.145, -h * 0.062, w * 0.29, h * 0.124, h * 0.034, 'rgba(0,0,0,0.18)', 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-w * 0.06, h * 0.010); ctx.quadraticCurveTo(0, h * 0.030, w * 0.07, h * 0.006); ctx.stroke();
  ctx.restore();
  // folded quilt at the foot
  fillRR(x + w * 0.66, y + h * 0.215, w * 0.24, 18, 5, dawn ? '#B09A80' : '#6A5650');
  fillRR(x + w * 0.68, y + h * 0.190, w * 0.20, 12, 5, dawn ? '#C8B49A' : '#7A6460');
}
export function table(x, y, w, h) {
  fillRR(x, y, w, 26, 6, P.wood);
  fillRR(x, y, w, 8, 4, P.woodHi);
  fillRR(x + w * 0.10, y + 24, 16, h - 24, 4, P.woodLo);
  fillRR(x + w * 0.82, y + 24, 16, h - 24, 4, P.woodLo);
  fillRR(x + w * 0.10, y + h * 0.55, w * 0.80, 12, 3, P.woodLo);
  shade(x + w * 0.5, y + h + 4, w * 0.5, 12, 'rgba(0,0,0,0.6)', 0.6);
}
export function pot(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -6); ctx.bezierCurveTo(-40, -40, -30, -78, -12, -88);
  ctx.lineTo(12, -88); ctx.bezierCurveTo(30, -78, 40, -40, 30, -6);
  ctx.quadraticCurveTo(0, 6, -30, -6); ctx.closePath();
  const g = ctx.createLinearGradient(-30, 0, 30, -80); g.addColorStop(0, '#6E4632'); g.addColorStop(0.5, '#8A5A3E'); g.addColorStop(1, '#4A2A1C');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  fillRR(-22, -98, 44, 16, 5, '#3A2418');
  ctx.strokeStyle = '#C9A24A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, -26); ctx.quadraticCurveTo(0, -18, 26, -26); ctx.stroke();
  ctx.restore();
}
export function lamp(x, y, on = true, t = 0, boost = 0) {
  const f = (0.86 + 0.10 * Math.sin(t * 8.7) + 0.06 * Math.sin(t * 15.3)) * (1 + 0.25 * boost);
  // base
  ell(x, y, 42, 13, '#2A1808');
  ell(x, y - 7, 36, 12, '#7A5620');
  ell(x, y - 9, 30, 9, '#9A7228');
  fillRR(x - 15, y - 56, 30, 49, 7, '#A87C30');
  fillRR(x - 12, y - 52, 8, 40, 4, 'rgba(255,230,170,0.28)');
  // brass collar
  fillRR(x - 21, y - 64, 42, 10, 4, '#7A5620');
  fillRR(x - 21, y - 66, 42, 4, 2, '#B98A3A');

  // bell-shaped glass chimney
  const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
  g.addColorStop(0, 'rgba(240,220,190,0.26)');
  g.addColorStop(0.38, 'rgba(200,190,175,0.08)');
  g.addColorStop(0.72, 'rgba(255,240,215,0.14)');
  g.addColorStop(1, 'rgba(140,120,100,0.30)');
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 62);
  ctx.bezierCurveTo(x - 27, y - 98, x - 17, y - 146, x - 13, y - 164);
  ctx.quadraticCurveTo(x, y - 172, x + 13, y - 164);
  ctx.bezierCurveTo(x + 17, y - 146, x + 27, y - 98, x + 24, y - 62);
  ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(215,185,135,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
  // glass highlight down the left curve
  ctx.strokeStyle = 'rgba(255,245,225,0.30)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 17, y - 78);
  ctx.bezierCurveTo(x - 19, y - 108, x - 13, y - 140, x - 10, y - 156); ctx.stroke();

  if (on) {
    FX.glow(x, y - 108, 240 + 160 * boost, `rgba(255,170,80,${0.20 + 0.14 * boost})`, 1);
    ell(x, y - 108, 9 * f, 22 * f, '#FFD98A');
    ell(x, y - 112, 4.5 * f, 12 * f, '#FFF6D0');
    ctx.strokeStyle = `rgba(255,210,140,${0.16 + 0.06 * Math.sin(t * 3)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y - 108, 23, 46, 0, 0, TAU); ctx.stroke();
  } else {
    // cold wick and a faint reflection on the glass
    fillRR(x - 2, y - 78, 4, 14, 2, '#3A2418');
    ell(x, y - 70, 3.4, 4.4, '#1A1210');
    ctx.strokeStyle = 'rgba(190,205,230,0.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x + 8, y - 108, 10, 38, 0.18, PI * 0.15, PI * 0.85); ctx.stroke();
  }
  // warm pool
  if (on) FX.softEll(x, y + 6, 190, 26, 'rgba(255,160,70,0.20)', 1);
}

export function lantern(x, y, s = 1, t = 0, on = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#241A14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -8); ctx.stroke();
  fillRR(-16, -10, 32, 10, 3, '#241A14');
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.lineTo(18, 58); ctx.lineTo(-18, 58); ctx.closePath();
  const g = ctx.createLinearGradient(-20, 0, 20, 60); g.addColorStop(0, '#4A3320'); g.addColorStop(1, '#241812');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#120C0A'; ctx.lineWidth = 3; ctx.stroke();
  if (on) {
    const f = 0.8 + 0.2 * Math.sin(t * 7.1 + Math.sin(t * 2.3));
    ctx.fillStyle = `rgba(255,190,100,${0.55 * f})`;
    ctx.fillRect(-13, 8, 26, 40);
    FX.glow(0, 28, 150, 'rgba(255,170,80,0.24)', 1);
  }
  fillRR(-24, 58, 48, 8, 3, '#241A14');
  ctx.restore();
}
export function shelf(x, y, w) {
  fillRR(x, y, w, 14, 4, P.wood);
  fillRR(x, y, w, 5, 3, P.woodHi);
  fillRR(x + 6, y + 14, 10, 24, 3, P.woodLo);
  fillRR(x + w - 16, y + 14, 10, 24, 3, P.woodLo);
  pot(x + w * 0.18, y, 0.42); pot(x + w * 0.38, y, 0.30);
  // folded cloth
  fillRR(x + w * 0.58, y - 22, w * 0.26, 22, 4, '#4A2A30');
  fillRR(x + w * 0.60, y - 26, w * 0.22, 8, 4, '#6A3A40');
}
export function mat(x, y, w, h, dawn) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.lineTo(w * 0.5, 0); ctx.lineTo(w * 0.42, h); ctx.lineTo(-w * 0.42, h); ctx.closePath();
  ctx.fillStyle = dawn ? '#6E5A48' : '#3A2A24'; ctx.fill();
  ctx.strokeStyle = dawn ? '#8A7258' : '#4E3628'; ctx.lineWidth = 4;
  for (let i = 1; i < 7; i++) { const yy = h * i / 7; ctx.beginPath(); ctx.moveTo(-w * 0.5 + i * w * 0.012, yy); ctx.lineTo(w * 0.5 - i * w * 0.012, yy); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(232,176,75,0.25)'; ctx.lineWidth = 3;
  ctx.strokeRect(-w * 0.46, h * 0.06, w * 0.92, h * 0.88);
  ctx.restore();
}
export function herbs(x, y, t = 0) {
  ctx.save(); ctx.translate(x, y);
  // twine from the beam, swaying very slightly
  const sway = Math.sin(t * 0.55) * 0.02;
  ctx.strokeStyle = '#4A3A28'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -8); ctx.stroke();
  for (const [bx, dir] of [[-15, -1], [15, 1]]) {
    ctx.save(); ctx.translate(bx, -4); ctx.rotate(dir * 0.05 + sway * dir);
    // stems fanning down and out
    const stems = [];
    for (let k = 0; k < 5; k++) {
      const spread = (k - 2) * 0.30 + dir * 0.18;
      const len = 34 + (k % 3) * 12;
      const ex = Math.sin(spread) * len, ey = Math.cos(spread) * len;
      stems.push([ex, ey]);
      ctx.strokeStyle = k % 2 ? '#5A6A44' : '#4A5A3A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(ex * 0.30, ey * 0.55, ex, ey); ctx.stroke();
      // paired leaves along the stem
      for (let j = 1; j <= 3; j++) {
        const u = j / 3.4;
        const lx = ex * u * (0.35 + u * 0.6), ly = -2 + ey * u;
        const la = Math.atan2(ey, ex) + (j % 2 ? 0.95 : -0.95) * 0.8;
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(la);
        ctx.beginPath(); ctx.ellipse(7, 0, 9, 3.3, 0, 0, TAU);
        ctx.fillStyle = j % 2 ? 'rgba(96,112,74,0.85)' : 'rgba(74,88,58,0.9)'; ctx.fill();
        ctx.restore();
      }
      // dried tip
      ell(ex, ey, 2.4, 3.2, 'rgba(120,104,70,0.8)');
    }
    // tie around the stems
    fillRR(-6, -6, 12, 8, 2, '#8A6538');
    ctx.restore();
  }
  ctx.restore();
}

/** a wet handprint pressed onto wood; reveal 0..1, drips grow with it */
export function handprint(x, y, s = 1, reveal = 1, t = 0, ink = 'rgba(26,10,9,1)') {
  const a = clamp(reveal);
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha *= a;

  // wet bloom around the print
  ctx.save();
  ctx.filter = 'blur(14px)';
  ctx.fillStyle = `rgba(34,13,10,0.30)`;
  ctx.beginPath(); ctx.ellipse(0, 6, 104, 126, 0, 0, TAU); ctx.fill();
  ctx.restore();

  const print = new Path2D();
  // one continuous hand outline: fingers joined by shallow webs, thumb splayed
  print.moveTo(-6, 98);
  print.bezierCurveTo(-38, 96, -56, 74, -60, 44);
  print.bezierCurveTo(-64, 22, -60, 0, -56, -20);
  // thumb: thick at the web, angled up and out
  print.bezierCurveTo(-82, -22, -100, -38, -110, -58);
  print.bezierCurveTo(-118, -72, -104, -82, -94, -70);
  print.bezierCurveTo(-82, -56, -68, -42, -58, -30);
  // index
  print.bezierCurveTo(-62, -70, -62, -130, -56, -172);
  print.bezierCurveTo(-53, -190, -31, -191, -28, -171);
  print.bezierCurveTo(-24, -130, -30, -82, -26, -62);
  // middle
  print.bezierCurveTo(-26, -110, -28, -182, -22, -208);
  print.bezierCurveTo(-18, -226, 4, -226, 6, -206);
  print.bezierCurveTo(10, -170, 0, -100, 0, -64);
  // ring
  print.bezierCurveTo(6, -110, 14, -170, 22, -192);
  print.bezierCurveTo(28, -208, 48, -204, 48, -186);
  print.bezierCurveTo(48, -150, 34, -90, 28, -60);
  // pinky
  print.bezierCurveTo(38, -100, 50, -134, 58, -148);
  print.bezierCurveTo(66, -162, 82, -152, 78, -136);
  print.bezierCurveTo(70, -104, 58, -66, 56, -34);
  // right palm and heel
  print.bezierCurveTo(64, -10, 62, 20, 56, 46);
  print.bezierCurveTo(48, 76, 26, 94, 2, 98);
  print.closePath();

  // wet edge: fill only, no hard outline
  ctx.fillStyle = ink; ctx.fill(print);

  // faint wet sheen on the thumb-side edge only
  ctx.save();
  ctx.filter = 'blur(7px)';
  ctx.beginPath(); ctx.ellipse(-38, -60, 5, 26, -0.20, 0, TAU);
  ctx.fillStyle = 'rgba(255,225,195,0.035)'; ctx.fill();
  ctx.restore();

  // faint ridge lines on two fingers only
  ctx.save();
  ctx.strokeStyle = `rgba(255,225,200,0.05)`; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -84); ctx.quadraticCurveTo(-20, -130, -23, -168); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(21, -82); ctx.quadraticCurveTo(25, -124, 29, -160); ctx.stroke();
  ctx.restore();

  // palm creases and knuckle lines, only readable in the macro shot
  ctx.save();
  ctx.strokeStyle = 'rgba(120,62,52,0.16)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 18); ctx.quadraticCurveTo(-6, 30, 24, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, 44); ctx.quadraticCurveTo(-4, 56, 20, 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-52, -16); ctx.quadraticCurveTo(-62, -6, -58, 6); ctx.stroke();
  // knuckle creases across the four fingers
  for (const [kx, ky, kw] of [[-44, -118, 12], [-18, -142, 13], [10, -136, 13], [40, -110, 10]]) {
    ctx.beginPath(); ctx.moveTo(kx - kw, ky); ctx.quadraticCurveTo(kx, ky + 6, kx + kw, ky); ctx.stroke();
  }
  ctx.restore();

  // three unequal drips from the heel
  ctx.save();
  ctx.strokeStyle = ink; ctx.lineCap = 'round';
  const drips = [[-14, 74, 4.4], [10, 46, 3.6], [30, 30, 2.8]];
  for (const [dx, dl, lw] of drips) {
    const len = dl * a;
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(dx, 78);
    ctx.bezierCurveTo(dx + 2, 78 + len * 0.42, dx - 3, 78 + len * 0.70, dx - 1, 78 + len); ctx.stroke();
    ctx.beginPath(); ctx.arc(dx - 1, 78 + len, lw * 0.72, 0, TAU);
    ctx.fillStyle = ink; ctx.fill();
  }
  ctx.restore();

  // spatter
  ctx.save();
  ctx.fillStyle = `rgba(30,12,10,0.55)`;
  for (let i = 0; i < 10; i++) {
    const ang = rnd(i + 2) * TAU, rad = 104 + rnd(i + 5) * 74;
    ctx.beginPath();
    ctx.ellipse(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.7 + 10,
      1.5 + rnd(i) * 2.2, 1 + rnd(i + 1) * 1.6, ang, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}
