/* models3d.js — every animal, plant and object is generated here in code (no downloaded models, no textures).
   Animals are sculpted: soft volumes are blended together (signed distance field) and turned into one smooth skin. */
import * as T from './three.min.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TIME = { value: 0 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let seed = 7;
export const reseed = s => { seed = s; };
export const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const u = (seed - 1) / 2147483646; return b === undefined ? u * a : a + u * (b - a); };

/* ---------- noise ---------- */
const hsh = (x, y, z) => { let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
export function noise(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(l(hsh(X, Y, Z), hsh(X + 1, Y, Z), a), l(hsh(X, Y + 1, Z), hsh(X + 1, Y + 1, Z), a), b), l(l(hsh(X, Y, Z + 1), hsh(X + 1, Y, Z + 1), a), l(hsh(X, Y + 1, Z + 1), hsh(X + 1, Y + 1, Z + 1), a), b), c);
}
export const fbm = (x, y, z = 0, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 5.1; z = z * 2.03; a *= .5; } return s; };

/* ---------- materials: standard PBR + procedural grain, bump, coat patterns, motion ---------- */
export const NOISE_GLSL = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
const mat3 RM=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 vor(vec3 x){vec3 p=floor(x),f=fract(x);float a=8.,b=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(i,j,k);vec3 o=vec3(h31(p+g),h31(p+g+19.1),h31(p+g+47.7));vec3 r=g+o*.85-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b));}
`;
const PATTERN = {
  cow: `pk=smoothstep(.5,.55,n3(vOP*2.9+vec3(3.1,1.7,.4)));`,
  tiger: `{float lg=smoothstep(.62,.42,vOP.y);float c=mix(vOP.x*25.,vOP.y*30.,lg);float s=sin(c+(n3(vOP*5.)-.5)*6.+abs(vOP.z)*5.);pk=smoothstep(.42,.6,s);}`,
  zebra: `{float lg=smoothstep(.72,.55,vOP.y);float c=mix(vOP.x*27.+vOP.y*6.,vOP.y*38.,lg);float s=sin(c+(n3(vOP*3.)-.5)*3.5);pk=smoothstep(-.12,.12,s);}`,
  giraffe: `{vec2 w=vor(vOP*5.2);pk=smoothstep(.05,.1,w.y-w.x);}`,
  spots: `{vec2 w=vor(vOP*15.);pk=1.-smoothstep(.26,.36,w.x);}`,
  deer: `{vec2 w=vor(vOP*9.);pk=1.-smoothstep(.2,.27,w.x);}`,
  bands: `{float s=sin(vUvS.x*70.);pk=smoothstep(.1,.3,s);}`,
  scute: `{vec2 w=vor(vOP*4.6);pk=1.-smoothstep(.03,.1,w.y-w.x);}`,
  dye: `pk=1.-smoothstep(uLvl-.1,uLvl+.1,vOP.y);`,
  speck: `{vec2 w=vor(vOP*22.);pk=1.-smoothstep(.2,.34,w.x);}`,
};
const MOVE = {
  nod: `{float w=smoothstep(uA.x,uA.y,position.x);transformed.y+=w*sin(uT*1.3+uA.w)*uA.z;transformed.x+=w*sin(uT*.65+uA.w)*uA.z*.3;}`,
  swim: `{float w=smoothstep(uA.x,uA.y,-position.x);transformed.z+=sin(uT*uA.w+position.x*3.5)*uA.z*(.15+w);}`,
  swimv: `{float w=smoothstep(uA.x,uA.y,-position.x);transformed.y+=sin(uT*uA.w+position.x*2.4)*uA.z*(.15+w);}`,
  wind: `{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float b=sin(uT*1.5+ip.x*.9+ip.z*.7)+.5*sin(uT*3.1+ip.x*2.3);transformed.x+=b*uA.x*position.y;transformed.z+=b*uA.x*.4*position.y;}`,
  flutter: `{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
transformed.y+=sin(uT*2.4+ip.x*5.+ip.y*3.)*uA.x*position.z;transformed.x+=sin(uT*1.1+ip.y)*uA.x*.5;}`,
  weed: `{transformed.x+=sin(uT*1.1+position.y*2.+uA.w)*uA.x*position.y;}`,
};
export function mat(o = {}) {
  const { col = 0xffffff, vc = false, rough = .82, metal = 0, det = .16, freq = 26, str = [1, 1, 1], bump = .004, pat, pcol = 0x111111, side = T.FrontSide, move, a = [0, 0, 0, 0], caustic = 0, env = 1, emissive, ei = 1, lvl = { value: 0 }, transparent = false, opacity = 1, flat = false, trans = 0 } = o;
  const M = new T.MeshStandardMaterial({ color: col, vertexColors: vc, roughness: rough, metalness: metal, side, envMapIntensity: env, transparent, opacity, flatShading: flat });
  if (emissive !== undefined) { M.emissive = new T.Color(emissive); M.emissiveIntensity = ei; }
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: TIME, uFreq: { value: V(...str).multiplyScalar(freq) }, uDet: { value: det }, uBump: { value: bump }, uA: { value: new Float32Array(a) }, uPC: { value: M.userData.pc = new T.Color(pcol) }, uLvl: lvl, uCau: { value: caustic }, uTr: { value: trans } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform float uT;uniform vec4 uA;varying vec3 vOP;varying vec2 vUvS;varying vec3 vWP;${pat ? 'attribute float pm;varying float vPm;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vOP=position;vUvS=uv;${pat ? 'vPm=pm;' : ''}${move ? MOVE[move] : ''}
{vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;vOP+=instanceMatrix[3].xyz;
#endif
vWP=(modelMatrix*wp).xyz;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uT;uniform vec3 uFreq;uniform float uDet;uniform float uBump;uniform vec3 uPC;uniform float uLvl;uniform float uCau;uniform float uTr;uniform mat3 normalMatrix;varying vec3 vOP;varying vec2 vUvS;varying vec3 vWP;${pat ? 'varying float vPm;' : ''}${NOISE_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 qp=RM*(vOP*uFreq);float dn0=n3(qp);float dn=mix(dn0*.6+n3(qp*2.17+5.)*.4,.5,smoothstep(.6,1.6,length(fwidth(vOP*uFreq))));float dm=n3(vOP*uFreq*.21+7.);
${pat ? `{float pk=0.;${PATTERN[pat]}diffuseColor.rgb=mix(diffuseColor.rgb,uPC,pk*vPm);}` : ''}
diffuseColor.rgb*=1.+uDet*((dn-.5)*1.3+(dm-.5));
${caustic ? `{vec2 q=vWP.xz*1.5;float c=0.;for(int i=0;i<3;i++){float fi=float(i);q+=vec2(sin(q.y*1.3+uT*.8+fi),cos(q.x*1.2-uT*.7+fi))*.55;c+=1./(.35+abs(sin(q.x+uT*.4)+sin(q.y)));}diffuseColor.rgb*=1.+uCau*(pow(c*.33,1.5)-.6);}` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float fw=length(fwidth(vOP*uFreq)),fa=1.-smoothstep(.5,1.4,fw);if(uBump>0.&&fa>0.){float e=.35;vec3 g=(vec3(n3(qp+vec3(e,0,0)),n3(qp+vec3(0,e,0)),n3(qp+vec3(0,0,e)))-dn0)/e;g=(g*RM)*uFreq*uBump*fa;g=normalMatrix*g;normal=normalize(normal-(g-dot(g,normal)*normal));}}${move === 'wind' ? 'normal=normalize((viewMatrix*vec4(.1,1.,.15,0.)).xyz);' : ''}`)
      .replace('#include <opaque_fragment>', `${trans ? 'outgoingLight+=diffuseColor.rgb*uTr;' : ''}
#include <opaque_fragment>`);
  };
  M.customProgramCacheKey = () => [pat, move, !!caustic, !!trans].join('|');
  return M;
}
export const addPm = g => { if (!g.attributes.pm) g.setAttribute('pm', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); return g; };
export const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

/* ---------- sculptor ---------- */
// C: tapered capsule a→b, E: ellipsoid. m:1 = mirrored on the other side (z)
export const C = (a, b, r1, r2 = r1, o = {}) => ({ t: 0, a, b, r1, r2, k: .06, c: 0xffffff, pm: 1, ...o });
export const E = (a, r, o = {}) => ({ t: 1, a, r, k: .06, c: 0xffffff, pm: 1, ...o });
function dPart(p, x, y, z) {
  if (p.m) z = Math.abs(z);
  const a = p.a;
  if (p.t) {
    let dx = x - a[0], dy = y - a[1]; const dz = z - a[2];
    if (p.cs) { const q = dx * p.cs + dy * p.sn; dy = -dx * p.sn + dy * p.cs; dx = q; }
    const r = p.r, k0 = Math.hypot(dx / r[0], dy / r[1], dz / r[2]), k1 = Math.hypot(dx / (r[0] * r[0]), dy / (r[1] * r[1]), dz / (r[2] * r[2]));
    return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
  }
  const b = p.b, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (p.r1 + (p.r2 - p.r1) * h);
}
export function sculpt(parts, { res = 84, disp } = {}) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  parts.forEach(p => {
    if (p.rot) { p.cs = Math.cos(p.rot); p.sn = Math.sin(p.rot); }
    p.col = new T.Color(p.c);
    const pts = p.t ? [p.a] : [p.a, p.b];
    pts.forEach((q, i) => { const r = p.t ? (p.rot ? Array(3).fill(Math.max(...p.r)) : p.r) : Array(3).fill(i ? p.r2 : p.r1); for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], (p.m && d === 2 ? -Math.abs(q[2]) : q[d]) - r[d]); hi[d] = Math.max(hi[d], q[d] + r[d]); } });
  });
  if (parts.some(p => p.m)) lo[2] = Math.min(lo[2], -hi[2]);
  const size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), s = size / (res * .8); const pad = s * 3 + (disp ? .05 : .02);
  lo = lo.map(v => v - pad); hi = hi.map(v => v + pad);
  const n = [0, 1, 2].map(d => Math.ceil((hi[d] - lo[d]) / s) + 1), [nx, ny, nz] = n;
  const field = (x, y, z) => { let d = 1e9; for (const p of parts) { const e = dPart(p, x, y, z), k = p.k; if (d - e > k) { d = e; continue; } if (e - d > k) continue; const h = .5 + .5 * (e - d) / k; d = e + (d - e) * h - k * h * (1 - h); } return disp ? d + disp(x, y, z) : d; };
  // only the blocks that the surface passes through are evaluated, each with just the parts near it
  const G = new Float32Array(nx * ny * nz).fill(1), B = 6, br = B * s * .5 * 1.7321, slack = disp ? .06 : 0, bx = Math.ceil(nx / B), by = Math.ceil(ny / B), lists = new Map(); const all = parts;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const cx = lo[0] + (I + B / 2 - .5) * s, cy = lo[1] + (J + B / 2 - .5) * s, cz = lo[2] + (K + B / 2 - .5) * s, ds = all.map(p => dPart(p, cx, cy, cz)), dm = Math.min(...ds);
    parts = all.filter((p, i) => ds[i] < dm + 2.6 * br + p.k + .03);
    const c = field(cx, cy, cz), far = Math.abs(c) > 1.5 * br + slack + .012;
    if (!far) lists.set(I / B + bx * (J / B + by * (K / B)), parts);
    for (let k = K; k < Math.min(nz, K + B); k++) for (let j = J; j < Math.min(ny, J + B); j++) for (let i = I, o = I + nx * (j + ny * k); i < Math.min(nx, I + B); i++, o++) G[o] = far ? c : field(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], at = (i, j, k) => i + nx * (j + ny * k);
  const ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0; for (let v = 0; v < 8; v++) { c[v] = G[at(i + (v & 1), j + (v >> 1 & 1), k + (v >> 2))]; if (c[v] < 0) neg++; }
    if (!neg || neg === 8) continue;
    let X = 0, Y = 0, Z = 0, m = 0;
    for (const [a, b] of ED) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; m++; }
    id[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + X / m) * s, lo[1] + (j + Y / m) * s, lo[2] + (k + Z / m) * s);
  }
  const idx = [], quad = (a, b, d, e, f) => { if (f) idx.push(a, b, d, a, d, e); else idx.push(a, d, b, a, e, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const g = G[at(i, j, k)] < 0;
    if (g !== G[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], g);
    if (g !== G[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], g);
    if (g !== G[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], g);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), pm = new Float32Array(N), e = s * .6;
  for (let v = 0; v < N; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    parts = lists.get(Math.floor((x - lo[0]) / s / B) + bx * (Math.floor((y - lo[1]) / s / B) + by * Math.floor((z - lo[2]) / s / B))) || all;
    let a = field(x + e, y, z) - field(x - e, y, z), b = field(x, y + e, z) - field(x, y - e, z), g = field(x, y, z + e) - field(x, y, z - e); const l = Math.hypot(a, b, g) || 1;
    nor[v * 3] = a / l; nor[v * 3 + 1] = b / l; nor[v * 3 + 2] = g / l;
    let d = 1e9, r = 1, gg = 1, bb = 1, w = 1;
    for (const p of parts) { const f = dPart(p, x, y, z), k = Math.max(p.ck || p.k, .001), h = clamp(.5 + .5 * (f - d) / k); d = f + (d - f) * h - k * h * (1 - h); r = p.col.r + (r - p.col.r) * h; gg = p.col.g + (gg - p.col.g) * h; bb = p.col.b + (bb - p.col.b) * h; w = p.pm + (w - p.pm) * h; }
    col[v * 3] = r; col[v * 3 + 1] = gg; col[v * 3 + 2] = bb; pm[v] = w;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setAttribute('pm', new T.BufferAttribute(pm, 1)); geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(N * 2), 2)); geo.setIndex(idx);
  // make sure the surface faces outwards
  let vol = 0; for (let i = 0; i < idx.length; i += 3) { const A = idx[i] * 3, B = idx[i + 1] * 3, D = idx[i + 2] * 3; vol += pos[A] * (pos[B + 1] * pos[D + 2] - pos[B + 2] * pos[D + 1]) - pos[A + 1] * (pos[B] * pos[D + 2] - pos[B + 2] * pos[D]) + pos[A + 2] * (pos[B] * pos[D + 1] - pos[B + 1] * pos[D]); }
  if (vol < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } geo.setIndex(idx); }
  return geo;
}
const CACHE = {};
// sculpted skins are kept on the device (IndexedDB), so a world opens much faster the next time
const GV = 'g1geo-1', PRE = {}, NEW = [];
const gdb = () => new Promise((ok, no) => { const q = indexedDB.open(GV, 1); q.onupgradeneeded = () => q.result.createObjectStore('g'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
export const preload = typeof indexedDB === 'undefined' ? Promise.resolve() : Promise.race([gdb().then(db => new Promise(ok => { const st = db.transaction('g').objectStore('g'), c = st.openCursor(); c.onsuccess = () => { const r = c.result; if (r) { PRE[r.key] = r.value; r.continue(); } else { db.close(); ok(); } }; c.onerror = () => ok(); })).catch(() => {}), new Promise(ok => setTimeout(ok, 2500))]);
export function persist() { if (!NEW.length || typeof indexedDB === 'undefined') return; const L = NEW.splice(0); gdb().then(db => { const t = db.transaction('g', 'readwrite'), st = t.objectStore('g'); L.forEach(([k, g]) => { const a = {}; for (const n in g.attributes) a[n] = [g.attributes[n].array, g.attributes[n].itemSize]; st.put({ a, i: g.index.array }, k); }); t.oncomplete = () => db.close(); t.onabort = () => db.close(); }).catch(() => {}); }
const thaw = d => { const g = new T.BufferGeometry(); for (const n in d.a) g.setAttribute(n, new T.BufferAttribute(d.a[n][0], d.a[n][1])); g.setIndex(new T.BufferAttribute(d.i, 1)); return g; };
const cached = (k, f) => { if (CACHE[k]) return CACHE[k]; let g; if (PRE[k]) { g = thaw(PRE[k]); delete PRE[k]; } else { g = f(); NEW.push([k, g]); } g.userData.keep = true; return CACHE[k] = g; };

/* ---------- small pieces ---------- */
const eyeM = () => cachedMat('eye', () => new T.MeshStandardMaterial({ color: 0x0d0907, roughness: .08, envMapIntensity: 1.6 }));
const MATS = {}; const cachedMat = (k, f) => { if (!MATS[k]) { MATS[k] = f(); MATS[k].userData.keep = true; } return MATS[k]; };
const SPH = () => cached('sph', () => new T.SphereGeometry(1, 20, 14));
export const ball = (p, r, m, s = [1, 1, 1]) => { const o = mesh(SPH(), m); o.position.set(...p); o.scale.set(r * s[0], r * s[1], r * s[2]); return o; };
function eyes(g, x, y, z, r, iris) {
  [1, -1].forEach(s => {
    if (iris) g.add(ball([x, y, z * s], r, cachedMat('iris' + iris, () => new T.MeshStandardMaterial({ color: iris, roughness: .12 }))), ball([x + r * .34, y + r * .05, (z + r * .62) * s], r * .62, eyeM()));
    else g.add(ball([x, y, z * s], r, eyeM()));
    g.add(ball([x + r * .5, y + r * .5, (z + r * .72) * s], r * .22, cachedMat('glint', () => new T.MeshBasicMaterial({ color: 0xffffff }))));
  });
}
export const tube = (pts, r0, r1 = r0, seg = 24, rad = 8) => {
  const c = new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))), g = new T.TubeGeometry(c, seg, 1, rad, false), P = g.attributes.position, u = g.attributes.uv;
  const a = V(); for (let i = 0; i < P.count; i++) { const t = u.getX(i); c.getPointAt(clamp(t), a); const r = typeof r0 === 'function' ? r0(t) : lerp(r0, r1, t); P.setXYZ(i, a.x + (P.getX(i) - a.x) * r, a.y + (P.getY(i) - a.y) * r, a.z + (P.getZ(i) - a.z) * r); }
  g.computeVertexNormals(); return addPm(g);
};
// joins the still pieces that share a material, so a detailed object costs only a few draw calls
export function bakeGroup(g) {
  const by = new Map(); g.updateMatrixWorld(true); const gi = g.matrixWorld.clone().invert();
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.visible && o.geometry.index) { const a = o.geometry.attributes, k = o.material.uuid + (a.color ? 'c' : '') + (a.pm && a.color ? 'p' : ''); if (!by.has(k)) by.set(k, []); by.get(k).push(o); } });
  by.forEach(L => { if (L.length < 2) return; const gs = L.map(o => { const a = o.geometry.attributes, q = new T.BufferGeometry(); ['position', 'normal', 'uv', ...(a.color ? ['color', ...(a.pm ? ['pm'] : [])] : [])].forEach(n => q.setAttribute(n, (a[n] || new T.BufferAttribute(new Float32Array(a.position.count * 2), 2)).clone())); q.setIndex(Array.from(o.geometry.index.array)); const m = gi.clone().multiply(o.matrixWorld); q.applyMatrix4(m); if (m.determinant() < 0) { const I = q.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } return q; }); const G = T.mergeGeometries(gs); if (!G) return; if (!G.attributes.pm) addPm(G); const r = mesh(G, L[0].material); L.forEach(o => { o.parent.remove(o); if (!o.geometry.userData.keep) o.geometry.dispose(); }); g.add(r); });
  return g;
}
export const limb = (a, b, r0, r1, m, rad = 7) => { const o = mesh(new T.CylinderGeometry(r1, r0, 1, rad), m); const A = V(...a), B = V(...b), d = B.clone().sub(A); o.position.copy(A).addScaledVector(d, .5); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
// a leaf (or feather, fin): flat along z from the stem, gently folded and curved
export function leafGeo(w = .5, l = 1, { curl = .25, fold = .22, seg = 6, tip = 1 } = {}) {
  const p = [], ix = [], uv = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, ww = w * .5 * Math.pow(Math.sin(Math.PI * Math.pow(t, .75 * tip)), .8) + (i ? 0 : w * .03), y = -curl * t * t * l + .05 * l * Math.sin(t * 3); p.push(-ww, y + ww * fold, t * l, 0, y, t * l, ww, y + ww * fold, t * l); uv.push(0, t, .5, t, 1, t); if (i < seg) { const k = i * 3; ix.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const D = new T.Object3D();
export function scatter(geo, m, n, f, shadow = true) {
  const im = new T.InstancedMesh(geo, m, n), c = new T.Color();
  for (let i = 0; i < n; i++) { D.position.set(0, 0, 0); D.rotation.set(0, 0, 0); D.scale.setScalar(1); c.set(0xffffff); f(D, c, i); D.updateMatrix(); im.setMatrixAt(i, D.matrix); im.setColorAt(i, c); }
  im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere(); return im;
}

/* ---------- four-legged animals ---------- */
function quad(key, o) {
  const { L = 1, H = .9, rc = .27, rh = .25, lw = .14, lr = .06, l2 = .035, neck = [.28, .42], nr = [.16, .1], hd = { l: .3, r1: .11, r2: .07, drop: .45 }, col = 0xb98a5a, belly = col, leg = col, hoof = 0x2b211b, face = col, muz = face, ear = { l: .12, r: .035, dir: [-.3, .8, .7], c: col }, tail = [[-.1, 0], [-.18, -.3]], tr = [.03, .02], tailc = col, pat, pcol, extra = [], add, disp, det = .2, freq = 75, str = [.4, 1.25, 1.25], bump = .0026, rough = .88, iris, res = 92, graze = false, legpm = 1, facepm = 0, paw = 0, mane } = o;
  const g = new T.Group();
  const hx = -L / 2, cx = L / 2, hp = graze ? [cx + neck[0] * 1.25, H - .32, 0] : [cx + neck[0], H + neck[1], 0], da = graze ? 1.15 : hd.drop, sn = [hp[0] + Math.cos(da) * hd.l, hp[1] - Math.sin(da) * hd.l, 0];
  const geo = cached(key + (graze ? 'G' : ''), () => sculpt([
    C([hx, H, 0], [cx, H, 0], rh, rc, { c: col, k: .12 }),
    E([0, H - .1, 0], [L * .5, Math.max(rh, rc) * .93, Math.max(rh, rc) * .84], { c: belly, k: .14, ck: .1 }),
    E([0, H + .07, 0], [L * .55, rh * .95, rh * .86], { c: col, k: .1 }),
    E([cx + .02, H - .02, 0], [rc * .8, rc * 1.06, rc * .82], { c: col, k: .1 }),
    C([cx - .02, H - .1, lw], [cx + .02, H * .5, lw * .95], lr * 1.75, lr * 1.02, { m: 1, c: col, k: .09 }),
    C([cx + .02, H * .5, lw * .95], [cx, .09, lw * .9], lr * .92, l2, { m: 1, c: leg, k: .04, pm: legpm }),
    C([cx, .05, lw * .9], [cx + .035, .035, lw * .9], l2 * 1.15, l2 * (paw ? 1.35 : 1.1), { m: 1, c: hoof, k: .02, pm: 0 }),
    C([hx + .02, H - .04, lw], [hx + .09, H * .58, lw], lr * 2.45, lr * 1.2, { m: 1, c: col, k: .1 }),
    C([hx + .09, H * .58, lw], [hx - .07, H * .36, lw * .95], lr * 1.15, lr * .72, { m: 1, c: leg, k: .05, pm: legpm }),
    C([hx - .07, H * .36, lw * .95], [hx - .02, .09, lw * .95], lr * .75, l2, { m: 1, c: leg, k: .04, pm: legpm }),
    C([hx - .02, .05, lw * .95], [hx + .02, .035, lw * .95], l2 * 1.15, l2 * (paw ? 1.35 : 1.1), { m: 1, c: hoof, k: .02, pm: 0 }),
    C([cx + .03, H + .04, 0], hp, nr[0], nr[1], { c: col, k: .14 }),
    C(hp, sn, hd.r1, hd.r2, { c: face, k: .07, pm: facepm }),
    E([hp[0] + Math.cos(da) * hd.l * .12, hp[1] - Math.sin(da) * hd.l * .2, 0], [hd.r1 * 1.12, hd.r1 * 1.02, hd.r1 * .98], { c: face, k: .05, pm: facepm }),
    C([sn[0] - .015, sn[1], 0], sn, hd.r2 * .98, hd.r2 * .95, { c: muz, k: .035, pm: 0 }),
    C([hp[0] - .03, hp[1] + hd.r1 * .72, hd.r1 * .62], [hp[0] - .03 + ear.dir[0] * ear.l, hp[1] + hd.r1 * .72 + ear.dir[1] * ear.l, hd.r1 * .62 + ear.dir[2] * ear.l], ear.r, ear.r * .45, { m: 1, c: ear.c ?? col, k: .03, pm: 0 }),
    ...tail.slice(1).map((t, i) => C([hx + tail[i][0] - rh * .7, H + tail[i][1], 0], [hx + t[0] - rh * .7, H + t[1], 0], tr[0], tr[1], { c: i === tail.length - 2 ? tailc : col, k: .03 })),
    ...extra,
  ], { res, disp }));
  const body = mesh(geo, mat({ vc: true, pat, pcol, det, freq, str, bump, rough, move: 'nod', a: [cx - .02, hp[0] + .1, graze ? .035 : .016, R(6)] }));
  g.add(body);
  const head = new T.Group(); g.add(head);
  const ex = hp[0] + Math.cos(da) * hd.l * .3 + Math.sin(da) * hd.r1 * .42, ey = hp[1] - Math.sin(da) * hd.l * .3 + Math.cos(da) * hd.r1 * .42;
  eyes(head, ex, ey, hd.r1 * .78, hd.r1 * .17 + .005, iris);
  const nm = cachedMat('nostril', () => new T.MeshStandardMaterial({ color: 0x1a1210, roughness: .5 }));
  [1, -1].forEach(s => head.add(ball([sn[0] + Math.cos(da) * hd.r2 * .72 + Math.sin(da) * hd.r2 * .4, sn[1] - Math.sin(da) * hd.r2 * .72 + Math.cos(da) * hd.r2 * .4, hd.r2 * .42 * s], hd.r2 * .17, nm)));
  if (mane) mane(g, hp, [cx, H], rc);
  if (add) add(g, hp, sn, da);
  g.userData.tick = t => { const a = Math.sin(t * 1.3 + body.material.userData.ph || 0); head.position.y = 0; };
  return g;
}
const horn = (g, pts, r, c) => [1, -1].forEach(s => g.add(mesh(tube(pts.map(p => [p[0], p[1], p[2] * s]), r, r * .18, 16, 8), cachedMat('horn' + c, () => mat({ col: c, rough: .5, det: .25, freq: 40, str: [.3, 3, .3] })))));

const QUADS = {
  camel: g => quad('camel', { L: 1.15, H: 1.28, rc: .27, rh: .22, lw: .15, lr: .062, l2: .042, neck: [.62, .5], nr: [.15, .085], hd: { l: .32, r1: .105, r2: .07, drop: .28 }, col: 0xc49a68, belly: 0xb98d5c, leg: 0xc9a273, hoof: 0x9a7850, face: 0xc49a68, muz: 0xb58a60, ear: { l: .06, r: .026, dir: [-.4, .9, .3] }, tail: [[.1, 0], [.02, -.25], [.04, -.5]], tr: [.022, .02], tailc: 0x7a5433,
    extra: [E([-.02, 1.62, 0], [.27, .3, .17], { c: 0xb78a57, k: .2 }), C([.6, 1.24, 0], [.88, 1.3, 0], .16, .12, { c: 0xc49a68, k: .16 }), C([.88, 1.3, 0], [1.16, 1.72, 0], .1, .08, { c: 0xb98d5a, k: .12 })], det: .22, freq: 70, res: 110, graze: g }),
  cow: g => quad('cow', { L: 1.15, H: .98, rc: .34, rh: .33, lw: .2, lr: .075, l2: .046, neck: [.36, .22], nr: [.24, .15], hd: { l: .33, r1: .145, r2: .1, drop: .62 }, col: 0xf3efe8, belly: 0xf1e9df, leg: 0xf3efe8, face: 0x1d1a19, muz: 0xe0a69a, hoof: 0x3a2f2a, ear: { l: .17, r: .05, dir: [-.2, .15, 1], c: 0x1d1a19 }, tail: [[.12, .1], [0, -.15], [.02, -.55]], tr: [.026, .02], tailc: 0x2a2523, pat: 'cow', pcol: 0x191614, det: .07, freq: 80, bump: .004, graze: g,
    extra: [E([-.28, .66, 0], [.16, .1, .13], { c: 0xeab3a8, k: .06, pm: 0 })], add: (G, h) => horn(G, [[h[0] - .05, h[1] + .12, .08], [h[0] - .04, h[1] + .2, .16], [h[0] + .02, h[1] + .28, .17]], .026, 0xd9cdb4) }),
  sheep: g => quad('sheep', { L: .74, H: .62, rc: .27, rh: .28, lw: .13, lr: .045, l2: .032, neck: [.27, .16], nr: [.2, .12], hd: { l: .22, r1: .095, r2: .06, drop: .6 }, col: 0xefe7d8, belly: 0xe5dac7, leg: 0x3a302b, face: 0x3b312c, muz: 0x2c2421, hoof: 0x1d1815, ear: { l: .13, r: .032, dir: [-.2, -.1, 1], c: 0x3b312c }, tail: [[.1, .05], [.02, -.14]], tr: [.05, .035], det: .18, freq: 90, bump: .01, rough: 1, graze: g, res: 100,
    disp: (x, y, z) => (y > .36 && x < .6 ? -.034 * (noise(x * 19, y * 19, z * 19) - .3) * smooth(.36, .46, y) * (1 - smooth(.46, .6, x)) : 0) }),
  goat: g => quad('goat', { L: .72, H: .64, rc: .2, rh: .19, lw: .11, lr: .042, l2: .026, neck: [.26, .32], nr: [.13, .075], hd: { l: .24, r1: .085, r2: .05, drop: .5 }, col: 0x6d4a33, belly: 0xd9c3a3, leg: 0x2f2019, face: 0x593b29, muz: 0xcdb698, ear: { l: .17, r: .03, dir: [-.1, -.5, .85], c: 0x4a3122 }, tail: [[.05, .1], [-.06, .2]], tr: [.03, .02], graze: g,
    add: (G, h, s) => { horn(G, [[h[0] - .02, h[1] + .07, .04], [h[0] - .09, h[1] + .2, .07], [h[0] - .22, h[1] + .25, .11], [h[0] - .3, h[1] + .19, .14]], .024, 0x6b5f50); } }),
  horse: g => quad('horse', { L: 1.08, H: 1.12, rc: .27, rh: .27, lw: .15, lr: .065, l2: .036, neck: [.46, .55], nr: [.21, .115], hd: { l: .42, r1: .12, r2: .072, drop: .78 }, col: 0x7d4526, belly: 0x84502f, leg: 0x2b1a13, face: 0x7d4526, muz: 0x3a2822, hoof: 0x1d1714, ear: { l: .12, r: .03, dir: [.05, 1, .15] }, tail: [[.12, .15], [-.04, 0], [0, -.6]], tr: [.05, .07], tailc: 0x17100d, det: .1, freq: 80, bump: .002, rough: .5, graze: g,
    extra: [C([.42, 1.31, 0], [.9, 1.76, 0], .055, .05, { c: 0x17100d, k: .05 })] }),
  tiger: () => quad('tiger', { L: 1.0, H: .72, rc: .24, rh: .22, lw: .14, lr: .07, l2: .058, neck: [.28, .17], nr: [.2, .15], hd: { l: .19, r1: .165, r2: .1, drop: .35 }, col: 0xd9772b, belly: 0xf3e6d3, leg: 0xdd8236, face: 0xdb7d31, muz: 0xf6ecdd, hoof: 0xe9c9a0, paw: 1, ear: { l: .05, r: .05, dir: [-.2, .9, .5], c: 0x2a1c12 }, tail: [[.1, .1], [-.18, -.1], [-.4, .05], [-.55, .28]], tr: [.04, .036], pat: 'tiger', pcol: 0x16100c, facepm: .75, iris: 0xd8a73a, det: .16, freq: 90, res: 118 }),
  cheetah: () => quad('cheetah', { L: 1.0, H: .78, rc: .2, rh: .165, lw: .12, lr: .052, l2: .04, neck: [.28, .26], nr: [.14, .095], hd: { l: .14, r1: .112, r2: .066, drop: .35 }, col: 0xdcae68, belly: 0xf4e8d2, leg: 0xdfb575, face: 0xdcae68, muz: 0xf2e5cf, hoof: 0xd9b27a, paw: 1, ear: { l: .035, r: .036, dir: [-.2, .9, .5], c: 0x2a1c12 }, tail: [[.08, .06], [-.2, -.12], [-.48, -.02], [-.68, .2]], tr: [.03, .028], tailc: 0x2a1c12, pat: 'spots', pcol: 0x1a120c, facepm: .5, iris: 0xc98a2b, det: .14, res: 118 }),
  lion: () => quad('lion', { L: 1.0, H: .78, rc: .25, rh: .21, lw: .14, lr: .068, l2: .056, neck: [.3, .24], nr: [.2, .15], hd: { l: .2, r1: .16, r2: .1, drop: .35 }, col: 0xc99a58, belly: 0xe3c592, leg: 0xcda262, face: 0xd0a468, muz: 0xeedcc0, hoof: 0xc99a58, paw: 1, ear: { l: .05, r: .05, dir: [-.2, .9, .6], c: 0x8a5a2c }, tail: [[.1, .08], [-.16, -.2], [-.34, -.2], [-.44, -.02]], tr: [.03, .055], tailc: 0x4a2c16, iris: 0xcf9a35, det: .16, res: 112, disp: (x, y, z) => { const d = Math.hypot(x - .66, (y - .96) * .9, z) ; return d < .6 ? -.05 * Math.max(0, noise(x * 16, y * 8, z * 16) - .35) * smooth(.5, .3, d) : 0; },
    extra: [E([.68, .98, 0], [.21, .33, .28], { c: 0x6d4020, k: .12 }), E([.6, .8, 0], [.2, .24, .22], { c: 0x7c4a25, k: .12 }), E([.84, .99, 0], [.13, .15, .145], { c: 0xd0a468, k: .04 }), E([.97, .92, 0], [.1, .085, .1], { c: 0xeedcc0, k: .03 })] }),
  zebra: g => quad('zebra', { L: 1.0, H: 1.0, rc: .27, rh: .28, lw: .15, lr: .062, l2: .036, neck: [.4, .44], nr: [.2, .12], hd: { l: .37, r1: .115, r2: .075, drop: .75 }, col: 0xf5f1ea, belly: 0xf5f1ea, leg: 0xf5f1ea, face: 0xf5f1ea, muz: 0x29211e, hoof: 0x1d1714, facepm: 1, ear: { l: .12, r: .036, dir: [-.1, 1, .3], c: 0xe9e2d8 }, tail: [[.12, .12], [0, -.15], [.02, -.5]], tr: [.025, .03], tailc: 0x1d1714, pat: 'zebra', pcol: 0x15110f, det: .06, bump: .002, rough: .7, graze: g, res: 112,
    extra: [C([.4, 1.2, 0], [.8, 1.54, 0], .045, .04, { c: 0x221b18, k: .03, pm: .4 })] }),
  giraffe: () => quad('giraffe', { L: .82, H: 1.5, rc: .27, rh: .22, lw: .14, lr: .06, l2: .04, neck: [.55, 1.5], nr: [.2, .085], hd: { l: .32, r1: .1, r2: .062, drop: .45 }, col: 0xe6c893, belly: 0xe9d2a6, leg: 0xd9b98a, face: 0xb98246, muz: 0xcfae86, hoof: 0x4a3524, legpm: .5, facepm: .4, ear: { l: .14, r: .03, dir: [-.3, .35, .9], c: 0xd0a871 }, tail: [[.08, .05], [0, -.3], [.03, -.62]], tr: [.02, .024], tailc: 0x1d1714, pat: 'giraffe', pcol: 0x93561f, res: 128, det: .1,
    add: (G, h) => [1, -1].forEach(s => { G.add(limb([h[0] - .02, h[1] + .07, .04 * s], [h[0] - .05, h[1] + .19, .05 * s], .018, .016, cachedMat('oss', () => mat({ col: 0xa87840 })))); G.add(ball([h[0] - .05, h[1] + .2, .05 * s], .024, cachedMat('osst', () => mat({ col: 0x2a1a10 })))); }) }),
  deer: g => quad('deer', { L: .74, H: .76, rc: .19, rh: .185, lw: .1, lr: .045, l2: .022, neck: [.26, .4], nr: [.12, .07], hd: { l: .24, r1: .083, r2: .045, drop: .5 }, col: 0xa9622d, belly: 0xf0e2cd, leg: 0xb4794a, face: 0xa9683a, muz: 0x3a2a22, hoof: 0x1d1714, ear: { l: .13, r: .036, dir: [-.2, .55, .85], c: 0xb57a4c }, tail: [[.06, .08], [0, -.1]], tr: [.035, .025], tailc: 0xf5ecdd, pat: 'deer', pcol: 0xf7eddc, legpm: 0, det: .16, graze: g, res: 104,
    add: (G, h) => { if (g) return; horn(G, [[h[0] - .01, h[1] + .07, .035], [h[0] - .06, h[1] + .25, .1], [h[0] - .1, h[1] + .42, .17], [h[0] - .02, h[1] + .56, .2]], .017, 0x7d6448); horn(G, [[h[0] - .07, h[1] + .28, .11], [h[0] + .03, h[1] + .38, .13]], .012, 0x7d6448); horn(G, [[h[0] - .1, h[1] + .42, .17], [h[0] - .2, h[1] + .54, .2]], .011, 0x7d6448); } }),
  gazelle: g => quad('gazelle', { L: .66, H: .72, rc: .175, rh: .165, lw: .095, lr: .04, l2: .02, neck: [.24, .38], nr: [.105, .062], hd: { l: .21, r1: .076, r2: .042, drop: .5 }, col: 0xcb9457, belly: 0xfaf3e6, leg: 0xd3a268, face: 0xdcb07c, muz: 0x3a2a22, hoof: 0x1d1714, ear: { l: .14, r: .028, dir: [-.25, .7, .7], c: 0xd0a06a }, tail: [[.06, .06], [0, -.12]], tr: [.025, .02], tailc: 0x2a1c14, graze: g, det: .14,
    add: (G, h) => horn(G, [[h[0] - .01, h[1] + .06, .03], [h[0] - .05, h[1] + .2, .06], [h[0] - .12, h[1] + .33, .09], [h[0] - .09, h[1] + .44, .08]], .017, 0x2e2620) }),
  fox: () => quad('fox', { L: .56, H: .4, rc: .125, rh: .115, lw: .07, lr: .032, l2: .022, neck: [.17, .17], nr: [.1, .07], hd: { l: .16, r1: .075, r2: .028, drop: .3 }, col: 0xc9602a, belly: 0xf3e7da, leg: 0x2b1c16, face: 0xcc6a35, muz: 0xf3e7da, hoof: 0x1d1714, paw: 1, ear: { l: .09, r: .034, dir: [-.1, 1, .3], c: 0x2b1c16 }, tail: [[.03, .05], [-.16, -.04], [-.4, .02]], tr: [.06, .085], tailc: 0xf3e7da, iris: 0xb8792c, rough: 1 }),
};
QUADS.rabbit = () => {
  const g = new T.Group(), c = 0xb89a7c, w = 0xf4ece1;
  g.add(mesh(cached('rabbit', () => sculpt([
    E([-.1, .2, 0], [.2, .175, .145], { c }), E([.08, .19, 0], [.15, .14, .115], { c }), E([-.02, .11, 0], [.2, .07, .1], { c: w, ck: .1 }),
    E([-.14, .13, .1], [.13, .11, .055], { m: 1, c, k: .04 }), C([-.1, .03, .11], [.06, .025, .11], .032, .026, { m: 1, c: 0xcdb497, k: .03 }), C([.13, .13, .05], [.17, .025, .055], .035, .022, { m: 1, c, k: .04 }),
    E([.21, .33, 0], [.105, .092, .08], { c, k: .07 }), E([.29, .3, 0], [.05, .042, .05], { c: 0xd9c5ad, k: .04 }),
    C([.17, .39, .035], [.1, .6, .06], .026, .031, { m: 1, c: 0xa9876a, k: .03 }), C([.1, .6, .06], [.085, .64, .062], .031, .012, { m: 1, c: 0x7d6049, k: .03 }), E([-.3, .22, 0], [.06, .06, .06], { c: 0xffffff, k: .02 }),
  ], { res: 96 })), mat({ vc: true, det: .28, freq: 110, bump: .006, rough: 1 })));
  eyes(g, .25, .35, .068, .0165); g.add(ball([.338, .308, 0], .011, cachedMat('rn', () => mat({ col: 0xc97f7a }))));
  return g;
};
QUADS.monkey = () => {
  const g = new T.Group(), c = 0x8a6a48, f = 0xd8ad8a;
  g.add(mesh(cached('monkey', () => sculpt([
    E([0, .3, 0], [.15, .22, .145], { c }), E([.06, .27, 0], [.11, .16, .1], { c: 0xcdb08c, ck: .1 }), E([.04, .62, 0], [.13, .13, .12], { c, k: .07 }), E([.11, .6, 0], [.07, .085, .085], { c: f, k: .03 }), E([.16, .565, 0], [.05, .045, .055], { c: f, k: .03 }),
    E([.02, .63, .135], [.02, .045, .035], { m: 1, c: f, k: .02 }), C([.02, .44, .13], [.12, .24, .2], .05, .036, { m: 1, c }), C([.12, .24, .2], [.24, .1, .14], .036, .026, { m: 1, c }), C([.24, .1, .14], [.28, .07, .12], .026, .022, { m: 1, c: 0x5a4130 }),
    C([-.03, .14, .1], [.18, .22, .17], .07, .045, { m: 1, c }), C([.18, .22, .17], [.14, .03, .16], .042, .028, { m: 1, c }), C([.14, .025, .16], [.24, .022, .17], .028, .02, { m: 1, c: 0x5a4130 }), C([-.13, .12, 0], [-.3, .05, .08], .028, .026, { c }), C([-.3, .05, .08], [-.4, .22, .1], .026, .022, { c }), C([-.4, .22, .1], [-.34, .4, .1], .022, .018, { c }),
  ], { res: 100 })), mat({ vc: true, det: .3, freq: 100, bump: .007, rough: 1 })));
  eyes(g, .165, .625, .036, .0155, 0x7a4a20); return g;
};

/* ---------- birds ---------- */
function bird(key, o) {
  const { b = [.2, .13, .115], y = .3, tilt = .35, col, belly = col, wing = col, head = col, neck, hr = .075, hp = [.17, .16], beak = { l: .06, r: .022, c: 0x3a3029, drop: 0 }, tail = { l: .18, w: .05, c: wing, a: -.15 }, legs = { h: .2, c: 0x6b5647, x: .0, r: .008 }, crown, fly = 0, det = .22, iris, extra = [], pat, pcol } = o;
  const g = new T.Group(), top = [hp[0], y + hp[1], 0];
  const ps = [E([0, y, 0], b, { c: col, rot: tilt, k: .05 }), E([b[0] * .16, y - b[1] * .26, 0], [b[0] * .78, b[1] * .8, b[2] * .86], { c: belly, rot: tilt, k: .05, ck: .07 })];
  const nk = neck || [[b[0] * .6, y + b[1] * .6], [top[0] - .01, top[1]]];
  for (let i = 0; i < nk.length - 1; i++) ps.push(C([nk[i][0], nk[i][1], 0], [nk[i + 1][0], nk[i + 1][1], 0], o.nr ? lerp(o.nr[0], o.nr[1], i / (nk.length - 1)) : hr * 1.05, o.nr ? lerp(o.nr[0], o.nr[1], (i + 1) / (nk.length - 1)) : hr * .92, { c: o.nc ?? head, k: .05 }));
  ps.push(E(top, [hr * 1.1, hr, hr * .92], { c: head, k: .035 }));
  if (crown) ps.push(E([top[0] - hr * .15, top[1] + hr * .55, 0], [hr * 1.0, hr * .62, hr * .8], { c: crown, k: .012 }));
  if (!fly) ps.push(E([-b[0] * .14, y + b[1] * .1, b[2] * .82], [b[0] * .92, b[1] * .62, b[2] * .3], { m: 1, c: wing, rot: tilt * .85, k: .02 }), C([-b[0] * .6, y - b[1] * .05 - tilt * .06, b[2] * .66], [-b[0] * 1.35, y - b[1] * .1 - tilt * b[0] * .9, b[2] * .28], b[1] * .34, .012, { m: 1, c: o.tip ?? wing, k: .02 }));
  ps.push(...extra);
  g.add(mesh(cached('b' + key, () => sculpt(ps, { res: o.res || 92 })), mat({ vc: true, det, freq: 70, str: [.7, 1.2, 1.2], bump: .004, rough: .75, pat, pcol })));
  eyes(g, top[0] + hr * .42, top[1] + hr * .22, hr * .78, hr * .18, iris);
  const bm = mat({ col: beak.c, rough: .42, det: .1 }), bl = mesh(new T.ConeGeometry(beak.r, beak.l, 12), bm);
  if (beak.flat) { const q = mesh(sculptBill(), bm); q.position.set(top[0] + hr * .75, top[1] - hr * .3, 0); q.scale.setScalar(beak.l); g.add(q); }
  else if (beak.hook) g.add(mesh(tube([[top[0] + hr * .8, top[1], 0], [top[0] + hr * .8 + beak.l * .6, top[1] - .004, 0], [top[0] + hr * .8 + beak.l, top[1] - beak.l * beak.hook, 0]], beak.r, .003, 12, 10), bm));
  else { bl.rotation.z = -Math.PI / 2 - beak.drop; bl.position.set(top[0] + hr * .92 + beak.l * .42, top[1] - hr * .12 - beak.drop * beak.l * .5, 0); g.add(bl); }
  // tail feathers
  const tm = mat({ col: tail.c, side: T.DoubleSide, det: .25, freq: 50 }), fg = cached('feather', () => leafGeo(.28, 1, { curl: .06, fold: .1, tip: .8 }));
  for (let i = -3; i <= 3; i++) { const f = mesh(fg, tm); f.position.set(-b[0] * .82, y - tilt * b[0] * .72 + .005 * Math.abs(i), i * tail.w * .16); f.rotation.set(0, -Math.PI / 2 + i * .07 * (tail.fan || 1), 0); const h = new T.Group(); h.position.copy(f.position); f.position.set(0, 0, 0); h.add(f); h.rotation.z = -tail.a; f.scale.set(tail.l * .95, tail.l, tail.l); g.add(h); }
  if (legs) { const lm = mat({ col: legs.c, rough: .6, det: .2 }), lx = legs.x; [1, -1].forEach(s => { const z = b[2] * .42 * s, yb = y - b[1] * .6; const bent = legs.bent && s < 0; if (bent) { g.add(limb([lx, yb, z], [lx + .03, yb * .55, z], legs.r * 1.2, legs.r, lm), limb([lx + .03, yb * .55, z], [lx - .16, yb * .7, z * .6], legs.r, legs.r * .9, lm)); return; } g.add(limb([lx, yb, z], [lx - .01, yb * .5, z], legs.r * 1.3, legs.r, lm), limb([lx - .01, yb * .5, z], [lx + .01, .008, z], legs.r, legs.r * .9, lm)); [-.55, 0, .55, Math.PI].forEach(a => g.add(limb([lx + .01, .008, z], [lx + .01 + Math.cos(a) * legs.h * .22, .006, z + Math.sin(a) * legs.h * .22], legs.r * .8, legs.r * .4, lm))); if (legs.web) { const w = mesh(new T.CircleGeometry(legs.h * .4, 3, -.6, 1.2), mat({ col: legs.c, side: T.DoubleSide })); w.rotation.x = -Math.PI / 2; w.position.set(lx, .012, z); g.add(w); } }); }
  if (fly) {
    const wm = mat({ col: wing, side: T.DoubleSide, det: .3, freq: 40 }), wt = mat({ col: o.tip ?? wing, side: T.DoubleSide, det: .3, freq: 40 }), ws = [];
    [1, -1].forEach(s => { const w = new T.Group(); w.position.set(.02, y + b[1] * .4, b[2] * .5 * s);
      w.add(mesh(cached('warm' + key, () => sculpt([C([.04, 0, 0], [.1, .015, fly * .42], .035, .026, { c: 0xffffff }), C([.1, .015, fly * .42], [.02, 0, fly * .72], .026, .012, { c: 0xffffff }), E([-.03, 0, fly * .22], [.1, .014, fly * .3], { c: 0xffffff, k: .04 })], { res: 60 })), wm)); w.scale.z = s;
      for (let i = 0; i < 15; i++) { const t = i / 14, f = mesh(fg, i > 8 ? wt : wm), len = lerp(.2, .42, smooth(.35, .95, t)) * fly * 1.15; f.scale.set(len * .62, len, len); f.position.set(lerp(.0, .03, t), .006 * (i % 2), lerp(.04, fly * .7, t)); f.rotation.y = lerp(-Math.PI / 2 - .05, -.18, Math.pow(t, 1.7)); w.add(f); }
      ws.push([w, s]); g.add(w); });
    g.userData.tick = t => ws.forEach(([w, s]) => { w.rotation.x = -s * (.12 + .32 * Math.sin(t * (o.flap || 3))); });
  }
  return g;
}
const sculptBill = () => cached('bill', () => sculpt([E([.35, .02, 0], [.55, .16, .3], { c: 0xffffff, k: .1 }), E([.75, -.03, 0], [.3, .08, .34], { c: 0xffffff, k: .12 })], { res: 40 }));
const BIRDS = {
  sparrow: () => bird('sparrow', { col: 0x8b6a4a, belly: 0xd8cbb8, wing: 0x6b4a2f, head: 0x8f7b68, crown: 0x7a4326, b: [.135, .09, .082], y: .17, hr: .058, hp: [.1, .1], beak: { l: .035, r: .017, c: 0x2e2824, drop: .05 }, tail: { l: .13, w: .05, c: 0x5d4029, a: -.2 }, legs: { h: .1, c: 0x9a7458, x: 0, r: .0055 }, det: .4, pat: 'speck', pcol: 0x4a3322 }),
  dove: () => bird('dove', { col: 0xf4f3f1, belly: 0xffffff, wing: 0xe9e7e6, head: 0xf7f6f4, b: [.2, .125, .11], y: .23, hr: .06, hp: [.17, .15], nr: [.08, .055], beak: { l: .04, r: .014, c: 0xd9a08a, drop: .1 }, tail: { l: .2, w: .07, c: 0xf1efee, a: -.2 }, legs: { h: .12, c: 0xd0645a, x: 0, r: .008 }, det: .08, iris: 0xb5522a }),
  duck: () => bird('duck', { col: 0x9a938a, belly: 0xc9c2b6, wing: 0x7d6f60, head: 0x1d5a3a, nc: 0x22623f, b: [.26, .145, .15], y: .2, tilt: .08, hr: .075, hp: [.23, .25], nr: [.085, .06], beak: { flat: 1, l: .11, c: 0xe0b02d }, tail: { l: .1, w: .09, c: 0xf1ede5, a: .25 }, legs: { h: .12, c: 0xe07a26, x: .02, r: .011, web: 1 }, extra: [C([.17, .3, 0], [.172, .305, 0], .078, .078, { c: 0xffffff, k: .01 }), E([.16, .18, 0], [.12, .11, .12], { c: 0x6d3a26, k: .05, ck: .06 })], det: .2 }),
  goose: () => bird('goose', { col: 0xf6f5f2, belly: 0xffffff, wing: 0xeeece8, head: 0xf8f7f4, b: [.32, .18, .17], y: .3, tilt: .12, hr: .08, hp: [.36, .48], neck: [[.2, .38], [.34, .52], [.3, .68], [.35, .78]], nr: [.1, .058], beak: { flat: 1, l: .12, c: 0xe8832a }, tail: { l: .12, w: .1, c: 0xf5f4f0, a: .2 }, legs: { h: .17, c: 0xe8832a, x: .03, r: .015, web: 1 }, det: .07 }),
  flamingo: () => bird('flamingo', { col: 0xf2a0a0, belly: 0xf7b8b2, wing: 0xee8b8f, head: 0xf5a9a6, b: [.24, .14, .125], y: .98, tilt: .12, hr: .058, hp: [.4, .42], neck: [[.17, 1.05], [.31, 1.0], [.36, 1.14], [.27, 1.3], [.31, 1.43], [.4, 1.4]], nr: [.065, .032], beak: { hook: .85, l: .1, r: .026, c: 0x2a2020 }, tail: { l: .12, w: .06, c: 0xe36f78, a: -.2 }, legs: { h: .34, c: 0xe98f92, x: 0, r: .011, bent: 1 }, tip: 0x3a2226, det: .16, res: 110, iris: 0xf0d35a }),
  heron: () => bird('heron', { col: 0x8d99a6, belly: 0xd9dde0, wing: 0x76848f, head: 0xf1f1ee, nc: 0xe6e6e2, b: [.25, .13, .11], y: .86, tilt: .3, hr: .05, hp: [.34, .56], neck: [[.17, .94], [.29, 1.0], [.22, 1.15], [.22, 1.3], [.34, 1.42]], nr: [.06, .03], crown: 0x1c2126, beak: { l: .2, r: .019, c: 0xd9a52b, drop: .08 }, tail: { l: .15, w: .06, c: 0x6d7a86, a: -.35 }, legs: { h: .32, c: 0x8a7a45, x: 0, r: .011 }, tip: 0x2c3238, res: 110, iris: 0xf0c53a }),
  woodpecker: () => bird('woodpecker', { col: 0x7d8a3a, belly: 0xcfc9a0, wing: 0x6b7a2c, head: 0xb7b48c, crown: 0xc4241d, b: [.17, .095, .09], y: .2, tilt: .75, hr: .062, hp: [.14, .18], beak: { l: .1, r: .015, c: 0x55524a, drop: 0 }, tail: { l: .16, w: .05, c: 0x3a3a20, a: -.9 }, legs: { h: .08, c: 0x77705a, x: .03, r: .007 }, det: .22, iris: 0xeee6d0 }),
  eagle: () => bird('eagle', { col: 0x5a3c25, belly: 0x6b482d, wing: 0x55381f, tip: 0x2b1c12, head: 0xb5884e, b: [.27, .125, .12], y: .3, tilt: .06, hr: .07, hp: [.28, .06], beak: { hook: .5, l: .08, r: .028, c: 0x3a352e }, tail: { l: .26, w: .12, c: 0x3d2818, a: 0, fan: 2.2 }, legs: null, fly: .85, flap: 1.6, iris: 0xd9a02b }),
  ostrich: () => bird('ostrich', { col: 0x1e1a19, belly: 0x2a2423, wing: 0x141110, head: 0xc9a892, nc: 0xcfae98, b: [.42, .3, .28], y: 1.15, tilt: .05, hr: .075, hp: [.52, .95], neck: [[.3, 1.3], [.46, 1.5], [.45, 1.85], [.52, 2.1]], nr: [.09, .042], beak: { l: .1, r: .035, c: 0xc98f6e, drop: .05 }, tail: { l: .3, w: .3, c: 0xf2eee6, a: .3, fan: 2 }, legs: { h: .4, c: 0xcaa48c, x: 0, r: .03 }, tip: 0xf2eee6, det: .35, res: 110 }),
};
BIRDS.peacock = () => {
  const g = bird('peacock', { col: 0x1746a8, belly: 0x1c57bd, wing: 0xa58a62, head: 0x1d4fb5, nc: 0x1a4bb2, b: [.23, .13, .12], y: .42, hr: .05, hp: [.24, .34], nr: [.075, .04], beak: { l: .045, r: .014, c: 0xb9a98a, drop: .1 }, tail: { l: .16, w: .07, c: 0x8a7350, a: -.2 }, legs: { h: .24, c: 0x7d6f5c, x: 0, r: .011 }, det: .25 });
  const fg = cached('pfeather', () => leafGeo(.16, 1, { curl: -.1, fold: .05, tip: .7 })), grn = [], eye = [], blu = [], m1 = mat({ col: 0x2f7d4a, side: T.DoubleSide, rough: .4, metal: .35 }), m2 = mat({ col: 0xb98a2e, side: T.DoubleSide, rough: .35, metal: .5 }), m3 = mat({ col: 0x122f8f, side: T.DoubleSide, rough: .25, metal: .5 });
  for (let r = 0; r < 4; r++) for (let i = 0; i <= 18; i++) { const a = lerp(-1.45, 1.45, i / 18) + (r % 2) * .08, l = .62 + r * .13; const f = new T.Group(); f.position.set(-.16 - r * .012, .46, 0); f.rotation.set(a, 0, 0); const q = mesh(fg, m1); q.scale.set(.8, 1, l); q.rotation.x = -Math.PI / 2; q.rotation.y = 0; const in2 = new T.Group(); in2.add(q); [[.045, m2, 0], [.03, m3, .006]].forEach(([rr, mm, off]) => { const c = mesh(cached('disc', () => new T.CircleGeometry(1, 18)), mm); c.rotation.y = Math.PI / 2; c.scale.set(rr * .8, rr, rr); c.position.set(.02 + off, l * .93, 0); in2.add(c); }); in2.rotation.z = .22; f.add(in2); g.add(f); }
  for (let i = -2; i <= 2; i++) { const x = .24 - .02, y = .76 + .04; g.add(limb([x, y, 0], [x - .01 + Math.abs(i) * -.004, y + .075, i * .018], .003, .002, m1), ball([x - .012, y + .08, i * .018], .008, m3)); }
  return g;
};

/* ---------- reptiles, amphibians, fish, sea mammals, insects ---------- */
const OTHERS = {
  snake: () => {
    const g = new T.Group(), pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push(V(-1.1 + t * 1.9, .045 + (t > .86 ? (t - .86) * 1.9 : 0), Math.sin(t * 13) * .17 * (1 - t * .25))); }
    const body = mesh(tube(pts, t => .05 * Math.min(1, t * 7 + .12) * (t > .93 ? .85 : 1), 0, 150, 12), mat({ col: 0xc9a561, pat: 'bands', pcol: 0x6b4423, det: .3, freq: 130, bump: .004, rough: .45 })); g.add(body);
    const e = pts[26], h = new T.Group(); h.position.copy(e); h.add(mesh(cached('snakeh', () => sculpt([E([.03, 0, 0], [.095, .042, .058], { c: 0xc9a561 }), E([.1, -.008, 0], [.05, .03, .038], { c: 0xd6b87c })], { res: 50 })), mat({ vc: true, det: .25, freq: 130, rough: .45 }))); eyes(h, .075, .022, .042, .011, 0xd9a02b);
    const tg = mat({ col: 0xb3202a }); const tng = new T.Group(); tng.add(limb([.14, -.01, 0], [.2, -.012, 0], .004, .003, tg), limb([.2, -.012, 0], [.23, -.005, .014], .003, .001, tg), limb([.2, -.012, 0], [.23, -.005, -.014], .003, .001, tg)); h.add(tng); h.rotation.y = -.5; g.add(h);
    g.userData.tick = t => { tng.scale.x = Math.sin(t * 2.2) > .55 ? 1 + .25 * Math.sin(t * 30) : .68; h.rotation.y = -.5 + .12 * Math.sin(t * .9); }; return g;
  },
  lizard: () => {
    const g = new T.Group(), c = 0xb49a72, w = 0xe0cfae;
    g.add(mesh(cached('lizard', () => sculpt([E([0, .1, 0], [.24, .062, .085], { c }), E([0, .08, 0], [.2, .045, .07], { c: w, ck: .05 }), C([.2, .11, 0], [.29, .145, 0], .05, .045, { c }), E([.35, .155, 0], [.085, .046, .058], { c, k: .04 }), C([-.2, .1, 0], [-.48, .05, .06], .055, .03, { c }), C([-.48, .05, .06], [-.82, .02, -.04], .03, .007, { c }), C([.15, .09, .06], [.2, .11, .16], .026, .02, { m: 1, c, k: .03 }), C([.2, .11, .16], [.26, .015, .18], .019, .012, { m: 1, c, k: .02 }), C([-.15, .09, .06], [-.12, .13, .18], .032, .022, { m: 1, c, k: .03 }), C([-.12, .13, .18], [-.22, .015, .2], .02, .012, { m: 1, c, k: .02 })], { res: 120 })), mat({ vc: true, pat: 'speck', pcol: 0x6b5030, det: .35, freq: 120, bump: .006, rough: .8 })));
    eyes(g, .385, .18, .046, .013, 0xc98a2b); const lm = mat({ col: c }); [[.26, .18], [-.22, .2]].forEach(([x, z]) => [1, -1].forEach(s => { for (let i = -2; i <= 2; i++) g.add(limb([x, .012, z * s], [x + .06 * Math.cos(i * .42), .004, (z + .05 * Math.sin(i * .42) + .01) * s], .007, .003, lm)); })); return g;
  },
  crocodile: () => {
    const g = new T.Group(), c = 0x5d6238, w = 0xc9c08f;
    g.add(mesh(cached('croc', () => sculpt([E([0, .2, 0], [.55, .135, .21], { c, k: .08 }), E([0, .15, 0], [.5, .1, .18], { c: w, ck: .08 }), C([.45, .2, 0], [.68, .21, 0], .13, .105, { c, k: .08 }), E([.74, .22, 0], [.14, .085, .12], { c, k: .05 }), C([.82, .2, 0], [1.16, .18, 0], .066, .05, { c, k: .05 }), E([1.17, .19, 0], [.06, .048, .062], { c, k: .03 }), C([.8, .15, 0], [1.14, .145, 0], .06, .04, { c: w, k: .02 }), C([-.45, .2, 0], [-.95, .13, .1], .14, .075, { c, k: .08 }), C([-.95, .13, .1], [-1.45, .06, -.05], .075, .015, { c, k: .05 }), C([.34, .17, .16], [.4, .12, .3], .07, .05, { m: 1, c, k: .04 }), C([.4, .12, .3], [.48, .03, .31], .045, .032, { m: 1, c, k: .03 }), C([-.36, .17, .16], [-.32, .13, .31], .08, .058, { m: 1, c, k: .04 }), C([-.32, .13, .31], [-.42, .03, .33], .05, .034, { m: 1, c, k: .03 }), E([.78, .31, .06], [.045, .035, .028], { m: 1, c, k: .02 })], { res: 130, disp: (x, y, z) => y > .2 ? -.022 * Math.max(0, Math.sin(x * 42)) * Math.max(0, Math.cos(z * 34)) * smooth(.22, .32, y + Math.abs(x) * .09) : 0 })), mat({ vc: true, det: .4, freq: 55, bump: .014, rough: .7 })));
    eyes(g, .795, .325, .07, .02, 0xc9a02b); const tm = mat({ col: 0xf4efdc, rough: .4 }); for (let i = 0; i < 8; i++) [1, -1].forEach(s => { const t = mesh(cached('tooth', () => new T.ConeGeometry(.011, .035, 6)), tm); t.position.set(.86 + i * .042, .155, .052 * s); t.rotation.x = Math.PI; g.add(t); }); return g;
  },
  turtle: () => {
    const g = new T.Group(), s = 0x8a9360, sh = 0x7a5a30;
    g.add(mesh(cached('tshell', () => sculpt([E([0, .2, 0], [.3, .17, .25], { c: sh }), E([0, .14, 0], [.33, .05, .28], { c: 0x9a7540, k: .05 })], { res: 90 })), mat({ vc: true, pat: 'scute', pcol: 0x2e2012, det: .25, freq: 40, bump: .006, rough: .5 })));
    g.add(mesh(cached('tbody', () => sculpt([E([0, .11, 0], [.27, .05, .22], { c: 0xd6c58a }), C([.24, .14, 0], [.36, .2, 0], .055, .045, { c: s }), E([.42, .225, 0], [.07, .05, .05], { c: s, k: .04 }), C([.2, .1, .18], [.29, .03, .27], .06, .042, { m: 1, c: s }), C([-.2, .1, .18], [-.26, .03, .26], .06, .045, { m: 1, c: s }), C([-.28, .1, 0], [-.4, .07, 0], .03, .008, { c: s })], { res: 90 })), mat({ vc: true, det: .4, freq: 60, bump: .008, rough: .8 })));
    eyes(g, .452, .24, .038, .012); return g;
  },
  seaturtle: () => {
    const g = new T.Group(), s = 0x6f8a5c;
    g.add(mesh(cached('sshell', () => sculpt([E([0, .05, 0], [.36, .12, .28], { c: 0x7d6a3a }), E([-.2, .03, 0], [.24, .06, .18], { c: 0x7d6a3a })], { res: 80 })), mat({ vc: true, pat: 'scute', pcol: 0xd9c58a, det: .25, freq: 40, rough: .45, caustic: .25 })));
    g.add(mesh(cached('sbody', () => sculpt([E([0, -.01, 0], [.32, .06, .24], { c: 0xe6dcae }), C([.3, .03, 0], [.42, .06, 0], .06, .05, { c: s }), E([.48, .07, 0], [.08, .055, .055], { c: s, k: .04 })], { res: 70 })), mat({ vc: true, pat: 'speck', pcol: 0x2f4a35, det: .3, rough: .6, caustic: .25 })));
    eyes(g, .52, .09, .042, .013); const fl = []; [[.2, .2, .52, .9], [-.26, .16, .28, 2.2]].forEach(([x, z, l, a], i) => [1, -1].forEach(q => { const w = new T.Group(); w.position.set(x, .01, z * q); const f = mesh(cached('flip' + i, () => sculpt([E([0, 0, l * .45], [l * .2, .016, l * .5], { c: s })], { res: 46 })), mat({ vc: true, pat: 'speck', pcol: 0x2f4a35, rough: .6, caustic: .25 })); f.scale.z = q; w.rotation.y = -(Math.PI / 2 - a) * q * (i ? -.4 : -.5); w.add(f); g.add(w); fl.push([w, q, i]); }));
    g.userData.tick = t => fl.forEach(([w, q, i]) => { w.rotation.x = q * (i ? .12 : .42) * Math.sin(t * 1.8 + i); }); return g;
  },
  frog: () => {
    const g = new T.Group(), c = 0x5f9a35, w = 0xe9efc2;
    g.add(mesh(cached('frog', () => sculpt([E([0, .12, 0], [.17, .085, .115], { c, rot: .4 }), E([.03, .085, 0], [.14, .06, .1], { c: w, rot: .4, ck: .04 }), E([.13, .175, 0], [.095, .058, .098], { c, k: .05 }), E([.14, .15, 0], [.085, .035, .085], { c: w, k: .02 }), E([.12, .225, .058], [.034, .034, .03], { m: 1, c, k: .02 }), C([.08, .11, .085], [.12, .07, .15], .03, .022, { m: 1, c, k: .03 }), C([.12, .07, .15], [.17, .012, .13], .02, .015, { m: 1, c, k: .02 }), C([-.12, .07, .07], [.04, .09, .16], .05, .035, { m: 1, c, k: .03 }), C([.04, .09, .16], [-.13, .03, .18], .03, .022, { m: 1, c, k: .015 }), C([-.13, .022, .18], [.02, .012, .21], .018, .014, { m: 1, c, k: .015 })], { res: 110 })), mat({ vc: true, pat: 'speck', pcol: 0x2f5a1c, det: .2, freq: 60, rough: .22, bump: .004, env: 1.4 })));
    eyes(g, .13, .232, .07, .024, 0xd9a92b); const lm = mat({ col: 0x6da63f, rough: .3 }); [1, -1].forEach(s => [[.17, .13, .05], [.02, .21, .07]].forEach(([x, z, l]) => { for (let i = -1; i <= 1; i++) { const a = [x + l * Math.cos(i * .55), .008, (z + l * Math.sin(i * .55)) * s]; g.add(limb([x, .01, z * s], a, .008, .005, lm), ball(a, .008, lm)); } }));
    g.userData.tick = t => { g.children[0].scale.y = 1 + .02 * Math.sin(t * 5); }; return g;
  },
  goldfish: () => fish('goldfish', { b: [.2, .12, .065], col: 0xee6a1c, belly: 0xf9b45c, fin: 0xf58a35, tail: .2 }),
  bluefish: () => fish('bluefish', { b: [.2, .095, .045], col: 0x2a6fd0, belly: 0xf0d24a, fin: 0xf2c832, tail: .13 }),
  stripefish: () => fish('stripefish', { b: [.17, .11, .05], col: 0xf07a1e, belly: 0xf0882c, fin: 0xe86f1a, tail: .12, pat: 1 }),
  shark: () => {
    const g = new T.Group(), c = 0x6f7f8c, w = 0xe9edee;
    g.add(mesh(cached('shark', () => sculpt([E([.1, 0, 0], [.72, .2, .17], { c, k: .1 }), E([.14, -.06, 0], [.62, .15, .14], { c: w, ck: .06 }), C([.5, .01, 0], [.95, .02, 0], .16, .045, { c, k: .12 }), C([.45, -.07, 0], [.82, -.05, 0], .11, .045, { c: w, k: .05 }), C([-.45, 0, 0], [-1.05, .02, 0], .12, .03, { c, k: .12 }), C([-1.03, .02, 0], [-1.3, .36, 0], .04, .012, { c, k: .05 }), C([-1.03, .02, 0], [-1.2, -.2, 0], .035, .01, { c, k: .05 }), C([.1, .16, 0], [-.08, .42, 0], .06, .012, { c, k: .07 }), C([0, .16, 0], [-.1, .34, 0], .05, .012, { c, k: .07 }), C([.28, -.08, .12], [0, -.2, .5], .055, .012, { m: 1, c, k: .06 }), C([.18, -.08, .12], [0, -.18, .4], .05, .012, { m: 1, c, k: .06 })], { res: 130 })), mat({ vc: true, det: .1, freq: 40, rough: .5, caustic: .35, move: 'swim', a: [-.4, 1.2, .1, 3.2] })));
    eyes(g, .72, .05, .098, .017); const dm = mat({ col: 0x39454e }); for (let i = 0; i < 5; i++) [1, -1].forEach(s => g.add(limb([.42 - i * .045, .04, .155 * s], [.4 - i * .045, -.06, .15 * s], .004, .004, dm))); g.add(mesh(tube([[.8, -.055, .07], [.88, -.045, .03], [.89, -.045, -.03], [.8, -.055, -.07]], .007, .007, 14, 6), mat({ col: 0x8a3038 }))); return g;
  },
  dolphin: () => {
    const g = new T.Group(), c = 0x5f7d96, w = 0xe6eef2;
    g.add(mesh(cached('dolphin', () => sculpt([E([0, 0, 0], [.55, .165, .155], { c, k: .1 }), E([.05, -.055, 0], [.48, .12, .125], { c: w, ck: .07 }), E([.48, .03, 0], [.17, .135, .125], { c, k: .1 }), C([.58, -.02, 0], [.82, -.035, 0], .058, .032, { c, k: .05 }), C([.58, -.05, 0], [.8, -.055, 0], .04, .026, { c: w, k: .02 }), C([-.35, 0, 0], [-.85, .02, 0], .11, .026, { c, k: .1 }), C([-.82, .02, 0], [-1.0, .02, .22], .035, .012, { m: 1, c, k: .04 }), C([0, .13, 0], [-.17, .32, 0], .055, .014, { c, k: .07 }), C([.27, -.08, .1], [.08, -.2, .3], .048, .014, { m: 1, c, k: .05 })], { res: 130 })), mat({ vc: true, det: .06, freq: 30, rough: .28, caustic: .4, move: 'swimv', a: [-.1, .9, .09, 3.4] })));
    eyes(g, .56, .025, .112, .0155); g.add(mesh(tube([[.79, -.045, .03], [.66, -.05, .055], [.56, -.03, .1]], .004, .002, 12, 5), mat({ col: 0x24343f }))); g.add(mesh(tube([[.79, -.045, -.03], [.66, -.05, -.055], [.56, -.03, -.1]], .004, .002, 12, 5), mat({ col: 0x24343f }))); return g;
  },
  whale: () => {
    const g = new T.Group(), c = 0x35506a, w = 0xb9c6cc;
    g.add(mesh(cached('whale', () => sculpt([E([.15, 0, 0], [.8, .27, .27], { c, k: .12 }), E([.35, -.09, 0], [.62, .21, .23], { c: w, ck: .05 }), C([-.4, 0, 0], [-1.15, .04, 0], .19, .035, { c, k: .15 }), C([-1.12, .04, 0], [-1.35, .05, .35], .05, .015, { m: 1, c, k: .05 }), C([.35, -.12, .2], [.05, -.28, .55], .07, .02, { m: 1, c, k: .06 }), C([-.45, .16, 0], [-.58, .27, 0], .05, .015, { c, k: .06 })], { res: 120 })), mat({ vc: true, det: .15, freq: 12, rough: .4, caustic: .4, move: 'swimv', a: [0, 1.2, .1, 1.6] })));
    eyes(g, .66, -.02, .205, .018); return g;
  },
  ant: () => arthro('ant', { segs: [[[.11, .075, 0], [.055, .05, .046], 0x5a1f12], [[0, .07, 0], [.055, .036, .034], 0x6b2616], [[-.14, .08, 0], [.095, .068, .064], 0x32110b]], legs: 3, c: 0x46180d, span: .17, ant: 1 }),
  beetle: () => arthro('beetle', { segs: [[[.15, .07, 0], [.05, .04, .05], 0x16181c], [[.07, .08, 0], [.065, .055, .085], 0x1d2026], [[-.08, .085, 0], [.15, .08, .11], 0x22262e]], legs: 3, c: 0x14161a, span: .2, ant: 1, shiny: 1 }),
  spider: () => arthro('spider', { segs: [[[.06, .09, 0], [.075, .05, .06], 0x8a6a48], [[-.09, .1, 0], [.11, .085, .085], 0x7a5a3c]], legs: 4, c: 0x6f5338, span: .3, hair: 1 }),
  butterfly: () => {
    const g = new T.Group(); const bm = mat({ col: 0x1c1512, rough: .8 });
    g.add(limb([-.09, 0, 0], [.07, .012, 0], .009, .013, bm), ball([.085, .015, 0], .014, bm), limb([.09, .02, .004], [.15, .07, .035], .002, .0015, bm), limb([.09, .02, -.004], [.15, .07, -.035], .002, .0015, bm), ball([.15, .07, .035], .004, bm), ball([.15, .07, -.035], .004, bm));
    [1, -1].forEach(s => [-.025, 0, .025].forEach(x => g.add(limb([x, -.004, .004 * s], [x * 1.6, -.045, .03 * s], .0018, .001, bm))));
    const tx = wingTex(); const wm = new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: .6, alphaTest: .4, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .12 }); const ws = [];
    [1, -1].forEach(s => { const p = mesh(new T.PlaneGeometry(.3, .3), wm); p.position.set(0, 0, .15 * s); p.rotation.x = -Math.PI / 2 * 1; p.scale.y = -s; const w = new T.Group(); w.add(p); w.position.y = .012; g.add(w); ws.push([w, s]); });
    g.userData.tick = t => { const a = .7 + .5 * Math.sin(t * 5); ws.forEach(([w, s]) => { w.rotation.x = -s * a; }); }; return g;
  },
};
OTHERS.bee = () => { const g = arthro('bee', { segs: [[[.1, .07, 0], [.045, .042, .045], 0x2a1a10], [[.02, .075, 0], [.06, .056, .056], 0xc98a1f], [[-.11, .07, 0], [.095, .058, .056], 0xe0a020]], legs: 3, c: 0x2a1a10, span: .1, ant: 1, hair: 1, band: 1 }); const wm = new T.MeshStandardMaterial({ color: 0xe8f2f6, transparent: true, opacity: .75, roughness: .15, side: T.DoubleSide }); const ws = []; [1, -1].forEach(s => { const w = mesh(leafGeo(.4, 1, { curl: 0, fold: .05 }), wm); w.scale.set(.27, .27, .27); w.position.set(.02, .135, .02 * s); w.rotation.y = s > 0 ? -.5 : Math.PI + .5; g.add(w); ws.push([w, s]); }); g.userData.tick = t => ws.forEach(([w, s]) => { w.rotation.x = -.3 + .35 * Math.sin(t * 40); }); return g; };
function wingTex() {
  if (MATS.wing) return MATS.wing;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(0, 0);
  const wing = () => { x.beginPath(); x.moveTo(135, 4); x.bezierCurveTo(190, 20, 262, 90, 246, 190); x.bezierCurveTo(238, 230, 190, 190, 150, 120); x.bezierCurveTo(150, 190, 110, 250, 62, 232); x.bezierCurveTo(10, 212, 40, 90, 118, 4); x.closePath(); };
  wing(); const g = x.createRadialGradient(130, 10, 10, 130, 60, 220); g.addColorStop(0, '#f3a12f'); g.addColorStop(.6, '#e8701a'); g.addColorStop(1, '#b5440e'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.lineWidth = 26; x.strokeStyle = '#17100d'; wing(); x.stroke(); x.lineWidth = 4.5; [[230, 60], [244, 130], [225, 190], [140, 235], [90, 240], [45, 200], [40, 130], [185, 170]].forEach(p => { x.beginPath(); x.moveTo(128, 6); x.quadraticCurveTo(132, 80, ...p); x.stroke(); }); x.fillStyle = '#fff6e6'; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; x.beginPath(); x.arc([238, 228, 206, 240, 246, 232, 190, 168, 150, 130, 108, 80, 60, 46, 40, 36, 35, 42, 55, 215, 222, 198, 180, 160, 144, 70][i], [95, 78, 54, 120, 150, 198, 190, 168, 200, 218, 232, 236, 230, 216, 196, 170, 142, 112, 80, 66, 62, 44, 30, 18, 180, 228][i], 3.4, 0, 7); x.fill(); } x.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.userData.keep = true; return MATS.wing = t;
}
function fish(key, o) {
  const g = new T.Group(), b = o.b, tl = o.tail;
  const ps = [E([0, 0, 0], b, { c: o.col, k: .04 }), E([.01, -b[1] * .36, 0], [b[0] * .86, b[1] * .62, b[2] * .9], { c: o.belly, ck: .05 }), C([-b[0] * .7, 0, 0], [-b[0] * 1.15, 0, 0], b[1] * .4, b[1] * .2, { c: o.col, k: .04 }), E([b[0] * .8, -.005, 0], [b[0] * .26, b[1] * .4, b[2] * .6], { c: o.col, k: .04 })];
  if (o.pat) [[.09], [-.015], [-.13]].forEach(([x], i) => ps.push(E([x, 0, 0], [.016 + (i === 1 ? .012 : 0), b[1] * [.86, 1.04, .62][i], b[2] * [.92, 1.06, .75][i]], { c: 0xffffff, k: .004 })));
  g.add(mesh(cached('f' + key, () => sculpt(ps, { res: 90 })), mat({ vc: true, det: .22, freq: 90, str: [1, 1, .4], bump: .003, rough: .3, caustic: .3, move: 'swim', a: [0, b[0] * 1.2, .035, 7] })));
  const fm = mat({ col: o.fin, side: T.DoubleSide, rough: .4, det: .4, freq: 60, str: [.2, 1, 1], transparent: true, opacity: .88, trans: .12 }), fg = cached('fin', () => leafGeo(.55, 1, { curl: .0, fold: .03, tip: .62 }));
  const tail = new T.Group(); tail.position.x = -b[0] * 1.1; [.62, -.62, .22, -.22].forEach(a => { const f = mesh(fg, fm); f.rotation.set(0, -Math.PI / 2, 0); const h = new T.Group(); h.add(f); f.rotation.z = 0; f.scale.set(.06, tl * .9, tl * (Math.abs(a) > .5 ? 1.15 : .8)); const r = new T.Group(); f.scale.set(tl * .9, 1, tl * (Math.abs(a) > .5 ? 1.2 : .85)); f.rotation.set(0, 0, 0); r.rotation.set(0, -Math.PI / 2, 0); f.rotation.z = Math.PI / 2; r.add(f); h.add(r); r.position.set(0, 0, 0); h.rotation.z = -a; tail.add(h); }); g.add(tail);
  const dorsal = mesh(new T.ShapeGeometry(finShape(b)), fm); dorsal.position.y = b[1] * .78; g.add(dorsal); const anal = mesh(new T.ShapeGeometry(finShape(b)), fm); anal.scale.set(.55, -.6, 1); anal.position.set(-b[0] * .25, -b[1] * .72, 0); g.add(anal);
  const pf = [1, -1].map(s => { const f = mesh(fg, fm); f.scale.setScalar(b[0] * .6); f.position.set(b[0] * .3, -b[1] * .25, b[2] * .8 * s); f.rotation.y = s > 0 ? -1.1 : Math.PI + 1.1; g.add(f); return [f, s]; });
  eyes(g, b[0] * .72, b[1] * .16, b[2] * .56, b[1] * .12 + .003, 0xf3e2b0);
  g.userData.tick = t => { tail.rotation.y = .42 * Math.sin(t * 7 - .9); tail.position.z = .03 * Math.sin(t * 7 - .5); pf.forEach(([f, s]) => { f.rotation.z = .4 * Math.sin(t * 5 + s); }); };
  return g;
}
const finShape = b => { const s = new T.Shape(); s.moveTo(b[0] * .45, 0); s.quadraticCurveTo(b[0] * .2, b[1] * .95, -b[0] * .3, b[1] * .75); s.quadraticCurveTo(-b[0] * .62, b[1] * .5, -b[0] * .7, -.02); s.lineTo(b[0] * .45, -.02); return s; };
function arthro(key, o) {
  const g = new T.Group(), n = o.segs.length;
  g.add(mesh(cached('a' + key, () => sculpt(o.segs.flatMap(([p, r, c], i) => [E(p, r, { c, k: .018 }), ...(o.band && i === n - 1 ? [-.05, .0, .05].map(d => E([p[0] + d, p[1], 0], [.012, r[1] * 1.03 * Math.sqrt(1 - (d / r[0]) ** 2), r[2] * 1.03 * Math.sqrt(1 - (d / r[0]) ** 2)], { c: 0x1d120a, k: .003 })) : [])]), { res: 100 })), mat({ vc: true, rough: o.shiny ? .22 : o.hair ? 1 : .4, det: o.hair ? .45 : .15, freq: o.hair ? 130 : 60, bump: o.hair ? .006 : .001, env: 1.4 })));
  const lm = mat({ col: o.c, rough: o.hair ? .9 : .4, det: .2 }), base = o.segs[n === 3 ? 1 : 0][0], L = [];
  for (let i = 0; i < o.legs; i++) [1, -1].forEach(s => { const a = lerp(.75, -.85, i / (o.legs - 1)), bx = base[0] + (o.legs / 2 - .5 - i) * .028, sp = o.span, l = new T.Group(), k = [Math.sin(a) * sp * .55, .075 + (o.hair ? .05 : 0), Math.cos(a) * sp * .55 * s], f = [Math.sin(a) * sp * 1.15, -base[1], Math.cos(a) * sp * 1.05 * s]; l.position.set(bx, base[1], .025 * s); l.add(limb([0, 0, 0], k, .0075, .0065, lm), limb(k, f, .0065, .003, lm), ball(k, .0075, lm)); g.add(l); L.push([l, i, s]); });
  const h = o.segs[0]; if (o.ant) [1, -1].forEach(s => g.add(limb([h[0][0] + h[1][0] * .6, h[0][1] + .02, .014 * s], [h[0][0] + .1, h[0][1] + .08, .04 * s], .0035, .003, lm), limb([h[0][0] + .1, h[0][1] + .08, .04 * s], [h[0][0] + .17, h[0][1] + .055, .06 * s], .003, .002, lm)));
  eyes(g, h[0][0] + h[1][0] * .62, h[0][1] + h[1][1] * .4, h[1][2] * .6, .011); if (key === 'spider') eyes(g, h[0][0] + h[1][0] * .86, h[0][1] + h[1][1] * .25, h[1][2] * .28, .01);
  g.userData.tick = t => L.forEach(([l, i, s]) => { l.rotation.y = .06 * Math.sin(t * 4 + i * 2.1 + (s > 0 ? 0 : 3.1)); });
  return g;
}

/* ---------- plants ---------- */
const GREEN = [0x3f7d2c, 0x4f9236, 0x5fa33f, 0x356e28, 0x6fae48];
export const leafMat = (c = 0xffffff, o = {}) => mat({ col: c, side: T.DoubleSide, rough: .62, det: .22, freq: 14, bump: .002, move: 'flutter', a: [.05, 0, 0, 0], trans: .1, ...o });
export const barkMat = (c = 0x6b4f38) => mat({ col: c, det: .55, freq: 14, str: [2.4, .5, 2.4], bump: .03, rough: 1 });
export function broadTree({ h = 3.2, crown = 1.3, n = 2600, leaf = .21, cols = GREEN, trunk = 0x6b4f38, spread = 1, lean = .1, flatTop = 0, blobs = 7 } = {}) {
  const g = new T.Group(), bm = barkMat(trunk), th = h - crown * .9, top = V(R(-lean, lean), th, R(-lean, lean));
  g.add(mesh(tube([[0, -.1, 0], [R(-lean, lean) * .6, th * .5, R(-lean, lean) * .5], [top.x, top.y, top.z]], t => h * .055 * (1.9 - 1.1 * smooth(0, .18, t) - .35 * t), 0, 24, 10), bm));
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + R(.5); g.add(limb([Math.cos(a) * h * .05, .02, Math.sin(a) * h * .05], [Math.cos(a) * h * .14, -.05, Math.sin(a) * h * .14], h * .035, h * .008, bm)); }
  const bl = []; for (let i = 0; i < blobs; i++) { const a = i * 2.4, r = i ? crown * .62 * spread : 0, p = V(top.x + Math.cos(a) * r, th + crown * (flatTop ? .42 : lerp(.25, 1.05, (i * .37) % 1)), top.z + Math.sin(a) * r); bl.push([p, crown * R(.48, .68)]); g.add(mesh(tube([top.clone().add(V(0, -.25, 0)), top.clone().lerp(p, .5).add(V(0, .06, 0)), p], h * .024, h * .006, 10, 6), bm)); }
  const c2 = cols.map(c => new T.Color(c));
  g.add(scatter(leafGeo(.55, 1, { seg: 3 }), leafMat(), n, (d, c, i) => { const [p, r] = bl[i % bl.length], u = R(2) - 1, a = R(6.283), s = Math.sqrt(1 - u * u), rr = r * Math.cbrt(R(.35, 1)); d.position.set(p.x + Math.cos(a) * s * rr, p.y + u * rr * (flatTop ? .38 : .82), p.z + Math.sin(a) * s * rr); d.rotation.set(R(-.5, .9), a + R(-1, 1) + 0, R(-.5, .5)); d.rotation.order = 'YXZ'; d.scale.setScalar(leaf * R(.7, 1.3)); c.copy(c2[i % c2.length]).multiplyScalar(lerp(.55, 1.12, clamp((u + 1) / 2)) * R(.88, 1.1)); }));
  return g;
}
export function palm({ h = 2.8, dates = true } = {}) {
  const g = new T.Group(), b = R(.25) + .1, tip = V(b, h, 0);
  const tg = tube([[0, -.1, 0], [b * .2, h * .45, 0], [b, h, 0]], t => (.15 - .04 * t) * (1 + .13 * Math.abs(Math.sin(t * 55))), 0, 120, 12); g.add(mesh(tg, barkMat(0x8a6c4a)));
  const fr = 15, per = 34, lg = leafGeo(.1, 1, { curl: .16, seg: 3 }), rm = mat({ col: 0x8aa05a }), pos = [];
  for (let f = 0; f < fr; f++) { const a = f * 2.39996, up = lerp(1.15, -.35, f / fr), L = 1.35; const P = t => { const y = Math.sin(up) * t * L - .72 * t * t * L * .85, r = Math.cos(up) * t * L * 1; return V(tip.x + Math.cos(a) * r, tip.y + y, tip.z + Math.sin(a) * r); }; g.add(mesh(tube([P(0), P(.35), P(.7), P(1)], .022, .005, 12, 5), rm)); for (let i = 0; i < per; i++) { const t = .12 + .88 * (i >> 1) / (per / 2); pos.push([P(t), a, i % 2 ? 1 : -1, t, P(Math.min(1, t + .05)).sub(P(t - .05))]); } }
  const m = new T.Matrix4(), q = new T.Quaternion();
  g.add(scatter(lg, leafMat(), pos.length, (d, c, i) => { const [p, a, s, t, dir] = pos[i]; d.position.copy(p); const side = V(-Math.sin(a) * s, -.25, Math.cos(a) * s).multiplyScalar(1).add(dir.normalize().multiplyScalar(.75)).normalize(); const z = side, x = V(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x); m.makeBasis(x, y, z); q.setFromRotationMatrix(m); d.quaternion.copy(q); d.scale.setScalar(.48 * Math.sin(Math.PI * (.14 + t * .8)) + .08); c.set(GREEN[i % 5]).lerp(new T.Color(0x8aa05a), .25); }));
  if (dates) { const dg = new T.SphereGeometry(1, 8, 6); g.add(scatter(dg, mat({ rough: .35, det: .2 }), 130, (d, c, i) => { const k = i % 4, a = k * 1.57 + .5, t = R(); d.position.set(tip.x + Math.cos(a) * (.13 + .13 * t) + R(-.06, .06), tip.y - .12 - .34 * t + R(-.04, .04), tip.z + Math.sin(a) * (.13 + .13 * t) + R(-.06, .06)); d.scale.set(.022, .032, .022); c.set([0x8a4a1c, 0xb5651d, 0x6b3413][i % 3]); })); }
  return g;
}
export const acacia = (o = {}) => broadTree({ h: 2.6, crown: 1.25, flatTop: 1, spread: 1.25, leaf: .09, n: 2600, cols: [0x6b7d3a, 0x7d8f45, 0x586b30, 0x8a9a55], trunk: 0x5a4534, lean: .35, blobs: 9, ...o });
export function grass(n, f, { h = .22, w = .05, cols = [0x6f9a3a, 0x86ad48, 0x577f2e, 0x9dbb5c], wind = .16 } = {}) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.36, .45, .07, .36, .45, .07, -.15, .8, .22, .15, .8, .22, 0, 1, .36].map((v, i) => i % 3 === 0 ? v * w / h : v), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(14), 2)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  const N = new Float32Array(21); for (let i = 0; i < 7; i++) { N[i * 3 + 1] = .92; N[i * 3 + 2] = .39; } g.setAttribute('normal', new T.BufferAttribute(N, 3)); const cs = cols.map(c => new T.Color(c)); const p = V();
  const im = scatter(g, mat({ side: T.DoubleSide, det: .25, freq: 6, bump: 0, rough: .85, move: 'wind', a: [wind, 0, 0, 0], trans: .06 }), n, (d, c, i) => { f(p, i); d.position.copy(p); d.rotation.set(R(-.12, .12), R(6.28), R(-.12, .12)); d.scale.setScalar(h * R(.55, 1.35)); c.copy(cs[i % cs.length]).multiplyScalar(R(.8, 1.15)); }, false); return im;
}
export function flowerHead(c = 0xffffff, n = 8, r = .07, mid = 0xf2c230) {
  const g = new T.Group(), pm = cachedMat('pet' + c, () => mat({ col: c, side: T.DoubleSide, rough: .6, det: .12, trans: .1 })), lg = leafGeo(.62, 1, { curl: .18, fold: .18 });
  for (let i = 0; i < n; i++) { const p = mesh(lg, pm); p.rotation.order = 'YXZ'; p.rotation.set(-.32, i / n * 6.283, 0); p.scale.setScalar(r); g.add(p); }
  g.add(ball([0, r * .06, 0], r * .26, cachedMat('mid' + mid, () => mat({ col: mid, det: .6, freq: 90, bump: .004 })), [1, .6, 1])); return g;
}
export function bush({ n = 420, r = .4, leaf = .1, cols = GREEN, flat = .8 } = {}) { const cs = cols.map(c => new T.Color(c)); const g = new T.Group(); g.add(scatter(leafGeo(.5, 1, { seg: 3 }), leafMat(), n, (d, c, i) => { const u = R(), a = R(6.283), s = Math.sqrt(1 - u * u), rr = r * Math.cbrt(R(.2, 1)); d.position.set(Math.cos(a) * s * rr, u * rr * flat + .02, Math.sin(a) * s * rr); d.rotation.order = 'YXZ'; d.rotation.set(R(-.9, .3), Math.PI / 2 - a + R(-.8, .8), R(-.4, .4)); d.scale.setScalar(leaf * R(.7, 1.3)); c.copy(cs[i % cs.length]).multiplyScalar(lerp(.5, 1.1, u)); })); return g; }
export function cactus({ h = 1.1 } = {}) {
  const g = new T.Group(), m = mat({ col: 0x4f8040, det: .25, freq: 20, rough: .7 }), rib = (pts, r) => { const ge = tube(pts, t => r * Math.sqrt(Math.max(.02, 1 - Math.pow(Math.max(0, (t - .86) / .14), 2))), 0, 40, 36); const P = ge.attributes.position, c = new T.CatmullRomCurve3(pts.map(p => V(...p))), a = V(); for (let i = 0; i < P.count; i++) { c.getPointAt(clamp(ge.attributes.uv.getX(i)), a); const k = 1 + .13 * Math.cos(ge.attributes.uv.getY(i) * 6.283 * 12); P.setXYZ(i, a.x + (P.getX(i) - a.x) * k, a.y + (P.getY(i) - a.y) * k, a.z + (P.getZ(i) - a.z) * k); } ge.computeVertexNormals(); return ge; };
  const A = [[[0, -.05, 0], [0, h * .5, 0], [0, h, 0]], [[0, h * .4, 0], [h * .24, h * .42, 0], [h * .29, h * .56, 0], [h * .29, h * .8, 0]], [[0, h * .32, 0], [-h * .2, h * .33, .02], [-h * .25, h * .45, .02], [-h * .25, h * .62, .02]]], rs = [h * .115, h * .07, h * .062], sp = [];
  A.forEach((p, k) => { g.add(mesh(rib(p, rs[k]), m)); const c = new T.CatmullRomCurve3(p.map(q => V(...q))); for (let i = 0; i < (k ? 70 : 150); i++) { const t = R(.12, .98), a = Math.floor(R(12)) / 12 * 6.283, q = c.getPointAt(t), tn = c.getTangentAt(t), n1 = V(-tn.y, tn.x, 0).normalize(), n2 = tn.clone().cross(n1), dir = n1.multiplyScalar(Math.cos(a)).add(n2.multiplyScalar(Math.sin(a))); sp.push([q.addScaledVector(dir, rs[k] * 1.1 * (t > .9 ? .75 : 1)), dir]); } });
  const up = V(0, 1, 0); g.add(scatter(new T.ConeGeometry(.004, .055, 4), mat({ col: 0xf1e6c8 }), sp.length, (d, c, i) => { d.position.copy(sp[i][0]); d.quaternion.setFromUnitVectors(up, sp[i][1].add(V(R(-.3, .3), R(-.1, .5), R(-.3, .3))).normalize()); }));
  const f = flowerHead(0xe8487c, 9, .09 * h); f.position.y = h * 1.01; g.add(f); return g;
}
export function rock(r = .3, c = 0x9a9084, sd = R(99), sq = .72) { const g = new T.SphereGeometry(r, 36, 26), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)), n = v.clone().normalize(); const k = 1 + .55 * (fbm(n.x * 1.5 + sd, n.y * 1.5, n.z * 1.5) - .45) + .1 * (noise(n.x * 7 + sd, n.y * 7, n.z * 7) - .5); P.setXYZ(i, v.x * k, v.y * k * sq, v.z * k); } g.computeVertexNormals(); return mesh(g, mat({ col: c, det: .5, freq: 16 / Math.max(r, .2) * .3, bump: .02, rough: .95 })); }
export function reeds(n = 60, r = .5, h = 1) { const g = new T.Group(); g.add(grass(n, p => { const a = R(6.28), q = r * Math.sqrt(R()); p.set(Math.cos(a) * q, 0, Math.sin(a) * q); }, { h, w: .035, cols: [0x6d8a3a, 0x86a048, 0x55742e], wind: .05 })); const bm = mat({ col: 0x6b4326, rough: 1, det: .3, freq: 80 }), gm = mat({ col: 0x7a9446 }); for (let i = 0; i < n / 10; i++) { const a = R(6.28), q = r * .8 * Math.sqrt(R()), x = Math.cos(a) * q, z = Math.sin(a) * q, H = h * R(.95, 1.25); g.add(limb([x, 0, z], [x + .03, H, z], .006, .005, gm), limb([x + .026, H * .84, z], [x + .03, H * .98, z], .021, .021, bm)); } return g; }
export function lily(fl = 0) { const g = new T.Group(), s = new T.Shape(); s.absarc(0, 0, .28, .25, 6.05, false); s.lineTo(0, 0); const p = mesh(new T.ShapeGeometry(s, 24), mat({ col: 0x4c8a3c, side: T.DoubleSide, det: .3, freq: 12, rough: .45 })); p.rotation.x = -Math.PI / 2; p.position.y = .012; g.add(p); if (fl) { const a = flowerHead(0xfdf3f6, 11, .15); a.position.y = .06; const b = flowerHead(0xf7cfdc, 8, .11); b.position.y = .085; b.children.forEach(q => { if (q.rotation.x) q.rotation.x = -.85; }); g.add(a, b); } return g; }
export function coral(k = 0) { const g = new T.Group(), c = [0xe8636b, 0xf09a3e, 0xb06bd0, 0xf2c14e, 0xe889b5][k % 5], m = mat({ col: c, det: .35, freq: 60, bump: .012, rough: .8, caustic: .3, trans: .1 }); if (k % 3 === 2) { const r = mesh(new T.SphereGeometry(.26, 48, 32), mat({ col: c, det: .9, freq: 34, bump: .05, caustic: .3 })); r.scale.y = .72; r.position.y = .08; g.add(r); return g; } const br = (p, d, l, r, n) => { const q = p.clone().addScaledVector(d, l); g.add(limb(p.toArray(), q.toArray(), r, r * .8, m)); g.add(ball(q.toArray(), r * .82, m)); if (n) for (let i = 0; i < 3; i++) br(q, d.clone().add(V(R(-.75, .75), R(.1, .5), R(-.75, .75))).normalize(), l * .78, r * .74, n - 1); }; for (let i = 0; i < 3; i++) br(V(R(-.08, .08), 0, R(-.08, .08)), V(R(-.5, .5), 1, R(-.5, .5)).normalize(), .19, .034, 2); return g; }
export function seaweed(h = 1, c = 0x4c8a3a) { const g = new T.Group(); for (let i = 0; i < 6; i++) { const H = h * R(.6, 1.1), n = 14, p = [], ix = [], uv = []; for (let j = 0; j <= n; j++) { const t = j / n, w = .045 * (1 - t * .8) * (1 + .25 * Math.sin(j * 1.9)); p.push(-w, t * H, .03 * Math.sin(j), w, t * H, .03 * Math.cos(j)); uv.push(0, t, 1, t); if (j < n) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals(); const o = mesh(G, mat({ col: c, side: T.DoubleSide, move: 'weed', a: [.14, 0, 0, i * 1.3], trans: .12, caustic: .2 })); o.position.set(R(-.14, .14), 0, R(-.14, .14)); o.rotation.y = R(3); g.add(o); } return g; }

/* fruit & food */
export const lathe = (pts, m, seg = 40) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg), m);
// rounded profile (fruit): the points are joined by a smooth curve
const turn = (pts, m, seg = 44) => lathe(new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0))).getPoints(44).map(p => [Math.max(0, p.x), p.y]), m, seg);
const stalk = (y, h = .05, c = 0x5a7a30) => limb([0, y, 0], [.012, y + h, 0], .008, .006, mat({ col: c }));
export const FOOD = {
  apple: () => { const g = new T.Group(); g.add(turn([[0, -.085], [.04, -.095], [.085, -.07], [.115, -.01], [.115, .045], [.085, .085], [.04, .09], [.012, .07], [0, .062]], mat({ col: 0xc8202a, det: .3, freq: 22, str: [1, .25, 1], rough: .28 })), stalk(.06, .06, 0x5a3c22)); const l = mesh(leafGeo(.5, 1), leafMat(0x4f9236)); l.scale.setScalar(.09); l.position.set(.01, .1, 0); l.rotation.y = 1; g.add(l); return g; },
  tomato: () => { const g = new T.Group(); g.add(turn([[0, -.075], [.06, -.075], [.11, -.03], [.115, .02], [.085, .065], [.03, .07], [0, .06]], mat({ col: 0xd8281e, det: .1, rough: .16 }))); const c = flowerHead(0x4f8a30, 5, .06, 0x4f8a30); c.position.y = .068; g.add(c, stalk(.07, .03)); return g; },
  carrot: () => { const g = new T.Group(); g.add(turn([[0, -.28], [.012, -.25], [.03, -.12], [.05, .02], [.058, .09], [.04, .115], [0, .112]], mat({ col: 0xee7a1e, det: .35, freq: 30, str: [.2, 2.4, .2], bump: .008, rough: .6 }))); for (let i = 0; i < 9; i++) { const l = mesh(leafGeo(.3, 1, { curl: -.1 }), leafMat(0x4f9236)); l.position.y = .1; l.rotation.order = 'YXZ'; l.rotation.set(-1.15 - R(.35), i * .7, 0); l.scale.setScalar(.2 + R(.06)); g.add(l); } return g; },
  strawberry: () => { const g = new T.Group(), b = turn([[0, -.1], [.03, -.088], [.07, -.02], [.08, .03], [.06, .062], [.02, .07], [0, .068]], mat({ col: 0xd4182c, det: .2, rough: .3 })); g.add(b); g.add(scatter(new T.SphereGeometry(1, 6, 5), mat({ col: 0xf1d06a }), 90, (d, c, i) => { const t = (i + .5) / 90, y = lerp(-.085, .05, t), r = y < .03 ? lerp(.035, .081, smooth(-.09, .02, y)) : .075, a = i * 2.39996; d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.set(.0035, .005, .0035); })); const c = flowerHead(0x4f9236, 8, .055, 0x4f9236); c.position.y = .066; g.add(c, stalk(.07, .05)); return g; },
  mango: () => { const g = new T.Group(), p = mesh(cached('mango', () => sculpt([E([0, 0, 0], [.1, .135, .085], { c: 0xf2a52a }), E([.03, .05, 0], [.08, .075, .07], { c: 0xd8472c, ck: .14, k: .06 }), E([-.04, -.06, 0], [.06, .07, .06], { c: 0xb9c23e, ck: .12 })], { res: 60 })), mat({ vc: true, det: .08, rough: .35 })); g.add(p, stalk(.12, .06, 0x6b5a30)); return g; },
  lettuce: () => { const g = new T.Group(), lg = leafGeo(.95, 1, { curl: -.45, fold: .3, seg: 8 }); for (let i = 0; i < 26; i++) { const l = mesh(lg, leafMat(i > 16 ? 0xb9d77a : i > 8 ? 0x8fc04e : 0x6ba53a, { det: .4, freq: 30, bump: .01 })); l.rotation.order = 'YXZ'; l.rotation.set(-.35 - i * .042, i * 2.4, 0); l.scale.setScalar(.25 - i * .003); g.add(l); } return g; },
  corn: () => { const g = new T.Group(), k = new T.SphereGeometry(1, 8, 6); g.add(lathe([[0, -.2], [.045, -.18], [.052, 0], [.035, .15], [0, .2]], mat({ col: 0xe0a82a }))); g.add(scatter(k, mat({ rough: .3, det: .1 }), 26 * 14, (d, c, i) => { const r = Math.floor(i / 14), a = (i % 14) / 14 * 6.283, y = lerp(-.17, .18, r / 25), q = lerp(.055, .028, smooth(.02, .19, y)); d.position.set(Math.cos(a) * q, y, Math.sin(a) * q); d.scale.set(.012, .0085, .012); c.set([0xf4c534, 0xf8d35a, 0xeeb41f][i % 3]); })); for (let i = 0; i < 4; i++) { const l = mesh(leafGeo(.42, 1, { curl: .1 }), leafMat(0x7da545)); l.position.y = -.2; l.rotation.order = 'YXZ'; l.rotation.set(-1.15, i * 1.57 + .4, 0); l.scale.setScalar(.34); g.add(l); } return g; },
  egg: () => turn([[0, -.085], [.04, -.077], [.07, -.035], [.072, .01], [.05, .065], [.022, .092], [0, .097]], mat({ col: 0xf3e6d3, det: .05, rough: .5 })),
  seeds: () => { const g = new T.Group(), m = mat({ col: 0x7a2f1c, det: .25, rough: .3 }); for (let i = 0; i < 5; i++) { const b = mesh(cached('bean', () => sculpt([C([-.035, 0, 0], [.035, 0, 0], .034, .034, { c: 0xffffff }), E([0, .02, 0], [.04, .028, .03], { c: 0xffffff })], { res: 40 })), m); b.position.set(Math.cos(i * 1.26) * .09, 0, Math.sin(i * 1.26) * .09); b.rotation.y = i; g.add(b); } return g; },
};
/* man-made & other things */
const glassM = () => new T.MeshPhysicalMaterial({ color: 0xe8f4f8, roughness: .06, transparent: true, opacity: .28, side: T.DoubleSide, envMapIntensity: 1.6 });
export const THINGS = {
  stone: () => { reseed(31); const g = new T.Group(); g.add(rock(.28, 0x8f8a82, 4)); return g; },
  can: () => { const g = new T.Group(), al = new T.MeshStandardMaterial({ color: 0xdfe3e6, metalness: 1, roughness: .28 }); g.add(lathe([[0, -.12], [.048, -.12], [.06, -.107], [.06, .1], [.05, .118], [.048, .123], [.044, .116], [0, .114]], al)); const b = mesh(new T.CylinderGeometry(.0608, .0608, .19, 32, 1, true), mat({ col: 0xc8202a, rough: .25, metal: .6, det: .04 })); b.position.y = -.004; g.add(b); return g; },
  bottle: () => { const g = new T.Group(); g.add(lathe([[0, -.17], [.05, -.17], [.056, -.15], [.056, .03], [.05, .05], [.022, .11], [.02, .15]], new T.MeshPhysicalMaterial({ color: 0x9fd4ea, roughness: .1, transparent: true, opacity: .5, side: T.DoubleSide, envMapIntensity: 1.5 }))); const c = mesh(new T.CylinderGeometry(.024, .024, .03, 20), mat({ col: 0x2a62c8, rough: .4 })); c.position.y = .16; const l = mesh(new T.CylinderGeometry(.0572, .0572, .08, 28, 1, true), mat({ col: 0x2f7cd0, rough: .5 })); l.position.y = -.05; g.add(c, l); return g; },
  bag: () => { const g = new T.Group(); g.add(mesh(sculpt([E([0, 0, 0], [.13, .11, .09], { c: 0xffffff }), C([-.05, .08, 0], [-.075, .18, 0], .03, .012, { c: 0xffffff }), C([.05, .08, 0], [.075, .18, 0], .03, .012, { c: 0xffffff })], { res: 60, disp: (x, y, z) => .035 * (noise(x * 14, y * 14, z * 14) - .5) }), new T.MeshPhysicalMaterial({ color: 0xbfe0ee, roughness: .3, transparent: true, opacity: .78 }))); return g; },
  car: () => {
    const g = new T.Group(), p = new T.MeshPhysicalMaterial({ color: 0xc22a26, roughness: .3, metalness: .25, clearcoat: 1, clearcoatRoughness: .08 }), gl = new T.MeshStandardMaterial({ color: 0x1d2a33, roughness: .06, metalness: .4, envMapIntensity: 1.6 }), bl = mat({ col: 0x17181a, rough: .9 }), ch = new T.MeshStandardMaterial({ color: 0xd8dce0, metalness: 1, roughness: .2 });
    const ex = (pts, w, m, bev = .05) => { const s = new T.Shape(); pts.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); const e = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4 }); e.translate(0, 0, -w / 2); return mesh(e, m); };
    g.add(ex([[-.95, .34], [.95, .34], [.97, .56], [.9, .66], [.42, .7], [-.9, .72], [-.97, .6]], .66, p, .06), ex([[-.86, .72], [.4, .7], [.2, 1.06], [-.78, 1.08]], .58, p, .045), ex([[.2, .76], [.35, .76], [.16, 1.02], [.04, 1.02]], .7, gl, .005), ex([[-.36, .76], [.12, .76], [-.04, 1.02], [-.36, 1.02]], .7, gl, .005), ex([[-.78, .76], [-.43, .76], [-.43, 1.02], [-.72, 1.02]], .7, gl, .005)); const ws = ex([[.28, .74], [.44, .74], [.25, 1.04], [.21, 1.04]], .5, gl, .006); g.add(ws);
    [[.6, 1], [.6, -1], [-.6, 1], [-.6, -1]].forEach(([x, s]) => { const t = mesh(new T.TorusGeometry(.165, .075, 14, 30), bl); t.position.set(x, .24, .39 * s); const h = mesh(new T.CylinderGeometry(.11, .11, .1, 20), ch); h.rotation.x = Math.PI / 2; h.position.copy(t.position); g.add(t, h); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.add(limb([x, .24, .45 * s], [x + Math.cos(a) * .1, .24 + Math.sin(a) * .1, .445 * s], .016, .012, bl)); } });
    [1, -1].forEach(s => { g.add(ball([1.0, .56, .28 * s], .065, new T.MeshStandardMaterial({ color: 0xfff6dc, roughness: .05, emissive: 0xfff2c8, emissiveIntensity: .25 }), [.5, 1, 1]), ball([-1.02, .58, .3 * s], .05, mat({ col: 0x8a1010, rough: .2 }), [.4, 1, 1])); }); g.add(limb([1.02, .36, -.4], [1.02, .36, .4], .045, .045, ch), limb([-1.02, .36, -.4], [-1.02, .36, .4], .045, .045, ch)); const sp = mesh(new T.TorusGeometry(.14, .06, 12, 26), bl); sp.rotation.y = Math.PI / 2; sp.position.set(-1.08, .68, 0); g.add(sp); return g;
  },
  chair: () => { const g = new T.Group(), m = mat({ col: 0x9a6a3c, det: .4, freq: 18, str: [.4, 3, 3], bump: .004, rough: .6 }), b = (x, y, z, w, h, d) => { const o = mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); }; b(0, .3, 0, .34, .035, .34); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([i, j]) => b(.145 * i, .14, .145 * j, .035, .29, .035)); b(-.15, .5, .145, .03, .4, .03); b(-.15, .5, -.145, .03, .4, .03); [.42, .53, .64].forEach(y => b(-.15, y, 0, .022, .06, .3)); return g; },
  ball: () => { const g = new T.Group(); const m = mat({ col: 0xf2f2f0, rough: .4, det: .05, bump: 0 }); g.add(ball([0, 0, 0], .18, m)); const k = mat({ col: 0x1b1c1f, rough: .4 }); const ph = (1 + Math.sqrt(5)) / 2; [[0, 1, ph], [0, -1, ph], [0, 1, -ph], [0, -1, -ph], [1, ph, 0], [-1, ph, 0], [1, -ph, 0], [-1, -ph, 0], [ph, 0, 1], [-ph, 0, 1], [ph, 0, -1], [-ph, 0, -1]].forEach(a => { const n = V(...a).normalize(), c = mesh(new T.CircleGeometry(.062, 5), k); c.position.copy(n).multiplyScalar(.1735); c.position.addScaledVector(n, .0035); c.lookAt(n.clone().multiplyScalar(2)); g.add(c); }); return g; },
  cup: () => { const g = new T.Group(), m = mat({ col: 0x3d6f9e, det: .15, rough: .22, freq: 20 }); g.add(lathe([[0, -.1], [.065, -.1], [.075, -.09], [.082, .1], [.078, .104], [.072, .1], [.066, -.08], [0, -.085]], m)); const h = mesh(new T.TorusGeometry(.05, .012, 10, 24, Math.PI * 1.1), m); h.position.set(.078, .005, 0); h.rotation.z = -Math.PI * .55; g.add(h); return g; },
  wall: () => { const g = new T.Group(); reseed(5); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const b = rock(.11, [0xc9ab6e, 0xd6ba80, 0xb99a5e][(r + i) % 3], i * 3 + r * 7, .62); b.scale.set(1.15, 1, .9); b.position.set((i - 2.5) * .2 + (r % 2) * .1, .06 + r * .115, 0); b.rotation.y = R(3); g.add(b); } return g; },
  wool: () => { const g = new T.Group(); const c = mat({ col: 0xf1e8da, det: .4, freq: 90, bump: .012, rough: 1 }); g.add(ball([0, 0, 0], .15, c)); const y = mat({ col: 0xe6dac6, rough: 1, det: .3, freq: 80 }); for (let i = 0; i < 16; i++) { const t = mesh(new T.TorusGeometry(.149, .0085, 6, 44), y); t.rotation.set(i * .9, i * 1.7, i * .4); g.add(t); } return g; },
  wood: () => { const g = new T.Group(), m = barkMat(0x6b4c33), e = mat({ col: 0xd9b27c, det: .5, freq: 50, rough: .9 }); [[0, 0], [.17, 0], [.085, .145]].forEach(([z, y]) => { const l = mesh(new T.CylinderGeometry(.08, .085, .56, 24), m); l.rotation.z = Math.PI / 2; l.position.set(0, y + .08, z - .085); g.add(l); [1, -1].forEach(s => { const c = mesh(new T.CircleGeometry(.079, 24), e); c.position.set(.2815 * s, y + .08, z - .085); c.rotation.y = s * Math.PI / 2; g.add(c); for (let i = 1; i < 4; i++) { const rg = mesh(new T.TorusGeometry(.02 * i, .0016, 4, 24), mat({ col: 0xa87c48 })); rg.position.set(.283 * s, y + .08, z - .085); rg.rotation.y = Math.PI / 2; g.add(rg); } }); }); return g; },
  milk: () => { const g = new T.Group(); g.add(lathe([[0, -.12], [.055, -.12], [.06, -.11], [.07, .13]], glassM()), lathe([[0, -.112], [.052, -.112], [.063, .08], [0, .08]], mat({ col: 0xfdfcf8, rough: .3, det: 0 }))); return g; },
  penholder: () => { const g = new T.Group(); g.add(lathe([[0, -.12], [.08, -.12], [.08, .1], [.074, .1], [.074, -.11], [0, -.11]], mat({ col: 0x3f9a6a, rough: 1, det: .3, freq: 60 }))); [[0xe0483a, .03, 0], [0xf0b52a, -.03, .02], [0x3a78d0, 0, -.035], [0x7a4ac0, .01, .04]].forEach(([c, x, z]) => { g.add(limb([x * .6, -.1, z * .6], [x * 1.7, .24, z * 1.7], .01, .01, mat({ col: c, rough: .5 })), ball([x * 1.72, .243, z * 1.72], .0102, mat({ col: 0xe9c79a }))); }); for (let i = 0; i < 7; i++) g.add(ball([Math.cos(i * .9) * .081, -.06 + (i % 3) * .05, Math.sin(i * .9) * .081], .014, mat({ col: [0xe0483a, 0xf0c52a, 0xffffff][i % 3] }))); return g; },
  trash: () => { const g = new T.Group(); [['bottle', -.14, 0, 1.4], ['can', .1, .08, 1.2], ['bag', .02, -.14, 0]].forEach(([k, x, z, r]) => { const o = THINGS[k](); o.position.set(x, .06, z); o.rotation.z = r; g.add(o); }); return g; },
  bin: () => { const g = new T.Group(), m = mat({ col: 0x2f9a58, rough: .55, det: .08 }); g.add(lathe([[0, -.25], [.16, -.25], [.2, .2], [.215, .2], [.215, .22], [.19, .22], [.155, -.235], [0, -.235]], m)); for (let i = 0; i < 3; i++) { const a = i * 2.094 + Math.PI / 2, q = (d, r) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; const s = new T.Shape(); const A = q(-.5, .06), B = q(.35, .06), Cc = q(.35, .082), Dd = q(.9, .05), Ee = q(.35, .022), F = q(.35, .042), G = q(-.5, .042); s.moveTo(...A); [B, Cc, Dd, Ee, F, G].forEach(p => s.lineTo(...p)); const o = mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: .6 })); o.position.set(0, 0, .192); o.rotation.x = -.09; g.add(o); } return g; },
};
export const PLANTS = {
  palm: () => { reseed(11); return palm({}); }, tree: () => { reseed(21); return broadTree({}); }, cactus: () => { reseed(3); return cactus({}); }, acacia: () => { reseed(8); return acacia(); },
  flower: () => { const g = new T.Group(), m = mat({ col: 0x5a8f3a }); g.add(mesh(tube([[0, 0, 0], [.02, .25, 0], [0, .5, 0]], .012, .009, 12, 7), m)); const f = flowerHead(0xe8487c, 10, .17); f.position.y = .5; f.rotation.x = .5; g.add(f);[[.15, .6], [.28, 3.6]].forEach(([y, a]) => { const l = mesh(leafGeo(.42, 1), leafMat(0x4f9236)); l.position.y = y; l.rotation.order = 'YXZ'; l.rotation.set(-.5, a, 0); l.scale.setScalar(.24); g.add(l); }); return g; },
  seedling: () => { const g = new T.Group(); g.add(mesh(tube([[0, 0, 0], [.015, .1, 0], [0, .2, 0]], .012, .009, 10, 7), mat({ col: 0x8ab85a })));[0, Math.PI].forEach(a => { const l = mesh(leafGeo(.6, 1, { curl: .1 }), leafMat(0x6fae48)); l.position.y = .2; l.rotation.order = 'YXZ'; l.rotation.set(-.45, a + 1.2, 0); l.scale.setScalar(.15); g.add(l); }); const s = mesh(new T.SphereGeometry(.12, 24, 10, 0, 6.3, 0, 1.57), mat({ col: 0x5a3c24, det: .7, freq: 50, bump: .02, rough: 1 })); s.scale.y = .35; g.add(s); return g; },
  leaf: () => { const g = new T.Group(), l = mesh(leafGeo(.55, 1, { seg: 12 }), leafMat(0x4f9236, { det: .3, freq: 20 })); l.scale.setScalar(.5); l.rotation.x = -1.1; g.add(l); return g; },
  lily: () => lily(1), coral: () => { reseed(4); return coral(0); }, seaweed: () => { reseed(9); return seaweed(.8); }, bush: () => { reseed(4); return bush({ cols: [0x8a9a55, 0x9aa868, 0x778548] }); },
};
export const MODEL = { ...QUADS, ...BIRDS, ...OTHERS, ...FOOD, ...THINGS, ...PLANTS };
export const make = (id, a) => MODEL[id](a);
