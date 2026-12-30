// Figuren: Microsoft Rocketbox (MIT), auf 22 Knochen reduziert. Eigene, sparsame Animationsabtastung.
import * as THREE from 'three';
import { bin, json, tex } from './assets.js';
let H, B; const geos = {}, clips = {};
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
export async function loadPeople() {
  [H, B] = await Promise.all([json('assets/people/people.json'), bin('assets/people/people.bin')]); H.byName = Object.fromEntries(H.chars.map(c => [c.name, c]));
  for (const a of H.anims) clips[a.name] = { ...a, Q: new Int16Array(B, a.q, a.n * 88), P: new Float32Array(B, a.p, a.n * 3) };
}
const both = { idle: 'idle_neutral_01', walk: 'walk_neutral_01', talk: 'gestic_talk_neutral_01', sit: 'sit_chair_idle_neutral_01', dine: 'sit_table_idle_neutral_01', wave: 'wave_01' };
const only = { worktable: 'f_work_table', work: 'f_work_mid', drink: 'f_drink_drinking', angry: 'f_gestic_talk_angry_01', docs: 'f_documents_check', phone: 'f_cell_phone_textmessage', laugh: 'f_gestic_laugh_low', dance: 'f_dancing_neutral', yes: 'f_gestic_listen_accept_01', no: 'f_gestic_listen_deny_01', run: 'f_run_neutral_01' };
export const clip = (n, sex) => clips[only[n] || (sex + '_' + both[n])];
function geo(n) {
  if (geos[n]) return geos[n]; const h = H.byName[n]; let o = h.off; const N = h.nv, g = new THREE.BufferGeometry();
  const p = new Int16Array(B, o, N * 4), P = new Float32Array(N * 3); o += N * 8; for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = p[i * 4 + k] / 32767 * h.scale;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B, o, N * 4), 4, true)); o += N * 4;
  g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B, o, N * 2), 2, true)); o += N * 4; g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(B, o, N * 4), 4)); o += N * 4;
  g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(B, o, N * 4), 4, true)); o += N * 4; g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, o, h.ni), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.4); g.boundingBox = new THREE.Box3(new THREE.Vector3(-.6, 0, -.6), new THREE.Vector3(.6, 1.9, .6)); return geos[n] = g;
}
const mats = {};
// ---------- Bademantel und Badekleidung: dieselbe Figur, je Pixel nach Körperstelle umgefärbt, wie im Hotelprospekt ----------
const BADBAR = new Set(['Female_Adult_03', 'Sports_Female_02', 'Business_Male_06', 'Male_Adult_12', 'Male_Adult_14', 'Sports_Male_04']);
export const badbar = n => BADBAR.has(n);
const lage = {}; function gelenke(n) { if (lage[n]) return lage[n]; const h = H.byName[n], W = []; h.rest.forEach((r, i) => { const p = h.parents[i], v = new THREE.Vector3(r[0], r[1], r[2]), q = new THREE.Quaternion(r[3], r[4], r[5], r[6]); if (p >= 0) { v.applyQuaternion(W[p].q).add(W[p].v); q.premultiply(W[p].q); } W.push({ v, q }); }); return lage[n] = W.map(w => w.v); }
const ZONE = [0, 0, 0, 0, 3, 3, 0, 1, 1, 3, 2, 2, 2, 2, 0, 1, 1, 3, 2, 2, 2, 2]; // Rumpf, Arm, Bein, unverändert
function zonen(n) { const g = geo(n); if (g.attributes.zone) return g; const I = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, P = g.attributes.position.array, N = P.length / 3, Z = new Uint8Array(N * 4), hals = gelenke(n)[5].y - .035; for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const b = I[i * 4 + k], z = b === 4 && P[i * 3 + 1] < hals ? 0 : ZONE[b]; Z[i * 4 + z] = Math.min(255, Z[i * 4 + z] + W[i * 4 + k]); } g.setAttribute('zone', new THREE.BufferAttribute(Z, 4, true)); return g; }
// Hautton: Mittelwert der Hände in der Textur
const HAUT = { Business_Female_01: 0xa8744e, Business_Male_02: 0xbf8e6a, Male_Adult_12: 0x74492f, Male_Adult_03: 0xc08671, Medical_Male_01: 0xb88166, Business_Male_04: 0xba826c, Business_Male_06: 0xbc806b }, hautVon = n => new THREE.Color(HAUT[n] || 0xc8947a);
const BADEFARBE = [0x1f3a68, 0xb8283a, 0x1f7a6c, 0x24222a, 0xe0a030, 0x6a2c7a];
export function badeMat(n, art, sex, nr = 0) {
  const key = n + art + nr; if (mats[key]) return mats[key]; const J = gelenke(n), y = i => J[i].y, m = new THREE.MeshStandardMaterial({ map: tex(`assets/people/${n}.webp`), roughness: .8, alphaTest: .45, side: THREE.DoubleSide, envMapIntensity: .9 }), huefte = y(10), knie = y(11), brust = y(3), schulter = y(7);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { haut: { value: hautVon(n) }, stoff: { value: new THREE.Color(art === 'mantel' ? 0xf4f1ea : BADEFARBE[nr % 6]) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 zone; varying vec4 vZ; varying vec3 vB;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vZ = zone; vB = position; ${art === 'mantel' ? `float mk = max( zone.x, zone.y ) + zone.z * step( ${(knie + .06).toFixed(3)}, position.y ); transformed += normal * ( .014 * mk - .012 * zone.z * ( 1. - step( ${(knie + .06).toFixed(3)}, position.y ) ) );` : 'transformed -= normal * ( .012 * zone.x + .008 * zone.y + .014 * zone.z );'}`);
    const stoff = art === 'mantel' ? `( zf < 2.5 && ( zf < 1.5 || vB.y > ${(knie + .05).toFixed(3)} ) && !( vB.z > 0. && vB.y > ${(brust - .02).toFixed(3)} && abs( vB.x ) < ( vB.y - ${(brust - .02).toFixed(3)} ) * .42 ) )` : sex === 'm' ? `( zf != 1. && vB.y < ${(huefte + .1).toFixed(3)} && vB.y > ${(huefte - .2).toFixed(3)} )`
      : nr % 2 ? `( zf != 1. && ( vB.y > ${(huefte - .05).toFixed(3)} + abs( vB.x ) * .45 && vB.y < ${(huefte + .1).toFixed(3)} || vB.y > ${(brust - .06).toFixed(3)} && vB.y < ${(brust + .085).toFixed(3)} || vB.y > ${brust.toFixed(3)} && abs( abs( vB.x ) - .085 ) < .012 ) )` : `( zf != 1. && vB.y > ${(huefte - .05).toFixed(3)} + abs( vB.x ) * .45 && ( vB.y < ${(brust + .09).toFixed(3)} || abs( abs( vB.x ) - .085 ) < .02 ) )`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 haut, stoff; varying vec4 vZ; varying vec3 vB;').replace('#include <map_fragment>', `#include <map_fragment>
      { float zf = vZ.w > max( vZ.x, max( vZ.y, vZ.z ) ) ? 3. : vZ.x > max( vZ.y, vZ.z ) ? 0. : vZ.y > vZ.z ? 1. : 2.;
        if ( zf < 2.5 ) { diffuseColor.a = 1.; diffuseColor.rgb = ${stoff} ? stoff * ( ${art === 'mantel' ? '.94 + .06 * sin( vB.x * 420. ) * sin( vB.y * 420. )' : '1.'} ) : vB.y < .075 ? vec3( .86, .84, .8 ) : haut; } }`).replace('#include <opaque_fragment>', `
      float nk = max( dot( normal, normalize( vec3( -.35, .75, .6 ) ) ), 0. ); outgoingLight += diffuseColor.rgb * nk * vec3( .66, .6, .52 );
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => key; return mats[key] = m;
}
// Rockteil und Gürtel des Bademantels, folgt Hüfte und Oberschenkeln
const rock = {}; function rockGeo(n) {
  if (rock[n]) return rock[n]; const J = gelenke(n), y0 = J[1].y + .03, y1 = J[11].y - .05, P = [], I = [], W = [], X = [], A = 22, R = 7, C = [], ring = (y, rx, rz, w, c) => { for (let i = 0; i < A; i++) { const a = i / A * Math.PI * 2, x = Math.sin(a) * rx, z = Math.cos(a) * rz + J[0].z; P.push(x, y, z); const l = Math.max(0, Math.min(1, .5 + x / .12)); I.push(0, 10, 18, 1); W.push(1 - w, w * l, w * (1 - l), 0); C.push(...c); } };
  for (let r = 0; r <= R; r++) { const k = r / R; ring(y0 + (y1 - y0) * k, .165 + .065 * Math.min(1, k * 1.6), .13 + .055 * Math.min(1, k * 1.6), Math.min(.92, Math.max(0, k * 1.35 - .1)), [.93, .92, .88]); } const o = P.length / 3; for (const [y, d] of [[y0 + .025, .018], [y0 - .03, .018]]) ring(y, .165 + d, .13 + d, 0, [.8, .77, .7]);
  const seil = (a, m) => { for (let r = a; r < a + m; r++) for (let i = 0; i < A; i++) { const j = (i + 1) % A, p = r * A; X.push(p + i, p + A + i, p + j, p + j, p + A + i, p + A + j); } }; seil(0, R); seil(R + 1, 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(X); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.4); return rock[n] = g;
}
const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide, envMapIntensity: 1.1 });
export function personMat(n, amb = 1) {
  const key = n + amb.toFixed(1); if (mats[key]) return mats[key];
  const m = new THREE.MeshStandardMaterial({ map: tex(`assets/people/${n}.webp`), roughness: .78, alphaTest: .45, side: THREE.DoubleSide, envMapIntensity: .95 * amb });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 Lk = normalize( vec3( -.35, .75, .6 ) ); float nk = max( dot( normal, Lk ), 0. ); float rim = pow( 1. - max( dot( normal, normalize( vViewPosition ) ), 0. ), 3. );
    outgoingLight += diffuseColor.rgb * ( nk * vec3( 1., .90, .78 ) * ${(.75 * amb).toFixed(3)} + rim * vec3( 1., .82, .62 ) * ${(.35 * amb).toFixed(3)} );
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'p' + amb.toFixed(1); return mats[key] = m;
}
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const shG = new THREE.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2), shM = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
export class Person {
  constructor(name, sex, amb = 1) {
    this.name = name; this.sex = sex; this.root = new THREE.Group(); const h = H.byName[name]; this.h = h; this.bones = h.rest.map(r => { const b = new THREE.Bone(); b.position.set(r[0], r[1], r[2]); b.quaternion.set(r[3], r[4], r[5], r[6]); return b; });
    h.parents.forEach((p, i) => p >= 0 && this.bones[p].add(this.bones[i])); this.bones[0].updateMatrixWorld(true); this.sk = new THREE.Skeleton(this.bones);
    this.mesh = new THREE.SkinnedMesh(geo(name), personMat(name, amb)); this.mesh.add(this.bones[0]); this.mesh.bind(this.sk, new THREE.Matrix4()); this.root.add(this.mesh);
    this.mesh.computeBoundingSphere = () => {}; this.mesh.boundingSphere = geo(name).boundingSphere; this.shadow = new THREE.Mesh(shG, shM); this.shadow.position.y = .025; this.shadow.renderOrder = 1; this.root.add(this.shadow);
    this.t = Math.random() * 5; this.cur = null; this.prev = null; this.fade = 1; this.rate = .9 + Math.random() * .2; this.play('idle');
  }
  setAmb(a) { this.amb = a; if (!this.art) this.mesh.material = personMat(this.name, a); }
  // art: 'mantel', 'bade' oder nichts für die eigene Kleidung
  dress(art, nr = 0) { if (this.art === art) return; this.art = art; if (this.rock) { this.root.remove(this.rock); this.rock = null; } if (!art) { this.mesh.material = personMat(this.name, this.amb ?? 1); return; } zonen(this.name); this.mesh.material = badeMat(this.name, art, this.sex, nr); if (art === 'mantel') { const r = this.rock = new THREE.SkinnedMesh(rockGeo(this.name), rockMat); r.bind(this.sk, new THREE.Matrix4()); r.computeBoundingSphere = () => {}; r.boundingSphere = rockGeo(this.name).boundingSphere; r.frustumCulled = false; this.root.add(r); } }
  badbar() { return BADBAR.has(this.name); }
  play(n) { if (this.clipName === n) return; this.clipName = n; this.prev = this.cur && { c: this.cur, t: this.t }; this.cur = clip(n, this.sex); this.fade = this.prev ? 0 : 1; if (n !== 'walk') this.t = Math.random() * 3; }
  sample(c, t, w) {
    const L = c.n - (c.speed ? 1 : 0), f = (t * c.fps) % L, a = Math.floor(f), b = c.speed ? a + 1 : (a + 1) % c.n, k = f - a, q = c.Q;
    for (let i = 0; i < 22; i++) { let o = (a * 22 + i) * 4, p = (b * 22 + i) * 4; Q.set(q[o], q[o + 1], q[o + 2], q[o + 3]).normalize(); Q2.set(q[p], q[p + 1], q[p + 2], q[p + 3]).normalize(); Q.slerp(Q2, k); w >= 1 ? this.bones[i].quaternion.copy(Q) : this.bones[i].quaternion.slerp(Q, w); }
    const s = this.h.rest[0][1] / (c.name[0] === 'm' ? .8955 : .9189), P = c.P, B0 = this.bones[0].position, x = (P[a * 3] + (P[b * 3] - P[a * 3]) * k) * s, y = (P[a * 3 + 1] + (P[b * 3 + 1] - P[a * 3 + 1]) * k) * s, z = (P[a * 3 + 2] + (P[b * 3 + 2] - P[a * 3 + 2]) * k) * s;
    w >= 1 ? B0.set(x, y, z) : B0.set(B0.x + (x - B0.x) * w, B0.y + (y - B0.y) * w, B0.z + (z - B0.z) * w);
  }
  update(dt) {
    this.t += dt * this.rate * (this.speedK || 1); if (this.prev) { this.fade += dt * 4; this.sample(this.prev.c, this.prev.t += dt, 1); if (this.fade >= 1) this.prev = null; }
    this.sample(this.cur, this.t, this.prev ? this.fade : 1);
  }
  dispose() { this.sk.dispose(); }
}
