/* A tall section with a stage that stays put: scrolling moves time. */
import { run, clamp } from './tick.js'; import { split, say } from './words.js';
export function story(el, draw) {
  const stage = el.querySelector('.stage'), caps = [...el.querySelectorAll('[data-in]')].map(c => ({ c, a: +c.dataset.in, b: +c.dataset.out, parts: [...(c.matches('h1,h2') ? [c] : c.querySelectorAll('h1,h2,h3,p,.lead'))] })); caps.forEach(k => k.parts.forEach(split)); let p = 0, first = true, seen = false;
  const canvases = [...el.querySelectorAll('canvas[data-full]')], fit = () => { const d = Math.min(devicePixelRatio || 1, 2), w = stage.clientWidth, h = stage.clientHeight, k = Math.min(1, 2200 / (w * d)); canvases.forEach(c => { c.width = Math.round(w * d * k); c.height = Math.round(h * d * k); }); S.dirty = true; };
  const S = { p: 0, raw: 0, w: 0, h: 0, dirty: true, stage }; const ro = new ResizeObserver(fit); ro.observe(stage); fit();
  const stop = run((dt, t) => {
    const r = el.getBoundingClientRect(), len = r.height - innerHeight; if (r.bottom < -200 || r.top > innerHeight + 200) { seen = false; return; }
    S.raw = clamp(-r.top / len); p = first || !seen ? S.raw : p + (S.raw - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(S.raw - p) < .00005) p = S.raw; first = false; seen = true; S.p = p; S.w = stage.clientWidth; S.h = stage.clientHeight;
    for (const { c, a, b, parts } of caps) { const on = (a <= 0 || p > a) && (b >= 1 || p < b); if (c._shown === on) continue; c._shown = on; c.classList.toggle('shown', on); c.inert = !on; parts.forEach(x => say(x, on)); }
    draw(S, dt, t); S.dirty = false;
  });
  return { S, end() { stop(); ro.disconnect(); }, to(q, smooth = true) { const r = el.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + q * (r.height - innerHeight), behavior: smooth ? 'smooth' : 'instant' }); } };
}
