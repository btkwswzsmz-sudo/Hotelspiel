// Stadtkarte in 3D und Fahrdienst auf dem echten Straßennetz
import * as THREE from 'three';
import { loadCity, buildings, towers, flat, roads, daylight, sun, flatMat } from './skyline.js';
import { loadRoom } from './assets.js';
export class City3D {
  constructor(renderer, env) { this.r = renderer; this.scene = new THREE.Scene(); this.scene.environment = env; this.cam = new THREE.PerspectiveCamera(38, 1, 2, 9000); this.v = { x: 0, z: 0, d: 1500, tx: 0, tz: 0, td: 1500, a: 0, p: .95 }; this.g = new THREE.Group(); this.scene.add(this.g); this.T = { value: 0 }; this.scene.background = new THREE.Color(); }
  async show(city, special = {}) {
    const key = city + JSON.stringify(special); if (this.key === key) return; this.key = key; const C = await loadCity(city); if (this.key !== key) return; this.C = C; this.city = city; this.g.traverse(o => o.geometry?.dispose()); this.g.clear();
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), flatMat(0x9d968c)); gr.position.y = -.5; this.g.add(gr); const base = new THREE.Mesh(new THREE.PlaneGeometry(C.R * 2, C.R * 2).rotateX(-Math.PI / 2), flatMat(0xb3aba0)); this.g.add(base);
    if (C.Gr.length) { const m = flat(C.Gr.map(a => [a]), .5, 0x7f9c62); this.g.add(m); } if (C.Wa.length) { const m = flat(C.Wa, 1, 0x4c87a3); m.material = flatMat(0x4c87a3, { water: 1, T: this.T }); this.g.add(m); }
    this.g.add(this.rd = roads(C.Rd, 1.4)); this.g.add(this.house = buildings(C.B.map(([a, h], i) => [a, h, i]), { special: { ...C.tint, ...special } })); this.g.add(towers(C.tw));
  }
  fit(w, h) { this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.w = w; this.h = h; }
  reset() { Object.assign(this.v, { tx: 0, tz: 100, td: this.cam.aspect < 1 ? 2300 : 1700, a: 0, p: .98 }); this.drive = null; }
  goto(x, z, d = 420) { this.v.tx = x; this.v.tz = z; this.v.td = d; }
  pan(dx, dy) { const v = this.v, s = v.d * .69 / this.h, c = Math.cos(v.a), n = Math.sin(v.a), X = -dx * s, Z = -dy * s * 1.25; const l = 1500; v.tx = v.x = Math.max(-l, Math.min(l, v.tx + X * c + Z * n)); v.tz = v.z = Math.max(-l, Math.min(l, v.tz - X * n + Z * c)); }
  zoom(f) { this.v.td = Math.max(180, Math.min(3000, this.v.td * f)); }
  turn(a) { this.v.a += a; }
  step(dt, min) {
    this.T.value += dt; const d = daylight(min); this.scene.background.copy(sun.fog.value); const v = this.v;
    if (this.drive) this.stepDrive(dt); else { const e = 1 - Math.exp(-dt * 5); v.x += (v.tx - v.x) * e; v.z += (v.tz - v.z) * e; v.d += (v.td - v.d) * e; const p = Math.min(1.25, .72 + v.d / 3800); sun.fogD.value = .00011; const h = Math.sin(p) * v.d, b = Math.cos(p) * v.d; this.cam.position.set(v.x + Math.sin(v.a) * b, h, v.z + Math.cos(v.a) * b); this.cam.lookAt(v.x, 0, v.z); }
  }
  render() { this.r.render(this.scene, this.cam); }
  project(x, y, z) { const p = new THREE.Vector3(x, y, z).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z < 1 && p.x > -1.1 && p.x < 1.1 && p.y > -1.1 && p.y < 1.1]; }
  // ---- Fahrdienst ----
  nearNode(x, z) { const N = this.C.N; let b = 0, bd = 1e9; for (let i = 0; i < this.C.nodes; i++) { if (!this.C.adj[i].length) continue; const d = Math.hypot(N[i * 2] / 10 - x, N[i * 2 + 1] / 10 - z); if (d < bd) { bd = d; b = i; } } return b; }
  dists(t) { const C = this.C, D = new Float64Array(C.nodes).fill(1e9), Q = [[0, t]]; D[t] = 0; while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i; const [d, u] = Q.splice(m, 1)[0]; if (d > D[u]) continue; for (const e of C.adj[u]) { const E = C.E[e], v = E.a === u ? E.b : E.a, n = d + E.len; if (n < D[v]) { D[v] = n; Q.push([n, v]); } } } return D; }
  async startDrive(site) {
    const C = this.C, t = this.nearNode(site.x, site.z), D = this.dists(t), c = []; for (let i = 0; i < C.nodes; i++) if (D[i] > 750 && D[i] < 1250) c.push(i); const s = c[Math.floor(Math.random() * c.length)] ?? 0;
    if (!this.car) { const r = await loadRoom('car1'); this.car = new THREE.Group(); const m = new THREE.Mesh(r.g, r.on); m.scale.setScalar(1 / 2000); m.position.set(-1.2, 0, 2.6); const q = new THREE.Group(); q.add(m); q.scale.setScalar(1.5); this.car.add(q); }
    if (!this.flag) { this.flag = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 120, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb44a, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); b.position.y = 60; this.flag.add(b); }
    this.asphalt(1); this.g.add(this.car, this.flag); const N = C.N; this.flag.position.set(N[t * 2] / 10, 0, N[t * 2 + 1] / 10);
    const e = C.adj[s].slice().sort((a, b) => this.other(a, s, D) - this.other(b, s, D))[0]; this.drive = { D, t, best: D[s], dist: 0, time: 0, speed: 0, turn: 0, done: false, crash: 0 }; this.enter(e, s); this.car.position.set(...this.at(0)); this.ang = this.dirAt(0); this.cam.position.set(this.car.position.x - Math.sin(this.ang) * 18, 9, this.car.position.z - Math.cos(this.ang) * 18); return this.drive;
  }
  asphalt(on) { for (const m of this.rd.children) m.material.uniforms.c.value.set(on ? { a: 0x4a4b50, b: 0x5b5a5c, r: 0x4a3f3a }[m.name] : { a: 0xd8cdbb, b: 0xb9b4ae, r: 0x6b5f58 }[m.name]); }
  other(e, u, D) { const E = this.C.E[e]; return D[E.a === u ? E.b : E.a] + E.len; }
  enter(e, from) { const E = this.C.E[e], P = []; for (let i = 0; i < E.p.length; i += 2) P.push([E.p[i] / 10, E.p[i + 1] / 10]); if (E.a !== from) P.reverse(); const d = this.drive; d.e = e; d.P = P; d.s = 0; d.to = E.a === from ? E.b : E.a; d.from = from; d.street = E.s || d.street || ''; d.len = E.len; d.pick = null; d.opts = this.options(d); }
  at(s) { const P = this.drive.P; let i = 0; for (; i < P.length - 2; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (s <= l) break; s -= l; } const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.min(1, s / l), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return [a[0] + (b[0] - a[0]) * t + nx * 2.2, 1.75, a[1] + (b[1] - a[1]) * t + nz * 2.2]; }
  dirAt(s) { const P = this.drive.P; let i = 0; for (; i < P.length - 2; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (s <= l) break; s -= l; } return Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); }
  options(d) { const C = this.C, P = d.P, n = P.length, a0 = Math.atan2(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]); const o = C.adj[d.to].filter(e => e !== d.e).map(e => { const E = C.E[e], f = E.a === d.to, p = E.p, L = p.length, x0 = f ? p[0] : p[L - 2], z0 = f ? p[1] : p[L - 1], x1 = f ? p[2] : p[L - 4], z1 = f ? p[3] : p[L - 3]; let a = Math.atan2(x1 - x0, z1 - z0) - a0; a = Math.atan2(Math.sin(a), Math.cos(a)); return { e, a, name: E.s, go: this.other(e, d.to, d.D) }; }).sort((x, y) => y.a - x.a); if (!o.length) o.push({ e: d.e, a: Math.PI, name: 'Wenden', go: 0 }); return o; }
  stepDrive(dt) {
    const d = this.drive, c = this.car; sun.fogD.value = .0011; if (!d.done && d.on) {
      d.time += dt; d.speed += (15 - d.speed) * Math.min(1, dt * .9); d.s += d.speed * dt; d.dist += d.speed * dt;
      if (d.s >= d.len) { const o = d.pick ?? d.opts.reduce((a, b) => Math.abs(b.a) < Math.abs(a.a) ? b : a), u = d.to; if (Math.abs(o.a) > .7) d.speed *= .55; if (u === d.t) { d.done = true; d.speed = 0; } else this.enter(o.e, u); } else if (d.to === d.t && d.len - d.s < 6) { d.done = true; d.speed = 0; } }
    const p = this.at(d.s), k = 1 - Math.exp(-dt * 7); c.position.x += (p[0] - c.position.x) * k; c.position.z += (p[2] - c.position.z) * k; c.position.y = 1.75; let a = this.dirAt(d.s) - this.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); this.ang += a * Math.min(1, dt * 4); c.rotation.y = this.ang;
    const q = this.cam.position, b = 19, tx = c.position.x - Math.sin(this.ang) * b, tz = c.position.z - Math.cos(this.ang) * b, e = 1 - Math.exp(-dt * 3); q.x += (tx - q.x) * e; q.z += (tz - q.z) * e; q.y += (13 - q.y) * e; this.cam.lookAt(c.position.x + Math.sin(this.ang) * 14, 2.5, c.position.z + Math.cos(this.ang) * 14);
  }
  endDrive() { this.drive = null; this.asphalt(0); if (this.car) this.g.remove(this.car, this.flag); }
}
