// Spiellogik ohne Grafik. Läuft auch in node (tests/sim.test.mjs).
import { reserved, extraClean, shTick, shDay, annoy, active as shActive, SH_EVENTS, shText, shApply } from './stunden.js';
import { jobTick } from './jobs.js';
import { spzTick, spzDay, festHeute, festErgebnis } from './spielzimmer.js';
import { gunstDay, schutz } from './gunst.js';
import { clubTick, clubDay, nachtDay } from './club.js';
import { casinoTick, casinoDay, casBedarf } from './casino.js';
import { objekt, markt, kosten, anwenden, mieteHeute } from './handel.js';
import { hotels, bordelle, maxBd, fremd, neuBd, bdDay, hausDay, profil, zieht } from './haus.js';
import { nachhallDay, bund } from './nachhall.js';
import { fresh } from './frisch.js';
import { tagesblatt, assiLohn, assiDay, assiTick } from './assistenz.js';
import { stil, passt } from './stildaten.js';
import { STILE } from './stildaten.js';
import { OFFERS, LATE, EVENTS2, REVIEWS2 } from './mehr_haus.js';
import { STORIES, FESTE, NEWS, dateOf, MONTHS } from './data.js';
import { AREAS, ROOMS, ROLES, TIERS, TRAITS, NAMES, CHAR_SEX, SEGMENTS, MARKETING, LEVELS, EVENTS, REVIEWS, TIER_NEED, maxHotels } from './data.js';

export const R = { f: Math.random };
const rnd = () => R.f(), rr = (a, b) => a + rnd() * (b - a), ri = (a, b) => Math.floor(rr(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
export const DAY = 1440, STEP = 10;

export const hooks = { event() {}, toast() {}, level() {}, day() {}, broke() {}, message() {} };

export function newGame({ player = 'Du', likes = 'alle', cash = 280000, legacy = 0 } = {}) {
  const S = { v: 2, day: 1, min: 7 * 60, cash, xp: legacy, level: 1, eco: 1, ecoT: 1, queue: [], told: {}, msgs: [], red: 0, peak: cash, player, likes, hotels: [], pool: [], posts: [], apps: [], loan: 0, nid: 1, hist: [], log: [], bonds: {}, seen: {}, stats: { guests: 0, minis: 0, nights: 0 } };
  while (S.level < 4 && S.xp >= LEVELS[S.level + 1]) S.level++; refreshPool(S); return S;
}
const id = S => S.nid++;

// ---------- Immobilien ----------
export const CITY_F = { hamburg: 1.0, berlin: .94, muenchen: 1.18, koeln: .88, frankfurt: 1.1, duesseldorf: 1.04, stuttgart: .98, wien: 1.12, salzburg: 1.15 };
export function siteTerms(city, s) {
  const l = s.loc, q = (l.tour * .30 + l.transit * .18 + l.fair * .18 + l.night * .14 + l.biz * .20) / 100;
  const m2 = s.area * s.floors, rent = Math.round(m2 * (.26 + .52 * q) * CITY_F[city] / 5) * 5;
  return { q, m2, rent, deposit: rent * 20, buy: Math.round(rent * 720 / 1000) * 1000 };
}
// D: ausgehandelter Vertrag (js/handel.js), ohne D gelten die Preise aus dem Exposé
export function acquire(S, city, idx, site, mode, name, D = null, typ = 'hotel') {
  const o = objekt(S, city, idx, site), t = markt(city, site, o), price = kosten(t, mode, D, o).jetzt;
  const bd = typ === 'bordell'; if ((bd ? bordelle(S).length >= maxBd(S.level) : hotels(S).length >= maxHotels(S.level)) || S.cash < price || fremd(S, city, idx)) return null;
  S.cash -= price;
  const h = { id: id(S), city, idx, site: { street: site.street, area: site.area, floors: site.floors, near: site.near, loc: site.loc, x: site.x, z: site.z }, name, own: mode, rent: mode === 'kauf' ? 0 : t.rent, value: t.buy,
    areas: { lobby: 0, rest: 0, bar: 0, garage: 0, lounge: 0, spa: 0, pool: 0, spiel: 0, casino: 0, club: 0 }, look: {}, pt: [1, 1, 1, 1, 1], pf: {}, we: 0, floors: Array(Math.max(1, site.floors - 1)).fill(0), wing: false, staff: [], guests: [], price: 1, ads: 0, rating: 3.2, nrev: 0, clean: 90,
    gossip: 0, licence: false, open: false, day: blank(), hist: [], reviews: [], boost: 1, boostDays: 0, assist: {}, load: {}, manager: null, goal: 'ausgewogen', report: null, arrivals: [], ev: 2, cond: { lobby: 100, rest: 100, bar: 100, garage: 100, lounge: 100, spa: 100, pool: 100, spiel: 100, casino: 100, club: 100 }, fc: Array(Math.max(1, site.floors - 1)).fill(100) };
  anwenden(S, h, t, mode, D, o); o.deal = o.merk = o.kennt = null; o.merkA = {}; if (bd) neuBd(S, h); S.hotels.push(h); return h;
}
export const blank = () => ({ rev: {}, cost: {}, arr: 0, lost: 0 });
export const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
function earn(S, h, k, v) { S.cash += v; h.day.rev[k] = (h.day.rev[k] || 0) + v; }
export { earn as S_earn };
export function pay(S, h, k, v) { S.cash -= v; if (h) h.day.cost[k] = (h.day.cost[k] || 0) + v; }
export const wingFloor = h => h.areas.spa || h.areas.pool || h.areas.lounge;
export function guestFloors(h) { return wingFloor(h) ? h.floors.slice(0, -1) : h.floors; }
export const perFloor = (h, t) => Math.max(2, Math.floor(h.site.area * .62 / ROOMS.sqm[t]));
export function rooms(h) { const r = [0, 0, 0, 0, 0]; guestFloors(h).forEach(t => { if (t) r[t] += perFloor(h, t); }); return r; }
export const roomCount = h => rooms(h).reduce((a, b) => a + b, 0);
export function occupied(h) { const r = [0, 0, 0, 0, 0]; h.guests.forEach(g => r[g.tier]++); return r; }
// Preis je Kategorie (pt), Aufschlag je Etage (pf) und am Wochenende (we)
export const priceF = (h, t, fl) => (h.pt?.[t] ?? 1) * (fl === undefined ? 1 : h.pf?.[fl] ?? 1) * (h.isWe ? 1 + (h.we || 0) : 1);
export const basePrice = (h, t) => ROOMS.price[t] * (0.8 + .45 * locQ(h)) * CITY_F[h.city];
export const roomPrice = (h, t, fl) => Math.round(basePrice(h, t) * h.price * priceF(h, t, fl));
export function avgPrice(h) { let n = 0, s = 0; guestFloors(h).forEach((t, i) => { if (t) { const k = perFloor(h, t); n += k; s += k * priceF(h, t, i); } }); return h.price * (n ? s / n : 1); }
// ---------- Einrichtung ----------
export const looksOf = (h, k, t) => { const L = h.look?.[k]; return L && L.t === t ? L : { t, s: 0 }; };
export function lookCost(h, area, t, L, old, one) { const kind = STILE[area] ? area : 'x', b = area[0] === 'f' && +area[1] >= 0 ? ROOMS.cost[t] * (one ? 1 : perFloor(h, t)) : AREAS[area === 'kitchen' ? 'rest' : area].cost[t] * (.75 + h.site.area / 1400) * (area === 'kitchen' ? .5 : 1); let c = 0; if ((L.s || 0) !== (old.s || 0)) c += .11 * (stil(kind, t, L.s).k || .45); for (const k of ['w', 'b', 'f', 'l', 'd']) if (L[k] !== old[k]) c += L[k] === undefined ? .01 : { w: .025, b: .04, f: .03, l: .01, d: .005 }[k]; return Math.round(b * c / 50) * 50; }
export function setLook(S, h, key, L, cost) { if (S.cash < cost) return false; h.look ??= {}; if (/^f\d+$/.test(key)) for (const k in h.look) if (k.startsWith(key + 'r')) delete h.look[k]; h.look[key] = { ...L }; if (cost) { pay(S, h, 'Einrichtung', cost); addXp(S, 6); } return true; }
const mag = (h, k, t, seg) => passt(STILE[k] ? k : 'x', t, h.look?.[k], seg);
const locQ = h => siteTerms(h.city, h.site).q;

export function areaCost(h, a, t) { const c = AREAS[a].cost, f = .75 + h.site.area / 1400; return Math.round((c[t] - .4 * c[h.areas[a]]) * f / 100) * 100; }
export function floorCost(h, i, t) { const n = perFloor(h, t); return Math.round((ROOMS.cost[t] * n - (h.floors[i] ? .3 * ROOMS.cost[h.floors[i]] * perFloor(h, h.floors[i]) : 0)) / 100) * 100; }
export function canArea(S, h, a, t) {
  if (t <= h.areas[a]) return 'Schon vorhanden';
  const need = Math.max(AREAS[a].need, TIER_NEED[t]); if (S.level < need) return 'Ab Level ' + need;
  if (['spa', 'pool', 'lounge'].includes(a) && !wingFloor(h)) {
    if (h.floors.length < 2) return 'Gebäude zu klein';
    const n = h.floors[h.floors.length - 1]; if (n && h.guests.length > sum(rooms(h)) - perFloor(h, n)) return 'Oberste Etage ist belegt';
  }
  return S.cash < areaCost(h, a, t) ? 'Zu wenig Geld' : '';
}
export function buyArea(S, h, a, t) {
  if (canArea(S, h, a, t)) return false;
  pay(S, h, 'Ausbau', areaCost(h, a, t));
  if (['spa', 'pool', 'lounge'].includes(a) && !wingFloor(h)) h.floors[h.floors.length - 1] = 0;
  h.areas[a] = t; h.cond[a] = 100; if (h.look) { if (h.look[a]?.t !== t) delete h.look[a]; if (a === 'rest' && h.look.kitchen?.t !== t) delete h.look.kitchen; } addXp(S, 15 * t); return true;
}
export function canFloor(S, h, i, t) {
  if (t === h.floors[i]) return 'Aktuell'; if (S.level < ROOMS.need[t]) return 'Ab Level ' + ROOMS.need[t];
  if (h.floors[i]) { const o = occupied(h), r = rooms(h), c = h.floors[i]; if (o[c] > r[c] - perFloor(h, c)) return 'Etage ist belegt'; }
  return S.cash < floorCost(h, i, t) ? 'Zu wenig Geld' : '';
}
export function buyFloor(S, h, i, t) { if (canFloor(S, h, i, t)) return false; pay(S, h, 'Ausbau', floorCost(h, i, t)); h.floors[i] = t; h.fc[i] = 100; if (h.look) for (const k in h.look) if (k === 'f' + i || k.startsWith('f' + i + 'r')) delete h.look[k]; addXp(S, 12 * t); return true; }
export function renoCost(h) { let c = 0; for (const a in h.areas) if (h.areas[a]) c += AREAS[a].cost[h.areas[a]] * (.75 + h.site.area / 1400) * .4 * (100 - h.cond[a]) / 100; h.floors.forEach((t, i) => { if (t) c += ROOMS.cost[t] * perFloor(h, t) * .4 * (100 - h.fc[i]) / 100; }); return Math.round(c / 100) * 100; }
export function renovate(S, h) { const c = renoCost(h); if (S.cash < c) return false; pay(S, h, 'Renovierung', c); for (const a in h.cond) h.cond[a] = 100; h.fc = h.fc.map(() => 100); addXp(S, 20); return true; }
export const roomCond = (h, t) => { let n = 0, s = 0; h.floors.forEach((x, i) => { if (x === t) { n++; s += h.fc[i]; } }); return n ? s / n : 100; };
export const canOpen = h => h.areas.lobby > 0 && roomCount(h) > 0;
export function sellHotel(S, h) { const v = h.own === 'kauf' ? Math.round(h.value * .92 - (h.raten?.rest || 0)) : h.vertrag?.lang ? 0 : Math.round(h.rent * 10); S.cash += v; S.hotels = S.hotels.filter(x => x !== h); return v; }

// ---------- Personal ----------
// Vornamen nicht doppelt vergeben: zuerst zählen Bewerber und das eigene Team, dann die Vermittlung
function vorname(S, sex) { const von = L => new Set(L.map(p => p.name.split(' ')[0])), nah = von([...(S.apps || []), ...(S.hotels || []).flatMap(h => [...h.staff, h.manager].filter(Boolean))]), fern = von(S.pool || []), A = NAMES[sex], B = A.filter(n => !nah.has(n)), C = B.filter(n => !fern.has(n)); return pick(C.length ? C : B.length ? B : A); }
export function makePerson(S, role, q, sx) {
  q = q ?? rr(20, 78); const ch = role === 'manager' ? pick(['Business_Female_03', 'Business_Male_02', 'Business_Female_04', 'Business_Male_03', 'Male_Adult_03', 'Female_Adult_14']) : pick(sx ? ROLES[role].chars.filter(c => CHAR_SEX[c] === sx) : ROLES[role].chars);
  const sex = CHAR_SEX[ch], skill = Math.round(clamp(q + rr(-12, 12), 8, 98)), stamina = Math.round(rr(30, 95)), tr = Object.keys(TRAITS);
  const p = { id: id(S), name: vorname(S, sex) + ' ' + pick(NAMES.l), sex, age: ri(25, 58), ch, role, skill, stamina, charm: Math.round(rr(20, 95)), disc: Math.round(rr(25, 95)), energy: 100, mood: Math.round(rr(65, 90)), trait: pick(tr), days: 0, off: 0, train: 0 };
  p.fair = wageOf(p); p.wage = Math.round(p.fair * rr(.94, 1.1));
  if (role === 'manager') Object.assign(p, { lead: Math.round(clamp(q + rr(-20, 20), 10, 98)), honest: Math.round(rr(15, 99)), stress: 0, skim: 0, talks: 0, known: false });
  if (role === 'begleitung') { p.age = ri(25, 48); p.charm = Math.round(rr(60, 98)); }
  return p;
}
export const wageOf = p => Math.round((p.role === 'manager' ? 260 : ROLES[p.role].wage) * (.62 + p.skill / 130 + (p.stamina - 60) / 600));
export function refreshPool(S) {
  S.pool = []; for (const r of Object.keys(ROLES)) for (let i = 0; i < 4; i++) S.pool.push(makePerson(S, r, undefined, ROLES[r].extra && (ROLES[r].extra.mix || 'fmfm')[i]));
  for (let i = 0; i < 4; i++) S.pool.push(makePerson(S, 'manager', rr(35, 90)));
}
// Nimmt eine Person oder ihre Nummer. Wer noch auf dem Bildschirm steht, bleibt einstellbar, auch wenn die Bewerberliste inzwischen gewechselt hat.
export function hire(S, h, who) { const i = S.pool.findIndex(p => p === who || p.id === who), p = i < 0 ? who : S.pool.splice(i, 1)[0]; if (!p?.role || h.staff.includes(p) || h.manager === p) return null; pay(S, h, 'Personal', p.wage); if (p.role === 'manager') h.manager = p; else h.staff.push(p); if (i >= 0) S.pool.push(makePerson(S, p.role, undefined, ROLES[p.role]?.extra && p.sex)); return p; }
export function fire(S, h, p) { pay(S, h, 'Abfindung', p.wage * 5); if (h.manager === p) h.manager = null; else h.staff = h.staff.filter(x => x !== p); h.staff.forEach(q => q.mood = clamp(q.mood - 3)); }
export const trainCost = p => Math.round((p.role === 'manager' ? 1100 : 380) + p.skill * 9);
export function train(S, h, p) { const c = trainCost(p); if (S.cash < c || p.train) return false; pay(S, h, 'Schulung', c); p.train = 2; return true; }
export function eff(p) {
  if (p.off || p.train) return 0;
  let e = .45 + p.skill / 110; if (p.trait === 'fleissig') e *= 1.15; if (p.trait === 'perfekt') e *= .93;
  return e * (.45 + .55 * p.energy / 100) * (.7 + .3 * p.mood / 100);
}
// Zusatzangebote in Spa und Casino gibt es erst, wenn jemand dafür eingestellt ist. Fehlt noch etwas dazu, steht hier, was
export const angebot = (S, h, r) => { const x = ROLES[r].extra; return !x ? '' : (h.areas[ROLES[r].area] || 0) < x.tier ? `Braucht das ${ROLES[r].area === 'spa' ? 'Spa' : 'Casino'} in der Ausstattung „${TIERS[x.tier]}“` : S.level < x.level ? `Ab Level ${x.level}` : ''; };
const im = (h, r) => h.staff.filter(p => p.role === r).length;
export function demandOf(h) {
  const occ = h.guests.length, n = roomCount(h), [cr, an] = casBedarf(h), a = h.areas, meal = a.rest ? occ * (1 + .35 * a.rest) : 0;
  return { empfang: .25 + occ / 26, reinigung: occ / 11 + .1 + extraClean(h), kueche: a.rest ? .2 + meal / 34 : 0, service: (a.rest ? .15 + meal / 38 : 0) + (a.bar ? .3 + occ / 45 : 0), wellness: (a.spa ? .4 + occ / 38 : 0) + (a.pool ? .3 + occ / 90 : 0), fahrer: a.garage ? .2 + occ / 55 : 0, technik: n / 75 + Object.values(a).reduce((x, y) => x + y, 0) * .03, begleitung: a.lounge ? .3 + occ / 40 : 0, massage: a.spa && im(h, 'massage') ? .3 + occ / 48 : 0, sauna: a.spa > 1 && im(h, 'sauna') ? .35 + occ / 90 : 0, croupier: cr, animation: an };
}
export function capacity(h) {
  const d = demandOf(h), out = {};
  for (const r in d) {
    const ps = h.staff.filter(p => p.role === r), c = ps.reduce((s, p) => s + eff(p), 0) + (h.assist[r] || 0) * 1.6, sk = ps.length ? ps.reduce((s, p) => s + p.skill * eff(p), 0) / Math.max(.01, ps.reduce((s, p) => s + eff(p), 0)) : (h.assist[r] ? 60 : 0);
    const lead = h.manager && !h.manager.train ? h.manager.lead / 900 : 0;
    out[r] = { need: d[r], cap: c * (1 + lead), load: d[r] ? d[r] / Math.max(.01, c * (1 + lead)) : 0, q: d[r] ? clamp(Math.min(1, c * (1 + lead) / d[r]) * (55 + sk * .45)) : 100, n: ps.length };
  }
  return out;
}

// ---------- Ablauf ----------
export function addXp(S, x) { S.xp += Math.round(x); while (S.level < LEVELS.length - 1 && S.xp >= LEVELS[S.level + 1]) { S.level++; hooks.level(S.level); } }
export const TIME = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
export const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const weekday = S => (S.day - 1) % 7;

const SEASONF = { tour: [.7, .75, .9, 1.05, 1.15, 1.2, 1.3, 1.3, 1.1, 1, .8, 1.1], biz: [.95, 1.1, 1.1, 1.05, 1, 1, .7, .7, 1.15, 1.15, 1.15, .7], paar: [.8, 1.15, .9, 1.05, 1.2, 1.1, 1.05, 1.05, 1, .95, .9, 1.25], party: [.8, 1, .95, 1, 1.1, 1.15, 1.2, 1.15, 1.05, 1, .95, 1.25], messe: [.9, 1.2, 1.2, 1.1, 1, .9, .5, .8, 1.3, 1.3, 1.2, .4], vip: [1, 1.1, 1, 1, 1.1, 1.1, 1, 1, 1.1, 1, 1, 1.2] };
export function festNow(S, city) { const d = dateOf(S.day), t = d.m * 30 + d.d; return FESTE[city].find(f => { const a = f[0] * 30 + f[1]; return t >= a && t < a + f[2]; }); }
export function festNext(S, city) { const d = dateOf(S.day), t = d.m * 30 + d.d; return FESTE[city].map(f => [(f[0] * 30 + f[1] - t + 360) % 360, f]).sort((a, b) => a[0] - b[0])[0]; }
const festFactor = (S, h) => festNow(S, h.city)?.[3] || 1;
export function demand(S, h) {
  const l = h.site.loc, we = weekday(S) >= 4 && weekday(S) <= 5, star = h.rating / 5, pr = avgPrice(h), out = {};
  const base = { tour: 5 + l.tour * .17, biz: (2 + l.biz * .10 + l.transit * .05) * (we ? .35 : 1.15), paar: (1.5 + l.tour * .08) * (we ? 1.7 : .8), party: (1 + l.night * .10) * (we ? 2 : .6), messe: l.fair * .05, vip: h.rating > 4 ? .4 + (h.rating - 4) * 3 : 0 };
  for (const k in base) {
    const S_ = SEASONF[k][dateOf(S.day).m] * (k === 'biz' || k === 'messe' ? 1 + (S.eco - 1) * 1.6 : S.eco) * festFactor(S, h);
    const el = Math.pow(1 / Math.max(.4, pr), k === 'party' || k === 'tour' ? 1.9 : 1.35);
    out[k] = base[k] * (.35 + star * star * 1.45) * zieht(h, k) * MARKETING[h.ads][2] * h.boost * S_ * el * (1 + (roomCount(h) / 90));
  }
  return out;
}
function planArrivals(S, h) {
  h.arrivals = []; if (!h.open) return; const d = demand(S, h);
  for (const k in d) { let n = Math.floor(d[k] * rr(.75, 1.25) + rnd()); while (n-- > 0) h.arrivals.push({ seg: k, at: Math.round(clamp(rr(13, 21.5) * 60 + rr(-60, 60), 780, 1420)) }); }
  if (h.freunde) { for (let i = 0; i < h.freunde; i++) h.arrivals.push({ seg: pick(['paar', 'tour', 'party']), at: ri(840, 1260) }); h.freunde = 0; }
  h.arrivals.sort((a, b) => a.at - b.at);
}
function arrive(S, h, a, cap) {
  const G = SEGMENTS[a.seg], res = reserved(h), free = rooms(h).map((n, t) => n - res[t] - occupied(h)[t]); let t = pick(G.tier); const order = [t, t - 1, t + 1, t - 2, t + 2];
  t = order.find(x => x >= 1 && x <= 4 && free[x] > 0); h.day.arr++;
  if (!t) { h.day.lost++; return; }
  // Etage: freie Zimmer dieser Kategorie, bevorzugt nach Geschmack und Preis
  const used = {}; h.guests.forEach(g => used[g.fl] = (used[g.fl] || 0) + 1); let fl; { let b = -1e9; guestFloors(h).forEach((x, i) => { if (x !== t || (used[i] || 0) >= perFloor(h, t)) return; const v = mag(h, 'f' + i, t, a.seg) - ((h.pf?.[i] ?? 1) - 1) * 4 + rnd() * .9; if (v > b) { b = v; fl = i; } }); }
  const p = roomPrice(h, t, fl), will = ROOMS.price[t] * G.pay * profil(h).pay * (1 + .07 * mag(h, 'f' + fl, t, a.seg) + (h.isWe && ['paar', 'party', 'tour'].includes(a.seg) ? .12 : 0)) * rr(.85, 1.35) * (0.8 + .45 * locQ(h)) * (.8 + h.rating * .06);
  if (p > will) { h.day.lost++; return; }
  const ch = pick(G.chars), g = { id: id(S), seg: a.seg, ch, sex: CHAR_SEX[ch], name: pick(NAMES[CHAR_SEX[ch]]) + ' ' + pick(NAMES.l), age: ri(27, 56), tier: t, fl, n: ri(...G.nights), sat: 62 + clamp((will / p - 1) * 25, 0, 16) + (cap.empfang.q - 60) * .22, spent: 0, wish: {} };
  for (const k in G.w) g.wish[k] = rnd() < G.w[k]; g.sep = h.areas.lounge > 0 && rnd() < G.sep * 1.6; g.flirt = rnd() < (profil(h).flirt ?? .3);
  if (cap.empfang.load > 1.3) g.sat -= 8;
  h.guests.push(g); S.stats.guests++;
  if (a.seg === 'vip') hooks.toast(`${g.name} (VIP) ist in ${h.name} eingetroffen.`);
}
function rateArea(g, t, q, w, c = 100, m = 0) { t -= (100 - c) / 45; g.sat += w * (m * 1.6 + (t - g.tier) * 3.2 + (q - 62) * .13 + 2.2); }
// ---------- Abteilungen: Preis (p) und Qualität (q: 0 sparen, 1 normal, 2 gehoben) ----------
// Bei Preis 1 und normaler Qualität ändert sich nichts. Wer teurer wird, verkauft weniger und enttäuscht eher; gehobene Qualität trägt höhere Preise.
export const QPREIS = [.9, 1, 1.16], QWARE = [.74, 1, 1.34], QGAST = [-15, 0, 8], QRUN = [.8, 1, 1.25], ELAST = { rest: .8, bar: .6, spa: .75, fahr: .5, sep: .45 };
const NORM = { p: 1, q: 1 };
export const depOf = (h, k) => k === 'zimmer' ? { p: h.price, q: h.dep?.zimmer?.q ?? 1 } : h.dep?.[k] || NORM;
export function setDep(h, k, x) { if (k === 'zimmer' && x.p) { h.price = clamp(x.p, .6, 1.7); if (x.q === undefined) return; } h.dep ??= {}; h.dep[k] = { ...NORM, ...h.dep[k], ...x }; if (x.p) h.dep[k].p = Math.round(clamp(x.p, .6, 1.7) * 100) / 100; }
// Wie viel ein Gast an Preis mitmacht: guter Service und ein guter Ruf tragen mehr
export const duldung = (h, sq) => 1 + clamp((sq - 70) / 200 + (h.rating - 3.6) / 8, -.2, .25);
export const zulauf = (h, k, sq, d = depOf(h, k)) => clamp(1 - (d.p / QPREIS[d.q] - 1) * ELAST[k] / duldung(h, sq), .2, 1.12);
export const gastQ = d => { const r = d.p / QPREIS[d.q] - 1; return QGAST[d.q] - r * 45 - Math.max(0, r - .25) * 130; };
// Ein Verkauf in einer Abteilung: v ist der übliche Preis, w der Anteil für Ware. Liefert false, wenn der Gast bei diesem Preis verzichtet
function verkauf(S, h, k, titel, v, w, sq) {
  const d = depOf(h, k), z = d.p === 1 && d.q === 1 ? 1 : zulauf(h, k, sq, d); if (z < 1 && rnd() > z) return 0; if (z > 1) v *= z;
  const e = d.p === 1 ? v : Math.round(v * d.p), x = v * (w * QWARE[d.q] + (w ? 0 : [0, 0, .12][d.q])); earn(S, h, titel, e); if (x) { pay(S, h, 'Wareneinsatz', x); h.day.ware ??= {}; h.day.ware[k] = (h.day.ware[k] || 0) + x; } return e;
}
// ---------- Massage und Sauna ----------
export const MASSAGE = [0, 46, 72, 108, 170], AUFGUSS = [0, 0, 12, 18, 28];
const aussen = h => clamp((h.rating - 3) * 1.6, 0, 3.2);
function massagen(S, h, cap) {
  const T = h.staff.filter(p => p.role === 'massage' && eff(p) > .25); if (!T.length) return; const frei = new Map(T.map(p => [p, Math.max(1, Math.round(eff(p) * 3.4))])), a = h.areas.spa, L = h.guests.filter(g => g.wish.spa ? rnd() < .55 : rnd() < .06), z = aussen(h) * (.35 + a * .12); for (let n = z + rnd(); n >= 1; n--) L.push(null);
  for (const g of L) {
    const w = rnd(), mag = w < .24 ? 'f' : w < .38 ? 'm' : '', K = T.filter(p => frei.get(p) > 0 && (!mag || p.sex === mag)); if (!K.length) { h.day.mleer = (h.day.mleer || 0) + 1; if (mag && !T.some(p => p.sex === mag)) h.day.mw = mag; if (g) g.sat -= .8; continue; }
    const p = pick(K), q = clamp(45 + p.skill * .55), v = verkauf(S, h, 'spa', 'Massage', Math.round(MASSAGE[a] * rr(.85, 1.2)), .05, q); if (!v) continue; frei.set(p, frei.get(p) - 1); p.energy = clamp(p.energy - 1.6); h.day.mass = (h.day.mass || 0) + 1; if (g) { g.spent += v; g.sat += (p.skill - 40) / 11 + gastQ(depOf(h, 'spa')) * .15; } else h.rating = clamp(h.rating + (p.skill - 48) / 26000, 1, 5);
  }
}
function aufguss(S, h, cap) {
  const T = h.staff.filter(p => p.role === 'sauna' && eff(p) > .25); if (!T.length) return; const p = T.sort((x, y) => (y.skill + y.charm) - (x.skill + x.charm))[S.min === 1260 && T.length > 1 ? 1 : 0], a = h.areas.spa, show = (p.skill + p.charm) / 2, platz = [0, 0, 12, 16, 22][a], L = h.guests.filter(g => rnd() < (g.wish.spa ? .6 : g.wish.pool ? .4 : .05)), z = Math.round(aussen(h) * (.6 + show / 60) * rr(.7, 1.3)); while (L.length < platz && L.filter(x => !x).length < z) L.push(null);
  for (const g of L.slice(0, platz)) { const v = verkauf(S, h, 'spa', 'Sauna', AUFGUSS[a], .08, clamp(40 + show * .6)); if (!v) continue; h.day.auf = (h.day.auf || 0) + 1; if (g) { g.spent += v; g.sat += (show - 35) / 14; } } if (L.length > platz) h.day.voll = 1; p.energy = clamp(p.energy - 3);
  if (L.length > 5 && show > 72) h.rating = clamp(h.rating + .0015, 1, 5);
}
function tick(S, h) {
  const cap = h.load = capacity(h), m = S.min, a = h.areas, c = h.day;
  while (h.arrivals.length && h.arrivals[0].at <= m) arrive(S, h, h.arrivals.shift(), cap);
  shTick(S, h); spzTick(S, h);
  if (m === 480 && a.rest) for (const g of h.guests) if (g.wish.rest) { const sq = (cap.kueche.q + cap.service.q) / 2, v = verkauf(S, h, 'rest', 'Restaurant', [0, 11, 16, 24, 38][a.rest], .3, sq); g.spent += v; rateArea(g, a.rest, sq + gastQ(depOf(h, 'rest')), .5, h.cond.rest, mag(h, 'rest', a.rest, g.seg)); }
  if (m === 1170 && a.rest) for (const g of h.guests) if (g.wish.rest && rnd() < .55) { const sq = (cap.kueche.q + cap.service.q) / 2; verkauf(S, h, 'rest', 'Restaurant', Math.round([0, 17, 31, 58, 120][a.rest] * rr(.8, 1.3) * SEGMENTS[g.seg].pay), .32, sq); rateArea(g, a.rest, sq + gastQ(depOf(h, 'rest')), .7, h.cond.rest, mag(h, 'rest', a.rest, g.seg)); }
  if (m === 1320 && a.bar) for (const g of h.guests) if (g.wish.bar) { verkauf(S, h, 'bar', 'Bar', Math.round([0, 13, 24, 42, 78][a.bar] * rr(.7, 1.5) * SEGMENTS[g.seg].pay), .25, cap.service.q); rateArea(g, a.bar, cap.service.q + gastQ(depOf(h, 'bar')), .6, h.cond.bar, mag(h, 'bar', a.bar, g.seg)); }
  if (m === 960) for (const g of h.guests) {
    if (g.wish.spa && a.spa) { const v = Math.round([0, 32, 58, 95, 170][a.spa] * rr(.8, 1.2)); if (rnd() < .6) { verkauf(S, h, 'spa', 'Spa', v, 0, cap.wellness.q); rateArea(g, a.spa, cap.wellness.q + gastQ(depOf(h, 'spa')), .8, h.cond.spa, mag(h, 'spa', a.spa, g.seg)); } }
    if (g.wish.pool && a.pool) { verkauf(S, h, 'spa', 'Spa', [0, 6, 9, 14, 22][a.pool], 0, cap.wellness.q); rateArea(g, a.pool, cap.wellness.q + gastQ(depOf(h, 'spa')), .6, h.cond.pool, mag(h, 'pool', a.pool, g.seg)); }
    if (g.wish.garage && a.garage) { verkauf(S, h, 'fahr', 'Fahrdienst', [0, 9, 15, 28, 55][a.garage], 0, cap.fahrer.q); rateArea(g, a.garage, cap.fahrer.q + gastQ(depOf(h, 'fahr')), .3); }
    for (const k of ['rest', 'bar', 'spa', 'pool']) if (g.wish[k] && !a[k]) g.sat -= 1.6;
  }
  if ((m === 840 || m === 1080) && a.spa) massagen(S, h, cap);
  if ((m === 1140 || m === 1260) && a.spa > 1) aufguss(S, h, cap);
  if (m === 1380 && a.lounge) for (const g of h.guests) if (g.sep && cap.begleitung.n && rnd() < .8) {
    const b = pick(h.staff.filter(p => p.role === 'begleitung')); if (!eff(b)) continue;
    const v = Math.round([0, 160, 260, 420, 720][a.lounge] * rr(.8, 1.25) * (.7 + b.charm / 200)); g.sep = false; if (!verkauf(S, h, 'sep', 'Séparée', v, 0, 40 + b.charm / 2)) continue; b.energy = clamp(b.energy - 7); g.sat += 4 + b.charm / 14 + gastQ(depOf(h, 'sep')) * .2; h.gossip = clamp(h.gossip + (b.trait === 'verschwiegen' ? .2 : b.trait === 'plauder' ? 5 : 2.2) * (1.2 - b.disc / 100) * (h.licence ? .5 : 1));
  }
  if (m === 660) { // Auschecken
    for (const g of h.guests) {
      const p = roomPrice(h, g.tier, h.floors[g.fl] === g.tier ? g.fl : undefined); earn(S, h, 'Zimmer', p); g.n--; S.stats.nights++;
      g.sat += (h.clean - 72) * .16 + (cap.reinigung.q - 60) * .06 + (a.lobby - g.tier) * 1.5 + (g.tier - 2) * .8 + mag(h, 'f' + g.fl, g.tier, g.seg) * 2.2 + mag(h, 'lobby', a.lobby, g.seg) - (100 - roomCond(h, g.tier)) * .13 + [-5, 0, 4][depOf(h, 'zimmer').q];
      if (g.n <= 0) leave(S, h, g);
    }
    h.guests = h.guests.filter(g => g.n > 0); h.day.load = Object.fromEntries(Object.entries(cap).map(([k, v]) => [k, v.load]));
  }
  // Sauberkeit und Belastung
  if (m >= 540 && m < 1020) h.clean = clamp(h.clean + (cap.reinigung.q - 48) * .012 - h.guests.length / Math.max(8, roomCount(h)) * .12);
  else h.clean = clamp(h.clean - h.guests.length / Math.max(8, roomCount(h)) * .045);
  if (m >= 420 && m < 1320) for (const p of h.staff) if (!p.off && !p.train) {
    const l = Math.min(2, cap[p.role].load); p.energy = clamp(p.energy - (.10 + .42 * l) * (1.35 - p.stamina / 100) * (p.trait === 'zaeh' ? .65 : 1)); if (p.energy < 25) p.mood = clamp(p.mood - .12);
  }
}
function leave(S, h, g) {
  g.sat -= annoy(h, g) + (h.marode ? 6 : 0);
  g.sat = clamp(g.sat); const st = clamp(Math.round(g.sat / 20 + rr(-.35, .35)), 1, 5); h.nrev++;
  h.rating += (clamp(g.sat / 19.5, 1, 5) - h.rating) * clamp(2.2 / (18 + h.nrev * .1), .03, .11);
  if (rnd() < .4) { h.reviews.unshift({ n: g.name, st, t: fresh(REVIEWS[st], rnd), d: S.day }); h.reviews.length = Math.min(h.reviews.length, 14); }
  const tip = st >= 4 ? Math.round(rr(3, 14) * (h.staff.some(p => p.trait === 'charmant') ? 1.5 : 1)) : 0; if (tip) earn(S, h, 'Trinkgeld', tip); addXp(S, st >= 4 ? 4 : st === 3 ? 2 : 0);
}
const BEREICH = { spa: 'spa', pool: 'spa', garage: 'fahr', lounge: 'sep' };
export const laufend = (h, k) => Math.round(AREAS[k].run[h.areas[k]] * (BEREICH[k] ? QRUN[depOf(h, BEREICH[k]).q] : 1));
function endDay(S, h) {
  const c = h.day, a = h.areas;
  if (h.raten) { const v = Math.min(h.raten.tag, h.raten.rest); pay(S, h, 'Kaufpreisrate', v); h.raten.rest -= v; if (h.raten.rest <= 0) { h.raten = null; hooks.toast(`${h.name} ist abbezahlt.`); } }
  if (h.own === 'miete') { const v = mieteHeute(S, h, sum(c.rev)); if (v) pay(S, h, 'Miete', v); } else pay(S, h, 'Grundsteuer', Math.round(h.value * .00006));
  if (h.open) pay(S, h, 'Energie', Math.round(roomCount(h) * 2.2 + h.guests.length * [2.2, 3.5, 3.5][depOf(h, 'zimmer').q])); if (depOf(h, 'zimmer').q === 2 && h.guests.length) pay(S, h, 'Zimmerbedarf', Math.round(h.guests.reduce((s, g) => s + 2 + g.tier * 2, 0))); let run = 0; for (const k in a) run += laufend(h, k); if (run) pay(S, h, 'Betrieb', run);
  if (h.ads) pay(S, h, 'Werbung', MARKETING[h.ads][1]);
  const wages = h.staff.reduce((s, p) => s + p.wage, 0) + (h.manager ? h.manager.wage : 0); if (wages) pay(S, h, 'Personal', wages);
  for (const p of [...h.staff, h.manager].filter(Boolean)) {
    p.days++; const w = p.wage / wageOf(p); p.mood = clamp(p.mood + (w - 1) * 9 + (p.trait === 'launisch' ? rr(-9, 9) : rr(-1.5, 1.8)) + (p.energy > 60 ? .8 : -1.5));
    p.energy = clamp(p.energy + 16 + p.stamina * .28 + (p.off ? 45 : 0)); if (p.off) p.off--;
    if (p.train && !--p.train) { const g = Math.round(rr(5, 10) * (p.trait === 'ehrgeizig' ? 1.5 : 1)); p.skill = clamp(p.skill + g, 0, 100); p.mood = clamp(p.mood + 6); if (p.lead) p.lead = clamp(p.lead + Math.round(g * .8)); hooks.toast(`${p.name}: Schulung beendet, +${g} Können.`); }
    else if (p.days % 6 === 0) p.skill = clamp(p.skill + 1);
  }
  for (const p of h.staff.filter(p => p.mood < 14 && rnd() < .35)) { h.staff = h.staff.filter(q => q !== p); hooks.toast(`${p.name} hat in ${h.name} gekündigt.`); }
  const use = h.guests.length / Math.max(6, roomCount(h)); for (const k in a) if (a[k]) h.cond[k] = Math.max(5, h.cond[k] - .05 - .10 * use); h.fc = h.fc.map((c, i) => h.floors[i] ? Math.max(5, c - .04 - .11 * use) : c);
  if (h.boostDays && !--h.boostDays) h.boost = 1; h.gossip = clamp(h.gossip - 1.2 + (h.open ? profil(h).ger || 0 : 0));
  if (h.gossip > 65 && schutz(S, h, 'presse')) { h.gossip -= 22; hooks.toast(`Über ${h.name} hätte etwas in der Zeitung gestanden. ${h.gunst.presse.name} hat es im Papierkorb vergessen.`); }
  if (h.gossip > 65 && rnd() < .3) { const f = h.licence ? 600 : 2800; pay(S, h, 'Bußgeld', f); h.rating = Math.max(1, h.rating - .12); h.gossip -= 30; hooks.toast(`Die Gerüchte über ${h.name} sind Stadtgespräch: ${f} € Bußgeld und ein Kratzer im Ruf.`); }
  if (h.typ === 'bordell') bdDay(S, h); else { shDay(S, h); spzDay(S, h); gunstDay(S, h); clubDay(S, h); casinoDay(S, h); nachtDay(S, h); }
  if (h.manager) managerDay(S, h);
  if (h.guests.length || h.open) addXp(S, Math.min(20, h.guests.length * .4));
  c.net = Math.round(sum(c.rev) - sum(c.cost)); c.occ = roomCount(h) ? h.guests.length / roomCount(h) : 0; c.rating = h.rating; c.d = S.day;
  if (h.typ !== 'bordell') { (h.dh ??= []).push(tagesblatt(h, c, S.day)); if (h.dh.length > 14) h.dh.shift(); }
  h.last = c; h.hist.push({ d: S.day, rev: Math.round(sum(c.rev)), cost: Math.round(sum(c.cost)), inv: Math.round(c.cost.Ausbau || 0), net: c.net, occ: c.occ, r: h.rating }); if (h.hist.length > 60) h.hist.shift();
  h.day = blank(); h.assist = {};
}

// ---------- Hotelmanager ----------
export const GOALS = { ausgewogen: 'Ausgewogen', gewinn: 'Gewinn', ruf: 'Ruf und Qualität', wachstum: 'Auslastung' };
export function idealPrice(S, h) { const o = h.last?.occ ?? .6; let p = h.price; if (o > .88) p += .05; if (o < .55) p -= .05; if (h.goal === 'gewinn') p += .012; if (h.goal === 'wachstum') p -= .02; return clamp(p, .6, 1.7); }
function managerDay(S, h) {
  const m = h.manager; if (m.train) { h.report = { d: S.day, t: [`${m.name} ist auf Schulung.`] }; return; }
  const t = [], good = () => rnd() * 100 < m.skill; m.stress = clamp(m.stress + (h.staff.length > 14 ? 5 : 2) - m.stamina * .035);
  h.price = clamp(idealPrice(S, h) + rr(-1, 1) * (100 - m.skill) / 700, .6, 1.7);
  for (const p of h.staff) if (p.energy < 38 && !p.off && good()) { p.off = 1; t.push(`${p.name} bekommt einen freien Tag.`); }
  const cap = capacity(h);
  for (const r in cap) {
    if (cap[r].load > 1.18 && good()) { const c = S.pool.filter(p => p.role === r).sort((a, b) => (b.skill - b.wage * .25) - (a.skill - a.wage * .25))[0]; if (c && S.cash > c.wage * 20) { hire(S, h, c.id); t.push(`${c.name} für ${ROLES[r].name} eingestellt.`); } }
    else if (cap[r].load < .42 && cap[r].n > 1 && good() && h.goal !== 'ruf') { const p = h.staff.filter(x => x.role === r).sort((a, b) => a.skill - b.skill)[0]; fire(S, h, p); t.push(`${p.name} (${ROLES[r].name}) entlassen, zu wenig Arbeit.`); }
  }
  const low = h.staff.filter(p => p.skill < 55 && !p.train && !p.off).sort((a, b) => a.skill - b.skill)[0]; if (low && h.goal === 'ruf' && good() && S.cash > 4000 && cap[low.role].load < .85) { train(S, h, low); t.push(`${low.name} zur Schulung geschickt.`); }
  if (m.honest < 48 && rnd() * 60 > m.honest) { const v = Math.round(sum(h.day.rev) * rr(.03, .09)); if (v > 20) { pay(S, h, 'Sonstiges', v); m.skim += v; } }
  if (m.stress > 75) { m.mood = clamp(m.mood - 4); t.push('Ich arbeite am Limit.'); } if (h.sh?.heat > 35) t.push('Die Polizei interessiert sich für unsere Stundenzimmer.'); if (h.gossip > 45) t.push('Über das Séparée wird geredet.');
  if (h.clean < 55) t.push('Die Sauberkeit macht mir Sorgen.'); if (!t.length) t.push('Alles ruhig, keine besonderen Vorkommnisse.');
  if (m.mood < 12 && rnd() < .3) { hooks.toast(`${m.name} hat die Leitung von ${h.name} niedergelegt.`); h.manager = null; return; }
  h.report = { d: S.day, t: t.slice(0, 5) };
}
export function audit(S, h) {
  const m = h.manager; pay(S, h, 'Prüfung', 450); m.known = true;
  if (m.skim > 0) { const v = m.skim, back = Math.round(v * .7); m.skim = 0; m.caught = (m.caught || 0) + 1; S.cash += back; return { bad: true, v, back }; }
  m.mood = clamp(m.mood - 5); return { bad: false };
}

// ---------- Ereignisse ----------
EVENTS.push(...EVENTS2); Object.assign(STORIES, LATE); for (const k in REVIEWS2) REVIEWS[k].push(...REVIEWS2[k]);
export function rollEvent(S, h) {
  if (shActive(h) && h.sh.partners.length && rnd() < .45) { const e = fresh(SH_EVENTS, rnd); return { ...e, t: shText(h, e.t), d: shText(h, e.d), o: e.o.map(o => [o[0], o[1], shText(h, o[2])]) }; }
  const L = EVENTS.filter(e => (!e.need || h.areas[e.need]) && (!e.team || h.staff.length > 3) && h.lastEv !== e.id); if (S.day > 5 && rnd() < .32) { const sex = pick(['f', 'm']); return { ...fresh(OFFERS, rnd), offer: 1, who: { id: id(S), name: pick(NAMES[sex]) + ' ' + pick(NAMES.l), sex, age: ri(29, 58), ch: pick(Object.keys(CHAR_SEX).filter(c => CHAR_SEX[c] === sex)) } }; } return fresh(L, rnd);
}
export function applyChoice(S, h, e, i) {
  const [label, x, txt] = e.o[i]; let out = txt;
  if (x.cash) x.cash > 0 ? earn(S, h, 'Sonstiges', x.cash) : pay(S, h, 'Ereignisse', -x.cash);
  if (x.rate) h.guests.forEach(g => g.sat = clamp(g.sat + x.rate)); if (x.rep) h.rating = clamp(h.rating + x.rep, 1, 5);
  shApply(S, h, x); if (x.gossip) h.gossip = clamp(h.gossip + x.gossip); if (x.mood) h.staff.forEach(p => p.mood = clamp(p.mood + x.mood)); if (x.xp) addXp(S, x.xp);
  if (x.boost) { h.boost = x.boost; h.boostDays = x.days; } if (x.priceUp) h.price = clamp(h.price * 1.25, .6, 1.7);
  if ('test' in x) { const c = capacity(h), q = h.clean * .45 + c.empfang.q * .3 + c.reinigung.q * .25 + x.test, d = (q - 68) / 75; h.rating = clamp(h.rating + d, 1, 5); addXp(S, d > 0 ? 40 : 5); out = d > 0 ? `Der Bericht lobt dein Haus: +${d.toFixed(2)} Sterne.` : `Der Bericht ist streng: ${d.toFixed(2)} Sterne.`; }
  if (x.gamble) { const v = rnd() < x.gamble[0] ? x.gamble[1] : x.gamble[2]; if (v > 0) earn(S, h, 'Sonstiges', v); else if (v < 0) pay(S, h, 'Ereignisse', -v); out += v > 0 ? ` Gewonnen: ${v.toLocaleString('de-DE')} €.` : v < 0 ? ` Verloren: ${(-v).toLocaleString('de-DE')} €.` : ' Es geht glimpflich aus.'; }
  if (x.leave && h.staff.length) { const p = pick(h.staff); h.staff = h.staff.filter(q => q !== p); out += ` ${p.name} ist gegangen.`; }
  if (x.hireGood) { const p = makePerson(S, pick(['service', 'empfang', 'kueche']), 85); h.staff.push(p); out += ` ${p.name} (${ROLES[p.role].name}) gehört jetzt zu dir.`; }
  if (x.late) S.queue.push({ id: x.late[0], day: S.day + ri(x.late[1], x.late[2]), h: h.id });
  if (e.o[i][3]) S.queue.push({ id: e.o[i][3][0], day: S.day + ri(e.o[i][3][1], e.o[i][3][2]), h: h.id });
  if (x.check) { const q = capacity(h).kueche.q + (x.bonus || 0) + rr(-8, 8); if (q > 58) { h.rating = clamp(h.rating + .05, 1, 5); out = 'Alles sauber. Ein Aushang „Vorbildlich“ hängt jetzt im Eingang.'; } else { pay(S, h, 'Bußgeld', 1300); h.rating = clamp(h.rating - .1, 1, 5); out = 'Mängel in der Küche: 1.300 € Bußgeld. Mehr oder besseres Küchenpersonal hilft.'; } }
  return out;
}
// ---------- Selbst mitarbeiten ----------
export function finishJob(S, h, role, score) { // score 0..1
  h.assist[role] = Math.max(h.assist[role] || 0, .4 + score * .9); S.stats.minis++;
  const tip = Math.round((30 + 45 * Math.max(1, Math.max(...rooms(h).map((n, t) => n ? t : 0)))) * score * (role === 'begleitung' ? 2.4 : 1)); earn(S, h, 'Trinkgeld', tip);
  h.guests.forEach(g => g.sat = clamp(g.sat + score * 5 - 1)); if (role === 'reinigung') h.clean = clamp(h.clean + score * 14); const xp = Math.round(12 + score * 30); addXp(S, xp); return { tip, xp };
}

export function step(S) {
  S.min += STEP; if (S.min % 30 < STEP) { jobTick(S); assiTick(S); }
  if (S.min >= DAY) {
    S.min = 0; let n = 0; assiLohn(S); for (const h of [...S.hotels]) { endDay(S, h); n += h.last.net; }
    if (S.loan) { const z = Math.round(S.loan * .0009); S.cash -= z; n -= z; }
    S.hist.push({ d: S.day, net: n, cash: Math.round(S.cash) }); if (S.hist.length > 90) S.hist.shift();
    S.day++; S.peak = Math.max(S.peak || 0, S.cash); hausDay(S); nachhallDay(S, t => { S.msgs.unshift({ d: S.day, t }); hooks.toast(t); }); if (S.day % 3 === 0) refreshPool(S);
    if (S.day % 45 === 0) { const n = pick(NEWS); S.ecoT = clamp(1 + (S.ecoT - 1) * .5 + n[1], .72, 1.3); hooks.message('Wirtschaft', n[0]); } S.eco += (S.ecoT - S.eco) * .06;
    for (const c of new Set(S.hotels.map(h => h.city))) { const f = festNext(S, c); if (f[0] === 5) hooks.message('In fünf Tagen', `${f[1][4]} beginnt. Die Nachfrage steigt um ${Math.round((f[1][3] - 1) * 100)} %. Passe Preise und Personal an.`); }
    if (dateOf(S.day).m === 0 && dateOf(S.day).d === 1 && S.day > 1) { const y = S.hist.slice(-90).reduce((a, b) => a + b.net, 0), tax = Math.max(0, Math.round(y * .12)); S.cash -= tax; hooks.message('Neues Jahr', `Jahr ${dateOf(S.day).y} beginnt. Steuern auf das letzte Quartal: ${tax.toLocaleString('de-DE')} €.`); }
    if (S.cash < 0) { S.red++; if (S.red === 1 || S.red === 7) hooks.message('Konto im Minus', `Noch ${15 - S.red} Tage, dann bist du pleite. Nimm einen Kredit auf, verkaufe etwas oder senke Kosten.`); if (S.red >= 15) return hooks.broke(S); } else S.red = 0; for (const h of S.hotels) planArrivals(S, h); assiDay(S); hooks.day(S);
  }
  for (const h of S.hotels) {
    if (h.typ === 'bordell') { const b = h.bd; if (S.min === 1320 && b.offen && !b.zu && --b.ev <= 0) { b.ev = ri(3, 6); hooks.abend?.(h); } continue; }
    h.isWe = weekday(S) >= 4 && weekday(S) <= 5; if (h.open || h.guests.length) tick(S, h);
    if (h.open && S.min === 840) { const q = S.queue.find(q => q.h === h.id && q.day <= S.day); if (q) { S.queue = S.queue.filter(x => x !== q); const e = { id: q.id, ...STORIES[q.id], story: 1 }; if (!e.team || h.staff.length > 2) hooks.event(h, e); }
      else if (S.day % 6 === 0 && rnd() < .5) { const k = Object.keys(STORIES).find(k => STORIES[k].first && !(S.told[k] && S.day - S.told[k] < 420) && S.day >= STORIES[k].first * (S.order?.[k] ?? ((S.order ??= {})[k] = rr(.6, 2.2)))); if (k && (!STORIES[k].team || h.staff.length > 4)) { S.told[k] = S.day; hooks.event(h, { id: k, ...STORIES[k], story: 1 }); } } }
    clubTick(S, h); casinoTick(S, h); if (S.min === 1200 && festHeute(S, h)) hooks.fest ? hooks.fest(h) : festErgebnis(S, h, 0);
    if (h.open && S.min === 900 && S.day > 3 && S.day % 3 === 2 && h === S.hotels[Math.floor(S.day / 3) % S.hotels.length] && rnd() < .75) hooks.szene?.(h);
    if (h.open && S.min === 600 && --h.ev <= 0) {
      h.ev = ri(3, 5); const e = rollEvent(S, h); h.lastEv = e.id;
      if (h.manager && !h.manager.train) { const ok = e.offer ? (h.manager.honest < 45 ? 0 : 1) : e.o.findIndex(o => !o[1].mini && !(o[1].mood < -5) && !(o[1].rate < -4)), i = rnd() * 100 < h.manager.skill ? Math.max(0, ok) : e.o.length - 1, r = applyChoice(S, h, e, i); h.evNote = `${e.t}: ${e.o[i][0]}. ${e.offer ? '' : r}`; }
      else hooks.event(h, e);
    }
  }
}
export function openHotel(S, h) { h.open = true; planArrivals(S, h); h.arrivals = h.arrivals.filter(a => a.at > S.min); if (S.min > 1200) return; for (let i = 0; i < 3; i++) h.arrivals.unshift({ seg: 'tour', at: S.min + 10 * i + 10 }); h.arrivals.sort((a, b) => a.at - b.at); }
export const maxLoan = S => 60000 * S.level + S.hotels.reduce((s, h) => s + (h.own === 'kauf' ? h.value * .6 : 0), 0);
export function migrate(S) { for (const r of ['massage', 'sauna', 'croupier', 'animation']) if (S.pool && !S.pool.some(p => p.role === r)) for (let i = 0; i < 4; i++) S.pool.push(makePerson(S, r, undefined, (ROLES[r].extra.mix || 'fmfm')[i])); S.queue ??= []; S.told ??= {}; S.msgs ??= []; S.eco ??= 1; S.ecoT ??= 1; S.red ??= 0; S.bonds ??= {}; for (const b of Object.values(S.bonds)) if (b.n && !b.v) { bund(S, b, b.team ? 'team' : null); if (b.love > 30) { b.tel = 1; b.v = 'paar'; } } S.posts ??= []; S.apps ??= [];
  // Ältere Spielstände, in denen der Abend mit dem Makler abgebrochen ist: vormerken, damit er weitergehen kann
  if (S.abend === undefined) { S.abend = null; for (const o of Object.values(S.objekte || {})) { const b = S.bonds[o.p?.id]; if (o.merk && !o.merk.fl && b?.er && !b.n && !b.tel && S.day - o.merk.tag < 30) S.abend = { p: o.p, ort: 'zimmer', hitze: 50 }; } }
  for (const h of S.hotels) { h.areas.spiel ??= 0; h.areas.club ??= 0; h.areas.casino ??= 0; h.look ??= {}; h.pt ??= [1, 1, 1, 1, 1]; h.pf ??= {}; h.we ??= 0; h.cond ??= Object.fromEntries(Object.keys(h.areas).map(k => [k, 100])); h.cond.spiel ??= 100; h.cond.club ??= 100; h.cond.casino ??= 100; h.fc ??= h.floors.map(() => 100); } return S; }
export { clamp, pick, rr, ri, rnd, locQ };
