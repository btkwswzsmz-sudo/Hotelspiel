// Einrichtungsstile: zehn je Sternestufe, für jeden Bereich. Die Räume werden beim Laden umgefärbt, neu tapeziert und dekoriert, es kommen keine Dateien dazu.
import * as THREE from 'three';
import { loadRoom, roomMesh, roomMat, glowMat } from './assets.js';
import { STILE, LICHT, WAND, BODEN, STOFF } from './stildaten.js';
const U = 2000, hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sat = c => Math.max(...c) - Math.min(...c), lum = c => (c[0] * 3 + c[1] * 5.5 + c[2]) / 9.5;
export const stilOf = (kind, t, L) => { const A = STILE[kind] || STILE[t] || STILE[1], s = A[L?.s || 0] || A[0]; if (!L) return s; const o = { ...s }; if (L.w !== undefined) o.wand = WAND[L.w][1]; if (L.b !== undefined) o.boden = BODEN[L.b][1]; if (L.f !== undefined) { o.a = STOFF[L.f][1]; o.b = STOFF[L.f][2]; } if (L.l !== undefined) o.licht = LICHT[L.l][1]; if (L.d === 0) o.deko = []; return o; };
const gleich = L => !L || !(L.s || L.w !== undefined || L.b !== undefined || L.f !== undefined || L.l !== undefined);

// Dreiecke einmal je Raum nach Boden, Wand und Rest sortieren
function zonen(r) {
  if (r.zonen) return r.zonen; const P = r.g.attributes.position, I = r.g.index.array, out = [], W = r.h.W * U, idx = [];
  r.h.groups.forEach(([m, s, c]) => { const Z = { boden: [], wand: [], rest: [] };
    for (let i = s; i < s + c; i += 3) { const a = I[i], b = I[i + 1], d = I[i + 2], x = [P.getX(a), P.getX(b), P.getX(d)], y = [P.getY(a), P.getY(b), P.getY(d)], z = [P.getZ(a), P.getZ(b), P.getZ(d)], sp = v => Math.max(...v) - Math.min(...v), sx = sp(x), sy = sp(y), sz = sp(z);
      let k = 'rest'; if (sy < 30 && Math.max(...y) < 60 && sx > 1.2 * U && sz > .5 * U) k = 'boden'; else if (sy > 1.1 * U && (sz < 60 && Math.min(...z) < -6.2 * U && sx > .5 * U || sx < 60 && sz > .8 * U && (Math.min(...x) < .3 * U || Math.max(...x) > W - .3 * U))) k = 'wand'; Z[k].push(a, b, d); }
    for (const k in Z) if (Z[k].length) { out.push({ m, k, s: idx.length, c: Z[k].length }); for (const v of Z[k]) idx.push(v); } });
  return r.zonen = { G: out, idx: new THREE.BufferAttribute(r.h.big ? new Uint32Array(idx) : new Uint16Array(idx), 1) };
}
const TEP = /^tx_teppich/, HOLZ = /^tx_(oak|walnut|laminat|panel)$/, STEIN = /^tx_(marmor|nero|travertin|schiefer)$/;
const bau = {};
export async function stilRaum(key, kind, t, L) {
  const r = await loadRoom(key); if (!STILE[kind] && gleich(L)) return r; const st = stilOf(kind, t, L), sig = key + JSON.stringify([st.wand, st.boden, st.a, st.b, st.holz, st.metall, st.stein, st.licht]); if (bau[sig]) return bau[sig];
  const Z = zonen(r), g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'uv1']) g.setAttribute(k, r.g.attributes[k]); g.boundingSphere = r.g.boundingSphere; g.setIndex(Z.idx);
  const C0 = r.g.attributes.color.array, C = new Uint8Array(C0), A = hex(st.a), B = hex(st.b), M = hex(st.metall || '#e7e8eb'), Li = hex(st.licht || '#ffe7c4'), done = new Uint8Array(C.length / 4), names = [];
  const rang = {}; for (const { m, s, c } of Z.G) if (m === 'tx_samt' || m === 'tx_stoff' || m === 'paint' || m === 'lack') for (let i = s; i < s + c; i += 3) { const v = Z.idx.array[i] * 4, q = [C0[v], C0[v + 1], C0[v + 2]]; if (sat(q) > 14) { const k = m + q; rang[k] = (rang[k] || 0) + 1; } }
  const ord = {}; for (const m of ['tx_samt', 'tx_stoff', 'paint', 'lack']) Object.keys(rang).filter(k => k.startsWith(m)).sort((x, y) => rang[y] - rang[x]).forEach((k, i) => ord[k] = i);
  const mal = (c, w) => [c[0] * w[0] / 255, c[1] * w[1] / 255, c[2] * w[2] / 255];
  Z.G.forEach(({ m, k, s, c }, gi) => {
    let n = m, f = null; const tx = m.startsWith('tx_');
    if (k === 'boden' && tx && kind !== 'garage' && kind !== 'pool') { n = 'tx_' + st.boden[0]; const q = hex(st.boden[1]); f = () => q; }
    else if (k === 'wand' && (tx || m === 'paint')) { const q = hex(st.wand[1]); if (tx) n = 'tx_' + st.wand[0]; f = () => q; }
    else if (TEP.test(m)) { n = 'tx_stoff'; f = () => A.map(x => x * .8); }
    else if (/^tx_tapete|^tx_putz/.test(m)) { n = 'tx_' + st.wand[0]; const q = hex(st.wand[1]); f = () => q; }
    else if (HOLZ.test(m) && st.holz) { n = 'tx_' + st.holz[0]; const q = hex(st.holz[1]); f = o => mal(q, o); }
    else if (STEIN.test(m) && st.stein) { n = 'tx_' + st.stein[0]; const q = hex(st.stein[1]); f = o => mal(q, o); }
    else if (/^tx_mosaik/.test(m) && st.fliese) { n = 'tx_' + st.fliese[0]; const q = hex(st.fliese[1]); f = () => q; }
    else if (m === 'tx_samt') f = o => { const i = ord[m + o]; return i === undefined ? o : i % 2 ? B : A; };
    else if (m === 'tx_stoff') f = o => { const i = ord[m + o]; return i === undefined ? o : i % 2 ? A : B; };
    else if (m === 'metal') f = o => lum(o) < 120 ? o : M;
    else if (m === 'glow') f = o => o[0] - o[1] > 120 || o[1] - o[0] > 40 ? o : Li;
    else if (m === 'paint') f = o => { const i = ord[m + o]; return i === undefined || sat(o) < 26 ? o : [A, B, M][i % 3].map((x, j) => x * .8 + o[j] * .2); };
    else if (m === 'lack') f = o => { const i = ord[m + o]; return i === undefined ? o : A; };
    names[gi] = n; if (f) for (let i = s; i < s + c; i++) { const v = Z.idx.array[i]; if (done[v]) continue; done[v] = 1; const q = f([C0[v * 4], C0[v * 4 + 1], C0[v * 4 + 2]]); C[v * 4] = q[0]; C[v * 4 + 1] = q[1]; C[v * 4 + 2] = q[2]; }
    g.addGroup(s, c, gi);
  });
  g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); const cache = {}, mk = f => names.map(n => cache[n + f] ??= roomMat(r, n, f));
  const x = { ...r, g, h: { ...r.h, groups: names.map((n, i) => [n, Z.G[i].s, Z.G[i].c]) }, on: mk(r.f), dark: null, mk, zonen: null, basis: r }; const K = Object.keys(bau); if (K.length > 90) { bau[K[0]].g.dispose(); delete bau[K[0]]; } return bau[sig] = x;
}

// ---------- Dekoration ----------
const dm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .36, side: THREE.DoubleSide }), dd = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .08, side: THREE.DoubleSide });
export function frei(r, x0, x1, y0, y1, z0, z1) {
  const q = r.basis || r; if (!q.bb) { const Z = zonen(q), P = q.g.attributes.position, I = Z.idx.array, B = []; for (const { k, s, c } of Z.G) if (k === 'rest') for (let i = s; i < s + c; i += 3) { const v = [I[i], I[i + 1], I[i + 2]], f = g => v.map(a => P[g](a) / U), x = f('getX'), y = f('getY'), z = f('getZ'); if (Math.max(...x) - Math.min(...x) > 5 || Math.min(...y) > 3.1) continue; B.push(Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y), Math.min(...z), Math.max(...z)); } q.bb = new Float32Array(B); }
  const B = q.bb; for (let i = 0; i < B.length; i += 6) if (B[i] < x1 && B[i + 1] > x0 && B[i + 2] < y1 && B[i + 3] > y0 && B[i + 4] < z1 && B[i + 5] > z0) return false; return true;
}
class Bau { constructor(f = 1) { this.a = []; this.l = []; this.f = f; }
  add(g, c, p, r, s, glow) { g = g.index ? g.toNonIndexed() : g; if (s) g.scale(...s); if (r) { g.rotateX(r[0]); g.rotateY(r[1]); g.rotateZ(r[2]); } g.translate(...p); const n = g.attributes.position.count, C = new Float32Array(n * 3), k = new THREE.Color(c); if (!glow) k.multiplyScalar(this.f); for (let i = 0; i < n; i++) k.toArray(C, i * 3); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); (glow ? this.l : this.a).push(g); return this; }
  box(c, x, y, z, w, h, d, glow, r) { return this.add(new THREE.BoxGeometry(w, h, d), c, [x, y, z], r, null, glow); } cyl(c, x, y, z, r1, r2, h, glow, r) { return this.add(new THREE.CylinderGeometry(r1, r2, h, 16), c, [x, y, z], r, null, glow); } ball(c, x, y, z, r, glow, s) { return this.add(new THREE.SphereGeometry(r, 16, 10), c, [x, y, z], null, s, glow); }
  mesh(L, mat) { if (!L.length) return null; let n = 0; L.forEach(g => n += g.attributes.position.count); const G = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const A = new Float32Array(n * 3); let o = 0; L.forEach(g => { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; g.attributes[k]; }); G.setAttribute(k, new THREE.BufferAttribute(A, 3)); } L.forEach(g => g.dispose()); return new THREE.Mesh(G, mat); }
}
const D = {
  // Teppich in der Laufzone, drei Muster
  teppich(b, r, s, W, n) { const w = Math.min(W * .62, 4.6), x = W / 2, z = -1.55; b.box(s.a, x, .012, z, w, .02, 1.7); b.box(s.b, x, .02, z, w - .22, .016, 1.48); b.box(s.a, x, .026, z, w - .34, .016, 1.36); if (n % 3 === 0) for (let i = 0; i < 5; i++) b.box(s.b, x - w / 2 + (i + .5) * w / 5, .034, z, .34, .014, .34, 0, [0, Math.PI / 4, 0]); else if (n % 3 === 1) for (let i = 1; i < 9; i++) b.box(i % 2 ? s.b : s.metall, x - w / 2 + i * w / 9, .034, z, .1, .014, 1.3); else b.cyl(s.b, x, .034, z, .5, .5, .014).cyl(s.a, x, .042, z, .34, .34, .014); },
  // Bilder über Augenhöhe, wo die Wand frei ist
  bilder(b, r, s, W, n) { let k = 0; for (let x = .6; x < W - .5 && k < 4;) { const h = [.72, .5, .62, .8][(k + n) % 4], w = [.52, .74, .5, .58][(k + n) % 4]; if (!frei(r, x - w / 2 - .08, x + w / 2 + .08, 1.62, 2.75, -6.95, -6.3)) { x += .2; continue; }
    const c = k % 2 ? [s.b, s.a] : [s.a, s.b], y = 2.2, z = -6.8; b.box(s.metall, x, y, -6.85, w + .07, h + .07, .05).box((k + n) % 3 ? '#efe6d6' : c[1], x, y, -6.82, w, h, .03); const m = (k * 2 + n) % 5;
    if (m === 0) b.ball(c[0], x, y + h * .1, z, w * .24, 0, [1, 1, .1]).box(c[1], x, y - h * .27, z, w * .86, h * .2, .02); else if (m === 1) for (let i = 0; i < 5; i++) b.box(c[i % 2], x - w * .36 + i * w * .18, y - h * .4 + h * (.2 + (i * 7 % 5) * .07), z, w * .13, h * (.35 + (i * 7 % 5) * .1), .02); else if (m === 2) b.box(c[0], x - w * .12, y, z, w * .3, h * .62, .02, 0, [0, 0, .6]).box(c[1], x + w * .14, y, z + .01, w * .3, h * .5, .02, 0, [0, 0, -.5]); else if (m === 3) for (let i = 0; i < 3; i++) b.add(new THREE.ConeGeometry(w * .2, h * (.4 + i * .1), 3), c[i % 2], [x + (i - 1) * w * .24, y - h * .12, z + i * .005], null, [1, 1, .1]); else b.add(new THREE.TorusGeometry(w * .24, w * .06, 6, 28), c[0], [x, y, z], null, [1, 1, .3]).ball(c[1], x, y, z, w * .1, 0, [1, 1, .1]);
    k++; x += w + .75; } },
  // Pendelleuchten an der Decke
  pendel(b, r, s, W, n) { const N = Math.max(2, Math.round(W / 2.4)); for (let i = 0; i < N; i++) { const x = W * (i + .5) / N, y = 2.55 - (i % 2) * .16, z = -2.5; b.cyl('#2a2320', x, (y + 3.3) / 2, z, .008, .008, 3.3 - y); n % 3 === 0 ? b.cyl(s.metall, x, y, z, .05, .24, .2) : n % 3 === 1 ? b.ball(s.a, x, y, z, .17) : b.cyl(s.b, x, y, z, .17, .17, .26); b.ball(s.licht, x, y - .13, z, .075, 1); } },
  lampions(b, r, s, W) { for (let i = 0; i < Math.round(W * 1.1); i++) { const x = .5 + i * .9; if (x > W - .4) break; const y = 2.82 - Math.sin(i * 1.7) * .14; b.ball(i % 2 ? s.a : s.b, x, y, -1.5 - (i % 3) * .8, .19, i % 3 === 0, [1, .85, 1]); } },
  kette(b, r, s, W) { for (const z of [-1.1, -3.2]) for (let i = 0; i < W * 4; i++) { const x = .15 + i * .25; if (x > W - .1) break; const y = 3.02 - .3 * Math.abs(Math.sin(x * 1.15)); b.ball(i % 4 === 0 ? s.b : s.licht, x, y, z, .035, 1); } },
  balken(b, r, s, W) { const c = s.holz?.[1] || '#6b4a32'; for (let i = 0; i < W / 1.5; i++) b.box(c, .5 + i * 1.5, 3.16, -3.6, .2, .22, 6.6); b.box(c, W / 2, 3.02, -.7, W - .3, .16, .16); },
  neon(b, r, s, W, n) { const c = s.neon || s.a, x = W / 2, y = 2.6, z = -6.75; if (n % 3 === 0) b.add(new THREE.TorusGeometry(.34, .025, 8, 40), c, [x, y, z], null, null, 1).box(s.b, x, y, z, 1.5, .035, .03, 1); else if (n % 3 === 1) for (let i = 0; i < 4; i++) b.box(i % 2 ? c : s.b, x, y - .3 + i * .18, z, 1.7 - i * .35, .035, .03, 1); else { b.box(c, x - .5, y, z, .04, .7, .03, 1, [0, 0, .5]).box(c, x - .18, y, z, .04, .7, .03, 1, [0, 0, -.5]).box(s.b, x + .55, y, z, .8, .04, .03, 1).box(s.b, x + .55, y + .2, z, .55, .04, .03, 1); } },
  stehlampe(b, r, s, W, n) { for (const x of [.42, W - .42]) for (const z of [-1.1, -2.9, -4.4]) if (frei(r, x - .24, x + .24, .1, 2, z - .24, z + .24)) { b.cyl(s.metall, x, .02, z, .17, .19, .04).cyl(s.metall, x, .8, z, .018, .018, 1.55).cyl(n % 2 ? s.a : '#fff1d8', x, 1.66, z, .15, .24, .32, n % 2 ? 0 : 1); break; } },
  pflanze(b, r, s, W, n) { let k = 0; for (const x of [.5, W - .5, W * .33, W * .66]) for (const z of [-.75, -2.6, -6.3]) { if (k > 1 || !frei(r, x - .3, x + .3, .1, 1.7, z - .3, z + .3)) continue; k++; b.cyl(n % 2 ? s.a : s.metall, x, .21, z, .21, .15, .42); for (let i = 0; i < 15; i++) { const a = i * 2.4, h = .7 + (i % 5) * .16; b.add(new THREE.ConeGeometry(.075, .75, 4), i % 3 ? '#3f7a45' : '#5c9a55', [x + Math.cos(a) * .17, h, z + Math.sin(a) * .17], [Math.sin(a) * .55, 0, -Math.cos(a) * .55], [1, 1, .3]); } break; } },
  vorhang(b, r, s, W) { for (const [x0, d] of [[.08, 1], [W - .08, -1]]) for (let i = 0; i < 6; i++) b.cyl(i % 2 ? s.a : s.b, x0 + d * i * .085, 1.6, -.32, .055, .062 + i * .004, 3.1); b.box(s.a, W / 2, 3.12, -.3, W - .1, .3, .1); b.box(s.metall, W / 2, 2.96, -.25, W - .1, .035, .05); },
  disko(b, r, s, W) { b.cyl('#888', W / 2, 3, -2.4, .01, .01, .5); b.add(new THREE.IcosahedronGeometry(.27, 2), '#e8ecf4', [W / 2, 2.6, -2.4]); for (let i = 0; i < 16; i++) { const a = i * 2.4; b.ball(i % 2 ? s.a : s.b, W / 2 + Math.cos(a) * (1 + i * .13), 3.14, -2.4 + Math.sin(a) * (.8 + i * .08), .05, 1, [1, .2, 1]); } },
  leiste(b, r, s, W) { b.box(s.metall, W / 2, 1.05, -6.86, W - .1, .05, .05).box(s.metall, W / 2, 2.98, -6.86, W - .1, .06, .06); b.box(s.licht, W / 2, 3.08, -6.8, W - .3, .03, .05, 1); },
  paravent(b, r, s, W) { for (const x of [W - .85, .85]) for (const z of [-3.2, -4.6, -2.2]) if (frei(r, x - .6, x + .6, .1, 1.9, z - .25, z + .25)) { for (let i = 0; i < 3; i++) { const q = x - .4 + i * .4; b.box(i % 2 ? s.a : s.b, q, .95, z, .4, 1.7, .03, 0, [0, i % 2 ? .5 : -.5, 0]); b.box(s.metall, q, 1.83, z, .4, .04, .05, 0, [0, i % 2 ? .5 : -.5, 0]); } return; } },
  spiegel(b, r, s, W) { for (let x = .7; x < W - .5; x += .55) if (frei(r, x - .5, x + .5, 1.2, 2.8, -6.95, -6.3)) { b.add(new THREE.TorusGeometry(.42, .045, 8, 40), s.metall, [x, 2.05, -6.8]); b.cyl('#cfdbe4', x, 2.05, -6.82, .41, .41, .03, 0, [Math.PI / 2, 0, 0]); return; } },
  // Spielzimmer: stilvoll angedeutet
  schrank(b, r, s, W) { const x = W - .62, z = -1.35; b.box('#241419', x, 1.05, z, .85, 2.1, .5).box(s.a, x - .2, 1.1, z + .255, .36, 1.75, .02).box(s.a, x + .2, 1.1, z + .255, .36, 1.75, .02).box(s.metall, x, 2.13, z, .95, .06, .58).ball(s.metall, x - .05, 1.1, z + .29, .03).ball(s.metall, x + .05, 1.1, z + .29, .03).box(s.metall, x, .98, z + .29, .12, .11, .05).add(new THREE.TorusGeometry(.04, .012, 6, 16), s.metall, [x, 1.05, z + .29]); },
  baldachin(b, r, s, W) { for (let i = 0; i < 9; i++) b.box(i % 2 ? s.a : s.b, W * (i + .5) / 9, 3 - Math.abs(i - 4) * .05, -4.2, W / 9, .03, 4.6, 0, [0, 0, (i - 4) * .05]); b.ball(s.metall, W / 2, 2.95, -4.2, .12); },
  kerzen(b, r, s, W) { for (let i = 0; i < 12; i++) { const x = .3 + i * (W - .6) / 11, h = .1 + (i % 3) * .07; if (!frei(r, x - .1, x + .1, .05, .5, -.75, -.45)) continue; b.cyl('#f3e6d0', x, h / 2, -.6, .04, .04, h).ball('#ffb45e', x, h + .045, -.6, .024, 1, [.8, 1.7, .8]); } },
  masken(b, r, s, W) { for (let i = 0; i < 4; i++) { const x = .9 + i * (W - 1.8) / 3; if (!frei(r, x - .25, x + .25, 2.1, 2.7, -6.95, -6.35)) continue; b.ball(i % 2 ? s.a : s.metall, x - .1, 2.4, -6.8, .14, 0, [1, .62, .3]).ball(i % 2 ? s.a : s.metall, x + .1, 2.4, -6.8, .14, 0, [1, .62, .3]).ball('#140a0e', x - .1, 2.4, -6.75, .05, 0, [1, .6, .3]).ball('#140a0e', x + .1, 2.4, -6.75, .05, 0, [1, .6, .3]); for (let j = 0; j < 3; j++) b.add(new THREE.ConeGeometry(.04, .36, 5), s.b, [x + (j - 1) * .09, 2.66, -6.8], [0, 0, (1 - j) * .35], [1, 1, .3]); } },
  // Club
  tanzboden(b, r, s, W, n) { const c = [s.neon || s.a, s.b, '#efe8ff', s.a], x0 = W / 2 - 2.55; b.box('#0d0a10', W / 2, .02, -1.62, 5.3, .04, 2.3); for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) { const k = (i * 3 + j * 5 + n) % 7; b.box(k < 4 ? c[k] : k === 4 ? '#3a2a44' : '#1a1420', x0 + .26 + i * .51, .045, -.78 - j * .55, .47, .02, .5, k < 4); } },
  strahler(b, r, s, W) { b.cyl('#24212a', W / 2, 3.12, -1.6, .03, .03, W - 1, 0, [0, 0, Math.PI / 2]); const c = [s.neon || s.a, s.b, s.licht]; for (let i = 0; i < 7; i++) { const x = .9 + i * (W - 1.8) / 6, k = (i % 3 - 1) * .4; b.cyl('#1a181f', x, 2.96, -1.6, .07, .1, .22, 0, [.3, 0, k]).ball(c[i % 3], x + k * .1, 2.84, -1.55, .07, 1); } },
  boxen(b, r, s, W) { for (const x of [.42, W - .42]) for (const z of [-.75, -2.4, -4]) if (frei(r, x - .3, x + .3, .1, 1.6, z - .28, z + .28)) { b.box('#16141a', x, .75, z, .56, 1.5, .5); for (const [y, q] of [[.36, .2], [.86, .2], [1.27, .1]]) b.cyl('#34313b', x, y, z + .255, q, q, .03, 0, [Math.PI / 2, 0, 0]).cyl(s.metall, x, y, z + .262, q * .35, q * .35, .03, 0, [Math.PI / 2, 0, 0]); break; } },
  ampel(b, r, s, W) { b.box('#1a1216', W / 2, 2.74, -.24, .62, .2, .08).ball('#ff3b46', W / 2 - .15, 2.74, -.19, .06, 1).ball('#25603a', W / 2 + .15, 2.74, -.19, .06); for (const x of [.1, W - .1]) for (let i = 0; i < 5; i++) b.cyl(i % 2 ? s.a : s.b, x + (x < 1 ? 1 : -1) * i * .1, 1.55, -.34, .06, .07, 3); },
};
export function deko(r, kind, t, L) {
  if (!STILE[kind] && gleich(L) || kind === 'garage') return null; const s = stilOf(kind, t, L), b = new Bau({ bar: .6, lounge: .5, spiel: .5, club: .5, casino: .5, spa: .6, rest: .8 }[kind] || .85), W = r.h.W, n = (L?.s || 0) + t, off = { kitchen: ['teppich', 'vorhang', 'stehlampe', 'disko', 'paravent', 'lampions', 'bilder'], pool: ['teppich', 'stehlampe', 'paravent', 'spiegel'], spa: ['disko'] }[kind] || [], z = { ...s, metall: s.metall || '#cfd2d6', licht: s.licht || '#ffe7c4' };
  for (const d of kind === 'spiel' ? [...(s.deko || []), 'schrank'] : kind === 'club' ? (W > 8 ? ['tanzboden', 'strahler', 'boxen', ...(s.deko || []).filter(x => x !== 'teppich')] : [...(s.deko || []).filter(x => x !== 'disko'), 'ampel']) : s.deko || []) if (!off.includes(d) && D[d]) D[d](b, r, z, W, n);
  const g = new THREE.Group(), a = b.mesh(b.a, dm), l = b.mesh(b.l, glowMat); if (a) g.add(a); if (l) g.add(l); g.userData = { a, l }; return a || l ? g : null;
}
// ---------- Nacht im Zimmer: Servierwagen mit Andeutungen, zugezogener Vorhang mit Schild ----------
const kul = {}; const schild = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#7a1630'; x.beginPath(); x.roundRect(4, 4, 248, 376, 34); x.fill(); x.strokeStyle = '#e8c070'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#e8c070'; x.beginPath(); x.arc(128, 76, 40, 0, 7); x.fill(); x.fillStyle = '#7a1630'; x.beginPath(); x.arc(144, 66, 34, 0, 7); x.fill(); x.fillStyle = '#fff0d8'; x.textAlign = 'center'; x.font = '600 50px "Josefin Sans", sans-serif'; ['Bitte', 'nicht', 'stören'].forEach((s, i) => x.fillText(s, 128, 190 + i * 62)); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: m, transparent: true }); };
export function kulisse(art, n) { // art: 'zu' Vorhang, 'wagen' Abend, 'morgen' danach. Geometrien werden geteilt.
  const k = art + n % 4; if (!kul[k]) { const b = new Bau(art === 'zu' ? .42 : .62), F = [['#8c1c34', '#a62a44'], ['#2a4a68', '#36597a'], ['#6a3a78', '#7c4a8c'], ['#8a5a2c', '#a06c38']][n % 4];
    if (art === 'zu') { for (let i = 0; i < 34; i++) b.cyl(F[i % 2], .24 + i * .185, 1.62, -.36 + (i % 2) * .05, .1, .12, 3.02); b.box('#d8a84c', 3.3, 3.13, -.26, 6.4, .05, .06).box('#ffb868', 3.3, .035, -.42, 6, .03, .02, 1).box('#ffc890', 3.3, 3.2, -.42, 6, .02, .02, 1); }
    else { const x = 4.45, z = -3.75; b.box('#f6f2ea', x, .4, z, .8, .72, .5).box('#c8a050', x, .78, z, .86, .03, .56).box('#f6f2ea', x, .795, z, .7, .01, .42); b.cyl('#c8ccd2', x - .22, .9, z, .1, .08, .2).cyl('#2f5a3a', x - .2, 1.04, z, .035, .04, .26, 0, [.2, 0, -.3]).cyl('#d8b050', x - .155, 1.17, z + .03, .018, .02, .06, 0, [.2, 0, -.3]);
      for (const d of [.02, .13]) b.cyl('#f0e0b0', x + d, .97, z + .1, .03, .022, .11).cyl('#e8eef2', x + d, .87, z + .1, .005, .005, .1).cyl('#e8eef2', x + d, .81, z + .1, .032, .032, .008); 
      ['#d8465c', '#4878c8', '#e0b040'].forEach((c, i) => b.box(c, x + .22 + i * .055, .808 + i * .004, z + .16 - i * .02, .055, .006, .055, 0, [0, i * .5, 0])); b.box('#2f6fd0', x + .02, .82, z - .12, .12, .035, .07).box('#f4f8ff', x + .02, .839, z - .12, .08, .004, .025);
      b.box('#3a1024', x + .28, .84, z - .1, .2, .09, .14).box('#d8a84c', x + .28, .845, z - .028, .03, .03, .01).box('#4a1830', x + .28, .892, z - .1, .21, .02, .15);
      if (n % 2) b.cyl('#c83a50', x - .02, .9, z - .02, .012, .012, .2).ball('#c82a44', x - .02, 1.01, z - .02, .035); else b.box('#1a1418', x - .05, .06, z + .5, .26, .12, .18).box('#d8a84c', x - .05, .125, z + .5, .27, .012, .03);
      if (art === 'morgen') { for (const [a, c, d, w] of [[3.1, .05, -3.7, .5], [3.45, .07, -3.45, .4], [1.5, .05, -3.2, .5]]) for (let i = 0; i < 4; i++) b.ball(i % 2 ? '#f8f6f0' : '#e6e2da', a + Math.cos(i * 2.1) * .13, c, d + Math.sin(i * 2.1) * .1, w * .36, 0, [1, .28, .8]); for (let i = 0; i < 7; i++) b.ball('#fbf8f2', 1.6 + i * .27, .74 + (i % 2) * .03, -4.95 + Math.sin(i * 1.9) * .16, .2, 0, [1, .32, .9]); b.box('#7a2a44', 2.6, .03, -2.9, .07, .02, .24, 0, [0, .6, 0]).box('#7a2a44', 2.75, .03, -2.7, .07, .02, .24, 0, [0, -.4, 0]).box('#f2c0c8', 2.1, .8, -4.72, .5, .03, .3, 0, [0, .3, 0]); } }
    kul[k] = [b.mesh(b.a, dm), b.mesh(b.l, glowMat)]; }
  const g = new THREE.Group(); for (const q of kul[k]) if (q) g.add(new THREE.Mesh(q.geometry, q.material)); if (art === 'zu') { const s = new THREE.Mesh(kul.sg ??= new THREE.PlaneGeometry(.62, .93), kul.sm ??= schild()); s.position.set(3.3, 1.72, -.1); g.add(s); } return g;
}
export const dekoDunkel = (g, d) => { if (!g || g.userData.d === d) return; g.userData.d = d; if (g.userData.a) g.userData.a.material = d ? dd : dm; if (g.userData.l) g.userData.l.visible = !d; };
export const weg = g => g?.traverse(o => o.geometry?.dispose());

// Kleine Vorschaubilder, mit demselben Renderer gezeichnet
const bild = {};
export async function vorschau(ren, env, key, kind, t, L, w = 264, h = 150) {
  const k = key + kind + JSON.stringify(L); if (bild[k]) return bild[k]; const r = await stilRaum(key, kind, t, L); await Promise.all(r.on.map(m => m.map?.image ? 0 : m.map && new Promise(ok => { let n = 0; const f = () => m.map.image?.complete || ++n > 40 ? ok() : setTimeout(f, 50); f(); })));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, w / h, .5, 60), W = r.h.W, th = Math.tan(13 * Math.PI / 180) * 2, d = Math.max(3.1 / th, Math.min(W, 8) * .92 / (th * w / h)); sc.environment = env; sc.background = new THREE.Color(0x1a0d12); const m = roomMesh(r), x = deko(r, kind, t, L); sc.add(m); if (x) sc.add(x);
  cam.position.set(W / 2, 1.9, d); cam.lookAt(W / 2, 1.55, -2.2); const p = ren.getPixelRatio(), S = ren.getSize(new THREE.Vector2()); ren.setScissorTest(true); ren.setViewport(0, 0, w / p * 1, h / p * 1); ren.setScissor(0, 0, w / p, h / p); ren.render(sc, cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const E = ren.domElement; c.getContext('2d').drawImage(E, 0, E.height - h, w, h, 0, 0, w, h); ren.setScissorTest(false); ren.setViewport(0, 0, S.x, S.y); weg(x); return bild[k] = c.toDataURL('image/webp', .82);
}
