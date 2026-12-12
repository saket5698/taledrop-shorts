// Cards and captions: cinematic lower-third titles, end card, clean subtitle band.
import { ctx, W, H, TAU, clamp, lerp } from './lib.js';
import { P, rgba } from './base.js';
import * as FX from './fx.js';
import { handprint } from './props.js';

function wrap(text, maxW, font) {
  ctx.font = font;
  const words = String(text || '').toUpperCase().split(/\s+/);
  const lines = []; let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (ctx.measureText(next).width > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function titleOverlay(title, t, dur = 1.6) {
  const a = Math.min(clamp(t / 0.35), clamp((dur - t) / 0.55));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  // soft scrim behind the lower third
  const g = ctx.createLinearGradient(0, 760, 0, 1400);
  g.addColorStop(0, 'rgba(3,4,8,0)'); g.addColorStop(0.40, 'rgba(3,4,8,0.50)'); g.addColorStop(1, 'rgba(3,4,8,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 760, W, 640);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // wordmark
  ctx.font = '800 30px Inter'; ctx.fillStyle = P.gold; ctx.letterSpacing = '12px';
  ctx.fillText('TALEDROP', 540, 872); ctx.letterSpacing = '0px';
  ctx.strokeStyle = 'rgba(232,176,75,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(360, 910); ctx.lineTo(720, 910); ctx.stroke();
  // title
  const lines = wrap(title, 900, '800 80px Inter');
  lines.forEach((ln, i) => {
    ctx.font = '800 80px Inter';
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    ctx.fillStyle = P.white;
    ctx.fillText(ln, 540, 990 + i * 94);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  });
  ctx.font = '700 26px Inter'; ctx.fillStyle = 'rgba(220,225,235,0.72)'; ctx.letterSpacing = '6px';
  ctx.fillText('A FOLK HORROR SHORT', 540, 990 + lines.length * 94 + 26);
  ctx.letterSpacing = '0px';
  ctx.restore();
}

export function endOverlay(a = 1) {
  if (a <= 0) return;
  a = clamp(a);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#04050A'; ctx.fillRect(0, 0, W, H);
  // faint red bloom + print behind the card
  FX.glow(540, 980, 520, 'rgba(120,30,40,0.10)', 1);
  ctx.save(); ctx.globalAlpha = 0.15 * a;
  handprint(540, 940, 1.55, 1, 0, 'rgba(120,22,26,0.9)');
  ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 30px Inter'; ctx.fillStyle = P.gold; ctx.letterSpacing = '12px';
  ctx.fillText('TALEDROP', 540, 816); ctx.letterSpacing = '0px';
  ctx.font = '900 128px Inter'; ctx.fillStyle = P.white;
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 22;
  ctx.fillText('THE END', 540, 948);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(232,176,75,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(370, 1032); ctx.lineTo(710, 1032); ctx.stroke();
  ctx.font = '700 34px Inter'; ctx.fillStyle = 'rgba(190,196,210,0.85)';
  ctx.fillText('Follow for more stories', 540, 1104);
  ctx.restore();
}

export const CAPLOOK = { font: '800 78px Inter', y: 1470, maxW: 930, fg: P.white, hi: '#FFC94A' };

/** a soft cinematic band so the captions read over any frame */
export function captionScrim(a = 1) {
  if (a <= 0) return;
  const g = ctx.createLinearGradient(0, H - 470, 0, H);
  g.addColorStop(0, 'rgba(3,4,8,0)');
  g.addColorStop(0.55, `rgba(3,4,8,${0.30 * a})`);
  g.addColorStop(1, `rgba(3,4,8,${0.62 * a})`);
  ctx.fillStyle = g; ctx.fillRect(0, H - 470, W, 470);
}

export function captionBar(words, x, y, sc = 1, look = CAPLOOK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = look.font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = 15;
  const ws = words.map((w) => ctx.measureText(w.txt).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const fit = Math.min(1, (look.maxW || 930) / (tw + 30));
  ctx.scale(fit, fit);
  let cx = -tw / 2;
  words.forEach((w, i) => {
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(4,6,12,0.78)';
    ctx.strokeText(w.txt, cx, 0);
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    ctx.fillStyle = w.hi ? look.hi : look.fg;
    ctx.fillText(w.txt, cx, 0);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    cx += ws[i] + sp;
  });
  ctx.restore();
}
