/* one clock for the whole site */
const jobs = new Set(); let last = performance.now();
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, span = (x, a, b) => ease((x - a) / (b - a)), part = (x, a, b) => clamp((x - a) / (b - a));
export const run = f => { jobs.add(f); return () => jobs.delete(f); };
export const step = ms => jobs.forEach(f => f(ms / 1000, performance.now() / 1000));
(function tick(now) { requestAnimationFrame(tick); const dt = Math.min(now - last, 60) / 1000; last = now; if (!window.__hold) jobs.forEach(f => f(dt, now / 1000)); })(last);
/* keys: [[0,a],[.4,b]...] -> smooth value */
export function track(keys, p) { if (p <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease((p - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys.at(-1)[1]; }
export const small = () => innerWidth <= 820;
