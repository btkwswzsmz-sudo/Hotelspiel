// Gesprächsvielfalt: Jede Gesprächsart hat weit über 100 inhaltlich verschiedene Wege, und zwei Gespräche hintereinander gleichen sich nicht
import assert from 'assert';
import * as M from '../js/sim.js'; import * as HA from '../js/handel.js'; import * as B from '../js/haus.js'; import * as G from '../js/gunst.js'; import * as C from '../js/club.js'; import * as N from '../js/nachhall.js'; import * as DA from '../js/date.js'; import * as FL from '../js/flirt.js'; import * as J from '../js/jobs.js'; import * as SH from '../js/stunden.js'; import * as Z from '../js/spielzimmer.js'; import * as RG from '../js/regie.js'; import { useHeard } from '../js/frisch.js'; import { ANDERS, MUSTER } from '../js/einschub.js';
const orte = i => ({ street: 'Testweg ' + i, near: 'Dom', area: 420, floors: 5, loc: { tour: 70, transit: 50, biz: 40, fair: 30, night: 60 }, b: i, x: 0, z: 0 }), pers = i => ({ id: 'e' + i, name: 'Kim Test', sex: i % 2 ? 'f' : 'm', age: 35, ch: i % 2 ? 'f1' : 'm1', typ: 'witwe', x: 1, mood: 60, energy: 70, charm: 60, trust: 50 });
const neu = () => { const S = M.newGame({ cash: 5e6 }); S.level = 5; S.likes = 'alle'; useHeard(S); const h = M.acquire(S, 'koeln', 1, orte(1), 'miete', 'Test'); h.open = true; for (const k in h.areas) h.areas[k] = 2; return [S, h]; };
// Andere Worte für dieselbe Antwort und andere Zahlen zählen nicht als neuer Weg
const ZUR = Object.fromEntries(Object.entries(ANDERS).flatMap(([k, V]) => V.map(v => [v, k])));
const norm = t => String(t).replace(/[\d.,]+( ?€| ?%)?/g, '#').trim(), weg = a => ['w', 'kn', 'fk', 'arg', 'lz', 'mz', 'mo', 'pa', 'regie', 'thema', 'talk'].includes(a[0]) ? a[0] + norm(ZUR[a[1]] || a[1]) : a[0] === 'fm' ? 'fm' + a[2] : a[0];
const zufall = q => { const A = q.acts.filter(a => a[0] !== 'stop'); return M.pick(A.length ? A : q.acts); }, MEID = ['genug', 'stop', 'deal', 'spaeter'], flirtig = q => q.acts.find(a => a[0] === 'fl') || M.pick(q.acts.filter(a => !MEID.includes(a[0])).length ? q.acts.filter(a => !MEID.includes(a[0])) : q.acts);
const reg = (D, S, wer, eigen) => RG.regie(D, { S, wer, eigen, plus() {} });
const lauf = (D, wahl) => { let q = D.start(), n = 0; const T = [], A = [], W = []; for (;;) { if (q.mode === 'vermitteln') break; assert(n++ < 90); q.text.filter(Boolean).forEach(t => { const x = FL.g(t, { name: 'Kim Test', sex: 'f' }); assert(!/undefined|NaN|[{}]/.test(x), x); T.push(norm(t)); }); if (q.mode === 'ende') { W.push('E' + q.kind); break; } assert(q.acts.length); q.acts.forEach(a => { const x = FL.g(a[1], { name: 'Kim Test', sex: 'f' }); assert(!/undefined|NaN|[{}]/.test(x), x); }); A.push(...q.acts.map(a => norm(a[1]))); const a = wahl(q); W.push(weg(a)); q = D.choose(a); } return { T, A, W: W.join('>') }; };
const R = {
  'Miete und Kauf': [(S, h, i) => new HA.Handel(S, 'koeln', orte(i), HA.objekt(S, 'berlin', i, orte(i)), i % 2 ? 'miete' : 'kauf'), zufall],
  'Verhandlung mit Flirt': [(S, h, i) => { const o = HA.objekt(S, 'berlin', i, orte(i)); o.offen = true; return new HA.Handel(S, 'koeln', orte(i), o, 'miete'); }, flirtig],
  'Neue Miete': [(S, h, i) => new HA.Handel(S, 'koeln', h.site, { ...HA.objekt(S, 'koeln', i, h.site), sperre: 0 }, 'miete', h), zufall],
  'Hotelverkauf': [(S, h, i) => reg(new B.Verkauf(S, h, B.kaeufer(S, h)[i % 3]), S, 'g', 'verkauf'), zufall],
  'Begegnung': [(S, h, i) => new FL.Scene(M.rnd, FL.newBond(M.rnd, pers(i)), ['bar', 'zimmer', 'salon', 'team'][i % 4], '', S.naechte ??= {}, { S }), zufall],
  'Abend nach dem Geschäft': [(S, h, i) => new FL.Scene(M.rnd, N.bund(S, pers(i), 'immo'), 'zimmer', '', S.naechte ??= {}, { S, art: 'handel', hitze: 55 }), zufall],
  'Morgen danach': [(S, h, i) => { const b = N.bund(S, pers(i), 'immo'); b.n = 1; return new N.Morgen(S, b, 'hot'); }, zufall],
  'Telefon': [(S, h, i) => { const b = N.bund(S, pers(i), 'immo'); b.n = 1; b.love = 45; b.tel = 1; return new N.Anruf(S, b, { miete: true, kauf: true }); }, zufall],
  'Privates Date': [(S, h, i) => { const b = N.bund(S, pers(i), 'immo'); b.n = 1; b.love = 45; return new DA.Rendezvous(S, b, M.pick(DA.raeume(S)).k); }, zufall],
  'Polizei, Presse, Nachbarn': [(S, h, i) => { h.gunst = null; return reg(new G.Gunst(S, h, Object.keys(G.AMT)[i % 3]), S, 'g', 'gunst'); }, zufall],
  'Club vermieten': [(S, h) => reg(new C.Miete(S, h, C.mieter(S)), S, 'g', 'club'), zufall],
  'Anfrage Spielzimmer': [(S, h) => reg(new Z.Ruecksprache(S, h, Z.neueAnfrage(S, h)), S, 'g', 'spiel'), zufall],
  'Vorstellungsgespräch': [(S, h) => reg(new J.Interview(S, h, J.applicant(S, { h: 1, role: M.pick(['empfang', 'kueche', 'service', 'reinigung']), ad: 1, tone: 'frech' })), S, 't'), zufall],
  'Stundenhotel-Vertrag': [(S, h) => reg(new SH.Deal(S, h, SH.makePartner(S)), S, 'l', 'stunden'), zufall],
};
for (const [k, [f, w]] of Object.entries(R)) {
  const [S, h] = neu(), W = new Set, z = 600; let dT = 0, dA = 0, alt = null; for (let i = 0; i < z; i++) { S.cash = 5e6; S.day += 4; const r = lauf(f(S, h, i), w); W.add(r.W); if (alt) { const T = r.T.filter(t => t.length > 25), A = r.A.filter(t => t.length > 12); dT += T.filter(t => alt.T.includes(t)).length / Math.max(1, T.length); dA += A.filter(t => alt.A.includes(t)).length / Math.max(1, A.length); } alt = r; }
  console.log(k.padEnd(26), `${W.size} verschiedene Wege in ${z} Gesprächen, wie im vorigen Gespräch: Texte ${Math.round(dT / z * 100)} %, Antworten ${Math.round(dA / z * 100)} %`); assert(W.size > 200, k); assert(dT / z < .12 && dA / z < .4, k);
}
console.log('ok');
// Der zweite Teil eines Anliegens kommt nie ohne den ersten
{ const { ABLAUF } = await import('../js/verlauf.js'); for (const o of ABLAUF) assert(!o.includes('K') || o.indexOf('A') > -1 && o.indexOf('A') < o.indexOf('K'), o); }
// Roter Faden: Eine Verhandlung hat höchstens ein Thema zwischen Begrüßung und Preis, eine Begegnung höchstens einen Themenwechsel, und nur eine kleine Zwischenszene je Gespräch
{ const { ABLAUF } = await import('../js/verlauf.js'); for (const o of ABLAUF) assert(o.replace(/[RL]/g, '').replace('AK', 'A').length === 1, o);
  const [S, h] = neu(); S.naechte = {}; for (let i = 0; i < 800; i++) {
    S.day += 3; const s = new FL.Scene(M.rnd, FL.newBond(M.rnd, pers(i)), ['bar', 'zimmer', 'salon', 'team'][i % 4], '', S.naechte, { S }), B = s.bau.map(x => x[0]), vor = B.slice(0, B.indexOf('hin')); assert(B.includes('hin')); assert(B.filter(x => x === 'weile').length <= 1); if (s.nacht) assert(/^(nacht,?)+(weile,reif)?$/.test(vor.join()), vor.join()); else assert(vor.indexOf('motiv') > -1 && vor.lastIndexOf('motiv') === vor.indexOf('motiv') + 1, vor.join());
    for (const t of [s.zeile()]) assert(!/\?“|Nenn mir|Erzähl mir|Überrasch mich/.test(t), t);
    const D = reg(new G.Gunst(S, h, Object.keys(G.AMT)[i % 3]), S, 'g', 'gunst'); let q = D.start(), n = 0, z = 0, in_ = false; while (q.mode !== 'ende' && n++ < 60) { const r = q.acts.some(a => a[0] === 'regie'); if (r && !in_) z++; in_ = r; q = D.choose(zufall(q)); } h.gunst = null; assert(z <= 1, 'Zwischenszenen ' + z); } console.log('roter Faden ok'); }
