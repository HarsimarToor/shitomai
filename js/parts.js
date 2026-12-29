/* small shared pieces: cards, doors, option buttons, sizes, bag */
import { PIECES, METALS, GEMS, CATS, BRAND, piece, peso } from './config.js'; import { viewer, still } from './view.js';
export const optName = (id, o) => id === 'bakunawa' ? GEMS[o || 'blood'].name : METALS[o || 'y'].name;
export function cards(box, list = PIECES, metal = 'y') {
  box.innerHTML = list.map(p => `<a class="card" href="#piece-${p.id}" data-id="${p.id}" data-cursor="View" draggable="false"><span class="pic t-${p.cat}"><img src="${still(p.id, p.metals ? metal : 'blood')}" alt="${p.name}, ${p.short.toLowerCase()}" loading="lazy" draggable="false"></span><b>${p.name}</b><small>${p.short}</small><em>${peso(p.price)}</em></a>`).join('');
  const vs = [...box.querySelectorAll('.card')].map(c => { const p = piece(c.dataset.id), v = viewer(c.firstElementChild, p.id, p.metals ? metal : 'blood', { hover: true }); keep(c, v); return v; });
  return { end() { vs.forEach(v => v.end()); } };
}
/* a drag turns the piece, a plain click still opens it */
const keep = (a, v) => a.addEventListener('click', e => { if (v.orb.moved > 6) { e.preventDefault(); v.orb.moved = 0; } });
const DOORS = [['rings', 'tala', 'A straight bar, closed around a finger'], ['necklaces', 'bituin', 'A rough stone, cut face by face'], ['bracelets', 'seda', 'Rain and silk, held in gold'], ['pendants', 'buwan', 'Things that swing when you move']];
export const doors = skip => `<section data-room="ash" class="doors${skip ? ' three' : ''}" aria-label="Collections">${DOORS.filter(d => d[0] !== skip).map(([k, id, t]) => `<a href="#${k}" class="t-${k}" data-id="${id}" data-cursor="Open" draggable="false"><i class="hold"><img src="${still(id)}" alt="" loading="lazy" draggable="false"></i><span><b>${CATS[k]}</b><small>${t}</small></span></a>`).join('')}</section>`;
doors.live = root => { const vs = [...root.querySelectorAll('.doors a')].map(a => { const v = viewer(a.querySelector('.hold'), a.dataset.id, 'y', { hover: a }); keep(a, v); return v; }); return () => vs.forEach(v => v.end()); };
export const grabzone = '<div class="zone" data-cursor="Drag"></div>';
export const teaser = `<section class="teaser" data-room="rose"><img src="a/hand-wide.webp" alt="A diamond ring on a hand" loading="lazy"><div><h2>See it on your own hand</h2><p>Open the camera or a photo, and a ring sits on your finger. Nothing leaves your device.</p><a class="btn slip" href="#try">Try a ring on</a></div></section>`;
export const foot = () => `<footer class="foot" data-room="sea"><img src="a/bag.webp" alt="A deep blue gift bag with a gold serpent as its handle" loading="lazy"><div><h2>It leaves in this</h2><p>Every piece goes home in a bag with a gold serpent for a handle.</p><a class="btn tray" href="#shop">Choose a piece</a></div><small>${BRAND.name} is a concept store. The brand, pieces and prices are samples made for this demo, and nothing here can be bought.<span class="credit">Demo website by <a href="https://simmerlyweb.vercel.app" target="_blank" rel="noopener"><img src="a/simmerly-web.webp" alt="Simmerly Web" width="670" height="128"></a></span></small></footer>`;
let uid = 0;
export function choose(box, label, items, now, on) {
  const n = 'o' + ++uid; box.innerHTML = `<span class="lab">${label} <b>${items.find(i => i[0] === now)[1]}</b></span><div class="dots" role="radiogroup" aria-label="${label}">${items.map(([k, t, c]) => `<label title="${t}"><input type="radio" name="${n}" value="${k}" ${k === now ? 'checked' : ''}><i style="--c:${c}"></i><span class="sr">${t}</span></label>`).join('')}</div>`;
  box.onchange = e => { box.querySelector('.lab b').textContent = items.find(i => i[0] === e.target.value)[1]; on(e.target.value); }; return k => { const i = box.querySelector(`input[value="${k}"]`); if (i) { i.checked = true; box.querySelector('.lab b').textContent = items.find(x => x[0] === k)[1]; } };
}
export const usSize = mm => Math.round(((mm - 11.63) / .8128) * 2) / 2;   // inside diameter in mm to US ring size
export function sizes(box) {
  let mm = 16.9; const show = () => { box.querySelector('.lab b').textContent = `US ${usSize(mm)}, ${mm.toFixed(1)} mm`; box.querySelector('.hoop').style.setProperty('--d', mm); };
  box.innerHTML = `<span class="lab">Size <b></b></span><div class="size"><i class="hoop" aria-hidden="true"></i><input type="range" min="14.1" max="21.3" step=".4" value="${mm}" aria-label="Ring size, inside diameter in millimetres"></div>`; box.querySelector('input').oninput = e => { mm = +e.target.value; show(); }; show(); return () => usSize(mm);
}
/* bag, kept only in this browser */
const KEY = 'shitomai-bag'; export let bag = []; try { bag = JSON.parse(localStorage.getItem(KEY)) || []; } catch { } bag = bag.filter(b => piece(b.id));
export const total = () => bag.reduce((s, b) => s + piece(b.id).price * b.n, 0), count = () => bag.reduce((s, b) => s + b.n, 0);
export function save() { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { } dispatchEvent(new Event('bag')); }
export function add(x) { const s = bag.find(b => b.id === x.id && b.opt === x.opt && b.size === x.size); s ? s.n = Math.min(9, s.n + 1) : bag.push({ ...x, n: 1 }); save(); dispatchEvent(new Event('bagopen')); }
export const clear = () => { bag.length = 0; save(); };
export function addBtn(b, get) { b.onclick = () => add(get()); }
export const lines = () => bag.map((b, i) => { const p = piece(b.id); return `<li><img src="${still(b.id, b.opt)}" alt=""><div><b>${p.name}</b><small>${optName(b.id, b.opt)}${b.size ? `, US ${b.size}` : ''}</small><span class="qty"><button data-less="${i}" aria-label="One less ${p.name}">−</button><b>${b.n}</b><button data-more="${i}" aria-label="One more ${p.name}">+</button></span></div><em>${peso(p.price * b.n)}</em></li>`; }).join('');
export function bagClicks(box, again) { box.addEventListener('click', e => { const l = e.target.closest('[data-less]'), m = e.target.closest('[data-more]'); if (!l && !m) return; const i = +(l || m).dataset[l ? 'less' : 'more']; if (m) bag[i].n = Math.min(9, bag[i].n + 1); else if (--bag[i].n < 1) bag.splice(i, 1); save(); again(); }); }
