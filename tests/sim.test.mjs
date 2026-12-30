// node tests/sim.test.mjs : spielt mehrere Jahre mit einfachen Strategien durch
import * as M from '../js/sim.js'; import fs from 'fs'; import zlib from 'zlib'; import assert from 'assert';
const site = (c, i) => { const b = zlib.gunzipSync(fs.readFileSync(new URL(`../assets/cities/${c}.bin`, import.meta.url))), n = b.readUInt32LE(0); return JSON.parse(b.subarray(4, 4 + n)).sites[i]; };
function play(seed, days, good) {
  let s = seed; M.R.f = () => (s = s * 16807 % 2147483647) / 2147483647; const S = M.newGame(), st = site('hamburg', 11), h = M.acquire(S, 'hamburg', 11, st, 'miete', 'Test'); let broke = 0, stories = 0;
  M.buyArea(S, h, 'lobby', 1); M.buyArea(S, h, 'rest', 1); M.buyArea(S, h, 'bar', 1); h.floors.forEach((_, i) => M.buyFloor(S, h, i, 2)); M.openHotel(S, h);
  if (good) for (const r of ['empfang', 'reinigung', 'kueche', 'service', 'technik']) M.hire(S, h, S.pool.filter(p => p.role === r).sort((a, b) => b.skill - a.skill)[0].id);
  M.hooks.event = (h, e) => { if (e.story) stories++; const i = e.o.findIndex(o => !o[1].mini); assert(!/undefined/.test(M.applyChoice(S, h, e, i))); }; M.hooks.broke = () => { broke = S.day; };
  for (let d = 0; d < days && !broke; d++) { for (let k = 0; k < 144; k++) M.step(S); assert(Number.isFinite(S.cash) && h.rating >= 1 && h.rating <= 5); if (good) { h.price = M.idealPrice(S, h); const C = M.capacity(h); for (const r in C) if (C[r].load > 1.1) { const p = S.pool.filter(p => p.role === r).sort((a, b) => b.skill - a.skill)[0]; M.hire(S, h, p.id); } h.staff.forEach(p => { if (p.energy < 35 && !p.off) p.off = 1; }); if (d % 200 === 199) M.renovate(S, h); if (S.level > 2 && !h.manager && d === 400) M.hire(S, h, S.pool.find(p => p.role === 'manager').id); } }
  return { cash: Math.round(S.cash), day: S.day, broke, stories, level: S.level, r: +h.rating.toFixed(2), staff: h.staff.length, cond: Math.round(h.cond.lobby), hist: S.hist.length };
}
const a = play(5, 1080, true), b = play(9, 1400, false); console.log('gut geführt', a); console.log('vernachlässigt', b);
assert(!a.broke && a.cash > 100000 && a.stories > 3); assert(b.broke > 0, 'Vernachlässigung muss zur Pleite führen'); console.log('ok');
