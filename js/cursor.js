/* a glossy gold drop that stretches when fast; frosted glass with a word over things you can drag or open */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const el = document.createElement('div'); el.className = 'cursor'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i><b></b></i><span></span>'; document.body.append(el);
  const shape = el.firstChild, drop = shape.firstChild, word = el.lastChild, soft = matchMedia('(prefers-reduced-motion: reduce)');
  const c = { x: 0, y: 0, vx: 0, vy: 0, size: 12, on: 0, press: 1, angle: 0, pull: 0 }; let tx = 0, ty = 0, seen = false, down = false, goal = 12, text = '', under = null, last = 0, beat = 0;
  const say = t => { if (t === text) return; text = t; if (t) word.textContent = t; };
  function look(e) {
    under = e; const at = q => e?.closest?.(q); el.classList.toggle('field', !!at('input:not([type=checkbox],[type=radio],[type=range]),select,textarea')); const w = at('.ringbox.grab') ? 'Drag' : at('button,label,.btn') ? '' : at('[data-cursor]')?.dataset.cursor || '';
    say(w); goal = w ? 78 : at('.btn') ? 11 : at('a,button,label,input') ? 42 : 12;
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX; ty = e.clientY; if (!seen) { seen = true; c.x = tx; c.y = ty; document.documentElement.classList.add('own-cursor'); } if (e.target !== under) look(e.target); }, { passive: true });
  addEventListener('pointerdown', () => down = true); addEventListener('pointerup', () => { down = false; setTimeout(() => seen && look(document.elementFromPoint(tx, ty)), 60); }); addEventListener('pointercancel', () => down = false);
  document.documentElement.addEventListener('pointerleave', () => { seen = false; document.documentElement.classList.remove('own-cursor'); });
  /* the top layer keeps it above the open bag */
  const box = document.querySelector('.side'), lift = () => { if (!el.showPopover) { (box.open ? box : document.body).append(el); return; } if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); }; el.popover = 'manual'; lift(); new MutationObserver(lift).observe(box, { attributeFilter: ['open'] });
  requestAnimationFrame(function tick(now) {
    requestAnimationFrame(tick); if (seen && ++beat % 10 === 0) look(document.elementFromPoint(tx, ty));   // the page can change under a cursor that is not moving
    const dt = Math.min(now - last, 50) / 1000 || .016; last = now; const ease = r => 1 - Math.exp(-dt * r), k = soft.matches && document.documentElement.classList.contains('calm') ? 1 : ease(22);
    const ox = c.x, oy = c.y; c.x += (tx - c.x) * k; c.y += (ty - c.y) * k; c.vx += ((c.x - ox) / dt - c.vx) * ease(26); c.vy += ((c.y - oy) / dt - c.vy) * ease(26);
    const v = k === 1 ? 0 : Math.hypot(c.vx, c.vy); if (v > 40) c.angle = Math.atan2(c.vy, c.vx);
    c.pull += (Math.min(v / 1700, 1) - c.pull) * ease(20); c.size += (goal - c.size) * ease(13); c.press += ((down ? .82 : 1) - c.press) * ease(20); c.on += ((seen ? 1 : 0) - c.on) * ease(14);
    const long = 1 + c.pull * .55, thin = 1 - c.pull * .50, dot = 1 - Math.min(1, Math.max(0, (c.size - 14) / 16)), solid = Math.max(dot, Math.min(1, Math.max(0, (c.pull - .28) / .3)));
    el.style.transform = `translate3d(${c.x}px,${c.y}px,0)`; el.style.opacity = c.on; const s = c.size * c.press;
    shape.style.width = s * long + 'px'; shape.style.height = s * thin + 'px'; shape.style.transform = `translate(-50%,-50%) rotate(${c.angle}rad)`; drop.style.opacity = solid; word.style.opacity = text && c.size > goal * .7 ? 1 : 0;
  });
}
