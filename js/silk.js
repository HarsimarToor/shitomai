/* The room behind the whole site: one sheet of real satin, photographed under six lamps. The lamp nearest your cursor shines the most, so the cloth answers your hand. */
import { run, clamp } from './tick.js'; import { T, world, quality } from './gl.js';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/* shadow, cloth, shine */
export const ROOMS = {
  wine: ['#0b0103', '#5c0a17', '#ff9c84'], sea: ['#01040d', '#0b2a63', '#a9c8ff'], leaf: ['#010805', '#07462f', '#a9efc6'], ash: ['#030304', '#26282e', '#e9ebf1'],
  rain: ['#02060a', '#173a50', '#bfe4f5'], rose: ['#0b0303', '#713021', '#ffc3a0'], pearl: ['#b7a89c', '#e4d9cf', '#fffdf9'] };
const lights = [[-.05, .02], [.5, -.12], [1.05, .02], [-.02, 1.01], [.5, 1.2], [1.05, .98]];
const FS = `#version 300 es
precision highp float; uniform sampler2D A,B; uniform vec2 res; uniform vec3 lo,mid,hi; uniform float w[6]; uniform float t,dim,dust,pale; uniform vec2 slip; uniform vec2 m; uniform vec2 way; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float one(int i,vec2 p){ vec2 q=vec2(p.x,(float(i%3)+clamp(p.y,.002,.998))/3.); float v=i<3?textureLod(A,q,0.).r:textureLod(B,q,0.).r; return v*v; }
float motes(vec2 p,float s,float k){ vec2 g=p*s+vec2(t*.05*k,-t*.11*k),c=floor(g),f=fract(g)-.5; float r=h(c+k*7.),a=h(c+3.1+k); if(r>.34) return 0.; vec2 d=f-(vec2(a,h(c+9.7))-.5)*.7; float z=.010+.022*h(c+5.5); return smoothstep(z,z*.15,length(d))*(.25+.75*pow(.5+.5*sin(t*(.6+a*1.7)+a*40.),3.)); }
void main(){ vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),c=(f-.5*res)/max(res.x/1.,res.y/.6)*.93; vec2 p=vec2(c.x,c.y/.6)+.5+slip; p+=.0035*vec2(sin(p.y*7.+t*.31),cos(p.x*6.-t*.27)); p=abs(p); p=1.-abs(1.-p); p=mix(p,1.-p,way);
  float v=0.; for(int i=0;i<6;i++) if(w[i]>.01) v+=w[i]*one(i,p); vec2 u=(f-m)/res.y; v*=.72+.75*exp(-dot(u,u)*2.6); float x=sqrt(clamp(v,0.,1.6)); vec2 e=(f/res-.5); float ring=1.-smoothstep(.30,.95,length(e*vec2(1.,.92)))*.72;
  vec3 k=pale>.5?mix(lo,mid,smoothstep(0.,.42,x)):mix(lo,mid,smoothstep(0.,.62,x)); k=mix(k,hi,pow(smoothstep(.40,1.25,x),1.35)); k*=mix(ring,1.-(1.-ring)*.22,pale)*dim; vec2 g=c*vec2(1.); float d=motes(g,9.,1.)+motes(g+4.,15.,1.7)*.7+motes(g+9.,26.,2.4)*.5; k+=vec3(1.,.80,.46)*d*dust; k+=(h(f+fract(t)*61.)-.5)/160.; o=vec4(k,1.); }`;
const cv = document.createElement('canvas'); cv.className = 'silk'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
export const room = { name: 'wine', dim: 1, dust: .35, way: [0, 0] };
const now = { lo: hex(ROOMS.wine[0]), mid: hex(ROOMS.wine[1]), hi: hex(ROOMS.wine[2]), dim: 1, dust: 0, pale: 0, x: .7, y: .25, gx: .7, gy: .25, seen: false }; const lin = v => Math.pow(v, 2.2);
addEventListener('pointermove', e => { now.gx = e.clientX / innerWidth; now.gy = e.clientY / innerHeight; now.seen = e.pointerType !== 'touch'; }, { passive: true });
const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
if (!g) document.documentElement.classList.add('nosilk'); else {
  let pr, U = null, ok = 0, bad = false, fresh = true; const tex = [];
  const make = () => { const s = (k, c) => { const x = g.createShader(k); g.shaderSource(x, c); g.compileShader(x); return x; }; pr = g.createProgram(); g.attachShader(pr, s(g.VERTEX_SHADER, `#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0.,1.); }`)); g.attachShader(pr, s(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); U = null;
    const s2 = innerWidth * Math.min(devicePixelRatio, 2) < 1100 ? '-s' : ''; ok = 0; ['a', 'b'].forEach((k, i) => { const im = new Image(); im.src = `a/satin1${k}${s2}.webp`; im.decode().then(() => { g.activeTexture(g.TEXTURE0 + i); tex[i] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex[i]); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, im); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); ok++; fresh = true; }).catch(() => { }); }); };
  /* the card translates the drawing rules in the background; asking for the answer too early would stop the page */
  const par = g.getExtension('KHR_parallel_shader_compile'), linked = () => { if (U) return true; if (par && !g.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return false; if (!g.getProgramParameter(pr, g.LINK_STATUS)) { if (!bad) console.error(g.getProgramInfoLog(pr)); bad = true; return false; } g.useProgram(pr); const c = {}; U = n => c[n] ??= g.getUniformLocation(pr, n); g.uniform1i(U('A'), 0); g.uniform1i(U('B'), 1); return true; };
  make(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = 0; }); cv.addEventListener('webglcontextrestored', make);
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; fresh = true; } }; addEventListener('resize', size); size();
  let beat = 0, here = null; const wt = new Float32Array(6);
  run((dt, t) => {
    if (++beat % 5 === 1) { here = null; for (const s of document.querySelectorAll('[data-room]')) { const r = s.getBoundingClientRect(); if (r.top <= innerHeight * .55 && r.bottom > innerHeight * .55) here = s; } if (here) { room.name = here.dataset.room; if (!here.matches('.story')) { room.dim = 1; room.dust = here.dataset.room === 'pearl' ? 0 : .3; } } }
    const k = 1 - Math.exp(-dt * 3.2), to = ROOMS[room.name] || ROOMS.wine, pale = room.name === 'pearl' ? 1 : 0; ['lo', 'mid', 'hi'].forEach((n, i) => { const c = hex(to[i]); for (let j = 0; j < 3; j++) now[n][j] += (c[j] - now[n][j]) * k; }); now.dim += (room.dim - now.dim) * (1 - Math.exp(-dt * 6)); now.dust += (room.dust - now.dust) * k; now.pale += (pale - now.pale) * k;
    world.value.set(lin(now.mid[0]) * 1.1 + .006, lin(now.mid[1]) * 1.1 + .006, lin(now.mid[2]) * 1.1 + .006).multiplyScalar(now.dim * (1 - now.pale * .8));
    if (ok < 2 || !linked() || (!fresh && beat % (quality.level > 2 ? 3 : 2))) return; if (fresh) { fresh = false; cv.classList.add('on'); } if (!now.seen) { now.gx = .62 + Math.sin(t * .21) * .34; now.gy = .30 + Math.cos(t * .17) * .24; } const q = 1 - Math.exp(-dt * 6); now.x += (now.gx - now.x) * q; now.y += (now.gy - now.y) * q;
    let sum = 0; lights.forEach(([lx, ly], i) => { const x = room.way[0] ? 1 - lx : lx, y = room.way[1] ? 1 - ly : ly, d = (x - now.x) ** 2 + ((y - now.y) * .8) ** 2; sum += wt[i] = Math.exp(-d * 4.2) + .03; }); for (let i = 0; i < 6; i++) wt[i] = wt[i] / sum * 1.05;
    g.viewport(0, 0, cv.width, cv.height); g.uniform2f(U('res'), cv.width, cv.height); for (const n of ['lo', 'mid', 'hi']) g.uniform3fv(U(n), now[n]); g.uniform1fv(U('w'), wt); g.uniform1f(U('t'), t % 1000); g.uniform1f(U('dim'), now.dim); g.uniform1f(U('dust'), now.dust); g.uniform1f(U('pale'), now.pale); const s = scrollY / innerHeight; g.uniform2f(U('slip'), (now.x - .5) * -.012, clamp(Math.sin(s * .55) * .03, -.04, .04)); g.uniform2f(U('way'), room.way[0], room.way[1]); g.uniform2f(U('m'), now.x * cv.width, now.y * cv.height); g.drawArrays(g.TRIANGLES, 0, 3);
  });
}
