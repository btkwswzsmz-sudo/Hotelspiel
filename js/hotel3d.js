// Hotel im Querschnitt: Räume, Umgebung, Menschen
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { loadRoom, roomMesh, setDark, paintSky, waterT, roomInfo } from './assets.js';
import { stilRaum, deko, dekoDunkel, weg, vorschau, frei, kulisse } from './stil.js';
import { Person } from './people.js';
import { loadCity, buildings, towers, flat, roads, daylight, sun, flatMat } from './skyline.js';
import { SEGMENTS, ROLES, CHAR_SEX } from './data.js';
import { guestFloors, wingFloor } from './sim.js';
import { offen, casino } from './casino.js';
import { lookOf } from './stildaten.js';
const BADE = { f: ['Female_Adult_03', 'Sports_Female_02'], m: ['Male_Adult_14', 'Sports_Male_04', 'Male_Adult_12', 'Business_Male_06'] };
const NACHT = ['Female_Adult_11', 'Male_Adult_12', 'Female_Adult_14', 'Male_Adult_08', 'Female_Adult_05', 'Business_Female_01', 'Male_Adult_14', 'Female_Adult_03', 'Male_Adult_03', 'Female_Adult_15'];
export const FH = 3.5, W = 33, D = 7;
const AMB = { bar: [0, .85, .7, .62, .6], lounge: [0, .7, .65, .6, .55], spa: [0, .95, .8, .75, .7], garage: [0, .7, .75, .75, .75], spiel: [0, .6, .6, .6, .55], club: [0, .6, .55, .55, .5], casino: [0, .7, .65, .6, .6] };
const LANE = { lobby: .7, bar: 3.0, rest: 2.95, kitchen: 5.0, room: 1.9, spa: 1.0, pool: .5, garage: .9, lounge: 2.6, spiel: 2.6, club: 2.95, casino: .75, rohbau: 1 };
const ENTRY = { lobby: ['lift'], room: ['in'] };

export class Hotel3D {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, .5, 2600);
    const pm = new THREE.PMREMGenerator(renderer); this.scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; this.scene.environmentIntensity = 1;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, n: sun.night },
      vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; uniform vec3 a,b,c; uniform float n; float h(vec3 q){ return fract(sin(dot(q,vec3(12.98,78.2,37.7)))*43758.5); } void main(){ float y=p.y; vec3 k=mix(c,b,smoothstep(-.02,.13,y)); k=mix(k,a,smoothstep(.1,.55,y)); vec3 q=floor(p*220.); k+=step(.9975,h(q))*n*smoothstep(.08,.3,y)*.7; gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.sky.renderOrder = -10; this.scene.add(this.sky);
    this.root = new THREE.Group(); this.scene.add(this.root); this.env = new THREE.Group(); this.scene.add(this.env); this.mods = []; this.people = []; this.view = { x: W / 2, y: 7, d: 70, tx: W / 2, ty: 7, td: 70, yaw: 0 }; this.focus = null; this.time = 0; this.sig = '';
    this.stone = new THREE.MeshStandardMaterial({ color: 0xbfb4a6, roughness: .85, envMapIntensity: .62 }); this.dark = new THREE.MeshStandardMaterial({ color: 0x3a2a26, roughness: .7 }); this.brass = new THREE.MeshStandardMaterial({ color: 0xc89b52, roughness: .3, metalness: 1 }); this.soil = new THREE.MeshStandardMaterial({ color: 0x2a1f1a, roughness: 1, envMapIntensity: .5 });
  }
  async setHotel(h) { this.h = h; this.clearPeople(); this.sig = ''; await this.refresh(true); this.surround(h); }
  layout(h) {
    const L = [], a = h.areas, nf = h.floors.length, wing = wingFloor(h);
    const put = (k, area, t, x, y, w, kind) => L.push({ key: t ? k + t : 'rohbau1', area, kind: kind || k, t, x, y, w });
    put('lobby', 'lobby', a.lobby, 0, 0, 12); put('rest', 'rest', a.rest, 12, 0, 12); put('bar', 'bar', a.bar, 24, 0, 9);
    if (a.rest) put('kitchen', 'rest', a.rest, 3.5, -FH, 7); if (a.garage) put('garage', 'garage', a.garage, a.rest ? 10.8 : 9.5, -FH, 14); else put('garage', 'garage', 0, 10.8, -FH, 14);
    if (a.spiel) L.push({ key: 'lounge' + a.spiel, area: 'spiel', kind: 'spiel', t: a.spiel, x: 25.4, y: -FH, w: 6.6 });
    if (a.club) L.push({ key: 'bar' + a.club, area: 'club', kind: 'club', t: a.club, x: 10.9, y: -2 * FH, w: 9 }, { key: 'lounge' + a.club, area: 'club', kind: 'club', t: a.club, x: 19.9, y: -2 * FH, w: 6.6 });
    if (a.casino) L.push({ key: 'casino' + a.casino, area: 'casino', kind: 'casino', t: a.casino, x: 1, y: -2 * FH, w: 9.8 });
    for (let i = 0; i < nf - (wing ? 1 : 0); i++) for (let k = 0; k < 5; k++) L.push({ key: h.floors[i] ? 'room' + h.floors[i] : 'rohbau1', area: 'room', kind: 'room', t: h.floors[i], x: k * 6.6, y: FH * (i + 1), w: 6.6, floor: i, no: `${i + 1}0${k + 1}` });
    if (wing) { const y = FH * nf; put('spa', 'spa', a.spa, 0, y, 9); put('pool', 'pool', a.pool, 9, y, 14); put('lounge', 'lounge', a.lounge, 23, y, 6.6); L.push({ key: 'rohbau1', area: 'terrasse', kind: 'terrasse', t: 0, x: 29.6, y, w: 3.4 }); }
    for (const m of L) m.look = lookOf(h, m); return L;
  }
  async refresh(force) {
    const h = this.h, L = this.layout(h), sig = JSON.stringify(L) + h.name + h.id; if (sig === this.sig && !force) return; this.sig = sig; const tok = this.tok = Symbol();
    const R = Object.fromEntries(await Promise.all([...new Map(L.map(m => [m.key + m.kind + JSON.stringify(m.look), m]))].map(async ([k, m]) => [k, m.t ? await stilRaum(m.key, m.kind, m.t, m.look) : await loadRoom(m.key)]))); if (tok !== this.tok) return;
    this.mods.forEach(m => weg(m.dk)); this.root.clear(); this.mods = L;
    for (const m of L) {
      const Q = R[m.key + m.kind + JSON.stringify(m.look)]; m.mesh = roomMesh(Q); if (m.t && (m.dk = deko(Q, m.kind, m.t, m.look))) { m.dk.position.set(m.x, m.y, 0); this.root.add(m.dk); } m.mesh.position.set(m.x, m.y, 0); if (m.t === 0) { const s = m.w / 6.6; m.mesh.scale.x *= s; } m.spots = m.t ? Q.h.spots.map((s, i) => ({ ...s, i })) : []; if (m.kind === 'club' && m.w > 8) for (let i = 0; i < 10; i++) { const x = 2.4 + (i % 5) * 1.02 + (i > 4 ? .5 : 0), z = i > 4 ? -2.35 : -1.1; if (frei(Q, x - .3, x + .3, .2, 1.7, z - .3, z + .3)) m.spots.push({ k: 'tanz', x, z, r: (i * 47) % 120 - 60, i: 90 + i }); } m.used = {}; this.root.add(m.mesh);
      const wall = new THREE.Mesh(BX, this.stone); wall.scale.set(.26, FH, .16); wall.position.set(m.x, m.y + FH / 2 - .08, .06); this.root.add(wall);
    }
    const top = FH * (h.floors.length + 1), box = (x, y, z, w, hh, d, mat) => { const b = new THREE.Mesh(BX, mat); b.position.set(x, y, z); b.scale.set(w, hh, d); this.root.add(b); return b; };
    for (let i = 0; i <= h.floors.length + 1; i++) { box(W / 2, FH * i - .07, .1, W + .7, .2, .26, this.stone); }
    for (const x of [-.2, W + .2]) box(x, top / 2 - .07, -D / 2, .42, top, D + .3, this.stone); box(W / 2, top / 2, -D - .12, W + .8, top, .16, this.stone);
    box(W / 2, top + .12, -D / 2, W + 1.4, .3, D + 1.1, this.stone); box(W / 2, top + .42, -D / 2, W + .9, .34, D + .6, this.dark);
    // Untergeschoss im Erdreich
    const tief = L.some(m => m.y < -FH - 1) ? 2 : 1; for (let l = 1; l <= tief; l++) { const U = L.filter(m => Math.abs(m.y + l * FH) < .1), a = Math.min(...U.map(m => m.x)), b = Math.max(...U.map(m => m.x + m.w)), y = -FH * (l - .5) - .15, hh = FH + .1; box((a - 200) / 2, y, -D / 2 - 40, a + 200, hh, D + 80, this.soil); box((b + 235) / 2, y, -D / 2 - 40, 235 - b, hh, D + 80, this.soil); box((a + b) / 2, y, -D - 20.2, b - a, hh, 40, this.soil); box(b + .1, y + .05, 0, .3, FH, .3, this.stone); if (l > 1) box((a + b) / 2, -FH * (l - 1) - .07, .1, b - a + .5, .2, .26, this.stone); }
    box(17.5, -tief * FH - 18.2, -D / 2 - 40, 435, 36, D + 80, this.soil);
    for (const [x, w] of [[-100.4, 200], [W + 100.4, 200]]) { box(x, -.03, -D / 2 - 1, w, .12, D + 2, this.stone); }
    // Schriftzug
    const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.font = '600 118px "Josefin Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff9a3d'; g.shadowBlur = 22; g.fillStyle = '#ffe3b0'; g.fillText(h.name, 512, 88, 990); g.shadowBlur = 0; g.fillStyle = '#fff3da'; g.fillText(h.name, 512, 88, 990);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true, color: new THREE.Color(1.3, 1.3, 1.3) })); s.position.set(W / 2, top + 1.95, -.4); this.root.add(s); for (const x of [-6, -2, 2, 6]) box(W / 2 + x, top + .9, -.7, .07, 1.2, .07, this.dark);
    this.top = top; this.people.forEach(p => { p.mod = null; }); this.clearPeople();
  }
  // Stil am Raum zeigen, ohne ihn zu kaufen
  async probe(m, key, t, L) { const n = m.pt = Symbol(), r = await stilRaum(key, m.kind, t, L); if (m.pt !== n || !this.mods.includes(m)) return; this.root.remove(m.mesh); m.mesh = roomMesh(r); m.mesh.position.set(m.x, m.y, 0); this.root.add(m.mesh); if (m.dk) { this.root.remove(m.dk); weg(m.dk); } if (m.dk = deko(r, m.kind, t, L)) { m.dk.position.set(m.x, m.y, 0); this.root.add(m.dk); } }
  bild(key, kind, t, L) { return vorschau(this.r, this.scene.environment, key, kind, t, L); }
  async surround(h) {
    const C = await loadCity(h.city); if (this.h !== h) return; this.env.clear(); const { x, z } = h.site, near = a => Math.hypot(a[0] / 10 - x, a[1] / 10 - z);
    const L = C.B.filter(([a]) => { const n = near(a); if (n > 520) return false; for (let i = 0; i < a.length; i += 2) { const u = a[i] / 10 - x + W / 2, v = a[i + 1] / 10 - z; if (u > -14 && u < W + 14 && v > -26) return false; if (v > -9) return false; } return true; }).map(([a, H], i) => [a, H, i]);
    const g = new THREE.Group(); g.add(buildings(L)); g.add(towers(C.tw.filter(([tx, tz, w]) => { const u = tx - x + W / 2, v = tz - z + w; return v < -9 && !(u > -14 - w && u < W + 14 + w && v > -26); }))); const gr = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).rotateX(-Math.PI / 2), flatMat(0x8f8a84)); gr.position.set(x, 0, z - 358 - D); g.add(gr); const f = a => near(a) < 600 && a.every((v, i) => i % 2 === 0 || v / 10 - z < -D - 1);
    g.add(roads(C.Rd, .02, f)); const wa = C.Wa.filter(r => r[0].every((v, i) => i % 2 === 0 || v / 10 - z < -10)); if (wa.length) g.add(flat(wa, .12, 0x3f6f86)); const gg = C.Gr.filter(a => near(a) < 600 && a.every((v, i) => i % 2 === 0 || v / 10 - z < -10)); if (gg.length) g.add(flat(gg.map(a => [a]), .1, 0x6f8f55));
    g.position.set(-x + W / 2, 0, -z); this.env.add(g);
  }
  clearPeople() { for (const p of this.people) { this.root.remove(p.P.root); p.P.dispose(); } this.people = []; for (const m of this.mods) m.used = {}; }

  // ---- Menschen ----
  spotsOf(m, kinds) { return m.spots.filter(s => kinds.includes(s.k) && !m.used[s.i]); }
  place(p, m, s, clip) {
    if (p.mod && p.spot) delete p.mod.used[p.spot.i]; const old = p.mod; p.mod = m; p.spot = s; p.want = clip; if (s) m.used[s.i] = p;
    const tgt = [m.x + s.x, s.z]; const amb = AMB[m.kind]?.[m.t] ?? 1;
    if (old === m) p.path = this.route(m, p.P.root.position, tgt);
    else { const go = () => { p.P.setAmb(amb); p.P.dress(p.role !== 'gast' ? null : m.kind === 'pool' && p.P.badbar() ? 'bade' : m.kind === 'pool' || m.kind === 'spa' ? 'mantel' : null, parseInt(String(p.id).slice(1)) || 0); const e = m.spots.find(q => (ENTRY[m.kind] || []).includes(q.k)), ex = e ? [m.x + e.x, e.z] : [m.x + (tgt[0] - m.x < m.w / 2 ? .35 : m.w - .35), -LANE[m.kind] - .4]; p.P.root.position.set(ex[0], m.y, ex[1]); p.P.root.visible = true; p.path = this.route(m, p.P.root.position, tgt); };
      if (!old || !p.P.root.visible) go(); else { const e = old.spots.find(q => (ENTRY[old.kind] || []).includes(q.k)); p.path = this.route(old, p.P.root.position, e ? [old.x + e.x, e.z] : [old.x + (p.P.root.position.x - old.x < old.w / 2 ? .3 : old.w - .3), -LANE[old.kind]]); p.then = go; } }
    p.sat = false;
  }
  route(m, from, to) { const l = -LANE[m.kind], P = []; if (Math.abs(from.x - to[0]) > 1.2) { if (Math.abs(from.z - l) > .4) P.push([from.x, l]); P.push([to[0], l]); } P.push(to); return P; }
  add(id, ch, sex, role) { const P = new Person(ch, sex); P.root.visible = false; this.root.add(P.root); const p = { id, P, role, path: null, wait: 0 }; this.people.push(p); return p; }
  drop(p) { if (p.mod && p.spot) delete p.mod.used[p.spot.i]; this.root.remove(p.P.root); p.P.dispose(); this.people = this.people.filter(q => q !== p); }
  plan(min) { // wer soll gerade wo sein
    const h = this.h, H = min / 60, M = k => this.mods.filter(m => m.kind === k && m.t), W0 = [];
    const say = (id, ch, sex, role, k, spots, clip, hold = 14) => W0.push({ id, ch, sex, role, k, spots, clip, hold });
    const n = {}; for (const s of h.staff) { if (s.off || s.train) continue; n[s.role] = (n[s.role] || 0) + 1; if (n[s.role] > 3) continue;
      if (s.role === 'croupier' || s.role === 'animation') { if (offen(h) && (H >= 20 || H < 4)) s.role === 'croupier' ? say(s.id, s.ch, s.sex, s.role, 'casino', ['croupier'], n[s.role] % 2 ? 'worktable' : 'idle', 1e9) : say(s.id, s.ch, s.sex, s.role, 'casino', n[s.role] === 1 ? ['barkeep'] : n[s.role] === 2 && casino(h).show ? ['buehne', 'stand'] : ['stand', 'buehne'], n[s.role] === 1 ? 'worktable' : n[s.role] === 2 ? 'talk' : 'laugh', n[s.role] === 1 ? 1e9 : 45); continue; }
      const on = H >= 6 && H < 24; if (!on && s.role !== 'empfang') continue; const i = n[s.role];
      if (s.role === 'empfang') { if (i < 3) say(s.id, s.ch, s.sex, s.role, 'lobby', ['desk'], i % 2 ? 'worktable' : 'idle', 1e9); }
      else if (s.role === 'kueche') { if (H < 23) say(s.id, s.ch, s.sex, s.role, 'kitchen', ['cook', 'pass'], 'worktable', 18); }
      else if (s.role === 'service') { if (h.areas.bar && i === 1 && H > 11) say(s.id, s.ch, s.sex, s.role, 'bar', ['barkeep'], 'worktable', 16); else if (h.areas.rest) say(s.id, s.ch, s.sex, s.role, 'rest', ['serve', 'pass'], 'docs', 9); }
      else if (s.role === 'massage' || s.role === 'sauna') { if (h.areas.spa && H > 9 && H < 23) say(s.id, s.ch, s.sex, s.role, 'spa', s.role === 'massage' ? ['massage', 'stand'] : ['stand', 'massage'], s.role === 'massage' ? 'worktable' : 'idle', 25); }
      else if (s.role === 'wellness') h.areas.spa ? say(s.id, s.ch, s.sex, s.role, 'spa', ['massage', 'stand'], 'worktable', 25) : say(s.id, s.ch, s.sex, s.role, 'pool', ['stand'], 'idle', 25);
      else if (s.role === 'fahrer') say(s.id, s.ch, s.sex, s.role, i % 2 ? 'garage' : 'lobby', ['car', 'stand'], 'idle', 30); else if (s.role === 'technik') say(s.id, s.ch, s.sex, s.role, H < 14 ? 'garage' : 'room', ['stand', 'dirt'], 'work', 20);
      else if (s.role === 'reinigung') { if (H > 8 && H < 18) say(s.id, s.ch, s.sex, s.role, 'room', ['dirt', 'bedL', 'bedR'], 'work', 8); else if (H < 21) say(s.id, s.ch, s.sex, s.role, 'lobby', ['stand'], 'work', 12); }
      else if (s.role === 'begleitung') { if (H > 17 || H < 2) say(s.id, s.ch, s.sex, s.role, H > 21 || H < 2 ? 'lounge' : 'bar', ['sit', 'bar', 'stand'], 'sit', 40); } }
    const b = h.bd; if (b?.offen && !b.zu && (H >= 18 || H < 3)) { const O = ['lobby', 'bar', 'lobby', 'spa'].filter(k => h.areas[k]); b.leute.slice(0, 6).forEach((p, i) => say(p.id, p.ch, p.sex, 'partner', O[i % O.length], ['sit', 'stand', 'bar', 'lounge'], ['talk', 'sit', 'laugh', 'drink'][i % 4], 32)); for (let i = 0; i < Math.min(7, b.last?.g || 2); i++) { const c = NACHT[(i * 5 + b.nacht) % NACHT.length]; say('n' + i, c, CHAR_SEX[c], 'gast', h.areas.bar && i % 3 ? 'bar' : 'lobby', ['stand', 'bar', 'sit', 'queue'], ['drink', 'talk', 'laugh', 'phone'][i % 4], 26); } if (b.tuer) say('sec', 'Business_Male_06', 'm', 'fahrer', 'lobby', ['queue', 'stand'], 'idle', 1e9); }
    if (h.manager && H > 7 && H < 20 && !h.manager.train) say(h.manager.id, h.manager.ch, h.manager.sex, 'manager', ['lobby', 'rest', 'bar'][Math.floor(H / 2) % 3], ['stand', 'queue', 'serve'], 'docs', 20);
    if (h.open && h.sh?.on && !h.sh.closed && (H > 17 || H < 1)) h.sh.partners.slice(0, 3).forEach((p, i) => say(p.id, p.ch, p.sex, 'partner', h.areas.bar && i ? 'bar' : 'lobby', ['stand', 'sit', 'bar', 'queue'], i % 2 ? 'phone' : 'talk', 35));
    const K = h.club; if (h.open && h.areas.club && K?.on && !K.zu && K.jetzt && K.jetzt !== 'zu' && (H > 21 || H < 4)) { const N = [3, 6, 8, 9][h.areas.club - 1]; for (let i = 0; i < N; i++) { const c = NACHT[(i * 3 + (K.nacht || 0)) % NACHT.length], sep = i % 4 === 3, q = K.jetzt === 'jazz' || K.jetzt === 'tabledance'; W0.push({ id: 'k' + i, ch: c, sex: CHAR_SEX[c], role: 'gast', k: 'club', r: sep, spots: sep ? ['sit', 'stand'] : q ? ['sit', 'bar', 'stand', 'tanz'] : i % 3 === 2 ? ['bar', 'stand', 'tanz'] : ['tanz', 'stand'], clip: sep ? 'sit' : q ? 'talk' : i % 3 === 2 ? 'drink' : ['dance', 'laugh', 'dance'][i % 3], hold: 30 }); } W0.push({ id: 'kb', ch: 'Business_Male_06', sex: 'm', role: 'gast', k: 'club', spots: ['barkeep'], clip: 'worktable', hold: 1e9 }); }
    if (offen(h) && (H >= 20.5 || H < 4)) { const q = casino(h), N = Math.min(8, 2 + Math.round((q.last?.g || 6) / 4)); for (let i = 0; i < N; i++) { const c = NACHT[(i * 7 + q.nacht) % NACHT.length]; say('z' + i, c, CHAR_SEX[c], 'gast', 'casino', i % 4 === 3 ? ['bar', 'stand'] : ['spiel', 'bar', 'stand'], ['talk', 'laugh', 'drink', 'drink'][i % 4], 45); } }
    let c = 0; for (const g of h.guests) { if (c >= 15) break; const q = (g.id * 37) % 100; let k = null, sp, cl = 'idle', hold = 30;
      if (H >= 7 && H < 10.5 && q < 70 && h.areas.rest) { k = 'rest'; sp = ['dine']; cl = 'dine'; hold = 60; } else if (H >= 10.5 && H < 18) { if (g.wish.pool && h.areas.pool && q < 60) { const L = BADE[g.sex]; c++; say('b' + g.id, g.id % 3 ? L[g.id % L.length] : g.ch, g.sex, 'gast', 'pool', g.id % 2 ? ['lounge', 'stand'] : ['stand', 'lounge'], ['idle', 'talk', 'laugh'][g.id % 3], hold); } else if (g.wish.spa && h.areas.spa) { k = 'spa'; sp = ['sauna', 'lounge', 'stand']; cl = 'sit'; hold = 60; } else if (q < 26) { k = 'lobby'; sp = ['sit', 'stand', 'queue']; cl = 'talk'; } else if (q < 50) { k = 'room'; sp = ['stand', 'sit']; cl = 'phone'; } }
      else if (H >= 18 && H < 21.5) { k = q < 55 && h.areas.rest ? 'rest' : h.areas.bar && q < 85 ? 'bar' : 'lobby'; sp = k === 'rest' ? ['dine'] : ['bar', 'sit', 'stand', 'queue']; cl = k === 'rest' ? 'dine' : 'talk'; hold = 60; } else if (H >= 21.5 || H < 1) { if (h.areas.bar && g.wish.bar) { k = 'bar'; sp = ['bar', 'stand', 'sit']; cl = ['drink', 'laugh', 'talk', 'dance'][q % 4]; hold = 25; } else if (H < 23.3 && H > 2) { k = 'room'; sp = ['stand', 'sit']; cl = 'idle'; } }
      if (k) { c++; say('g' + g.id, g.ch, g.sex, 'gast', k, sp, cl, hold); } }
    return W0;
  }
  sync(min) {
    const want = this.plan(min), by = Object.fromEntries(want.map(w => [w.id, w]));
    for (const p of [...this.people]) if (!by[p.id]) { if (p.leaving) continue; p.leaving = 1; if (p.mod && p.P.root.visible && !p.path) { const m = p.mod; p.P.play('walk'); p.path = this.route(m, p.P.root.position, [m.x + (p.P.root.position.x - m.x < m.w / 2 ? .3 : m.w - .3), -LANE[m.kind]]); p.then = () => this.drop(p); } else this.drop(p); }
    for (const w of want) {
      let p = this.people.find(q => q.id === w.id); if (p?.leaving) continue; if (!p) { if (this.people.length > 30) continue; p = this.add(w.id, w.ch, w.sex, w.role); }
      p.hold -= .5; if (p.mod && p.mod.kind === w.k && (p.hold > 0 || p.path)) continue; if (p.path) continue;
      const ms = this.mods.filter(m => m.kind === w.k && m.t); if (!ms.length) { continue; } const m = w.k === 'room' ? ms[Math.floor(Math.random() * ms.length)] : w.k === 'club' && w.r ? ms.find(m => m.w < 8) : ms[0]; let s = null; for (const k of w.spots) { const S = this.spotsOf(m, [k]); if (S.length) { s = S[Math.floor(Math.random() * S.length)]; break; } }
      p.hold = w.hold * (.7 + Math.random() * .6); if (s) this.place(p, m, s, w.clip); else if (p.mod && p.mod.kind !== w.k) this.drop(p);
    }
  }
  step(dt, min, speed) {
    this.time += dt; waterT.value = this.time; const d = daylight(min), f = this.fr = (this.fr || 0) + 1;
    this.sky.material.uniforms.a.value.copy(d.top); this.sky.material.uniforms.b.value.copy(d.mid); this.sky.material.uniforms.c.value.copy(d.low);
    if (f % 40 === 1) { paintSky('#' + d.top.getHexString(), '#' + d.mid.getHexString(), '#' + d.low.getHexString(), d.night > .5); this.stone.envMapIntensity = .62 - .36 * d.night; this.soil.envMapIntensity = .5 - .2 * d.night; this.lights(min); }
    this.syncT = (this.syncT || 0) + dt; if (this.syncT > .5 && this.mods.length && !this.frozen) { this.syncT = 0; this.sync(min); }
    const k = Math.min(2.4, 1 + speed * .25);
    for (const p of this.people) {
      if (!p.P.root.visible && !p.path) continue; const o = p.P.root.position;
      if (p.path?.length) { const [x, z] = p.path[0], dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz), v = 1.15 * k * dt; p.P.play('walk'); p.P.speedK = k; const a = Math.atan2(dx, dz), da = ((a - p.P.root.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.P.root.rotation.y += da * Math.min(1, dt * 10); o.y = p.mod ? this.baseY(p) : o.y;
        if (l <= v) { o.x = x; o.z = z; p.path.shift(); if (!p.path.length) { p.path = null; if (p.then) { const t = p.then; p.then = null; t(); } else this.arrive(p); } } else { o.x += dx / l * v; o.z += dz / l * v; } }
      p.P.update(dt);
    }
    const v = this.view, e = 1 - Math.exp(-dt * 6); v.x += (v.tx - v.x) * e; v.y += (v.ty - v.y) * e; v.d += (v.td - v.d) * e; const wide = Math.min(1, v.d / 60), yaw = (v.x - W / 2) / W * .5 * wide; this.cam.position.set(v.x + Math.sin(yaw) * v.d * .55, v.y + v.d * .075 + .3, v.d); this.cam.lookAt(v.x, v.y, -2.2);
  }
  baseY(p) { return p.then ? p.P.root.position.y : p.mod.y; }
  arrive(p) { const s = p.spot; p.P.speedK = 1; const fw = SITF[p.mod.kind + s.k] || 0; if (fw) { o2(p, s, fw); } p.P.root.rotation.y = s.r * Math.PI / 180; p.P.root.position.y = p.mod.y + (s.y || 0); const sit = { sit: 'sit', dine: 'dine', bar: 'sit', lounge: 'sit', sauna: 'sit', spiel: 'sit' }[s.k]; p.P.play(sit || (p.want === 'sit' || p.want === 'dine' ? 'idle' : p.want) || 'idle'); p.P.shadow.visible = !s.y; }
  // Verdeckte Zweisamkeit: abends steht ein Servierwagen im Zimmer, nachts ist zugezogen, morgens sieht man nur die Handtücher
  nacht(H) {
    const h = this.h, id = (h.nl?.tag || 0) + (H < 14 ? 0 : 1), art = !h.open ? '' : H >= 22 || H < 5 ? 'zu' : H >= 19.5 ? 'wagen' : H >= 6.5 && H < 11.5 ? 'morgen' : '', p = Math.min(.5, .08 + h.guests.filter(g => ['paar', 'party', 'vip'].includes(g.seg)).length / 30);
    for (const m of this.mods) { if (m.kind !== 'room' || !m.t) continue; const r = Math.abs(Math.sin(Number(m.no) * 12.9898 + id * 4.137) * 43758.5) % 1, a = h.guests.length > 2 && r < p ? art : '', w = a === 'zu' && m === this.focus ? 'wagen' : a; if (m.kn === w) continue; if (m.kg) this.root.remove(m.kg); m.kn = w; m.kg = null; if (w) { m.kg = kulisse(w, Number(m.no) + id); m.kg.position.set(m.x, m.y, 0); this.root.add(m.kg); } }
  }
  lights(min) { const H = min / 60, h = this.h; if (!h) return; this.nacht(H); for (const m of this.mods) { if (!m.t) { setDark(m.mesh, H < 6.5 || H > 20); continue; } let d = false; if (m.kind === 'room') { const i = Number(m.no) % 7, occ = h.guests.length / 20; if (H < 6.2 || H > 23) d = !(H > 23 && i === 3); else if (H > 18.5) d = i / 7 > .25 + occ; } else if (m.kind === 'rest' || m.kind === 'kitchen' || m.kind === 'spa' || m.kind === 'pool') d = H < 5.8 || H > 23.4; else if (m.kind === 'bar') d = H > 2 && H < 9; else if (m.kind === 'lounge') d = H > 4 && H < 15; else if (m.kind === 'spiel') d = H > 4 && H < 19; else if (m.kind === 'casino') d = !(offen(h) && (H > 19.5 || H < 5)); else if (m.kind === 'club') d = !(h.club?.on && !h.club.zu && h.club.jetzt !== 'zu' && (H > 20 || H < 5)); if (m.kn === 'zu') d = true; if (m === this.focus) d = false; setDark(m.mesh, d); dekoDunkel(m.dk, d); } }
  fit(w, hgt, pad = [0, 0]) { this.cam.aspect = w / hgt; this.cam.updateProjectionMatrix(); this.asp = w / hgt; this.pad = pad; }
  home() { this.focus = null; const v = this.view, H0 = this.top || 14, H = this.h?.areas.club || this.h?.areas.casino ? H0 + FH : H0; const th = Math.tan(13 * Math.PI / 180) * 2; v.tx = W / 2; v.ty = H / 2 - 1.3 - (H - H0); v.td = Math.max((W + 2.5) / (th * this.asp), (H + 9) / th); this.maxD = v.td * 1.25; if (this.asp < .8) { v.td *= .8; } this.lights(this.min || 720); }
  // blatt: ein offenes Bedienfeld verdeckt unten (Handy) oder rechts (Tablet) einen Teil des Bildes, der Raum rückt ins freie Feld
  look(m, k = 1, blatt = 0) { this.focus = m; this.blatt = blatt; const v = this.view, th = Math.tan(13 * Math.PI / 180) * 2, hoch = this.asp < .8; if (blatt) { const fw = hoch ? 1 : 1 - 412 / innerWidth, fh = hoch ? .26 : .8; v.td = Math.max(Math.min(m.w, hoch ? 7.5 : 99) * .97 / (th * this.asp * fw), 3.5 / (th * fh)) + 1; v.tx = m.x + m.w / 2 + (hoch ? 0 : v.td * th * this.asp * (1 - fw) / 2); v.ty = m.y + 1.6 - (hoch ? v.td * th * .285 : 0); } else { v.tx = m.x + m.w / 2; v.ty = m.y + 1.55 - (this.lift || 0); v.td = Math.max(m.w * .95 / (th * this.asp), 3.7 / th) * k + 1; if (hoch) v.td = Math.min(v.td, 22); } setDark(m.mesh, false); dekoDunkel(m.dk, false); }
  pan(dx, dy, hgt) { const v = this.view, s = v.d * Math.tan(13 * Math.PI / 180) * 2 / hgt; v.tx = v.x = Math.max(-2, Math.min(W + 2, v.tx - dx * s)); v.ty = v.y = Math.max(this.h?.areas.club || this.h?.areas.casino ? -5.5 : -2, Math.min((this.top || 14) + 2, v.ty + dy * s)); this.focus = null; }
  zoom(f) { const v = this.view; v.td = Math.max(7, Math.min(this.maxD || 120, v.td * f)); }
  hit(nx, ny) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(nx, ny), this.cam); for (const z of [0, -3, -6.9]) { const t = (z - r.ray.origin.z) / r.ray.direction.z, x = r.ray.origin.x + r.ray.direction.x * t, y = r.ray.origin.y + r.ray.direction.y * t, m = this.mods.find(m => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + FH); if (m) return m; } return null; }
  project(x, y, z, w, h) { const p = new THREE.Vector3(x, y, z).project(this.cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h, p.z < 1]; }
  render() { this.r.render(this.scene, this.cam); }
}
const SITF = { clubsit: .2, clubbar: .15, casinobar: .15, casinospiel: .2, lobbysit: .22, loungesit: .22, barsit: .15, roomsit: .1, spalounge: -.1 }, o2 = (p, s, f) => { const a = s.r * Math.PI / 180; p.P.root.position.x += Math.sin(a) * f; p.P.root.position.z += Math.cos(a) * f; };
const BX = new THREE.BoxGeometry(1, 1, 1);
