/* Live 3D. One WebGL picture is drawn at a time and copied to the canvas that asked for it, so many pieces can share it. */
import * as T from './three.js';
export { T };
/* let the page breathe between two pieces of heavy work */
let since = 0; export const breathe = async () => { const n = performance.now(); if (n - since < 7) return; await new Promise(r => setTimeout(r)); since = performance.now(); };
export const NEUTRAL = `
vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p>.76){ float d=.24; float n=1.-d*d/(p+d-.76); c*=n/p; float g=1.-1./(.15*(p-n)+1.); c=mix(c,vec3(n),g); } return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;
export const ENV = `
uniform sampler2D env; uniform mat3 turn; uniform vec3 world;
vec3 sky(vec3 d,float lod){ d=turn*d; vec2 u=vec2(atan(d.y,d.x)*.15915494+.5,asin(clamp(d.z,-1.,1.))*.31830989+.5); return textureLod(env,u,lod).rgb; }`;
/* the studio: large soft boxes, dark gaps and small lamps, so gold has shape and stones sparkle. Z is up */
async function studio() {
  const W = 1024, H = 512, I = new Float32Array(W * H * 4), key = 14; let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, r = (a, b) => a + rnd() * (b - a);
  for (let y = 0; y < H; y++) { if (y % 32 === 0) await breathe(); const el = (y + .5) / H * 180 - 90, v = el > 0 ? .20 * (.35 + .65 * Math.sin(el * Math.PI / 180)) : .14 * (.08 + .92 * Math.max(0, 1 + el / 75) ** 1.8); for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; const g = el < 0; I[i] = v * (g ? 1.22 : .95); I[i + 1] = v * (g ? .92 : .97); I[i + 2] = v * (g ? .74 : 1.03); I[i + 3] = 1; } }
  const box = (a, e, w, h, p, c = [1, 1, 1], soft = 3) => { for (let y = 0; y < H; y++) { const el = (y + .5) / H * 180 - 90, my = Math.min(1, Math.max(0, (h / 2 - Math.abs(el - e)) / soft + .5)); if (!my) continue; for (let x = 0; x < W; x++) { const az = (x + .5) / W * 360 - 180, d = ((az - a + 540) % 360) - 180, m = my * Math.min(1, Math.max(0, (w / 2 - Math.abs(d)) / soft + .5)); if (!m) continue; const i = (y * W + x) * 4; for (let k = 0; k < 3; k++) I[i + k] = I[i + k] * (1 - m) + m * p * c[k]; } } };
  box(-70, 30, 62, 66, key, [1, 1, 1], 14); await breathe(); box(35, 38, 22, 74, key * 1.15, [1, .95, .88], 9); box(130, 25, 74, 30, key * .55, [.86, .94, 1], 12); await breathe(); box(-150, 48, 44, 34, key * .6, [1, 1, 1], 14); box(-10, 78, 124, 20, key * 1.2, [1, 1, 1], 9); await breathe(); box(-15, 10, 8, 70, key * .8, [1, 1, 1], 4); box(78, -18, 44, 18, key * .35, [1, .88, .72], 9); box(-100, -40, 66, 20, key * .24, [1, .88, .74], 10);
  for (let i = 0; i < 26; i++) { await breathe(); box(r(-180, 180), r(12, 80), 3.2, 3.2, key * r(5, 10), [1, r(.9, 1), r(.8, 1)], 1); }
  const h = new Uint16Array(I.length); for (let i = 0; i < I.length; i++) { if (i % 65536 === 0) await breathe(); h[i] = T.DataUtils.toHalfFloat(Math.min(I[i], 60000)); }
  const t = new T.DataTexture(h, W, H, T.RGBAFormat, T.HalfFloatType); t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/* a darker room for the serpent: soft lamps that fade at the edges, so every scale runs from black through amber to white */
async function nightroom() {
  const W = 1024, H = 512, h = new Uint16Array(W * H * 4), R2 = Math.PI / 180, L = [[-62, 36, 22, 26, 6, 1, .97, .92], [-80, 40, 9, 26, 14, 1, 1, 1], [40, 46, 13, 24, 7, 1, .95, .86], [150, 34, 34, 18, 5, .84, .92, 1], [-150, 30, 24, 22, 5, .9, .95, 1], [-20, 80, 60, 12, 7, 1, .98, .95], [86, 6, 5, 34, 6, 1, .9, .78], [-8, 14, 2.6, 30, 10, 1, 1, 1], [16, 24, 1.6, 26, 9, 1, .97, .92], [-38, -2, 2.2, 34, 9, 1, .98, .94], [112, 30, 2, 30, 8, .9, .95, 1], [-112, -8, 6, 30, 4, 1, .9, .8]];
  for (let y = 0; y < H; y++) { if (y % 8 === 0) await breathe(); const el = (y + .5) / H * 180 - 90, cs = Math.cos(Math.min(80, Math.abs(el)) * R2 * .9), b = .035 + .05 * Math.max(0, el / 90), on = L.map(l => [...l, (Math.abs(el - l[1]) / l[3]) ** 3.6]).filter(l => l[8] < 14); for (let x = 0; x < W; x++) { const az = (x + .5) / W * 360 - 180, i = (y * W + x) * 4; let r = b, g = b, q = b * 1.05; for (const [a, , w, , p, cr, cg, cb, v] of on) { const d = Math.abs((((az - a + 540) % 360) - 180) * cs) / w; if (d > 2.1) continue; const k = p * Math.exp(-(d ** 3.6) - v); r += k * cr; g += k * cg; q += k * cb; } h[i] = T.DataUtils.toHalfFloat(r); h[i + 1] = T.DataUtils.toHalfFloat(g); h[i + 2] = T.DataUtils.toHalfFloat(q); h[i + 3] = 15360; } }
  const t = new T.DataTexture(h, W, H, T.RGBAFormat, T.HalfFloatType); t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
let making; export const night = { value: null, ready: () => making ||= nightroom().then(t => night.value = t) };
export const lin = h => { const c = new T.Color(h); return new T.Vector3(c.r, c.g, c.b); };
export const GOLD = { y: new T.Vector3(1.0, .745, .37), w: new T.Vector3(.86, .86, .88), r: new T.Vector3(.96, .635, .52) };
let R, env = null; studio().then(t => env = t); const turn = { value: new T.Matrix3() };
/* world: the colour of the room, so metal and stones pick up the cloth around them */
export const world = { value: new T.Vector3(.02, .02, .02) };
export const uni = { env: { get value() { return env; } }, turn, world };
export function boot() { if (R) return R; R = new T.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); R.setPixelRatio(1); { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); quality.card = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; quality.start = /swiftshader|basic render|llvmpipe/i.test(quality.card) ? 3 : /intel|radeon\(tm\) graphics|mali|adreno|powervr/i.test(quality.card) ? 1 : 0; if (saved.card !== quality.card) saved = { card: quality.card }; if (!quality.fixed) quality.set(saved[quality.at] ?? quality.start); } R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0, 0); R.autoClear = true; R.domElement.addEventListener('webglcontextrestored', () => dispatchEvent(new Event('resize'))); return R; }
export const SHV = `attribute vec3 s0; attribute vec3 s1; attribute vec3 s2; varying vec3 v0; varying vec3 v1; varying vec3 v2;`;
export const SEE = `varying vec3 v0; varying vec3 v1; varying vec3 v2;
float see(vec3 d){ float a=dot(v0,vec3(1.,d.x,d.y))+dot(v1,vec3(d.z,d.x*d.y,d.y*d.z))+dot(v2,vec3(d.z*d.x,d.x*d.x-d.y*d.y,3.*d.z*d.z-1.)); return smoothstep(.12,.88,a*1.984); }`;
export function gold(col, o = {}) {
  return new T.ShaderMaterial({ uniforms: { env: uni.env, turn, world, col: { value: col }, ...(o.uni || {}), rough: { value: o.rough ?? .35 }, dark: { value: 1 }, open: { value: 0 }, fade: { value: o.fade || new T.Vector4() } }, side: o.side ?? T.FrontSide,
    defines: { ...(o.bend ? { BEND: 1 } : {}), ...(o.fade ? { FADE: 1 } : {}), ...(o.more || {}) }, transparent: !!o.fade, premultipliedAlpha: true, vertexShader: SHV + `centroid varying vec3 N; centroid varying vec3 P; varying mat3 M; varying vec3 Q;
      #ifdef ROLL
        uniform float roll; uniform float rad;
        mat3 curl(inout vec3 p){ float a=atan(p.x,p.z),r=length(p.xz),c=max(roll,1e-3),b=a*c,q=rad/c+r-rad,d=b-a; p=vec3(sin(b)*q,p.y,cos(b)*q-rad/c+rad); return mat3(cos(d),0.,-sin(d), 0.,1.,0., sin(d),0.,cos(d)); }
      #endif
      #ifdef RAIN
        attribute float seg; uniform float drop[RAIN]; uniform vec3 fall;
      #endif
      #ifdef BEND
        uniform sampler2D spine; uniform float len;
        vec3 at(float u,float r){ float x=clamp(u,0.,1.)*${(o.n || 2) - 1}.; float i=min(floor(x),${(o.n || 2) - 2}.); return mix(texelFetch(spine,ivec2(int(i),int(r)),0).xyz,texelFetch(spine,ivec2(int(i)+1,int(r)),0).xyz,x-i); }
      #endif
      void main(){ v0=s0; v1=s1; v2=s2; mat4 m=modelMatrix;
      #ifdef BEND
        float u=(position.x+len)/len; vec3 c=at(u,0.),t=normalize(at(u,2.)),b=at(u,1.); b=normalize(b-t*dot(b,t)); vec3 s=cross(b,t); mat3 F=mat3(t,s,b); M=mat3(modelMatrix)*F; N=M*normal; vec4 w=m*vec4(c+s*position.y+b*position.z,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
      #else
      #ifdef USE_INSTANCING
        m=m*instanceMatrix;
      #endif
      Q=position;
      #ifdef USE_INSTANCING
        Q=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
      M=mat3(modelMatrix); N=mat3(m)*normal; vec3 pp=position;
      #ifdef ROLL
        mat3 T3=curl(pp); M=M*T3; N=M*normal;
      #endif
      #ifdef RAIN
        pp+=fall*drop[int(seg+.5)];
      #endif
      vec4 w=m*vec4(pp,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
      #endif
      }`,
    fragmentShader: NEUTRAL + ENV + SEE + `centroid varying vec3 N; centroid varying vec3 P; varying mat3 M; varying vec3 Q; uniform vec3 col; uniform float rough; uniform float dark; uniform float open; uniform vec4 fade;
      void main(){ vec3 n=normalize(N); if(!gl_FrontFacing) n=-n; vec3 v=normalize(cameraPosition-P); float c=max(dot(n,v),0.); vec3 r=reflect(-v,n); vec3 f=col+(vec3(1.,.97,.92)-col)*pow(1.-c,5.)*.55;
        float aa=log2(max(length(dFdx(r))+length(dFdy(r)),1e-4)*150.); vec3 L=sky(r,max(rough,aa)); vec3 soft=sky(n,6.5);
        ${o.bare ? 'float q=1.;' : 'float q=see(normalize(r*M)); q=mix(min(q,1.),1.,open);'}
        vec3 e=f*mix(col*mix(col,vec3(dot(col,vec3(.33))),.35)*soft*.44,L*.94+soft*col*.08,q); float A=1.;
        #ifdef FADE
          A=1.-smoothstep(fade.w*.76,fade.w,length(Q-fade.xyz)); if(A<.004) discard;
        #endif
        e+=col*mix(world,vec3(dot(world,vec3(.33))),.45)*(.95-.6*q); e*=mix(.38,1.,smoothstep(0.,.34,c)); gl_FragColor=vec4(tone(e*dark*.92)*A,A); }` });
}
export function pearl() {
  return new T.ShaderMaterial({ uniforms: { env: uni.env, turn, world }, vertexShader: SHV + `varying vec3 N; varying vec3 P; varying mat3 M; void main(){ v0=s0;v1=s1;v2=s2; M=mat3(modelMatrix); N=M*normal; vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NEUTRAL + ENV + SEE + `varying vec3 N; varying vec3 P; varying mat3 M; void main(){ vec3 n=normalize(N),v=normalize(cameraPosition-P); float c=max(dot(n,v),0.); vec3 r=reflect(-v,n);
      vec3 body=mix(vec3(.80,.74,.78),vec3(.96,.86,.76),smoothstep(.1,.9,c)); body=mix(body,vec3(.98,.80,.76),smoothstep(.55,.75,c)*(1.-smoothstep(.75,.98,c))*.5); body=mix(body,vec3(.74,.84,.82),smoothstep(.2,.4,c)*(1.-smoothstep(.4,.62,c))*.35);
      float q=see(normalize(r*M)); vec3 d=sky(n,7.6)*.34+sky(n,6.6)*.08+.05*vec3(1.,.93,.86); float F=.05+.95*pow(1.-c,5.); vec3 sheen=sky(r,4.4)*.075*mix(vec3(1.,.86,.84),vec3(.86,1.,.98),c); vec3 e=body*(d+sheen*mix(.4,1.,q))+sky(r,1.6)*F*.55*q; e*=mix(.45,.86,smoothstep(-.9,.9,dot(n,normalize(vec3(-.5,-.45,.75))))); e+=body*world*.8*(1.-c); gl_FragColor=vec4(tone(e),1.); }` });
}
/* How much work goes into one picture. It adapts to the computer in a second or so and remembers it for the day; the picture is never smaller than the screen.
   ss: extra dots per dot, px: the most dots drawn at once, big and small: rays per dot in stones */
const LEVELS = [{ ss: 1.4, px: 3.4e6, big: 2, small: 2 }, { ss: 1.2, px: 2.7e6, big: 2, small: 2 }, { ss: 1, px: 2.7e6, big: 2, small: 1 }, { ss: 1, px: 2.7e6, big: 1, small: 1 }, { ss: 1, px: 2.7e6, big: 1, small: 1, half: true }], KEEP = 'shitomai-speed-2';
export const quality = { lite: { value: 0 }, drew: false, big: { value: 2 }, cut: { value: 2 }, small: { value: 2 }, ss: 1.4, px: 3.4e6, half: false, level: 0, fixed: false, slow: 0, calm: 0, good: 0, sum: 17, card: '',
  set(l) { const q = LEVELS[this.level = l]; this.ss = q.ss; this.px = q.px; this.big.value = q.big; this.small.value = q.small; this.half = !!q.half; this.lite.value = l > 1 ? 1 : 0; this.slow = 0; this.good = 0; this.sum = 17; this.calm = 40; },
  /* every page finds its own level, so a heavy one does not make the others plainer */
  start: 0, at: '', lost: [], page(name) { this.at = name; this.lost = LEVELS.map(() => 0); if (!this.fixed) this.set(saved[name] ?? this.start); },
  keep() { saved[this.at] = this.level; try { localStorage[KEEP] = JSON.stringify({ ...saved, day: Date.now() }); } catch { } },
  /* steps down when pictures come late for a while, and tries one step up again after some smooth seconds. Drawing only every second picture is the very last resort */
  note(ms) { if (this.fixed || document.hidden || this.calm-- > 0) return; this.calm = 0; this.slow += ((ms > 20.5 ? 1 : 0) - this.slow) * .05; this.sum += (ms - this.sum) * .05; this.good = this.slow < .08 ? this.good + 1 : 0;
    if (this.slow > .6 && this.level < LEVELS.length - 1 && (!LEVELS[this.level + 1].half || this.sum > 26)) { this.lost[this.level]++; this.set(this.level + 1); this.keep(); }
    else if (this.good > 260 && this.level > this.start && this.lost[this.level - 1] < 2) { this.set(this.level - 1); this.keep(); } } };
let saved = {}; try { const o = JSON.parse(localStorage[KEEP] || '{}'); if (Date.now() - o.day < 864e5) saved = o; } catch { }
/* a real path of light through the stone: every ray bends in, bounces off the facets it meets and bends out, a little differently for red, green and blue */
export function gem(o = {}) {
  const n = o.planes, pl = n.map(p => new T.Vector4(...p));
  return new T.ShaderMaterial({ uniforms: { env: uni.env, turn, world, pl: { value: pl }, tint: { value: o.tint || new T.Vector3(1, 1, 1) }, spp: o.spp === 4 ? quality.big : quality.small }, defines: { NP: pl.length, HOPS: o.hops || 6 },
    vertexShader: `varying vec3 p; varying vec3 e; varying vec3 nl; varying mat3 M; void main(){ mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
        m=m*instanceMatrix;
      #endif
      vec4 w=m*vec4(position,1.); mat3 r=mat3(m); float s=length(r[0]); r/=s; M=r; p=position; nl=normal; e=(transpose(r)*(cameraPosition-m[3].xyz))/s; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NEUTRAL + ENV + `varying vec3 p; varying vec3 e; varying vec3 nl; varying mat3 M; uniform vec4 pl[NP]; uniform vec3 tint; uniform int spp;
      float hit(vec3 o,vec3 d,out vec3 n){ float t=1e3; n=vec3(0.); for(int i=0;i<NP;i++){ float k=dot(pl[i].xyz,d); if(k>1e-5){ float q=-(dot(pl[i].xyz,o)+pl[i].w)/k; if(q<t){ t=q; n=pl[i].xyz; } } }
        float a=dot(d.xy,d.xy),b=dot(o.xy,d.xy),c=dot(o.xy,o.xy)-1.; float h=(-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-6); if(h<t){ t=h; n=vec3(normalize(o.xy+d.xy*h),0.); } return max(t,0.); }
      vec3 fire(vec3 d,vec3 m,float l){  vec3 a=refract(d,m,2.373),b=refract(d,m,2.417),c=refract(d,m,2.466); vec3 g=sky(normalize(M*b),l); if(dot(a,a)<=0.) a=b; if(dot(c,c)<=0.) c=b; float h=smoothstep(.86,.95,dot(normalize(b),normalize(e))); return vec3(sky(normalize(M*a),l).r,g.g,sky(normalize(M*c),l).b)*(1.-.88*h); }
      vec3 path(vec3 o,vec3 v,vec3 n){ const float ior=2.417; vec3 d=refract(v,n,1./ior); float w=1.; vec3 L=vec3(0.),m; for(int i=0;i<HOPS;i++){ float t=hit(o,d,m); o+=d*t-m*1e-4; vec3 x=refract(d,-m,ior); float f=1.; if(dot(x,x)>.0){ float cx=dot(x,m); f=.172+.828*pow(1.-cx,5.); L+=w*(1.-f)*fire(d,-m,.6); } w*=f; if(w<.02) break; d=reflect(d,m); } return L+w*sky(normalize(M*d),5.)*.5; }
      void main(){ vec3 n=normalize(nl); vec3 px=dFdx(p),py=dFdy(p); vec3 S=vec3(0.); for(int s=0;s<spp;s++){ vec2 j=spp==1?vec2(0.):spp==2?(s==0?vec2(.25,.25):vec2(-.25)):(s==0?vec2(.125,.375):s==1?vec2(-.375,.125):s==2?vec2(.375,-.125):vec2(-.125,-.375)); vec3 o=p+px*j.x+py*j.y; vec3 v=normalize(o-e);
          float c=max(-dot(v,n),0.); float F=.172+.828*pow(1.-c,5.); vec3 r=reflect(v,n); vec3 q=o-n*1e-3; S+=tone(path(q,v,n)*tint*(1.-F)*.62+sky(normalize(M*r),1.)*F*.7); }
        gl_FragColor=vec4(S/float(spp),1.); }` });
}
/* a diamond while it is being cut: 57 faces and a rough crystal, each a plane that can move. Whatever is inside all of them is the stone */
export function cutter(planes) {
  const pl = planes.map(p => new T.Vector4(...p)), n = pl.length;
  return new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, uniforms: { env: uni.env, turn, world, pl: { value: pl }, rub: { value: new Float32Array(n) }, belt: { value: 1 }, spp: quality.cut, lite: quality.lite }, defines: { NP: n, HOPS: 6 },
    vertexShader: `varying vec3 p; varying vec3 e; varying mat3 M; void main(){ mat4 m=modelMatrix; vec4 w=m*vec4(position,1.); mat3 r=mat3(m); float s=length(r[0]); r/=s; M=r; p=position; e=(transpose(r)*(cameraPosition-m[3].xyz))/s; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NEUTRAL + ENV + `varying vec3 p; varying vec3 e; varying mat3 M; uniform vec4 pl[NP]; uniform float rub[NP]; uniform float belt; uniform int spp; uniform int lite;
      float h3(vec3 q){ q=fract(q*.3183+.1); q*=17.; return fract(q.x*q.y*q.z*(q.x+q.y+q.z)); }
      float no(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      vec3 bump(vec3 q,vec3 n,float s){ vec2 k=vec2(.03,0.); float a=no(q*s),b=no(q*s+vec3(s*.03,0.,0.)),c=no(q*s+vec3(0.,s*.03,0.)),d=no(q*s+vec3(0.,0.,s*.03)); vec3 g=vec3(b-a,c-a,d-a)/.03; return g-n*dot(g,n); }
      float hit(vec3 o,vec3 d,out vec3 n,out float r){ float t=1e3; n=vec3(0.); r=0.; for(int i=0;i<NP;i++){ float k=dot(pl[i].xyz,d); if(k>1e-5){ float q=-(dot(pl[i].xyz,o)+pl[i].w)/k; if(q<t){ t=q; n=pl[i].xyz; r=rub[i]; } } }
        float a=dot(d.xy,d.xy),b=dot(o.xy,d.xy),c=dot(o.xy,o.xy)-belt*belt; float h=(-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-6); if(h<t){ t=h; n=vec3(normalize(o.xy+d.xy*h),0.); r=belt>1.001?1.:0.; } return max(t,0.); }
      vec3 fire(vec3 d,vec3 m,float l){  vec3 a=refract(d,m,2.373),b=refract(d,m,2.417),c=refract(d,m,2.466); vec3 g=sky(normalize(M*b),l); if(dot(a,a)<=0.) a=b; if(dot(c,c)<=0.) c=b; float h=smoothstep(.86,.95,dot(normalize(b),normalize(e))); return vec3(sky(normalize(M*a),l).r,g.g,sky(normalize(M*c),l).b)*(1.-.88*h); }
      vec3 path(vec3 o,vec3 v,vec3 n){ const float ior=2.417; vec3 d=refract(v,n,1./ior); float w=1.; vec3 L=vec3(0.),m; for(int i=0;i<HOPS;i++){ float r; float t=hit(o,d,m,r); o+=d*t-m*1e-4; vec3 x=refract(d,-m,ior); float f=1.; if(dot(x,x)>.0){ float cx=dot(x,m); f=.172+.828*pow(1.-cx,5.); L+=w*(1.-f)*(r>.5?sky(normalize(M*x),4.6):fire(d,-m,.6)); } else if(r>0.) { L+=w*.22*r*sky(normalize(M*m),6.); w*=1.-.35*r; } w*=f; if(w<.02) break; d=reflect(d,m); } return L+w*sky(normalize(M*d),5.)*.5; }
      bool enter(vec3 o,vec3 d,out float t,out vec3 n,out float r){ float a=0.,b=1e3; n=vec3(0.); r=0.; for(int i=0;i<NP;i++){ float k=dot(pl[i].xyz,d),q=-(dot(pl[i].xyz,o)+pl[i].w); if(k<0.){ q/=k; if(q>a){ a=q; n=pl[i].xyz; r=rub[i]; } } else if(k>1e-6) b=min(b,q/k); else if(q<0.) return false; }
        float A=dot(d.xy,d.xy),B=dot(o.xy,d.xy),C=dot(o.xy,o.xy)-belt*belt,D=B*B-A*C; if(D<0.) return false; D=sqrt(D); float h=(-B-D)/A; if(h>a){ a=h; n=vec3(normalize(o.xy+d.xy*h),0.); r=belt>1.001?1.:0.; } b=min(b,(-B+D)/A); t=a; return b>a; }
      void main(){ vec3 px=dFdx(p),py=dFdy(p); vec4 S=vec4(0.); for(int s=0;s<spp;s++){ vec2 j=s==0?vec2(.125,.375):s==1?vec2(-.375,.125):s==2?vec2(.375,-.125):vec2(-.125,-.375); vec3 v=normalize(p+px*j.x+py*j.y-e),n; float t,r; if(!enter(e,v,t,n,r)) continue; if(lite==1&&S.a>.5){ S+=S/S.a; continue; } vec3 o=e+v*t; vec3 m=r>0.?normalize(n+(bump(o,n,2.6)*.10+bump(o,n,9.)*.018)*r):n;
          float c=max(-dot(v,m),0.),F=.172+.828*pow(1.-c,5.); vec3 q=o-n*1e-3,rr=reflect(v,m); vec3 k=path(q,v,m)*(1.-F)*.62; vec3 frost=vec3(.80,.86,.90)*(sky(normalize(M*m),6.4)*.55+.10); k=mix(k,k*.55+frost*.42,r); S+=vec4(tone((k+sky(normalize(M*rr),mix(1.,2.6,r))*F*mix(.7,.6,r))*mix(1.,.40,r)),1.); }
        if(S.a<.5) discard; gl_FragColor=S/float(spp); }` });
}
const bytes = s => { if (s instanceof ArrayBuffer) return s.slice(0); const c = atob(s), u = new Uint8Array(c.length); for (let i = 0; i < c.length; i++) u[i] = c.charCodeAt(i); return u.buffer; };
/* models arrive packed (see tools/packm.py): unzip, then add the stored differences back up */
async function unpack(s, e) {
  const b = new Uint8Array(await new Response(new Blob([bytes(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); await breathe(); if (!e) return b.buffer;
  const [st, row, bits, mul] = e, by = bits / 8, all = b.length / by, n = all / st, a = new ({ 8: Int8Array, 16: Uint16Array, 32: Uint32Array })[bits](all);
  for (let c = 0; c < st; c++) for (let i = 0; i < n; i++) { const o = c * n + i, k = i * st + c; let z = 0; for (let q = by - 1; q >= 0; q--) z = z << 8 | b[q * all + o]; if (by > 1) z = z >>> 1 ^ -(z & 1);
    if (i) z += row && i >= row ? a[k - row * st] + (i > row ? a[k - st] - a[k - st - row * st] : 0) : a[k - st]; a[k] = z; }
  if (mul > 1) for (let i = 0; i < all; i++) a[i] *= mul; return a.buffer;
}
const got = new Map(), base = new URL('../m/', import.meta.url);
export const raw = n => { if (!got.has(n)) { const early = window.early?.[n]; got.set(n, (early || fetch(new URL(n + '.json', base))).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => d[0]?.enc ? Promise.all(d.map((s, i) => i ? unpack(s, d[0].enc[i - 1]) : s)) : d).catch(e => { got.delete(n); if (early) { delete window.early; return raw(n); } throw e; })); } return got.get(n); };
export function geo(h, d) {
  const g = new T.BufferGeometry(), q = new Uint16Array(bytes(d[h.at])), n = new Int16Array(bytes(d[h.at + 1])), s = new Int8Array(bytes(d[h.at + 2])), t = h.grid ? null : bytes(d[h.at + 3]), P = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) { const k = i % 3; P[i] = h.lo[k] + q[i] / 65535 * (h.hi[k] - h.lo[k]); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); const a = new Float32Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s[i] / 127; const ib = new T.InterleavedBuffer(a, 9); for (let k = 0; k < 3; k++) g.setAttribute('s' + k, new T.InterleavedBufferAttribute(ib, 3, k * 3));
  if (h.grid) { const [nu, nv, fl] = h.grid, I = new Uint32Array((nu - 1) * nv * 6); let k = 0; for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + (j + 1) % nv, c = a + nv, e = b + nv; if (fl) { I[k++] = e; I[k++] = b; I[k++] = a; I[k++] = c; I[k++] = e; I[k++] = a; } else { I[k++] = a; I[k++] = b; I[k++] = e; I[k++] = a; I[k++] = e; I[k++] = c; } } g.setIndex(new T.BufferAttribute(I, 1)); return g; }
  g.setIndex(new T.BufferAttribute(h.v > 65535 ? new Uint32Array(t) : new Uint16Array(t), 1)); return g;
}
/* a polished, uncut stone */
export function cabochon(tint, moon = 0) {
  return new T.ShaderMaterial({ uniforms: { env: uni.env, turn, world, tint: { value: tint }, moon: { value: moon } }, vertexShader: `varying vec3 N; varying vec3 P; void main(){ N=normalize(mat3(modelMatrix)*(normal)); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NEUTRAL + ENV + `varying vec3 N; varying vec3 P; uniform vec3 tint; uniform float moon; void main(){ vec3 n=normalize(N),v=normalize(cameraPosition-P); float c=max(dot(n,v),0.); vec3 r=reflect(-v,n); float F=.06+.94*pow(1.-c,5.); vec3 t=refract(-v,n,1./1.6); vec3 far=sky(reflect(t,-normalize(n*.35+v*.65)),4.6)*.22+sky(t,5.)*.10; float deep=.22+1.5*pow(max(dot(t,-normalize(vec3(-.25,-.55,.8))),0.),6.)+.25*pow(1.-c,2.); vec3 e=far*tint*deep*1.35+tint*tint*.012;
      if(moon>.5){ vec3 h=normalize(v+normalize(vec3(-.25,-.55,.8))); float glow=pow(max(dot(n,h),0.),5.); e=vec3(.30,.33,.38)*(sky(n,6.6)*.22+.16)+vec3(.12,.34,.95)*glow*1.15+vec3(.55,.62,.75)*pow(1.-c,2.)*.22; }
      gl_FragColor=vec4(tone(e+sky(r,.3)*F*1.1),1.); }` });
}
export async function piece(name, metal = 'y', o = {}) {
  const [d, b] = await Promise.all([raw(name), raw('bril')]), h = d[0], G = new T.Group(); let gm = gold(GOLD[metal]), wm = gold(new T.Vector3(.90, .90, .92), { rough: 1.5 }); G.userData = { metal: k => gm.uniforms.col.value = GOLD[k], parts: {}, gold: gm };
  if (o.gold) gm = o.gold(GOLD[metal]), G.userData.gold = gm, G.userData.metal = k => gm.uniforms.col.value = GOLD[k]; if (o.white) wm = o.white(new T.Vector3(.90, .90, .92));
  const add = (k, m) => { G.add(m); (G.userData.parts[k] ||= []).push(m); };
  for (const p of h.parts) { await breathe(); add(p.part, new T.Mesh(geo(p, d), p.mat === 'white' ? wm : p.mat === 'pearl' ? pearl() : gm)); }
  if (h.stones) { const M = new Float32Array(bytes(d[h.stones.at])), size = i => Math.hypot(M[i * 16], M[i * 16 + 1], M[i * 16 + 2]), all = [...Array(h.stones.n).keys()], bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(b.nor, 3));
    for (const [k, ids, spp, hops] of [['stone', all.filter(i => size(i) > 2), 4, 7], ['pave', all.filter(i => size(i) <= 2), 2, 5]]) if (ids.length) { const m = new T.InstancedMesh(bg, gem({ planes: b.planes, spp, hops }), ids.length); ids.forEach((i, j) => m.instanceMatrix.array.set(M.subarray(i * 16, i * 16 + 16), j * 16)); m.frustumCulled = false; add(k, m); } }
  if (h.links) { const M = new Float32Array(bytes(d[h.links.at])), g = new T.TorusGeometry(1, .2, 8, 24); g.rotateX(Math.PI / 2); g.scale(.62, 1, 1); const m = new T.InstancedMesh(g, gold(GOLD[metal], { bare: true, fade: o.fade }), h.links.n); m.instanceMatrix.array.set(M); m.frustumCulled = false; add('chain', m); const f = G.userData.metal; G.userData.metal = k => { f(k); m.material.uniforms.col.value = GOLD[k]; }; }
  return G;
}
/* give the graphics memory back when a page closes */
export const free = o => o?.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); if (m.isInstancedMesh) m.dispose(); m.tex?.dispose?.(); });
/* The graphics card has to translate every new material once. That happens in the background; until it is done nothing is drawn, so the page never stops */
const warm = new WeakSet();
function isWarm(scene, cam) { let all = true; const ms = []; scene.traverse(o => { if (o.material) { ms.push(o.material); if (!warm.has(o.material)) all = false; } }); if (all) return true; if (scene.warming) return false; scene.warming = true; const done = () => { ms.forEach(m => warm.add(m)); scene.warming = false; }; R.compileAsync(scene, cam).then(done, done); return false; }
/* draw a scene into any canvas on the page. False: not ready yet */
export function draw(cv, scene, cam, ss = 1) {
  boot(); if (!env || !isWarm(scene, cam)) return false; if (ss <= quality.ss) ss = Math.max(1, Math.min(ss, Math.sqrt(quality.px / (cv.width * cv.height)))); ss = Math.min(ss, 3800 / cv.width, 3800 / cv.height); const w = Math.round(cv.width * ss), h = Math.round(cv.height * ss); if (!w || !h) return true; const s = R.getSize(new T.Vector2()); if (s.x < w || s.y < h) R.setSize(Math.max(s.x, w), Math.max(s.y, h), false); const H = R.domElement.height;
  R.setViewport(0, H - h, w, h); R.setScissor(0, H - h, w, h); R.setScissorTest(true); cam.aspect = w / h; cam.updateProjectionMatrix(); R.render(scene, cam); quality.drew = true;
  const g = cv.getContext('2d'); g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = ss > 1.5 ? 'high' : 'low'; g.drawImage(R.domElement, 0, 0, w, h, 0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; return true;
}
