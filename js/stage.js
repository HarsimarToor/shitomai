/* A live 3D picture inside a scroll story. Sizes are in millimetres: `tall` of them fit the height, and never fewer than `wide` across. */
import { T, draw, quality, free } from './gl.js'; import { story } from './story.js';
export function stage3d(el, { tall = 60, wide = 40, tilt = 0, frame }) {
  const cv = el.querySelector('canvas'), scene = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 4000); cam.up.set(0, 0, 1);
  const at = { cv, scene, cam, H: tall, W: 1, k: 1, still: 0, sig: '' }; let bad = false;
  const st = story(el, (S, dt, t) => {
    const asp = S.w / S.h; at.H = typeof tall === 'function' ? tall(S, asp) : Math.max(tall, (typeof wide === 'function' ? wide(asp) : wide) / asp); at.W = at.H * asp; at.k = S.h / at.H; const d = at.H / 2 / Math.tan(10 * Math.PI / 180); cam.position.set(0, -d * Math.cos(tilt), d * Math.sin(tilt)); cam.lookAt(0, 0, 0); at.d = d;
    const busy = frame(at, S, dt, t); if (busy === null || bad) return; if (busy || S.dirty) at.still = 3; if (!at.still) return; if (at.drawn && quality.half && (at.odd = !at.odd)) return; if (at.drawn) quality.note(dt * 1000);
    try { if (!draw(cv, scene, cam, quality.ss)) return; at.still--; if (!at.drawn) { at.drawn = true; dispatchEvent(new Event('live3d')); } } catch (e) { bad = true; el.classList.add('flat'); }
  });
  /* page pixels to millimetres on the plane through the middle */
  at.point = (x, y, out = new T.Vector3()) => out.set((x / innerWidth - .5) * at.W, 0, (.5 - y / innerHeight) * at.H);
  const end = st.end; return Object.assign(st, { at, end() { end(); free(scene); } });
}
