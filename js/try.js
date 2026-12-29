/* Try a ring on: the camera picture stays on this device. Hand tracking by MediaPipe, loaded only on this page. */
import { choose, addBtn } from './parts.js'; import { METALS, piece, peso } from './config.js'; import { run } from './tick.js';
export function tryon(root, id) {
  let ring = id === 'sinag' ? 'sinag' : 'tala', metal = 'y', alive = true, mode = '', hands = null, stream = null, still = null, last = null, seen = 0; const pic = new Image(), all = new Image(), dim = new Image(), sm = {};
  root.innerHTML = `<section class="try" data-room="leaf"><div class="cam"><canvas></canvas><div class="ask"><h2>Hold up the back of your hand</h2><p>The ring finds your fourth finger and stays on it. The picture never leaves this device.</p><div class="row"><button class="btn" data-cam>Use my camera</button><label class="btn line" tabindex="0">Use a photo<input type="file" accept="image/*" hidden></label><button class="btn line" data-demo>Use a sample hand</button></div></div><p class="say" role="status"></p></div>
  <aside class="trybar"><h1>Try a ring on</h1><div class="tabs"><button data-r="tala">Tala</button><button data-r="sinag">Sinag</button></div><div class="pick" data-metal></div><div class="row" style="margin-top:26px"><strong class="price"></strong><button class="btn" data-add>Add to bag</button></div><p class="note" style="color:#cbb9ae">Works best with fingers slightly apart, in good light.</p></aside></section>`;
  const $ = s => root.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), say = $('.say'), vid = document.createElement('video'); vid.playsInline = vid.muted = true;
  const set = () => { pic.src = `a/ringf-${ring}-${metal}.webp`; all.src = `a/ringb-${ring}-${metal}.webp`; dim.src = `a/shade-${ring}.webp`; root.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === ring)); $('.price').textContent = peso(piece(ring).price); }; set(); pic.onload = all.onload = dim.onload = () => { if (still) paint(still, last); };
  root.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { ring = b.dataset.r; set(); }); choose($('[data-metal]'), 'Metal', Object.entries(METALS).map(([k, m]) => [k, m.name, m.dot]), metal, k => { metal = k; set(); }); addBtn($('[data-add]'), () => ({ id: ring, opt: metal, size: 6.5 }));
  async function model(kind) {
    if (!hands) { say.textContent = 'Getting the hand tracker ready…'; const base = new URL('try/', document.baseURI).href, v = await import(base + 'vision_bundle.mjs'); const f = { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' }; hands = await v.HandLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: base + 'hand_landmarker.task', delegate: 'CPU' }, runningMode: kind, numHands: 1 }); hands.kind = kind; }
    if (hands.kind !== kind) { await hands.setOptions({ runningMode: kind }); hands.kind = kind; } say.textContent = ''; return hands;
  }
  /* Where the finger really ends on both sides: a small strip is cut across it, and the strongest change of colour on each side is its edge. */
  const N = 160, M = 16, cut = document.createElement('canvas'), cx = cut.getContext('2d', { willReadFrequently: true }); cut.width = N; cut.height = M;
  function edges(src, w, h, a, u, len, wide, t) {
    const span = Math.max(wide * 1.9, 12), k = N / span, deep = len * .1, m = M / deep, px = a.x + u.x * len * t, py = a.y + u.y * len * t; /* across the finger = (-u.y, u.x) */
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, N, M); cx.setTransform(-u.y * k, u.x * m, u.x * k, u.y * m, N / 2 + (u.y * px - u.x * py) * k, M / 2 - (u.x * px + u.y * py) * m); cx.drawImage(src, 0, 0, w, h);
    const d = cx.getImageData(0, 0, N, M).data, c = []; for (let x = 0; x < N; x++) { const v = [0, 0, 0]; for (let y = 0; y < M; y++) for (let q = 0; q < 3; q++) v[q] += d[(y * N + x) * 4 + q] / M; c.push(v); }
    const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), half = wide / 2 * k, out = [];
    for (const side of [-1, 1]) { let best = 0, at = half, sum = 0, mid = 0; const g = []; for (let q = Math.round(half * .55); q < Math.min(half * 1.6, N / 2 - 4); q++) { const x = Math.round(N / 2 + side * q), e = far(c[x - 2], c[x + 2]) * Math.exp(-(((q - half) / (half * .42)) ** 2)); g.push([q, e]); if (e > best) { best = e; at = q; } }
      if (best > 14) { for (const [q, e] of g) if (Math.abs(q - at) < 4) { sum += e; mid += e * q; } at = mid / sum; } else at = half; const X = q => c[Math.max(0, Math.min(N - 1, Math.round(N / 2 + side * q)))]; out.push(at / k * side, best > 14 && far(X(at - 5), X(at + 5)) > 60); }
    return { lo: out[0], gapLo: out[1], hi: out[2], gapHi: out[3] };
  }
  function paint(src, L) {
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height; if (!w) return;
    const k = Math.min(Math.max(cv.clientWidth / w, cv.clientHeight / h) * Math.min(devicePixelRatio || 1, 2) || 1, 2600 / w), K = Math.max(k, Math.min(1, 1600 / w)), W = Math.round(w * K), H = Math.round(h * K); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g.imageSmoothingQuality = 'high'; g.save(); if (mode === 'cam') { g.translate(W, 0); g.scale(-1, 1); } g.scale(K, K); g.drawImage(src, 0, 0, w, h);
    if (L && [pic, all, dim].every(i => i.complete && i.naturalWidth)) {
      const q = i => ({ x: L[i].x * w, y: L[i].y * h }), a = q(13), b = q(14), i5 = q(5), i17 = q(17), len = Math.hypot(b.x - a.x, b.y - a.y) || 1, palm = Math.hypot(i5.x - i17.x, i5.y - i17.y), wide = Math.min(Math.max(palm * .285, len * .36), len * .62), u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len }, T = .64;
      const e = edges(src, w, h, a, u, len, wide, T), n = { x: a.x + u.x * len * T, y: a.y + u.y * len * T, r: Math.atan2(-u.y, -u.x), lo: e.lo, hi: e.hi };
      if (sm.x === undefined || still) Object.assign(sm, n); else { const k = .5; sm.x += (n.x - sm.x) * k; sm.y += (n.y - sm.y) * k; sm.lo += (n.lo - sm.lo) * .25; sm.hi += (n.hi - sm.hi) * .25; let d = n.r - sm.r; d = Math.atan2(Math.sin(d), Math.cos(d)); sm.r += d * k; }
      /* The ring picture was made for a finger pointing 24.4 degrees down from tip to base. In it the inside of the band is INNER wide, centred on (MX, MY). */
      const INNER = 556, MX = 433, MY = 461, s = (sm.hi - sm.lo) / INNER, r0 = 24.4 * Math.PI / 180, far = 4000, side = (y0, y1, fn) => { g.save(); g.beginPath(); g.rect(-far, y0, far * 2, y1 - y0); g.clip(); g.rotate(-r0); g.scale(s, s); fn(); g.restore(); };
      /* turned like this, "across the finger" runs the other way round: -(-u.y, u.x) */
      const top = -sm.hi, low = -sm.lo; g.translate(sm.x, sm.y); g.rotate(sm.r); const c = (top + low) / 2; g.translate(0, c); const A = top - c, B = low - c;
      side(e.gapHi ? A : -far, e.gapLo ? B : far, () => { g.globalAlpha = .85; const z = 448 / 358.4 * pic.naturalWidth / dim.naturalWidth; g.drawImage(dim, -MX - 108, -MY - 91, dim.naturalWidth * z, dim.naturalHeight * z); });
      const back = () => g.drawImage(all, -MX, -MY); if (e.gapHi) side(-far, A, back); if (e.gapLo) side(B, far, back);
      side(-far, far, () => g.drawImage(pic, -MX, -MY));
    } g.restore();
  }
  const quiet = () => { $('.ask').style.display = 'none'; };
  async function photo(src, m) { mode = m; stop(); quiet(); still = src; last = null; paint(src, null); try { const r = (await model('IMAGE')).detect(src); last = r.landmarks[0] || null; say.textContent = last ? '' : 'No hand found in this photo. Try one with the back of the hand facing you.'; } catch (e) { console.warn(e); say.textContent = 'The hand tracker could not start in this browser.'; } if (alive) paint(src, last); }
  const stop = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; };
  $('[data-cam]').onclick = async () => { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } }); } catch { say.textContent = 'The camera is blocked or missing. You can use a photo or the sample hand instead.'; return; } if (!alive) return stop(); mode = 'cam'; still = null; quiet(); vid.srcObject = stream; await vid.play(); try { await model('VIDEO'); } catch (e) { console.warn(e); say.textContent = 'The hand tracker could not start in this browser.'; } };
  $('input[type=file]').onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => photo(i, 'photo'); i.src = URL.createObjectURL(f); }; $('label.btn').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('input[type=file]').click(); } };
  $('[data-demo]').onclick = () => { const i = new Image(); i.onload = () => photo(i, 'photo'); i.src = 'a/hand-sample.webp'; };
  let tv = -1; const off = run(() => { if (mode !== 'cam' || !stream || vid.readyState < 2 || vid.currentTime === tv) return; tv = vid.currentTime; let L = last; if (hands?.kind === 'VIDEO') { const r = hands.detectForVideo(vid, performance.now()); L = r.landmarks[0] || null; if (L) { seen = performance.now(); say.textContent = ''; } else { sm.x = undefined; if (performance.now() - seen > 1200) say.textContent = 'Show the back of your hand to the camera.'; } last = L; } paint(vid, L); });
  return { end() { alive = false; off(); stop(); hands?.close(); } };
}
