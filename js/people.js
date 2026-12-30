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
  setAmb(a) { this.mesh.material = personMat(this.name, a); }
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
