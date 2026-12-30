// Echte Stadt aus OpenStreetMap/Overture-Daten: Laden, Triangulieren, Zeichnen
import * as THREE from 'three';
import { bin } from './assets.js';
const C = {};
export const sun = { dir: { value: new THREE.Vector3(.5, .8, .4) }, col: { value: new THREE.Color(1, 1, 1) }, amb: { value: new THREE.Color(.5, .6, .7) }, night: { value: 0 }, fog: { value: new THREE.Color(.7, .8, .9) }, fogD: { value: .0009 } };
export function loadCity(c) {
  return C[c] ??= (async () => {
    const b = await bin(`assets/cities/${c}.bin`), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), P = new Int16Array(b, 4 + n); let o = 0;
    const take = k => { const a = P.subarray(o, o + k * 2); o += k * 2; return a; };
    H.B = []; for (let i = 0; i < H.buildings.length; i += 2) H.B.push([take(H.buildings[i]), H.buildings[i + 1]]);
    H.Rd = []; for (let i = 0; i < H.roads.length; i += 2) H.Rd.push([take(H.roads[i]), H.roads[i + 1]]);
    H.Wa = H.water.map(r => r.map(take)); H.Gr = H.green.map(take); H.N = take(H.nodes);
    H.E = []; for (let i = 0; i < H.edges.length; i += 4) H.E.push({ a: H.edges[i], b: H.edges[i + 1], p: take(H.edges[i + 2]), s: H.edges[i + 3] < 0 ? '' : H.streets[H.edges[i + 3]] });
    H.adj = Array.from({ length: H.nodes }, () => []); H.E.forEach((e, i) => { e.len = 0; for (let k = 2; k < e.p.length; k += 2) e.len += Math.hypot(e.p[k] - e.p[k - 2], e.p[k + 1] - e.p[k - 1]) / 10; H.adj[e.a].push(i); H.adj[e.b].push(i); });
    return H;
  })();
}
const V2 = (a, i) => new THREE.Vector2(a[i] / 10, a[i + 1] / 10);
const ring = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(V2(a, i)); return r; };
export function flat(polys, y, col) {
  const p = [], ix = []; for (const rs of polys) { const R = rs.map(ring); if (R[0].length < 3) continue; const o = p.length / 3, t = THREE.ShapeUtils.triangulateShape(R[0], R.slice(1)); for (const v of R.flat()) p.push(v.x, y, v.y); for (const [a, b, c] of t) ix.push(o + a, o + b, o + c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, flatMat(col)); return m;
}
const FOG = 'uniform vec3 fogC; uniform float fogD; uniform float night;';
export function flatMat(col, o = {}) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(col) }, fogC: sun.fog, fogD: sun.fogD, amb: sun.amb, sc: sun.col, night: sun.night, wt: { value: o.water ? 1 : 0 }, T: o.T || { value: 0 } }, transparent: !!o.t, depthWrite: !o.t, polygonOffset: true, polygonOffsetFactor: o.off || 0, polygonOffsetUnits: o.off || 0,
    vertexShader: 'varying vec3 w; varying float d; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vec4 q=viewMatrix*p; d=-q.z; gl_Position=projectionMatrix*q; }',
    fragmentShader: FOG + 'uniform vec3 c,amb,sc; uniform float wt,T; varying vec3 w; varying float d; void main(){ vec3 k=c*(amb+sc*.75); if(wt>.5){ float s=sin(w.x*.35+T)+sin(w.z*.42-T*.8)+sin((w.x+w.z)*.21+T*1.3); k=c*(amb*1.1+sc*.6)+sc*.10*smoothstep(1.6,2.8,s); } k=mix(k,fogC,1.-exp(-d*fogD)); gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
}
export function roads(R, y0, filter) {
  const G = { a: [[], []], b: [[], []], r: [[], []] };
  for (const [a, w] of R) {
    if (filter && !filter(a)) continue; const [p, ix] = w < 0 ? G.r : w >= 10 ? G.a : G.b, hw = (w < 0 ? 2.2 : w) / 2, y = y0 + (w < 0 ? .1 : w >= 10 ? .25 : .15); const n = a.length / 2;
    for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - 1) * 2, i1 = Math.min(n - 1, i + 1) * 2; let dx = a[i1] - a[i0], dz = a[i1 + 1] - a[i0 + 1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const x = a[i * 2] / 10, z = a[i * 2 + 1] / 10, o = p.length / 3; p.push(x - dz * hw, y, z + dx * hw, x + dz * hw, y, z - dx * hw); if (i) ix.push(o - 2, o - 1, o, o - 1, o + 1, o); }
  }
  const g = new THREE.Group(); for (const [k, c] of [['r', 0x6b5f58], ['b', 0xb9b4ae], ['a', 0xd8cdbb]]) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(G[k][0], 3)); e.setIndex(G[k][1]); const m = new THREE.Mesh(e, flatMat(c)); m.name = k; g.add(m); } return g;
}
export function buildings(L, { special = {}, small = 0 } = {}) {
  const pos = [], nor = [], uv = [], rn = [], ix = []; let q = 1; 
  L.forEach(([a, h, id], n) => {
    let r = ring(a); if (THREE.ShapeUtils.area(r) < 0) r.reverse(); q = (q * 16807) % 2147483647; const s = special[id] ?? 0, R = s ? 10 + s : (q % 1000) / 1000, o0 = pos.length / 3; let u = 0;
    for (let i = 0; i < r.length; i++) { const A = r[i], B = r[(i + 1) % r.length], l = A.distanceTo(B), nx = (B.y - A.y) / l, nz = -(B.x - A.x) / l, o = pos.length / 3; pos.push(A.x, 0, A.y, B.x, 0, B.y, B.x, h, B.y, A.x, h, A.y); for (let k = 0; k < 4; k++) { nor.push(nx, 0, nz); rn.push(R); } uv.push(u, 0, u + l, 0, u + l, h, u, h); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); u += l; }
    const o = pos.length / 3; for (const v of r) { pos.push(v.x, h, v.y); nor.push(0, 1, 0); uv.push(v.x, -1); rn.push(R); } for (const [x, y, z] of THREE.ShapeUtils.triangulateShape(r, [])) ix.push(o + x, o + y, o + z);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('rn', new THREE.Float32BufferAttribute(rn, 1)); g.setIndex(ix); return new THREE.Mesh(g, houseMat());
}
let hm; export function houseMat() {
  return hm ??= new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { sd: sun.dir, sc: sun.col, amb: sun.amb, night: sun.night, fogC: sun.fog, fogD: sun.fogD },
    vertexShader: 'attribute float rn; varying vec3 n; varying vec2 u; varying float r,d; varying float hh; void main(){ n=normal; u=uv; r=rn; hh=position.y; vec4 q=modelViewMatrix*vec4(position,1.); d=-q.z; gl_Position=projectionMatrix*q; }',
    fragmentShader: FOG + `uniform vec3 sd,sc,amb; varying vec3 n; varying vec2 u; varying float r,d,hh;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
      void main(){ vec3 N=normalize(n); float roof=step(.5,N.y); float R=fract(r*7.31);
        vec3 wall = R<.22?vec3(.80,.72,.60):R<.42?vec3(.72,.64,.56):R<.58?vec3(.62,.36,.27):R<.74?vec3(.86,.82,.75):R<.88?vec3(.60,.60,.60):vec3(.74,.58,.45); wall*=.82+.3*fract(r*13.7);
        vec3 rf = fract(r*3.7)<.45?vec3(.46,.25,.19):fract(r*3.7)<.8?vec3(.34,.33,.34):vec3(.50,.49,.47);
        vec3 emi=vec3(0.);
        if(r>11.5){ wall=vec3(.80,.10,.20); rf=vec3(.86,.14,.24); } else if(r>10.5){ wall=vec3(.88,.70,.42); rf=vec3(.95,.76,.44); }
        vec3 c=mix(wall,rf,roof);
        float dl=max(dot(N,sd),0.); c*= .55+.45*smoothstep(0.,9.,hh+roof*9.);
        float far=smoothstep(900.,250.,d);
        if(roof<.5&&u.y>0.){ vec2 g=vec2(u.x/2.7,(u.y-.6)/3.3); vec2 f=fract(g); vec2 a=smoothstep(vec2(0.),fwidth(g)*1.2+.02,f-vec2(.26,.24))*smoothstep(vec2(0.),fwidth(g)*1.2+.02,vec2(.74,.80)-f); vec2 fw=fwidth(g); float w=a.x*a.y*far*clamp(1.4-max(fw.x,fw.y)*2.2,0.,1.); float o=h(floor(g)+r*91.);
          c=mix(c,vec3(.16,.19,.23)+.25*sc*pow(o,4.),w*.8); emi=vec3(1.,.70,.36)*w*step(.55,o)*night*(.5+o); }
        vec3 k=c*(amb+sc*dl)+emi; if(r>10.5) k+=wall*(.25+.5*night);
        k=mix(k,fogC,1.-exp(-d*fogD)); gl_FragColor=vec4(k,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
const K = [[0, '#0b0c1c', '#171a35', '#2b2743', .10, .13, .24, .05, 1], [5, '#141a36', '#3a3757', '#8d5f63', .20, .21, .32, .10, .85], [6.7, '#4a6a9c', '#c79a93', '#f3b98a', .42, .42, .48, .75, .25], [9, '#4c87c4', '#9cc3e2', '#dbe6ea', .52, .56, .62, 1.0, 0], [16, '#4682c0', '#9cc3e2', '#e4e6e0', .52, .55, .60, 1.0, 0], [18.8, '#3c5591', '#d58b71', '#f7b56f', .42, .36, .40, .7, .35], [20.5, '#171c40', '#54406a', '#a45a58', .20, .19, .31, .12, .9], [24, '#0b0c1c', '#171a35', '#2b2743', .10, .13, .24, .05, 1]];
const A = new THREE.Color(), D = new THREE.Color();
export function daylight(min) {
  const h = min / 60; let i = 0; while (K[i + 1][0] < h) i++; const a = K[i], b = K[i + 1], t = (h - a[0]) / (b[0] - a[0]), m = k => a[k] + (b[k] - a[k]) * t, c = k => A.set(a[k]).lerp(D.set(b[k]), t).clone();
  sun.amb.value.setRGB(m(4), m(5), m(6)); const s = m(7), w = Math.max(0, 1 - Math.abs(h - 13) / 7); sun.col.value.setRGB(s, s * (.66 + .28 * w), s * (.42 + .44 * w)); sun.night.value = m(8);
  const ang = (h - 13) / 12 * Math.PI; sun.dir.value.set(-Math.sin(ang) * .9, Math.max(.18, Math.cos(ang)), .55).normalize(); const o = { top: c(1), mid: c(2), low: c(3), night: m(8) }; sun.fog.value.copy(o.mid).lerp(o.low, .5); return o;
}
