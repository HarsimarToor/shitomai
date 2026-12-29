/* Turn any piece by dragging it: every direction, no end stops. The side you grab follows the pointer. */
import { T, piece as load, draw, quality, free } from './gl.js'; import { Serpent } from './serpent.js'; import { run, clamp } from './tick.js'; import { piece } from './config.js';
const Q = T.Quaternion, V = T.Vector3, X = new V(1, 0, 0), Z = new V(0, 0, 1), tq = new Q();
/* centre, radius that must fit, and the pose each piece is first shown in (pitch, yaw) */
export const FIT = { tala: [[0, 0, 2.2], 13.6, .40, .62], sinag: [[0, 0, 1.2], 12.4, .52, .62], bakunawa: [[-.9, 0, .6], 15.8, .34, .62], bituin: [[0, .6, 3.5], 13, .04, .34], perlas: [[0, 0, 7.5], 17.5, .04, .4], buwan: [[-1, 0, 2.5], 16, .04, .42], ilog: [[0, -10, -18], 74, .12, .3], ulan: [[0, 0, 0], 31, 1.0, .5], seda: [[0, -1, 0], 40, .62, .5] };
export const HANG = { bituin: 1, perlas: 1, buwan: 1 };
export const pose = (pitch, yaw) => new Q().setFromEuler(new T.Euler(pitch, 0, yaw, 'XYZ'));
export const still = (id, v) => `a/${id}-${v || (id === 'bakunawa' ? 'blood' : 'y')}.webp`;
/* the piece with its own middle at 0,0,0 */
export async function model(id, opt) {
  const [c, r] = FIT[id], o = new T.Group(); let g;
  if (id === 'bakunawa') { g = await Serpent.make('y', opt || 'blood'); g.pose(g.coil.bind(g)); o.set = k => g.stone(k); } else { g = await load(id, opt || 'y', { fade: HANG[id] && new T.Vector4(...c, r * 1.0) }); o.set = k => g.userData.metal(k); }
  g.position.set(-c[0], -c[1], -c[2]); o.add(g); o.body = g; o.r = r; return o;
}
export class Orbit {
  constructor(el, { size = () => Math.min(el.clientWidth, el.clientHeight) * .42, ok = () => true, on } = {}) {
    this.q = new Q(); this.home = new Q(); this.v = new T.Vector2(); this.grab = null; this.touched = false; this.goal = null; this.moved = 0;
    const down = e => { if (e.button || e.target.closest('button,input,select,.btn') || !ok(e)) return; this.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; this.v.set(0, 0); this.moved = 0; this.goal = null; if (e.pointerType === 'mouse') e.preventDefault(); on?.(true); };
    const move = e => { const g = this.grab; if (!g || e.pointerId !== g.id) return; if (e.pointerType === 'mouse' && !e.buttons) return up(e); const now = performance.now(), dx = e.clientX - g.x, dy = e.clientY - g.y, k = 1 / Math.max(60, size()), dt = Math.max(8, now - g.t) / 1000; g.x = e.clientX; g.y = e.clientY; g.t = now; this.moved += Math.abs(dx) + Math.abs(dy); if (this.moved < 3) return; this.touched = true; this.turn(dx * k, dy * k); this.v.x += (dx * k / dt - this.v.x) * .45; this.v.y += (dy * k / dt - this.v.y) * .45; };
    const up = e => { if (!this.grab || e.pointerId !== this.grab.id) return; if (performance.now() - this.grab.t > 90) this.v.set(0, 0); this.v.clampLength(0, 9); this.grab = null; on?.(false); };
    const dbl = e => { if (e.target.closest('button,a')) return; this.reset(); };
    el.addEventListener('pointerdown', down); el.addEventListener('dblclick', dbl); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    this.end = () => { el.removeEventListener('pointerdown', down); el.removeEventListener('dblclick', dbl); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }
  turn(a, b) { this.q.premultiply(tq.setFromAxisAngle(Z, a)); this.q.premultiply(tq.setFromAxisAngle(X, b)).normalize(); }
  to(q) { this.goal = q.clone(); this.touched = true; this.v.set(0, 0); }
  reset() { this.goal = this.home.clone(); this.v.set(0, 0); this.touched = false; }
  /* true while it is still moving */
  step(dt) { if (this.goal) { this.q.slerp(this.goal, 1 - Math.exp(-dt * 7)); if (this.q.angleTo(this.goal) < .002) { this.q.copy(this.goal); this.goal = null; } return true; } if (this.grab) return true; if (this.v.lengthSq() < 1e-4) return false; this.turn(this.v.x * dt, this.v.y * dt); this.v.multiplyScalar(Math.exp(-dt * 2.6)); return true; }
}
export const camera = (r, fov = 22) => { const c = new T.PerspectiveCamera(fov, 1, 1, 4000); c.up.set(0, 0, 1); c.position.set(0, -r / Math.sin(fov * Math.PI / 360), 0); c.lookAt(0, 0, 0); return c; };
/* a box on the page that shows one piece */
export function viewer(box, id, opt, { idle = false, hover = false, fill = 1 } = {}) {
  const c = document.createElement('canvas'); c.className = 'turn'; box.append(c); const [, r, p, y] = FIT[id], cam = camera(r / fill), scene = new T.Scene(), orb = new Orbit(box, { size: () => Math.min(c.clientWidth, c.clientHeight) * .40 * fill }); orb.home.copy(pose(p, y)); orb.q.copy(orb.home);
  let m = null, dirty = 2, alive = true, was = 0; const lean = { x: 0, y: 0, gx: 0, gy: 0 }, sway = new Q();
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; dirty = 2; } }; const ro = new ResizeObserver(size); ro.observe(c); size();
  const enter = e => { if (e.pointerType === 'touch') return; const q = box.getBoundingClientRect(); lean.gx = clamp((e.clientX - q.left) / q.width) * 2 - 1; lean.gy = clamp((e.clientY - q.top) / q.height) * 2 - 1; }, leave = () => { lean.gx = lean.gy = 0; }; const over = hover === true ? box : hover; if (over) { over.addEventListener('pointermove', enter, { passive: true }); over.addEventListener('pointerleave', leave); }
  let wait = null, calm = idle ? 1 : 0, za = 0, xa = 0; const get = () => wait ||= model(id, opt).then(o => { if (!alive) return free(o); m = o; o.set(opt); scene.add(o); dirty = 2; }).catch(() => { });
  const stop = run((dt, t) => {
    const b = box.getBoundingClientRect(); if (b.bottom < -400 || b.top > innerHeight + 400 || !c.clientWidth) return; get(); if (!m || b.bottom < 0 || b.top > innerHeight) return;
    const moving = orb.step(dt), k = 1 - Math.exp(-dt * 9), dx = (lean.gx - lean.x) * k, dy = (lean.gy - lean.y) * k; lean.x += dx; lean.y += dy; const live = idle && !orb.touched; /* taking hold keeps the little turn it was swaying with, and the swaying comes back slowly */ if (!live && calm) orb.q.premultiply(sway.setFromAxisAngle(Z, za)).premultiply(sway.setFromAxisAngle(X, xa)); calm = live ? Math.min(1, calm + dt * .6) : 0; const s = calm * calm * (3 - 2 * calm); za = s * Math.sin(t * .5) * .32; xa = s * Math.sin(t * .37) * .08;
    if (moving || live || Math.abs(dx) + Math.abs(dy) > 1e-4) dirty = 2; if (!dirty) return;
    m.quaternion.copy(orb.q); const a = lean.x * .62 + za, e = lean.y * .42 + xa; m.quaternion.premultiply(sway.setFromAxisAngle(Z, a)).premultiply(sway.setFromAxisAngle(X, e));
    const rest = dirty === 1; try { if (!draw(c, scene, cam, rest ? 2 : quality.ss)) return; } catch { alive = false; stop(); return; } dirty--; if (live) dirty = 2; box.classList.add('live');
  });
  return c.piece = { orb, set(k) { opt = k; m?.set(k); dirty = 2; }, to(a, b) { orb.to(pose(a, b)); }, nudge(a, b = 0) { orb.touched = true; orb.goal = null; orb.v.set(a * 3, b * 3); }, end() { alive = false; stop(); free(m); m = null; ro.disconnect(); orb.end(); if (over) { over.removeEventListener('pointermove', enter); over.removeEventListener('pointerleave', leave); } c.remove(); } };
}
