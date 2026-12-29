import { T } from './gl.js'; import { room } from './silk.js'; import { Serpent } from './serpent.js'; import { Orbit, pose, HANG } from './view.js'; import { stage3d } from './stage.js'; import { clamp, mix, span, small, ease } from './tick.js'; import { BRAND, GEMS, piece, peso } from './config.js'; import { cards, doors, foot, choose, sizes, addBtn, teaser, grabzone } from './parts.js';
const V = T.Vector3, Z = new V(0, 0, 1), X = new V(1, 0, 0), LEN = 80;
/* One long line in space: resting coil, raised neck, a wide loop across the page, then the ring. The body always lies on it, so it moves the way a snake does. */
function road(sn, wideScreen) {
  const pts = [], up = [], push = (p, o) => { pts.push(p); up.push(o); };
  /* it comes in from far away on the right, folds under itself and rises, and its head hangs over the brand name */
  const X0 = wideScreen ? 1.2 : 0, Z0 = wideScreen ? 1.9 : 3.7, line0 = new T.CatmullRomCurve3((wideScreen ? [[86, 40, 14], [62, 32, 11], [42, 25, 7.5], [26, 18.5, 3.2], [14, 13, -2.2], [5, 9.5, -6.4], [-3.4, 6.6, -7.4], [-7.0, 3.4, -5.6], [-5.0, .9, -3.0], [-1.7, .5, -1.0], [-.1, -1.3, .75], [.1, -4.2, .75]] : [[80, 44, 6], [52, 34, 8], [28, 24, 5], [11, 16, -1], [3.5, 11, -6.5], [-2.6, 7, -8.6], [-4.4, 3.4, -6.8], [-3.2, 1.0, -3.8], [-1.0, .5, -1.4], [0, -1.3, .75], [.1, -4.2, .75]]).map(p => new V(p[0] + X0, p[1], p[2] + Z0)), false, 'centripetal'), L0 = line0.getLength(), n0 = Math.round(L0 / .5);
  for (let i = 0; i <= n0; i++) { const u = i / n0, g = ease((u * L0 - (L0 - 15)) / 11); push(line0.getPointAt(u), new V(0, -(1 - g), .5 + .5 * g)); }
  const hero = pts.length - 1, h = pts.at(-1);
  /* across the page and around the words */
  const c = wideScreen ? { x: -21, z: 1 } : { x: 0, z: 13 }, start = new V(), so = new V(); sn.coil(-LEN, start, so); const start2 = new V(), tmp = new V(); sn.coil(-LEN + 1.5, start2, tmp); const q = pose(.34, .55), k = RING, place = p => p.multiplyScalar(k).applyQuaternion(q).add(new V(c.x, 0, c.z)); place(start); place(start2); const sd = start2.clone().sub(start).normalize();
  const via = wideScreen ? [[-.5, -9.5, -1.6], [-6, -14, -6], [-17, -14, -9], [-28, -11, -3], [-29, -8, 10], [-15, -6, 19.5], [4, -4, 20], [21, -2, 14], [27, 0, 1], [20, 2, -13], [3, 4, -20], [-12, 2, -19.5]] : [[-1.5, -9.5, -.6], [-6.5, -12, -1], [-12, -10, 3], [-13.5, -8, -5], [-10.5, -5, -14.5], [-1, -2, -18], [8.5, 0, -11.5]];
  const line = new T.CatmullRomCurve3([pts.at(-3), h, ...via.map(p => new V(...p)), start.clone().addScaledVector(sd, -7), start], false, 'centripetal'), M = 260, LL = line.getLength(), skip = pts.at(-3).distanceTo(h);
  for (let i = 1; i <= M; i++) { const u = (skip + (LL - skip) * i / M) / LL, t = i / M, p = line.getPointAt(u), o = new V(0, 0, 1).multiplyScalar(1 - ease(t / .16)).add(new V(0, -1, .35).multiplyScalar(ease(t / .16))); o.lerp(radial(sn, q), ease((t - .82) / .18)); push(p, o); }
  const ringFrom = pts.length - 1; for (let i = 1; i <= 160; i++) { const p = new V(), o = new V(); sn.coil(-LEN + LEN * i / 160, p, o); push(place(p), o.applyQuaternion(q)); }
  /* even steps, then round off every tight corner: a real body has no sharp bends */
  const heroAt = pts[hero].clone(); { const D = [0]; for (let i = 1; i < pts.length; i++) D.push(D[i - 1] + pts[i].distanceTo(pts[i - 1])); const endAt = D[ringFrom], n2 = Math.round(D.at(-1) / .5), A = [], B = []; let j = 0; for (let i = 0; i <= n2; i++) { const s = D.at(-1) * i / n2; while (j < D.length - 2 && D[j + 1] < s) j++; const t = (s - D[j]) / (D[j + 1] - D[j] || 1); A.push(pts[j].clone().lerp(pts[j + 1], t)); B.push(up[j].clone().lerp(up[j + 1], t)); }
    const last = Math.round(endAt / .5) + 6; for (let k = 0; k < 3; k++) for (const L of [A, B]) { const C = L.map(v => v.clone()); for (let i = 1; i < last; i++) { const m = Math.min(i, 5, last - i); L[i].set(0, 0, 0); for (let q = -m; q <= m; q++) L[i].add(C[i + q]); L[i].divideScalar(2 * m + 1); } } pts.length = up.length = 0; pts.push(...A); up.push(...B); pts.last = last; }
  let near = 0; for (let i = 1; i < pts.length * .7; i++) if (pts[i].distanceTo(heroAt) < pts[near].distanceTo(heroAt)) near = i;
  /* the back stays on top without twisting: carry the direction along the line, and spread what is left of the turn over the whole way to the ring */
  { const tan = i => pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), Q = new T.Quaternion(), flat = (o, t) => o.addScaledVector(t, -o.dot(t)).normalize();
    flat(up[near], tan(near)); let a = tan(near); for (let i = near - 1; i >= 0; i--) { const b = tan(i); up[i] = flat(up[i + 1].clone().applyQuaternion(Q.setFromUnitVectors(a, b)), b); a = b; }
    a = tan(near); const E = pts.last - 6, goal = flat(up[E].clone(), tan(E)); for (let i = near + 1; i <= E; i++) { const b = tan(i); up[i] = flat(up[i - 1].clone().applyQuaternion(Q.setFromUnitVectors(a, b)), b); a = b; }
    const tE = tan(E), off = Math.atan2(new V().crossVectors(up[E], goal).dot(tE), up[E].dot(goal)); for (let i = near + 1; i <= E; i++) up[i].applyAxisAngle(tan(i), off * (i - near) / (E - near)); }
  /* measure it once, then read it by length. In the ring the body is as long as it is there */
  const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const read = (s, p, o) => { let a = 0, b = S.length - 1; s = clamp(s, 0, S[b]); while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? a = m : b = m; } const t = (s - S[a]) / (S[b] - S[a] || 1); p.lerpVectors(pts[a], pts[b], t); o.lerpVectors(up[a], up[b], t); };
  return { read, hero: S[near], total: S.at(-1), ring: S.at(-1) - S[pts.last - 6], at: new V(c.x, 0, c.z), q, spot: new V(X0, 0, Z0) };
}
const RING = 1.0, radial = (sn, q) => { const p = new V(), o = new V(); sn.coil(-LEN, p, o); return o.applyQuaternion(q); };
export function home(root) {
  const b = piece('bakunawa');
  root.innerHTML = `
  <section class="story night" data-room="wine" id="tale" style="--len:640"><div class="stage">
    <h1 class="mark" data-in="0" data-out=".07" aria-label="${BRAND.name}">${BRAND.name.toUpperCase()}</h1><picture class="first"><source media="(max-width:820px),(max-aspect-ratio:105/100)" srcset="a/first-p.webp"><img src="a/first-w.webp" alt=""></picture><canvas data-full></canvas>
    <div class="cap low" data-in="0" data-out=".06"><p class="lead">Jewelry that looks back</p><div class="row"><a class="btn tray" href="#shop">See all pieces</a><a class="btn line slip" href="#try">Try a ring on</a></div></div>
    <div class="cap eyes" data-in="0" data-out=".06"><div class="pick" data-eyes></div></div>
    <div class="cap ring1" data-in=".27" data-out=".49"><h2>It goes where you look</h2><p>A body of gold scales that bends like the real animal.</p></div>
    <div class="cap turns" data-in=".55" data-out=".73"><h2>Then it becomes a ring</h2><p>The body winds into a band, and the tail tucks in behind the head.</p></div>
    <div class="cap buy" data-in=".80" data-out="1"><h2>${b.name}</h2><p>${b.short}. Drag it any way you like.</p><div class="pick" data-gem></div><div class="pick" data-size></div><div class="row"><strong class="price">${peso(b.price)}</strong><button class="btn" data-add>Add to bag</button><a class="btn line" href="#piece-bakunawa">Details</a></div></div>
    ${grabzone}
  </div></section>
  ${doors()}
  <section class="pale rail" data-room="pearl"><header><h2>Nine pieces</h2><a class="btn line" href="#shop">See them all</a></header><div class="shelf" data-shelf></div></section>
  ${teaser}${foot()}`;
  const el = root.querySelector('#tale'), first = el.querySelector('.first'), buy = el.querySelector('.buy'), zone = el.querySelector('.zone'), doorsEnd = doors.live(root);
  const mouse = { x: 0, y: 0, on: false }, mv = e => { if (e.pointerType === 'touch') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }; addEventListener('pointermove', mv, { passive: true });
  let sn = null, way = null, wide = null, stone = 'blood', off = false, on = false; const rig = new T.Group(), orb = new Orbit(zone, { size: () => zone.clientWidth * .42 }), eye = new V(0, -40, 0), want = new V(), dir = new V(), ax = new V(), lean = new V(), tip = new V(), inv = new T.Quaternion(), sway = new T.Quaternion(); let held = false, calm = 1;
  Serpent.make('y', stone).then(s => { if (off) return; sn = s; s.stone(stone); rig.add(s); }).catch(e => { console.error(e); el.classList.add('flat'); });
  const st = stage3d(el, { tall: (S, a) => { const w = a > 1.05 && !small(), z = span(S.p, .045, .25); return Math.exp(mix(Math.log(w ? Math.max(12.4, 19.5 / a) : Math.max(17, 9.4 / a)), Math.log(w ? Math.max(51, 86 / a) : Math.max(58, 41 / a)), z)); }, tilt: 0, frame(at, S, dt, t) {
    const p = S.p, D = el.dataset; if (!sn) { first.style.opacity = 1 - span(p, .02, .07); return null; } if (!rig.parent) at.scene.add(rig); if (at.drawn) { if (!on) { on = true; first.style.opacity = ''; el.classList.add('ready'); } } else first.style.opacity = 1 - span(p, .02, .07);
    const w = S.w / S.h > 1.05 && !small(); if (w !== wide) { wide = w; way = road(sn, w); at.scene.position.set(0, 0, 0); }
    /* the cloth goes dark while it travels, and comes back for the ring */
    const lost = span(p, .10, .24) * (1 - span(p, .60, .74)); room.dim = 1 - lost * .80; room.dust = .35 + lost * 1.5;
    /* how far along the line the head is */
    const go = clamp((p - .03) / .70), s = mix(way.hero, way.total, go < 1 ? ease(go) * .35 + go * .65 : 1), inRing = span(p, .70, .765), rest = 1 - span(p, .02, .12);
    /* it looks at the cursor, or around the room when there is none. The point it looks at is halfway between it and you */
    if (mouse.on) at.point(mouse.x, mouse.y, want).multiplyScalar(.5); else want.set(way.spot.x + Math.sin(t * .42) * at.W * .22, 0, way.spot.z - at.H * .16 + Math.sin(t * .31) * at.H * .10); want.y = -at.d * .5; eye.lerp(want, 1 - Math.exp(-dt * 11));
    const breathe = rest * Math.sin(t * 1.1) * .010;
    const f = (a, P, o) => { way.read(s + a * (go >= 1 ? way.ring / LEN : 1), P, o); if (rest > 0) { const k = rest * clamp((a + 26) / 20) ** 2; P.x += Math.sin(t * .6 + a * .07) * .16 * k + k * eye.x * .05; P.z += Math.cos(t * .47 + a * .05) * .12 * k; } };
    f(-1, tip, lean); const h = new V(); f(0, h, lean); dir.subVectors(h, tip).normalize(); const amount = mix(mix(.34, .92, rest), .30, inRing), head = h.clone();
    want.subVectors(eye, head); if (inRing > .5) { inv.copy(rig.quaternion).invert(); want.copy(eye).sub(way.at).applyQuaternion(inv).add(way.at).sub(head); }
    want.normalize(); ax.crossVectors(dir, want); const an = Math.atan2(ax.length(), dir.dot(want)); ax.normalize().multiplyScalar(Math.min(an, 1.1) * amount); lean.set(breathe, 0, 0).addScaledVector(new V(0, 1, 0), rest * want.x * .22); ax.add(lean);
    sn.detail(at.k * (at.cv.width / S.w)); sn.pose(f, [ax, mix(mix(17, 9, rest), 11, inRing)]); sn.deep(rest);
    /* the ring can be turned, and walks back to its place when the page scrolls up */
    const free = p > .745; zone.classList.toggle('on', free); let turning = false; /* taking hold of the ring keeps the little turn it was swaying with, and the swaying comes back slowly */ if (free && orb.touched && !held) orb.q.premultiply(sway); held = free && orb.touched; calm = held ? 0 : Math.min(1, calm + dt * .6); if (free) turning = orb.step(dt); else { orb.v.set(0, 0); orb.grab = null; orb.goal = null; orb.touched = false; if (orb.q.w < .99999) { orb.q.slerp(orb.home, 1 - Math.exp(-dt * 10)); turning = true; } }
    const idle = inRing * Math.sin(t * .45) * .22 * calm * calm * (3 - 2 * calm), zoom = mix(1, w ? 1.56 : 1.18, span(p, .72, .80)), to = w ? new V(-at.W * .20, 0, 0) : new V(0, 0, at.H * .20);
    rig.quaternion.copy(orb.q); if (!held) rig.quaternion.premultiply(sway.setFromAxisAngle(Z, idle)); const place = way.at.clone().lerp(to, span(p, .72, .80)); rig.scale.setScalar(zoom); rig.position.copy(way.at).multiplyScalar(-zoom).applyQuaternion(rig.quaternion).add(place);
    const R = 14 * zoom * at.k; if (free) { zone.style.width = zone.style.height = R * 2 + 'px'; zone.style.transform = `translate(${S.w / 2 + place.x * at.k - R}px,${S.h / 2 - place.z * at.k - R}px)`; }
    sn.watch(eye, .11 + .10 * rest * (mouse.on ? clamp(1 - Math.hypot(eye.x - head.x, eye.z - head.z) / (at.H * .3)) : .3)); return true;
  } });
  const pick = choose(buy.querySelector('[data-gem]'), 'Stone', b.gems.map(k => [k, GEMS[k].name, GEMS[k].dot]), stone, k => wear(k)), size = sizes(buy.querySelector('[data-size]')); addBtn(buy.querySelector('[data-add]'), () => ({ id: 'bakunawa', opt: stone, size: size() }));
  /* the stone in its eyes sets the colour of the whole room */
  const ROOM = { blood: 'wine', leaf: 'leaf', sea: 'sea', moon: 'ash' }, wear = k => { stone = k; sn?.stone(k); el.dataset.room = ROOM[k]; for (const i of el.querySelectorAll('.dots input')) if (i.value === k && !i.checked) { i.checked = true; i.closest('.pick').querySelector('.lab b').textContent = GEMS[k].name; } }; choose(el.querySelector('[data-eyes]'), 'Its eyes', b.gems.map(k => [k, GEMS[k].name, GEMS[k].dot]), stone, wear);
  const shelf = cards(root.querySelector('[data-shelf]'));
  return { st, end() { off = true; st.end(); orb.end(); doorsEnd(); shelf.end(); removeEventListener('pointermove', mv); } };
}
