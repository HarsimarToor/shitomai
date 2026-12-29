/* The gold serpent: one body that can follow any line in space, with a head that looks around.
   The body is drawn from maths, and every scale is worked out per dot, so it stays sharp however close you get. */
import { T, raw, geo, breathe, gold, cabochon, uni, night, GOLD, NEUTRAL, ENV, SHV, SEE } from './gl.js';
const N = 161, V = T.Vector3, exp = Math.exp, NU = 901, NV = 180;
export const STONES = { moon: [new V(.62, .76, 1.0), 1], blood: [new V(1.15, .016, .035), 0], sea: [new V(.05, .22, 1.6), 0], leaf: [new V(.02, .85, .28), 0] };
/* scales on the body: x counts rows towards the tail, y runs around. Each one is raised at its tail end, tucked under the one before, with a fine ridge down the middle */
const SCALES = `
  vec2 plate(vec2 k){ float a=(k.x+k.y)*.5,b=(k.x-k.y)*.5; a=fract(a); b=fract(b); float tip=(a+b)*.5,w=a-b,out_=min(1.-a,1.-b),in_=min(a,b); float edge=smoothstep(0.,.13,out_); float h=edge*(.30+.70*tip-.95*w*w-.55*(tip-.45)*(tip-.45)+.20*exp(-w*w*130.)*smoothstep(.12,.4,tip)*(1.-smoothstep(.72,.92,tip)))*smoothstep(-.05,.16,in_); return vec2(h,smoothstep(0.,.20,in_)*.62+.38*smoothstep(0.,.05,out_)); }
  vec2 belly(vec2 k){ float t=fract(k.x*.5); return vec2(smoothstep(0.,.10,1.-t)*(.25+.55*t),smoothstep(0.,.14,t)*.6+.4); }
  vec2 cover(vec2 k){ float b=cos(k.y*.34906585),w=smoothstep(-.66,-.52,b); return w<=0.?belly(k):w>=1.?plate(k):mix(belly(k),plate(k),w); }`;
const TAIL = `
  float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float no2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y); }
  /* polished on the tops, dull and dark with age in the grooves, with the hair-thin lines a polishing cloth leaves */
  vec3 metal(vec3 n,vec3 v,vec3 g,float ao,vec2 m){ float px=length(fwidth(m)),fine=1.-smoothstep(.02,.09,px); float wear=no2(m*3.1)*.6+no2(m*9.7)*.4,line=no2(vec2(m.x*7.+m.y*3.,m.y*160.-m.x*22.))-.5; n=normalize(n+(M[0]*line*.045+M[1]*(no2(m*46.)-.5)*.05)*fine);
    float c=max(dot(n,v),0.); vec3 r=reflect(-v,n); vec3 f=col+(vec3(1.,.97,.92)-col)*pow(1.-c,5.)*.55; float top=smoothstep(.45,.95,ao),aa=log2(max(length(dFdx(r))+length(dFdy(r)),1e-4)*150.); vec3 L=sky(r,clamp(max(mix(4.4,1.1+wear*1.7,top),aa),0.,7.))*.50,soft=sky(n,6.5); float q=min(see(normalize(r*M)),1.);
    vec3 old=col*vec3(.50,.34,.22),base=mix(old,f,top); vec3 e=mix(col*col*soft*.16,base*L*mix(.45,1.,top),q)+base*soft*.10; e+=col*world*(1.2-.8*q)*(.35+.65*(.5-.5*n.z)); e*=mix(.30,1.,smoothstep(0.,.36,max(dot(g,v),0.))); return e*(.22+.78*ao); }`;
const mat = (metal, u, o) => new T.ShaderMaterial({ uniforms: { env: night, turn: uni.turn, world: uni.world, col: { value: GOLD[metal] }, lit: { value: 1 }, deep: { value: 0 }, ...u }, defines: o.def || {}, vertexShader: SHV + SCALES + o.vs, fragmentShader: NEUTRAL + ENV + SEE + SCALES + `uniform vec3 col; uniform float lit; uniform float deep; varying mat3 M;` + TAIL + o.fs });
const body = (metal, tex, len) => mat(metal, { spine: { value: tex }, len: { value: len } }, {
  vs: `attribute vec2 row; attribute vec2 rim; uniform sampler2D spine; uniform float len; varying mat3 M; varying vec3 G; varying vec3 S; varying vec3 A; varying vec3 P; varying vec2 K; varying vec2 C;
    vec3 at(float u,float r){ float x=clamp(u,0.,1.)*${N - 1}.; float i=min(floor(x),${N - 2}.); return mix(texelFetch(spine,ivec2(int(i),int(r)),0).xyz,texelFetch(spine,ivec2(int(i)+1,int(r)),0).xyz,x-i); }
    void main(){ v0=s0; v1=s1; v2=s2; float u=(position.x+len)/len; vec3 c=at(u,0.),t=normalize(at(u,2.)),b=at(u,1.); b=normalize(b-t*dot(b,t)); vec3 s=cross(b,t); M=mat3(modelMatrix)*mat3(t,s,b); G=M*normal; A=M[0]; S=normalize(cross(G,A)); C=rim; K=vec2(row.x,0.);
      float h=cover(vec2(row.x,atan(rim.x,rim.y)*2.8647890)).x; vec3 p=position+normal*h*.125*row.y; vec4 w=modelMatrix*vec4(c+s*p.y+b*p.z,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fs: `varying vec3 G; varying vec3 S; varying vec3 A; varying vec3 P; varying vec2 K; varying vec2 C;
    void main(){ vec3 g=normalize(G),a=normalize(A),s=normalize(S),v=normalize(cameraPosition-P); vec2 k=vec2(K.x,atan(C.x,C.y)*2.8647890); float w=max(fwidth(K.x),length(fwidth(C))*2.86),keep=1.-smoothstep(.30,.85,w),e=clamp(w*.5,.012,.2);
      vec2 h=cover(k),hx=cover(k+vec2(e,0.)),hl=cover(k-vec2(e,0.)),hy=cover(k+vec2(0.,e)),hd=cover(k-vec2(0.,e)); vec2 d=vec2(hx.x-hl.x,hy.x-hd.x)/(2.*e)*.125*keep; float ao=mix(.80,(h.y*2.+hx.y+hl.y+hy.y+hd.y)/6.,keep);
      vec3 n=normalize(g+a*d.x*1.9-s*d.y*2.8648); if(dot(n,v)<.02) n=normalize(n+v*(.02-dot(n,v))); gl_FragColor=vec4(tone(metal(n,v,g,ao,vec2(k.x*.62,k.y*.42))*mix(1.,mix(1.,.13,smoothstep(2.,13.,P.y)),deep)),1.); }` });
/* which scales can be closest at a given place on the head: a small table, so each dot looks at a few of them instead of all 92 */
async function table(seeds, g) {
  g.computeBoundingBox(); const box = g.boundingBox, n = [48, 16, 32], m = seeds.length / 3, lo = [box.min.x, 0, box.min.z].map(v => v - .01), hi = [box.max.x, Math.max(box.max.y, -box.min.y), box.max.z], c = n.map((k, i) => (hi[i] - lo[i] + .01) / k), P = g.attributes.position.array, used = new Set(), I = g.index.array, at = (v, i) => Math.min(n[i] - 1, Math.max(0, Math.floor((v - lo[i]) / c[i]))); let most = 0;
  /* only the places the skin really passes through */
  for (let t = 0; t < I.length; t += 3) { const a = [], b = []; for (let i = 0; i < 3; i++) { const v = [0, 1, 2].map(k => i === 1 ? Math.abs(P[I[t + k] * 3 + 1]) : P[I[t + k] * 3 + i]); a.push(at(Math.min(...v) - .004, i)); b.push(at(Math.max(...v) + .004, i)); } for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0]; x <= b[0]; x++) used.add(x + n[0] * (y + n[1] * z)); if (t % 6000 === 0) await breathe(); }
  const rows = new Map(), near = new Float32Array(m); let q = 0; for (const u of used) { if (++q % 64 === 0) await breathe(); const w = [u % n[0], Math.floor(u / n[0]) % n[1], Math.floor(u / n[0] / n[1])]; let f1 = 1e9, f2 = 1e9;
    for (let s = 0; s < m; s++) { let p = 0, f = 0; for (let i = 0; i < 3; i++) { const d0 = lo[i] + w[i] * c[i] - seeds[s * 3 + i], d1 = d0 + c[i]; p += Math.max(d0, 0, -d1) ** 2; f += Math.max(Math.abs(d0), Math.abs(d1)) ** 2; } near[s] = p; if (f < f1) { f2 = f1; f1 = f; } else if (f < f2) f2 = f; }
    const r = []; for (let s = 0; s < m; s++) if (near[s] <= f2 + 1e-5) r.push(s); rows.set(u, r); most = Math.max(most, r.length); }
  const K = Math.ceil(most / 4), W = n[0] * K, D = new Uint8Array(W * n[1] * n[2] * 4).fill(255); for (const [u, r] of rows) D.set(r, (Math.floor(u / n[0]) * W + (u % n[0]) * K) * 4);
  const t = new T.DataTexture(D, W, n[1] * n[2], T.RGBAFormat, T.UnsignedByteType); t.needsUpdate = true; return { t, K, lo: new V(...lo), cell: new V(...c), grid: n };
}
const face = (metal, h, k) => mat(metal, { near: { value: k.t }, lo: { value: k.lo }, cell: { value: k.cell }, grid: { value: k.grid }, seed: { value: h.seeds }, eye: { value: new V(...h.eye) }, gemAt: { value: new V(...h.gem) }, er: { value: h.er } }, { def: { SEEDS: h.seeds.length / 3, NEAR: k.K },
  vs: `varying mat3 M; varying vec3 G; varying vec3 P; varying vec3 Q; void main(){ v0=s0; v1=s1; v2=s2; M=mat3(modelMatrix); G=M*normal; Q=position; vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fs: `varying vec3 G; varying vec3 P; varying vec3 Q; uniform vec3 seed[SEEDS]; uniform sampler2D near; uniform vec3 lo; uniform vec3 cell; uniform ivec3 grid; uniform vec3 eye; uniform vec3 gemAt; uniform float er;
    void main(){ vec3 g=normalize(G),v=normalize(cameraPosition-P),q=vec3(Q.x,abs(Q.y),Q.z),a=vec3(0.),b=vec3(0.); float da=9.,db=9.; ivec4 four; ivec3 at=clamp(ivec3((q-lo)/cell),ivec3(0),grid-1); ivec2 row=ivec2(at.x*NEAR,at.y+grid.y*at.z); for(int i=0;i<NEAR*4;i++){ if((i&3)==0) four=ivec4(texelFetch(near,row+ivec2(i>>2,0),0)*255.+.5); int id=four[i&3]; if(id>=SEEDS) break; vec3 x=q-seed[id]; float d=dot(x,x); if(d<da){ db=da; b=a; da=d; a=x; } else if(d<db){ db=d; b=x; } }
      da=sqrt(da); db=sqrt(db); float e=db-da,px=length(fwidth(Q)),keep=1.-smoothstep(.10,.30,px); vec3 ge=b/max(db,1e-4)-a/max(da,1e-4); float w=.10+px*.8,t=clamp(e/w,0.,1.),up=t*t*(3.-2.*t),du=6.*t*(1.-t)/w; vec3 grad=ge*(du*.052+.05*exp(-e*2.2))+vec3(-.10,0.,0.)*up-a*.30;
      float ao=mix(.42,1.,smoothstep(0.,.13+px,e));
      /* near the neck the body's own scales carry on */
      float R=1.2,phi=atan(Q.y,Q.z)*2.8647890; vec2 k=vec2(-Q.x/R*1.9,phi); vec2 h=cover(k),hx=cover(k+vec2(.02,0.)),hy=cover(k+vec2(0.,.02)); vec3 net=vec3(-(hx.x-h.x)*50.*1.9/R,vec2(Q.z,-Q.y)/max(length(Q.yz),.01)*(hy.x-h.x)*50.*2.8648/R)*.125*R; float neck=1.-smoothstep(.35,1.0,Q.x); grad.y*=Q.y<0.?-1.:1.; grad=mix(grad,net,neck); ao=mix(ao,h.y,neck);
      float off=smoothstep(er*1.02,er*1.42,distance(q,vec3(eye.x,abs(eye.y),eye.z)))*max(smoothstep(1.02,1.25,length((Q.xy-gemAt.xy)/vec2(1.02,.78))),step(Q.z,.2)); grad*=keep*off; ao=mix(1.,ao,keep*off);
      vec3 n=normalize(g-M*(grad-(g*M)*dot(grad,g*M))); if(dot(n,v)<.02) n=normalize(n+v*(.02-dot(n,v))); gl_FragColor=vec4(tone(metal(n,v,g,ao,Q.xy+Q.z*.5)*lit),1.); }` });
/* a polished stone with a living eye inside it: the slit lies deep in the stone and turns towards whatever it watches */
const eyeball = () => new T.ShaderMaterial({ uniforms: { env: uni.env, turn: uni.turn, world: uni.world, tint: { value: new V() }, look: { value: new V(0, -1, 0) }, open: { value: .12 } },
  vertexShader: `varying vec3 G; varying vec3 P; varying vec3 U; void main(){ G=mat3(modelMatrix)*normal; U=normalize(mat3(modelMatrix)*vec3(-.18,0.,1.)); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NEUTRAL + ENV + `varying vec3 G; varying vec3 P; varying vec3 U; uniform vec3 tint; uniform vec3 look; uniform float open; float h1(float x){ return fract(sin(x*127.1)*43758.5); } float ns(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
    void main(){ vec3 n=normalize(G),v=normalize(cameraPosition-P),r=reflect(-v,n),d=refract(-v,n,1./1.5),k=normalize(look),up=normalize(U-k*dot(U,k)),sd=cross(up,k); float dk=dot(d,k),t=(.52-dot(n,k))/min(dk,-.05); vec3 q=n+d*max(t,0.); vec2 x=vec2(dot(q,sd),dot(q,up)); float R=length(x),an=atan(x.y,x.x); float px=length(fwidth(x))+.004;
      float fib=ns(an*17.+ns(R*9.)*2.)*.6+ns(an*41.+7.)*.4; float iris=1.-smoothstep(.80-px,.84+px,R); vec3 c=tint*(.16+.95*pow(fib,1.6))*mix(1.25,.35,smoothstep(.18,.86,R)); c+=(tint*.5+vec3(.55,.40,.16))*exp(-pow((R-.24)/.13,2.))*.55*(.5+fib);
      float slit=open*sqrt(max(1.-x.y*x.y/.50,0.)); float pupil=smoothstep(slit-px*1.2,slit+px*1.2+.012,abs(x.x)); if(abs(x.y)>.7071) pupil=1.; c*=mix(.0,1.,pupil); c=mix(tint*.05,c,iris);
      vec3 lit=sky(n,6.6)*.95+sky(-reflect(v,n),5.4)*.12+world*.6; float F=.05+.95*pow(1.-max(dot(n,v),0.),5.); c=c*lit*mix(.62,.85,step(tint.r,.9))+sky(r,.35)*F*.7; c*=mix(.25,1.,smoothstep(0.,.45,dot(n,v))); gl_FragColor=vec4(tone(c),1.); }` });
/* a tube of rows and columns; its light and shade come from a coarser grid of the same shape */
async function tube(h, d) {
  const L = h.len, rad = h.rad, r = a => { const x = Math.min(1, Math.max(0, (a + L) / L)) * (rad.length - 1), i = Math.min(rad.length - 2, x | 0); return rad[i] + (rad[i + 1] - rad[i]) * (x - i); };
  const M = 4000, F = new Float64Array(M + 1), W = new Float64Array(M + 1); for (let i = 1; i <= M; i++) { const q = r(-L * (i - .5) / M); F[i] = F[i - 1] + 1 / Math.max(q, .3); W[i] = W[i - 1] + L / M / Math.max(q, .12); }
  const n = NU * NV, P = new Float32Array(n * 3), G = new Float32Array(n * 3), row = new Float32Array(n * 2), rim = new Float32Array(n * 2), S = [0, 1, 2].map(() => new Float32Array(n * 3)); const part = h.parts[0], [cu, cv] = part.grid, sh = new Int8Array(d[part.at + 2]);
  const pw = (x, e) => Math.sign(x) * Math.abs(x) ** e; let j = 0;
  for (let i = 0; i < NU; i++) { if (i % 20 === 0) await breathe(); const f = i / (NU - 1) * F[M]; while (j < M - 1 && F[j + 1] < f) j++; const t = Math.min(1, (f - F[j]) / (F[j + 1] - F[j] || 1)), a = -L * (j + t) / M, q = r(a), U = (W[j] + (W[j + 1] - W[j]) * t) * 1.9, slope = (r(a + .3) - r(a - .3)) / .6; const gi = i / (NU - 1) * (cu - 1), i0 = Math.min(cu - 2, gi | 0), ft = gi - i0;
    for (let k = 0; k < NV; k++) { const ph = k / NV * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph), o = i * NV + k; const y = pw(s, 2 / 2.3) * q, z0 = pw(c, 2 / 2.3), z = (z0 < 0 ? z0 * .90 : z0 * 1.02 + .06 * Math.max(c, 0) ** 6) * q; P[o * 3] = a; P[o * 3 + 1] = y; P[o * 3 + 2] = z; let gy = pw(s, 2.6 / 2.3), gz = pw(c, 2.6 / 2.3) * (c < 0 ? 1.1 : .97), gl = Math.hypot(gy, gz, slope); G[o * 3] = -slope / gl; G[o * 3 + 1] = gy / gl; G[o * 3 + 2] = gz / gl; row[o * 2] = U; row[o * 2 + 1] = q; rim[o * 2] = s; rim[o * 2 + 1] = c;
      const gk = k / NV * cv, k0 = gk | 0, fk = gk - k0, k1 = (k0 + 1) % cv; for (let m = 0; m < 9; m++) { const A = sh[(i0 * cv + k0) * 9 + m], B = sh[(i0 * cv + k1) * 9 + m], C = sh[((i0 + 1) * cv + k0) * 9 + m], D = sh[((i0 + 1) * cv + k1) * 9 + m]; S[m / 3 | 0][o * 3 + m % 3] = ((A + (B - A) * fk) * (1 - ft) + (C + (D - C) * fk) * ft) / 127; } } }
  const g = new T.BufferGeometry(), add = (k, x, q) => g.setAttribute(k, new T.BufferAttribute(x, q)); add('position', P, 3); add('normal', G, 3); add('row', row, 2); add('rim', rim, 2); S.forEach((x, k) => add('s' + k, x, 3));
  /* the same skin with every, every second or every fourth row: from far away the fine net only costs time */
  g.nets = [1, 2, 4].map(q => { const I = new Uint32Array((NU - 1) / q * (NV / q) * 6); let w = 0; for (let i = 0; i < NU - 1; i += q) for (let k = 0; k < NV; k += q) { const a = i * NV + k, b = i * NV + (k + q) % NV, c = a + NV * q, e = b + NV * q; I[w++] = a; I[w++] = b; I[w++] = e; I[w++] = a; I[w++] = e; I[w++] = c; } return new T.BufferAttribute(I, 1); }); g.setIndex(g.nets[1]); return g;
}
export class Serpent extends T.Group {
  static async make(metal = 'y', stone = 'blood') { const [d] = await Promise.all([raw('serpent'), night.ready()]); const net = await tube(d[0], d), skull = geo(d[0].parts[1], d); return new Serpent(d, net, skull, await table(d[0].seeds, skull), metal, stone); }
  constructor(d, net, skull, near, metal, stone) {
    super(); const h = d[0]; this.L = h.len; this.rad = h.rad; this.data = new Float32Array(N * 3 * 4); this.tex = new T.DataTexture(this.data, N, 3, T.RGBAFormat, T.FloatType); this.tex.minFilter = this.tex.magFilter = T.NearestFilter; this.pos = [...Array(N)].map(() => new V()); this.back = [...Array(N)].map(() => new V(0, 0, 1)); this.tan = [...Array(N)].map(() => new V());
    this.skin = body(metal, this.tex, this.L); this.face = face(metal, h, near); this.rim = gold(GOLD[metal], { bare: true });
    const B = this.trunk = new T.Mesh(net, this.skin); B.frustumCulled = false; this.add(B); this.head = new T.Group(); this.add(this.head); this.head.matrixAutoUpdate = false; this.look = new T.Group(); this.head.add(this.look); this.look.add(new T.Mesh(skull, this.face));
    const ball = new T.SphereGeometry(1, 64, 48); this.gem = cabochon(new V(), 0); this.eyes = [1, -1].map(s => { const m = eyeball(), e = new T.Mesh(ball, m); e.position.set(h.eye[0], h.eye[1] * s, h.eye[2]); e.scale.setScalar(h.er); e.axis = new V(.62, .66 * s, .30).normalize(); this.look.add(e); return e; });
    const dome = new T.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI * .5).rotateX(Math.PI / 2), c = new T.Mesh(dome, this.gem); c.position.set(h.gem[0], 0, h.gem[2] - .10); c.scale.set(.92, .70, .50); c.rotation.y = .17; this.look.add(c); const z = new T.Mesh(new T.TorusGeometry(1, .085, 16, 96), this.rim); z.geometry.scale(.95, .73, 1); z.position.set(h.gem[0], 0, h.gem[2] - .06); z.rotation.y = .17; this.bare(z.geometry); this.look.add(z);
    this.stone(stone);
  }
  bare(g) { const n = g.attributes.position.count, a = [0, 1, 2].map(() => new Float32Array(n * 3)); for (let i = 0; i < n; i++) a[0][i * 3] = .5; a.forEach((x, k) => g.setAttribute('s' + k, new T.BufferAttribute(x, 3))); }
  metal(k) { this.skin.uniforms.col.value = this.face.uniforms.col.value = this.rim.uniforms.col.value = GOLD[k]; }
  /* px: dots per millimetre on the screen */
  detail(px) { const g = this.trunk.geometry, n = g.nets[window.__net ?? (px > 34 ? 1 : 2)]; if (g.index !== n) g.setIndex(n); }
  /* far parts sink into the dark */
  deep(k) { this.skin.uniforms.deep.value = k; }
  stone(k) { const [t, m] = STONES[k] || STONES.moon; this.gem.uniforms.tint.value = t; this.gem.uniforms.moon.value = m; for (const e of this.eyes) e.material.uniforms.tint.value = t; }
  /* the eyes turn towards a point in the room; `open` is how wide the pupils are */
  watch(p, open = .12) { this.updateWorldMatrix(true, true); const q = new T.Quaternion(), c = new V(), a = new V(), s = new V(); for (const e of this.eyes) { this.look.matrixWorld.decompose(c, q, s); a.copy(e.axis).applyQuaternion(q); c.setFromMatrixPosition(e.matrixWorld); s.copy(p).sub(c).normalize(); e.material.uniforms.look.value.copy(a).multiplyScalar(.80).addScaledVector(s, .50).normalize(); e.material.uniforms.open.value = open; } }
  /* f(a, p, o): fill the point and the direction of the back at a, from -L at the tail to 0 at the neck */
  pose(f, bend) { const D = this.data; for (let i = 0; i < N; i++) f((i / (N - 1) - 1) * this.L, this.pos[i], this.back[i]); if (bend) this.bend(...bend);
    for (let i = 0; i < N; i++) { const t = this.tan[i].subVectors(this.pos[Math.min(N - 1, i + 1)], this.pos[Math.max(0, i - 1)]).normalize(), b = this.back[i]; b.addScaledVector(t, -b.dot(t)).normalize(); this.pos[i].toArray(D, i * 4); b.toArray(D, (N + i) * 4); t.toArray(D, (2 * N + i) * 4); } this.tex.needsUpdate = true;
    const i = N - 1, s = new V().crossVectors(this.back[i], this.tan[i]); this.head.matrix.makeBasis(this.tan[i], s, this.back[i]).setPosition(this.pos[i]); this.head.matrixWorldNeedsUpdate = true; }
  /* turn the front of the body by the rotation w (axis times angle), spread smoothly over the last `len` of it, so the neck really bends */
  bend(w, len) { const n = Math.round(len / this.L * (N - 1)), from = N - 1 - n, ang = w.length(); if (ang < 1e-4) return; const ax = w.clone().divideScalar(ang), P = this.pos, B = this.back, d = new V(), last = P[from].clone(), out = last.clone();
    for (let i = from + 1; i < N; i++) { const t = (i - from) / n, k = t * t * (3 - 2 * t) * ang; d.subVectors(P[i], last); last.copy(P[i]); out.add(d.applyAxisAngle(ax, k)); P[i].copy(out); B[i].applyAxisAngle(ax, k); } }
  r(a) { let s = 0; for (let k = 0; k < 1; k++) { const x = Math.min(1, Math.max(0, (a + this.L) / this.L)) * (this.rad.length - 1), i = Math.min(this.rad.length - 2, x | 0); s += this.rad[i] + (this.rad[i + 1] - this.rad[i]) * (x - i); } return s; }
  coil(a, p, o) { const L = this.L, th = 124 * Math.PI / 180 + a / 9.75, q = 8.45 + .92 * this.r(a) + exp(a / 5.5) * 1.5, c = Math.cos(th), s = Math.sin(th); p.set(q * c, -1.75 + (a + L) / L * 3.55 + .25 * Math.sin((a + L) / L * Math.PI * 2), q * s); o.set(c, 0, s); }
}
