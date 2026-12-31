// Spieltische in 3D: Roulettekessel, Karten, Jetons. Eine eigene kleine Szene vor dem Casinoraum, gezeichnet mit demselben Renderer wie das Hotel.
import * as THREE from 'three';
import { roomMesh, tex } from './assets.js';
import { stilRaum } from './stil.js';
import { Person } from './people.js';
import { KESSEL, ROT, WERT, wert, farbe } from './casino.js';
import { spielton } from './klang.js';
const PI2 = Math.PI * 2, TY = .8; // Tischhöhe
export const glatt = t => t * t * (3 - 2 * t), aus = t => 1 - (1 - t) ** 3, ein = t => t * t;
const lerp = (a, b, t) => a + (b - a) * t;
const FILZ = ['', '#14573b', '#7a1526', '#0f2f7a', '#1b1c22'], HOLZ = ['', 0x6b3a1e, 0x54280f, 0x3c1a10, 0x17100f];
const leinwand = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t; };

// ---------- Karten ----------
const CW = 156, CH = 218;
function symbol(g, f, x, y, s) { // Farbzeichen als Pfad, damit kein Gerät Bildzeichen daraus macht
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = f === 1 || f === 2 ? '#c3152f' : '#15131c'; g.beginPath();
  if (f === 1) { g.moveTo(0, .95); g.bezierCurveTo(-.35, .55, -1, .15, -1, -.38); g.bezierCurveTo(-1, -.98, -.22, -1.05, 0, -.45); g.bezierCurveTo(.22, -1.05, 1, -.98, 1, -.38); g.bezierCurveTo(1, .15, .35, .55, 0, .95); }
  else if (f === 2) { g.moveTo(0, -1); g.quadraticCurveTo(.3, -.4, .74, 0); g.quadraticCurveTo(.3, .4, 0, 1); g.quadraticCurveTo(-.3, .4, -.74, 0); g.quadraticCurveTo(-.3, -.4, 0, -1); }
  else { if (!f) { g.moveTo(0, -1); g.bezierCurveTo(.3, -.55, .98, -.15, .98, .32); g.bezierCurveTo(.98, .82, .3, .84, .08, .42); g.lineTo(-.08, .42); g.bezierCurveTo(-.3, .84, -.98, .82, -.98, .32); g.bezierCurveTo(-.98, -.15, -.3, -.55, 0, -1); } else { for (const [a, b] of [[0, -.5], [-.5, .2], [.5, .2]]) { g.moveTo(a + .46, b); g.arc(a, b, .46, 0, PI2); } g.rect(-.2, -.2, .4, .45); } g.moveTo(0, .1); g.quadraticCurveTo(.05, .8, .36, .98); g.lineTo(-.36, .98); g.quadraticCurveTo(-.05, .8, 0, .1); }
  g.fill(); g.restore();
}
let atlas, ruecken; const kgeo = [];
function kartenbild() {
  atlas ??= leinwand(CW * 13, CH * 4, g => { for (let k = 0; k < 52; k++) { const w = wert(k), f = farbe(k), x = w * CW, y = f * CH, rot = f === 1 || f === 2; g.save(); g.translate(x, y); const b = g.createLinearGradient(0, 0, CW, CH); b.addColorStop(0, '#fffdf8'); b.addColorStop(1, '#f4ede0'); g.fillStyle = b; g.fillRect(0, 0, CW, CH); g.fillStyle = rot ? '#c3152f' : '#15131c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (w > 8 && w < 12) { g.strokeStyle = '#c79b45'; g.lineWidth = 3; g.strokeRect(58, 62, 82, 140); const q = g.createLinearGradient(58, 62, 140, 202); q.addColorStop(0, rot ? '#f7dcd4' : '#dcdff0'); q.addColorStop(1, rot ? '#eebcb0' : '#b9c0de'); g.fillStyle = q; g.fillRect(60, 64, 78, 136); g.fillStyle = rot ? '#a80f28' : '#1d2350'; g.font = 'italic 700 104px Georgia, serif'; g.fillText(WERT[w], 99, 146); g.fillStyle = '#c79b45'; if (w === 9) { g.fillRect(74, 80, 50, 6); g.beginPath(); g.arc(99, 78, 8, 0, PI2); g.fill(); } else { g.beginPath(); const h = w === 11 ? 20 : 13; g.moveTo(72, 96); g.lineTo(72, 96 - h); g.lineTo(85, 90); g.lineTo(99, 92 - h - 3); g.lineTo(113, 90); g.lineTo(126, 96 - h); g.lineTo(126, 96); g.fill(); } }
    else symbol(g, f, 98, 140, w === 12 ? 50 : 40);
    g.fillStyle = rot ? '#c3152f' : '#15131c'; g.font = `700 ${w === 8 ? 60 : 72}px Figtree, sans-serif`; if (w === 8) { g.save(); g.scale(.82, 1); g.fillText('10', 46, 42); g.restore(); } else g.fillText(WERT[w], 34, 42); symbol(g, f, 32, 98, 19); g.restore(); } });
  ruecken ??= leinwand(CW * 2, CH * 2, (g, w, h) => { g.fillStyle = '#f8f1e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#6d1024'; g.fillRect(18, 18, w - 36, h - 36); g.strokeStyle = '#e2b565'; g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60); g.save(); g.beginPath(); g.rect(32, 32, w - 64, h - 64); g.clip(); g.lineWidth = 2; g.globalAlpha = .75; for (let i = -h; i < w + h; i += 26) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); } g.restore(); g.fillStyle = '#6d1024'; g.beginPath(); g.arc(w / 2, h / 2, 62, 0, PI2); g.fill(); g.strokeStyle = '#e2b565'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#e2b565'; g.font = 'italic 700 82px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', w / 2 - 3, h / 2 + 4); });
}
const KB = .15, KH = .21;
function flaeche(k) { // Kartenfläche mit runden Ecken; k < 0 ist die Rückseite
  const i = k < 0 ? 52 : k; if (kgeo[i]) return kgeo[i]; const s = new THREE.Shape(), r = .011, a = KB / 2, b = KH / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const g = new THREE.ShapeGeometry(s, 4), P = g.attributes.position, U = g.attributes.uv; for (let j = 0; j < P.count; j++) { const u = P.getX(j) / KB + .5, v = P.getY(j) / KH + .5; if (k < 0) U.setXY(j, u, v); else U.setXY(j, (wert(k) + .004 + u * .992) / 13, 1 - (farbe(k) + 1 - v) / 4); } g.rotateX(-Math.PI / 2); if (k < 0) g.rotateZ(Math.PI); return kgeo[i] = g;
}
let mv, mr;
export class Karte extends THREE.Group {
  constructor(k, offen) { super(); kartenbild(); mv ??= new THREE.MeshStandardMaterial({ map: atlas, roughness: .42, envMapIntensity: .35 }); mr ??= new THREE.MeshStandardMaterial({ map: ruecken, roughness: .45, envMapIntensity: .35 }); this.k = k; const v = new THREE.Mesh(flaeche(k), mv), r = new THREE.Mesh(flaeche(-1), mr); v.position.y = .0006; r.position.y = -.0006; v.castShadow = r.castShadow = v.receiveShadow = r.receiveShadow = true; this.add(v, r); this.rotation.order = 'YXZ'; this.rotation.z = offen ? 0 : Math.PI; }
}

// ---------- Jetons ----------
export const JETON = [[1, '#e9e4da', '#5b4b52'], [5, '#b71f33', '#fff'], [10, '#1f4e9c', '#fff'], [25, '#1d7a4c', '#fff'], [50, '#d9772b', '#fff'], [100, '#1b1a20', '#e2b565'], [500, '#6b2f94', '#fff'], [1000, '#d9b04a', '#3a0d1b'], [5000, '#8c1d3a', '#ffd98a'], [25000, '#0f5d63', '#ffe9b8']];
const JR = .03, JH = .0078; let jgeo; const jmat = {};
function jeton(v) {
  jgeo ??= new THREE.CylinderGeometry(JR, JR, JH, 28); const [w, c, t] = JETON.find(j => j[0] === v);
  jmat[v] ??= (() => { const seite = leinwand(256, 16, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = t; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 9, 0, 14, H); }), oben = leinwand(160, 160, g => { g.fillStyle = c; g.beginPath(); g.arc(80, 80, 80, 0, PI2); g.fill(); g.fillStyle = t; for (let i = 0; i < 8; i++) { g.save(); g.translate(80, 80); g.rotate(i * Math.PI / 4); g.fillRect(-13, -80, 26, 20); g.restore(); } g.strokeStyle = t; g.lineWidth = 3; g.beginPath(); g.arc(80, 80, 55, 0, PI2); g.stroke(); g.fillStyle = t; g.font = `800 ${w > 999 ? 46 : w > 99 ? 48 : 58}px Figtree, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w >= 1000 ? w / 1000 + 'k' : w, 80, 84); }); const M = m => new THREE.MeshStandardMaterial({ map: m, roughness: .38, envMapIntensity: .6 }); return [M(seite), M(oben), M(oben)]; })();
  const m = new THREE.Mesh(jgeo, jmat[v]); m.castShadow = m.receiveShadow = true; return m;
}
export function zerleg(b) { const L = []; b = Math.max(0, Math.round(b)); for (let i = JETON.length - 1; i >= 0; i--) while (b >= JETON[i][0] && L.length < 14) { L.push(JETON[i][0]); b -= JETON[i][0]; } return L; }
// Ein Stapel zu einem Betrag, ab acht Stück zwei Türme
export function stapel(b) { const g = new THREE.Group(), L = zerleg(b); L.forEach((v, i) => { const m = jeton(v), t = L.length > 8 ? i % 2 : 0, h = L.length > 8 ? i >> 1 : i; m.position.set((L.length > 8 ? (t - .5) * JR * 2.1 : 0) + Math.sin(i * 5.3 + b) * .0016, JH * (h + .5), Math.cos(i * 3.7 + b) * .0016); m.rotation.y = i * 1.7 + b; g.add(m); }); g.betrag = b; return g; }

// ---------- Möbel ----------
const holzMat = t => new THREE.MeshPhysicalMaterial({ color: HOLZ[t], roughness: .32, clearcoat: .8, clearcoatRoughness: .14, envMapIntensity: .55 }), gold = () => new THREE.MeshStandardMaterial({ color: 0xe0ae55, metalness: 1, roughness: .22, envMapIntensity: 1.2 }), leder = t => new THREE.MeshPhysicalMaterial({ color: [0, 0x3a1410, 0x2a0d12, 0x1a1210, 0x0f0d0f][t], roughness: .42, clearcoat: .35, clearcoatRoughness: .4, envMapIntensity: .6 });
const rausch = (g, w, h, a = 9) => { const d = g.getImageData(0, 0, w, h), D = d.data; for (let i = 0; i < D.length; i += 4) { const n = (Math.random() - .5) * a; D[i] += n; D[i + 1] += n; D[i + 2] += n; } g.putImageData(d, 0, 0); };
function platte(umriss, t, px, male) { // Filz nach Umriss, Polsterrand, Zarge
  const G = new THREE.Group(), P = umriss.getPoints(24), xs = P.map(p => p.x), ys = P.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  const bild = leinwand(Math.round(w * px), Math.round(h * px), (g, W, H) => { g.fillStyle = FILZ[t]; g.fillRect(0, 0, W, H); const v = g.createRadialGradient(W / 2, H * .45, W * .1, W / 2, H / 2, Math.hypot(W, H) * .6); v.addColorStop(0, 'rgba(255,240,210,.13)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.save(); g.scale(px, px); g.translate(-x0, y1); male(g); g.restore(); rausch(g, W, H); });
  const f = new THREE.ShapeGeometry(umriss, 24), Q = f.attributes.position, U = f.attributes.uv; for (let i = 0; i < Q.count; i++) U.setXY(i, (Q.getX(i) - x0) / w, (Q.getY(i) - y0) / h); f.rotateX(-Math.PI / 2); const filz = new THREE.Mesh(f, new THREE.MeshStandardMaterial({ map: bild, roughness: .96, envMapIntensity: .22, color: 0xa6a6a6 })); filz.position.y = TY; filz.receiveShadow = true;
  const k = new THREE.CatmullRomCurve3(P.slice(0, -1).filter((p, i, A) => !i || p.distanceTo(A[i - 1]) > .004).map(p => new THREE.Vector3(p.x, 0, -p.y)), true, 'centripetal'), rand = new THREE.Mesh(new THREE.TubeGeometry(k, 220, .052, 14, true), leder(t)); rand.position.y = TY + .012; rand.scale.y = 1; rand.castShadow = rand.receiveShadow = true; const zier = new THREE.Mesh(new THREE.TubeGeometry(k, 220, .009, 6, true), gold()); zier.position.y = TY + .006; zier.scale.set(.955, 1, .965);
  const z = new THREE.Mesh(new THREE.ExtrudeGeometry(umriss, { depth: .13, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2), holzMat(t)); z.position.y = TY - .16; const fuss = new THREE.Mesh(new THREE.CylinderGeometry(.22, .34, TY - .16, 24), holzMat(t)); fuss.position.set((x0 + x1) / 2, (TY - .16) / 2, -(y0 + y1) / 2); G.add(filz, rand, z, fuss); return G;
}
const rund = (x0, x1, z0, z1, r) => { const s = new THREE.Shape(), a = -z1, b = -z0; s.moveTo(x0 + r, a); s.lineTo(x1 - r, a); s.absarc(x1 - r, a + r, r, -Math.PI / 2, 0); s.lineTo(x1, b - r); s.absarc(x1 - r, b - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, b); s.absarc(x0 + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, a + r); s.absarc(x0 + r, a + r, r, Math.PI, Math.PI * 1.5); return s; };
const GOLD = '#ecc77c', bogen = (g, text, cx, cy, r, mitte, gross, farbe = GOLD) => { g.fillStyle = farbe; g.font = `700 ${gross}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = [...text].map(c => g.measureText(c).width + gross * .1), s = w.reduce((a, b) => a + b, 0); let a = mitte + s / r / 2; [...text].forEach((c, i) => { a -= w[i] / r / 2; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillText(c, 0, 0); g.restore(); a -= w[i] / r / 2; }); };

// ---------- Roulette: Felder für Druck, Treffer und Jetons ----------
export const FELD = (() => { const L = [{ f: 'n0', x0: -.415, x1: .095, z0: -.34, z1: -.21, t: '0' }], z = r => -.21 + r * .115; for (let i = 0; i < 36; i++) { const r = Math.floor(i / 3), c = i % 3; L.push({ f: 'n' + (i + 1), x0: -.415 + c * .17, x1: -.245 + c * .17, z0: z(r), z1: z(r + 1), t: String(i + 1) }); }
  for (let c = 0; c < 3; c++) L.push({ f: 'k' + (c + 1), x0: -.415 + c * .17, x1: -.245 + c * .17, z0: z(12), z1: z(12) + .1, t: '2 : 1', k: 1 }); for (let d = 0; d < 3; d++) L.push({ f: 'd' + (d + 1), x0: .095, x1: .245, z0: z(d * 4), z1: z(d * 4 + 4), t: `${d + 1}. Dutzend`, v: 1 }); [['tief', '1 bis 18'], ['gerade', 'Gerade'], ['rot', 'Rot'], ['schwarz', 'Schwarz'], ['ungerade', 'Ungerade'], ['hoch', '19 bis 36']].forEach(([f, t], i) => L.push({ f, x0: .245, x1: .415, z0: z(i * 2), z1: z(i * 2 + 2), t, v: 1 })); return L; })();
const maleRoulette = g => { for (const q of FELD) { const w = q.x1 - q.x0, h = q.z1 - q.z0, mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2, n = q.f[0] === 'n' ? +q.f.slice(1) : -1; if (n > 0 || q.f === 'rot' || q.f === 'schwarz') { g.fillStyle = q.f === 'rot' || ROT.has(n) ? '#b01a2c' : '#131116'; g.beginPath(); n > 0 ? g.ellipse(mx, mz, w * .4, h * .42, 0, 0, PI2) : g.roundRect(q.x0 + .012, q.z0 + .012, w - .024, h - .024, .02); g.fill(); } if (n === 0) { g.fillStyle = '#1d7a4c'; g.beginPath(); g.roundRect(q.x0 + .008, q.z0 + .008, w - .016, h - .016, [.05, .05, 0, 0]); g.fill(); }
    g.strokeStyle = '#f3e6cf'; g.lineWidth = .0045; g.strokeRect(q.x0, q.z0, w, h); g.save(); g.translate(mx, mz); if (q.v) g.rotate(-Math.PI / 2); g.fillStyle = '#fff8ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = 100; g.scale(1 / s, 1 / s); g.font = `700 ${n >= 0 ? 7.6 : q.k ? 3.6 : 4.3}px Georgia, serif`; g.fillText(q.t, 0, .4); g.restore(); } };
const RW = .47, W1 = PI2 / 37;
function kessel(t) {
  const G = new THREE.Group(), au = gold(), L = (P, m, n = 96) => { const x = new THREE.Mesh(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), m); x.receiveShadow = true; return x; }; const holz = holzMat(t); holz.side = THREE.DoubleSide;
  G.add(L([[RW, -.03], [RW + .004, .07], [RW - .008, .088], [RW - .03, .09], [.428, .084], [.42, .07], [.405, .064], [.36, .046], [.312, .03]], holz)); for (const [r, y, d] of [[RW - .012, .089, .004], [.42, .072, .0025], [.311, .031, .003]]) { const q = new THREE.Mesh(new THREE.TorusGeometry(r, d, 8, 96).rotateX(Math.PI / 2), au); q.position.y = y; G.add(q); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, q = new THREE.Mesh(new THREE.OctahedronGeometry(.012), au); q.position.set(Math.sin(a) * .365, .053, Math.cos(a) * .365); q.scale.set(i % 2 ? .5 : 1.7, .5, i % 2 ? 1.7 : .5); q.rotation.y = a; q.castShadow = true; G.add(q); }
  const R = new THREE.Group(), zahl = leinwand(37 * 84, 168, (g, w, h) => { KESSEL.forEach((n, i) => { g.fillStyle = n ? ROT.has(n) ? '#b3182c' : '#111014' : '#167345'; g.fillRect(i * 84, 0, 84, h); g.strokeStyle = '#e8c27a'; g.lineWidth = 4; g.strokeRect(i * 84, -4, 84, h + 8); g.save(); g.translate(i * 84 + 42, h / 2); g.rotate(Math.PI); g.fillStyle = '#fff'; g.font = '700 74px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(.86, 1.25); g.fillText(n, 0, 4); g.restore(); }); }), fach = leinwand(37 * 16, 8, g => KESSEL.forEach((n, i) => { g.fillStyle = n ? ROT.has(n) ? '#8e1322' : '#0b0a0d' : '#0f5a35'; g.fillRect(i * 16, 0, 16, 8); }));
  const ms = m => new THREE.MeshStandardMaterial({ map: m, roughness: .35, side: THREE.DoubleSide, envMapIntensity: .5 }); R.add(L([[.309, .03], [.245, .019]], ms(zahl), 148), L([[.245, .019], [.243, .006], [.19, .004]], ms(fach), 148)); for (let i = 0; i < 37; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.0026, .015, .056), au); f.position.set(Math.sin(i * W1) * .216, .011, Math.cos(i * W1) * .216); f.rotation.y = i * W1; R.add(f); }
  const kegel = holzMat(t); kegel.side = THREE.DoubleSide; R.add(L([[.19, .016], [.17, .03], [.1, .048], [.05, .058]], kegel), L([[.052, .058], [.05, .066], [.022, .075], [.016, .105], [.026, .118], [.016, .132], [0, .138]], au, 32)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, s = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .1, 8).rotateZ(Math.PI / 2).translate(.06, 0, 0), au), k = new THREE.Mesh(new THREE.SphereGeometry(.011, 14, 10).translate(.113, 0, 0), au); s.position.y = k.position.y = .095; s.rotation.y = k.rotation.y = a; R.add(s, k); } G.add(R);
  const B = new THREE.Mesh(new THREE.SphereGeometry(.0135, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .12, clearcoat: 1, envMapIntensity: .9 })); B.castShadow = true; G.add(B); G.R = R; G.B = B; return G;
}
// Höhe der Kesselschräge am Radius r
const hoehe = r => r > .405 ? .07 : r > .309 ? lerp(.03, .064, (r - .309) / .096) : r > .245 ? lerp(.019, .03, (r - .245) / .064) : .006;

export class Tischszene {
  constructor(art, tier, m) { Object.assign(this, { art, tier, m, T: [], leute: [], marken: [], fx: 1, zeit: 0, frei: [0, 0] }); }
  async baue(ren, umgebung) {
    const s = this.scene = new THREE.Scene(), t = this.tier; s.background = new THREE.Color(0x0c0507); s.environment = umgebung; s.environmentIntensity = .6; this.cam = new THREE.PerspectiveCamera(34, 1, .1, 60); this.blick = { x: 0, z: 0, d: 3, n: 60, b: 1, h: 1 };
    const r = await stilRaum(this.m.key, 'casino', t, this.m.look), raum = roomMesh(r); raum.position.set(-r.h.W / 2, 0, -1.5); s.add(raum); const boden = new THREE.Mesh(new THREE.PlaneGeometry(16, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex(`assets/tex/${t < 3 ? 'samt' : 'nero'}.webp`), color: [0, 0x5b1a20, 0x5a1420, 0x50444a, 0x6a5a58][t], roughness: t < 3 ? .95 : .25, envMapIntensity: .3 })); boden.position.set(0, -.002, 2.5); s.add(boden);
    const l = new THREE.SpotLight(0xffe2b4, 28, 7, .72, .55, 1.6); l.position.set(.25, TY + 2.5, .55); l.target.position.set(0, TY, -.1); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.camera.near = .8; l.shadow.camera.far = 4; l.shadow.bias = -.0006; l.shadow.normalBias = .004; l.shadow.radius = 5; s.add(l, l.target); const w = new THREE.PointLight(0xff5a4a, 2.2, 5, 1.8); w.position.set(-1.8, 1.9, -1); s.add(w);
    if (this.art === 'roulette') { s.add(platte(rund(-.58, .58, -1.5, 1.24, .3), t, 860, maleRoulette)); this.rad = kessel(t); this.rad.position.set(0, TY, -.92); this.rad.scale.setScalar(1.06); s.add(this.rad); this.rad.B.visible = false; this.sicht('feld', 1); }
    else if (this.art === 'black') { const U = new THREE.Shape(); U.moveTo(-1.02, .62); U.lineTo(1.02, .62); U.bezierCurveTo(1.08, .1, .72, -.62, 0, -.62); U.bezierCurveTo(-.72, -.62, -1.08, .1, -1.02, .62); s.add(platte(U, t, 820, g => { g.save(); g.scale(.01, .01); bogen(g, 'BLACK JACK ZAHLT 3 ZU 2', 0, -150, 142, Math.PI / 2, 5.4); bogen(g, 'Die Bank zieht bis 16 und steht bei 17', 0, -150, 150, Math.PI / 2, 3.1, '#f3e6cf'); g.restore(); g.strokeStyle = GOLD; g.lineWidth = .005; g.beginPath(); g.ellipse(0, .45, .062, .062, 0, 0, PI2); g.stroke(); for (const x of [-1, 1]) { g.beginPath(); g.arc(x * .4, .22, .045, 0, PI2); g.stroke(); } })); this.sicht('alle', 1); const sch = new THREE.Mesh(new THREE.BoxGeometry(.2, .1, .26), holzMat(4)); sch.position.set(.66, TY + .05, -.42); sch.rotation.y = -.5; sch.castShadow = true; s.add(sch); }
    else { const U = new THREE.Shape(); U.absellipse(0, 0, 1.06, .72, 0, PI2); s.add(platte(U, t, 780, g => { g.strokeStyle = GOLD; g.lineWidth = .005; g.beginPath(); g.ellipse(0, 0, .86, .53, 0, 0, PI2); g.stroke(); g.globalAlpha = .5; g.strokeStyle = '#f3e6cf'; g.lineWidth = .003; for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect((i - 2) * .163 - .078, -.175, .156, .216, .012); g.stroke(); } g.globalAlpha = .8; g.save(); g.scale(.01, .01); bogen(g, 'TEXAS HOLD’EM', 0, -92, 106, Math.PI / 2, 5); g.restore(); })); this.sicht('alle', 1); }
    this.sl = l; return this;
  }
  person(p, x, z, r, sitzt, clip) { const P = new Person(p.ch, p.sex); P.root.position.set(x, 0, z); P.root.rotation.y = r; P.setAmb(.72); P.play(clip || (sitzt ? 'dine' : 'idle')); P.ruhe = clip || (sitzt ? 'dine' : 'idle'); P.p = p; this.scene.add(P.root); this.leute.push(P); if (sitzt) { const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0x5d1020, roughness: .8 }), l = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .16, 6, 16), st), k = new THREE.Mesh(new THREE.CylinderGeometry(.23, .21, .1, 24), st); l.scale.z = .3; l.position.set(0, .78, -.3); k.position.y = .42; g.add(l, k); g.position.set(x, 0, z); g.rotation.y = r; this.scene.add(g); } return P; }
  geste(p, clip, d = 2.4) { const P = this.leute.find(q => q.p === p); if (!P || P.ruhe === 'dine' && !['talk', 'laugh'].includes(clip)) return; if (P.ruhe === 'dine') return; P.play(clip); clearTimeout(P.tm); P.tm = setTimeout(() => !this.aus && P.play(P.ruhe), d * 1000); }
  // ---- Bewegung ----
  tw(d, f, e = glatt) { if (this.aus) { return Promise.resolve(); } return new Promise(r => this.T.push({ t: 0, d: Math.max(.001, d), f, e, r })); }
  warte(d) { return this.tw(d, () => {}); }
  sicht(k, sofort) { const V = { feld: { x: 0, z: .47, b: 1.0, h: 1.62, n: 62 }, rad: { x: 0, z: -.9, b: 1.02, h: 1.0, n: 58 }, nah: { x: 0, z: -.92, b: .74, h: .74, n: 66 }, alle: this.art === 'poker' ? { x: 0, z: .0, b: 1.24, h: 1.3, n: 47, a: .72 } : { x: 0, z: 0, b: 1.02, h: 1.22, n: 49, a: .72 } }[k]; this.ziel = V; V.a ??= 0; if (sofort) Object.assign(this.blick, V); }
  fit(w, h) { this.w = w; this.hh = h; this.cam.aspect = w / h; }
  kamera(dt) {
    const B = this.blick, Z = this.ziel, e = 1 - Math.exp(-dt * 3.2 * Math.min(3, this.fx)); for (const k of ['x', 'z', 'b', 'h', 'n', 'a']) B[k] += (Z[k] - B[k]) * e; const [o, u] = this.frei, fh = Math.max(120, this.hh - o - u), th = Math.tan(17 * Math.PI / 180) * 2, n = B.n * Math.PI / 180, tief = B.h * Math.sin(n), d = Math.max(B.b / (th * this.w / this.hh), tief / (th * fh / this.hh)) + B.h * .5 * Math.cos(n);
    this.cam.position.set(B.x, TY + Math.sin(n) * d, B.z + Math.cos(n) * d); this.cam.lookAt(B.x, TY, B.z); const luft = Math.max(0, fh - tief / (th * d) * this.hh), y = this.hh / 2 - (o + fh / 2) - luft / 2 * B.a; this.off = (this.off ?? y) + (y - (this.off ?? y)) * (dt ? 1 - Math.exp(-dt * 8) : 1); this.cam.setViewOffset(this.w, this.hh, 0, this.off, this.w, this.hh);
  }
  step(dt) {
    dt = Math.min(dt, .05); this.zeit += dt; const f = dt * this.fx; if (this.rad && !this.dreht) this.rad.R.rotation.y -= dt * .35; if (this.lauf) this.lauf(f);
    for (const q of [...this.T]) { q.t += f; const k = Math.min(1, q.t / q.d); q.f(q.e(k), k); if (k >= 1) { this.T.splice(this.T.indexOf(q), 1); q.r(); } } for (const p of this.leute) p.update(dt); this.kamera(dt);
    const v = new THREE.Vector3(); for (const m of this.marken) { v.copy(m.p.isVector3 ? m.p : m.p.position); v.y += m.y || 0; v.project(this.cam); m.el.style.transform = `translate(${((v.x + 1) / 2 * this.w).toFixed(1)}px,${((1 - v.y) / 2 * this.hh).toFixed(1)}px) translate(-50%,-50%)`; }
  }
  render(ren) { const a = ren.shadowMap.enabled; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.render(this.scene, this.cam); ren.shadowMap.enabled = a; }
  marke(html, p, c = '', y = 0) { const el = document.createElement('div'); el.className = 'tm ' + c; el.innerHTML = html; this.box.append(el); const m = { el, p, y }; this.marken.push(m); return m; }
  weg(m) { if (!m) return; m.el.remove(); this.marken = this.marken.filter(x => x !== m); }
  treffer(x, y) { const r = new THREE.Raycaster(), v = new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.hh * 2); r.setFromCamera(v, this.cam); const t = (TY - r.ray.origin.y) / r.ray.direction.y; return t > 0 ? [r.ray.origin.x + r.ray.direction.x * t, r.ray.origin.z + r.ray.direction.z * t] : null; }
  halt() { this.aus = true; spielton('stopp'); for (const q of this.T) q.r(); this.T = []; this.kf?.(); }
  ende() { this.halt(); this.leute.forEach(p => { clearTimeout(p.tm); p.dispose(); }); this.marken.forEach(m => m.el.remove()); this.marken = []; this.scene.traverse(o => { if (o.isMesh && !o.userData.room && ![jgeo, ...kgeo].includes(o.geometry)) { const g = o.geometry; if (!g.boundingBox || !o.isSkinnedMesh) g.dispose(); } }); this.sl.shadow.map?.dispose(); }
  // ---- Jetons ----
  leg(b, x, z, von) { const s = stapel(b); s.position.set(x, TY + .001, z); this.scene.add(s); if (von) { const [a, c] = von; s.position.set(a, TY + .06, c); this.tw(.34, (k, l) => { s.position.set(lerp(a, x, k), TY + .001 + Math.sin(l * Math.PI) * .12, lerp(c, z, k)); }).then(() => spielton('chip')); } return s; }
  async schieb(s, x, z, d = .5, weg) { const a = s.position.clone(); spielton('chip', .7); await this.tw(d, k => s.position.set(lerp(a.x, x, k), a.y, lerp(a.z, z, k))); if (weg) this.scene.remove(s); }
  // ---- Karten ----
  // o: x, z Ziel, offen, g Größe, r Drehung, n Lage im Fächer; kommt aus dem Schlitten bzw. vom Croupier
  async karte(k, o) {
    const c = new Karte(k, false), von = this.art === 'black' ? [.58, -.36] : [0, -.52], g = o.g || 1, y = TY + .003 + (o.n || 0) * .0022; c.scale.setScalar(g); this.scene.add(c); spielton('karte'); const r = o.r || 0;
    await this.tw(.34, (k2, l) => { c.position.set(lerp(von[0], o.x, k2), y + Math.sin(l * Math.PI) * .07, lerp(von[1], o.z, k2)); c.rotation.y = lerp(1.6, r, k2); }, aus); if (o.offen) await this.dreh(c); return c;
  }
  async dreh(c) { if (!c.rotation.z) return; spielton('flip'); const y = c.position.y; await this.tw(.3, (k, l) => { c.rotation.z = Math.PI * (1 - k); c.position.y = y + Math.sin(l * Math.PI) * KB * .55; }); c.rotation.z = 0; }
  async leg2(c, x, z, d = .25, g) { const a = c.position.clone(), s = c.scale.x; await this.tw(d, k => { c.position.set(lerp(a.x, x, k), a.y, lerp(a.z, z, k)); if (g) c.scale.setScalar(lerp(s, g, k)); }); }
  async ab(L, x, z) { L = L.filter(c => c.parent); if (!L.length) return; spielton('karte', .7); const A = L.map(c => c.position.clone()); await this.tw(.4, (k, l) => L.forEach((c, i) => { c.position.set(lerp(A[i].x, x, k), A[i].y + .02 * Math.sin(l * Math.PI), lerp(A[i].z, z, k)); c.rotation.y = k * (1 + i * .1); }), ein); L.forEach(c => this.scene.remove(c)); }
  heb(c, an) { const y = c.position.y; return this.tw(.25, k => c.position.y = y + (an ? .03 : 0) * k); }
  // ---- Kugel ----
  // Das Ergebnis steht vorher fest; die Bahn wird rückwärts vom Fach aus gerechnet: Rundlauf, Fall, drei Sprünge, dann liegt die Kugel im drehenden Kessel
  dreheKessel(z) {
    const R = this.rad.R, B = this.rad.B, t0 = R.rotation.y, ziel = (KESSEL.indexOf(z) + .5) * W1, Td = 5.4, S = [[9, 4, .42, .05], [4, 1, .3, .028], [1, 0, .22, .012]], dr = t => t0 - 1.5 * t + .055 * t * t, v = 5 * W1 / .42; let t = 0, hop = -1; B.visible = true; this.dreht = true; spielton('roll');
    return new Promise(fertig => { const lauf = this.lauf = f => {
      t += f; const rot = dr(Math.min(t, 11)); R.rotation.y = rot; let F, r, h; if (t < Td) { const u = Td - t; F = 9 * W1 + v * u + .78 * u * u; const fall = Math.max(0, (t - Td + 1.25) / 1.25); r = lerp(.413, .272, fall * fall * (1.2 - .2 * fall)); h = hoehe(r) + .0135; if (fall > .35 && fall < .8) h += Math.abs(Math.sin((fall - .35) / .45 * Math.PI)) * .022; spielton('tempo', Math.min(1, .35 + u / Td * .75) * (fall > .4 ? .4 : 1)); }
      else { let u = t - Td, i = 0; while (i < 3 && u > S[i][2]) { u -= S[i][2]; i++; } if (i !== hop) { if (!hop || hop < 0) spielton('stopp'); spielton('klack', 1 - i * .22); hop = i; } if (i < 3) { const [a, b, d, H] = S[i], k = u / d; F = lerp(a, b, k) * W1; r = lerp(i ? .222 : .272, .216, k); h = .006 + .0135 + 4 * k * (1 - k) * H + (i ? 0 : (1 - k) * .012); } else { F = 0; r = .216; h = .0195; } }
      const a = rot + ziel + F; B.position.set(Math.sin(a) * r, h, Math.cos(a) * r); if (t > Td + 1.6 && fertig) { fertig(); fertig = null; } if (t > 11) { this.dreht = false; this.lauf = f => { const q = R.rotation.y + ziel; B.position.set(Math.sin(q) * .216, .0195, Math.cos(q) * .216); }; } };
      this.kf = () => { fertig?.(); fertig = null; }; if (this.aus) this.kf(); }); }
  kugelWeg() { this.lauf = null; this.dreht = false; this.rad.B.visible = false; }
}
export { TY };
