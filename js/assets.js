// Laden und Materialien. Räume haben vorberechnetes Licht (Lightmaps), deshalb gibt es in der Hotelszene keine Lampenobjekte.
import * as THREE from 'three';
const TL = new THREE.TextureLoader(), cache = {};
export const progress = { done: 0, total: 1, cb: null };
const tickP = () => { progress.done++; progress.cb?.(progress.done / progress.total); };

let packs = null; // Ersatzweg, falls ein Hoster .bin nicht ausliefert: tools/pakete.py
const pakete = () => packs ??= Promise.all([0, 1, 2, 3].map(i => json(`assets/paket${i}.json`))).then(L => Object.assign({}, ...L));
export async function bin(url) {
  let b; const r = packs && !url.includes('/cities/') ? null : await fetch(url).catch(() => null);
  if (r?.ok) b = await r.arrayBuffer(); else if (url.includes('/cities/')) b = Uint8Array.from(atob((await json(url.replace('.bin', '.json')))[url]), c => c.charCodeAt(0)).buffer; else { const t = (await pakete())[url]; if (!t) throw new Error(url + ' fehlt'); b = Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer; } const u = new Uint8Array(b, 0, 2);
  if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return b;
}
export const json = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
export function tex(url, o = {}) {
  if (cache[url]) return cache[url];
  const t = TL.load(url); t.colorSpace = THREE.SRGBColorSpace; t.flipY = o.flip ?? false; if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(32, 32); t.anisotropy = 4; }
  if (o.ch) t.channel = o.ch; return cache[url] = t;
}
const ROUGH = { marmor: .16, nero: .1, travertin: .38, oak: .38, walnut: .32, panel: .36, laminat: .42, fliese: .2, metro: .14, mosaik: .16, mosaik_gold: .22, schiefer: .5, beton: .85, samt: .75, stoff: .95, putz: .95 };
const MAPS = THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', '') + '\n#ifdef USE_LIGHTMAP\n radiance *= clamp( dot( lightMapIrradiance, vec3( .106 ) ) * 1.25, .04, 1.25 );\n#endif\n';
function patch(m) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n vColor.rgb = pow( vColor.rgb, vec3( 2.2 ) );\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', MAPS);
  };
  m.customProgramCacheKey = () => 'lm'; return m;
}
export const waterT = { value: 0 };
export const skyTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(32, 32); t.flipY = false; return t; })();
const shared = {};
function sharedMat(n) {
  if (shared[n]) return shared[n]; let m;
  if (n === 'sky') m = new THREE.MeshBasicMaterial({ map: skyTex });
  else if (n === 'glow') { m = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.7, 1.7, 1.7) }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = pow( vColor.rgb, vec3( 1.6 ) );'); }; m.customProgramCacheKey = () => 'glow'; }
  else if (n === 'glass' || n === 'glass2') m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: n === 'glass' ? .16 : .32, roughness: .04, depthWrite: false, side: THREE.DoubleSide }));
  else if (n === 'water') {
    m = patch(new THREE.MeshStandardMaterial({ color: 0x18a3bd, emissive: 0x0b7f9c, emissiveIntensity: .55, transparent: true, opacity: .93, roughness: .3, envMapIntensity: .2, depthWrite: false })); const o = m.onBeforeCompile;
    m.onBeforeCompile = s => { o(s); s.uniforms.T = waterT; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW = ( modelMatrix * vec4( transformed, 1. ) ).xyz;'); s.fragmentShader = 'varying vec3 vW; uniform float T;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n vec2 q = vW.xz * 2.2; normal = normalize( normal + ( viewMatrix * vec4( .05 * sin( q.x * 2.1 + T * 1.3 + sin( q.y * 1.7 + T ) * 1.6 ), 0., .05 * cos( q.y * 2.4 - T * 1.1 + sin( q.x * 1.9 - T * .7 ) * 1.7 ), 0. ) ).xyz );'); }; m.customProgramCacheKey = () => 'water';
  }
  return shared[n] = m;
}
function lmMat(n, lm, k) {
  const o = { vertexColors: true, lightMap: lm, lightMapIntensity: k * Math.PI, roughness: .62 };
  if (n === 'metal') Object.assign(o, { metalness: 1, roughness: .26 }); else if (n === 'mirror') Object.assign(o, { metalness: 1, roughness: .05 });
  else if (n === 'gloss' || n === 'lack') o.roughness = n === 'lack' ? .16 : .12; else if (n === 'leaf') { o.side = THREE.DoubleSide; o.roughness = .5; }
  else if (n.startsWith('tx_')) { o.map = tex(`assets/tex/${n.slice(3)}.webp`, { rep: 1 }); o.roughness = ROUGH[n.slice(3)] ?? .9; }
  return patch(new THREE.MeshStandardMaterial(o));
}
export const roomMat = (r, n, f) => ['sky', 'glow', 'glass', 'glass2', 'water'].includes(n) ? sharedMat(n) : lmMat(n, r.lm, r.h.lm * f);
export const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, 1.5, 1.5) });
let MAN; const rooms = {};
export async function loadManifest() { MAN = await json('assets/rooms/rooms.json'); return MAN; }
export const roomInfo = k => MAN[k];
export function loadRoom(k) {
  return rooms[k] ??= (async () => {
    const h = MAN[k], b = await bin(`assets/rooms/${k}.bin`), n = h.nv, g = new THREE.BufferGeometry(); let o = 0;
    const A = (T, c, norm) => { const a = new THREE.BufferAttribute(new T(b, o, n * c), c, norm); o += n * c * T.BYTES_PER_ELEMENT; return a; };
    g.setAttribute('position', A(Int16Array, 4, false)); g.setAttribute('normal', A(Int8Array, 4, true)); g.setAttribute('uv', A(Int16Array, 2, true)); g.setAttribute('uv1', A(Uint16Array, 2, true)); g.setAttribute('color', A(Uint8Array, 4, true));
    if (h.name === 'pool') { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < -240) P.setY(i, -240); }
    g.setIndex(new THREE.BufferAttribute(new (h.big ? Uint32Array : Uint16Array)(b, o, h.ni), 1));
    h.groups.forEach(([, s, c], i) => g.addGroup(s, c, i));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(h.W * 1000, 3300, -7000), Math.hypot(h.W, 4, 7) * 1000);
    const lm = await (async () => { const u = `assets/rooms/${k}.webp`, t = packs && (await packs)[u]; return TL.loadAsync(t ? 'data:image/webp;base64,' + t : u); })(); lm.flipY = false; lm.colorSpace = THREE.SRGBColorSpace; lm.channel = 1; 
    const mk = f => h.groups.map(([m]) => ['sky', 'glow', 'glass', 'glass2', 'water'].includes(m) ? sharedMat(m) : lmMat(m, lm, h.lm * f));
    const f = 1.12 * (h.name === 'kitchen' ? .68 : h.name === 'pool' ? .8 : ['bar', 'lounge', 'spa'].includes(h.name) ? 1.35 : 1); tickP(); return { k, h, g, lm, f, on: mk(f), dark: null, mk };
  })();
}
export function roomMesh(r, dark) { const m = new THREE.Mesh(r.g, dark ? (r.dark ??= r.mk(.13).map((x, i) => r.h.groups[i][0] === 'glow' ? darkGlow : x)) : r.on); m.scale.setScalar(1 / 2000); m.userData.room = r; return m; }
const darkGlow = new THREE.MeshBasicMaterial({ color: 0x2a2320 });
export function setDark(m, d) { const r = m.userData.room; if (m.userData.dark === d) return; m.userData.dark = d; if (d) r.dark ??= r.mk(.13).map((x, i) => r.h.groups[i][0] === 'glow' ? darkGlow : x); m.material = d ? r.dark : r.on; }

export function paintSky(top, mid, low, night) {
  const x = skyTex.image.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, top); g.addColorStop(.6, mid); g.addColorStop(1, low); x.fillStyle = g; x.fillRect(0, 0, 64, 128);
  let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 7; i++) { const w = 7 + r() * 9, h = 22 + r() * 34, X = i * 9.5 - 2; x.fillStyle = night ? '#14131f' : '#8d97a6'; x.fillRect(X, 128 - h, w, h); for (let a = X + 2; a < X + w - 2; a += 3) for (let b = 130 - h; b < 126; b += 5) if (r() < (night ? .4 : .25)) { x.fillStyle = night ? '#ffcf86' : '#c4ccd6'; x.fillRect(a, b, 1.5, 2.5); } }
  skyTex.needsUpdate = true;
}
