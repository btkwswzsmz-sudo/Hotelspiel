// Beziehungen, Telefon, private Dates, Flirts mit Folgen
import assert from 'node:assert/strict'; import * as M from '../js/sim.js'; import * as HA from '../js/handel.js'; import * as B from '../js/haus.js'; import * as G from '../js/gunst.js'; import * as C from '../js/club.js';
import * as N from '../js/nachhall.js'; import { Rendezvous, RAEUME, raeume } from '../js/date.js'; import { Scene, g, newBond } from '../js/flirt.js'; import { MOODS } from '../js/face.js';
const orte = i => ({ street: 'Testweg ' + i, near: 'Dom', area: 420, floors: 5, loc: { tour: 70, transit: 50, biz: 40, fair: 30, night: 60 }, b: i }), pers = (i, sex = i % 2 ? 'f' : 'm') => ({ id: 'e' + i, name: 'Kim Test', sex, age: 35, ch: sex === 'f' ? 'f1' : 'm1', typ: 'witwe', x: 1 });
const pruef = (t, p) => { t = g(String(t), p); assert(!/undefined|NaN|[{}[\]|]|=>|\[object/.test(t), t); return t; };
function lauf(D, p, wahl = q => M.pick(q.acts), max = 90) { let q = D.start(), n = 0; const T = []; for (;;) { if (q.mode === 'vermitteln') return { ...q, T, n }; assert(!q.mood || MOODS[q.mood], q.mood); const t = q.text.filter(Boolean); assert(t.length || q.mode === 'ende', 'leer'); T.push(...t.map(x => pruef(x, p))); if (q.mode === 'ende') return { ...q, T, n }; assert(q.acts.length && n++ < max, 'Schleife'); q.acts.forEach(a => pruef(a[1], p)); q = D.choose(wahl(q)); } }
const neu = () => { const S = M.newGame({ cash: 5e6 }), h = M.acquire(S, 'koeln', 1, orte(1), 'miete', 'Test'); h.open = true; for (const k in h.areas) h.areas[k] = 2; return [S, h]; };

// Szenen mit Vorgeschichte, Morgen danach, Anrufe, Dates über viele Abende
const E = {}, z = k => E[k] = (E[k] || 0) + 1; for (let i = 0; i < 250; i++) {
  const [S, h] = neu(), p = pers(i), b = N.bund(S, p, ['immo', 'gast', 'amt', 'kauf', 'selbst', 'club', 'team'][i % 7]);
  for (let e = 0; e < 14; e++) {
    S.day += M.ri(1, 9); z('stand ' + N.stand(S, b)); const F = e % 3 ? { S } : { S, art: ['handel', 'amt', 'date', 'sonst'][e % 4], hitze: M.ri(0, 100), tief: e % 2 }, sc = new Scene(M.rnd, b, M.pick(['bar', 'zimmer', 'salon', 'team']), 'Lou', S.naechte ??= {}, F), q = lauf(sc, p); q.after.forEach(t => pruef(t, p)); z('szene ' + q.kind); b.last = S.day;
    if (q.kind === 'hot') { const r = lauf(new N.Morgen(S, b, q.kind), p); if (r.tel) z('nummer'); } b.tel ||= e > 1; S.day += e % 5 === 4 ? 27 : 3; z('stand ' + N.stand(S, b));
    if (b.tel) { const a = lauf(new N.Anruf(S, b, { miete: i % 3 === 0, kauf: true }), p); z('anruf ' + (a.kind || 'aus')); if (a.kind === 'date') { const R = raeume(S); assert(R.length > 7); const d = lauf(new Rendezvous(S, b, M.pick(R).k), p); z('date ' + d.kind); assert(d.n > 7); } }
    for (let t = 0; t < 3; t++) { S.day += 4; N.nachhallDay(S, t => pruef(t, p)); } z('stand ' + N.stand(S, b)); if (!S.bonds[b.id]) S.bonds[b.id] = b;
  }
  assert(JSON.stringify(b).length < 1500, JSON.stringify(b));
}
console.log(E); for (const k of ['stand verliebt', 'stand gut', 'stand verletzt', 'stand wartet', 'date hot', 'date nur', 'anruf gef', 'szene hot', 'nummer']) assert(E[k] > 10, k);

// Ehrlich leicht nehmen verletzt nie, verschwinden und vergessene Anrufe schon
{ const [S] = neu(); for (let i = 0; i < 200; i++) { const b = N.bund(S, pers(i), 'immo'); b.n = 1; b.will = 'mehr'; b.love = 40; const D = new N.Morgen(S, b, 'hot'); D.start(); D.choose(['leicht']); assert(b.v !== 'verletzt'); b.v = 'offen'; D.choose(['weg']); assert.equal(b.v, 'verletzt'); b.v = 'offen'; D.choose(['ruf']); assert(b.tel && b.ver); S.day += 12; N.nachhallDay(S, () => {}); assert.equal(b.v, 'verletzt'); let n = 0; while (b.v === 'verletzt' && n++ < 200) N.klaere(S, b, 0); assert.equal(b.v, 'leicht'); } }

// Wirkung auf das Geschäft: gute Kontakte bekommen im Schnitt bessere Preise, verletzte schlechtere
{ const P = {}; for (const v of ['fremd', 'verliebt', 'verletzt']) { let s = 0, n = 0; for (let i = 0; i < 2500; i++) { const S = M.newGame({ cash: 3e6 }), o = HA.objekt(S, 'koeln', i % 12, orte(i)); if (v !== 'fremd') { const b = N.bund(S, o.p, 'immo'); b.n = 2; b.tel = 1; b.love = 70; b.v = v === 'verliebt' ? 'paar' : v; b.last = S.day; } const D = new HA.Handel(S, 'koeln', orte(i), o, 'miete'), q = lauf(D, o.p, q => M.pick(q.acts.filter(a => a[0] !== 'kl' || v !== 'verletzt' || a[2] > 2).length ? q.acts.filter(a => a[0] !== 'kl' || a[2] > 2) : q.acts)); if (q.kind === 'ja') { s += q.deal.f; n++; } else if (q.kind === 'abbruch') { s += 1; n++; } } P[v] = s / n; } console.log('Preis je Beziehung', P); assert(P.verliebt < P.fremd - .015 && P.verletzt > P.fremd + .015); }

// In einem Gespräch sagt niemand zweimal denselben Satz, auch nicht nach Flirt, Rückkehr und Vertrag
{ let dop = 0, mit = 0, nachVertrag = 0; for (let i = 0; i < 2000; i++) { const S = M.newGame({ cash: 3e6 }), o = HA.objekt(S, 'koeln', i % 12, orte(i)), D = new HA.Handel(S, 'koeln', orte(i), o, 'miete'), q = lauf(D, o.p, q => q.acts.find(a => ['fl', 'kn'].includes(a[0]) && i % 4) || M.pick(q.acts)); const L = q.T.filter(t => t.length > 60); if (new Set(L).size < L.length) { dop++; if (dop < 4) console.log('doppelt:', L.find((x, j) => L.indexOf(x) < j)); } if (D.m) mit++; if (D.fest && q.flirt) nachVertrag++; } console.log({ dop, mit, nachVertrag }); assert(dop < 20 && mit > 900 && nachVertrag > 30); }

// Andere Gespräche: Flirt führt zu einer Begebenheit, Bekannte werden wiedererkannt, Verletzte reden zuerst darüber
{ let sz = 0; for (let i = 0; i < 1500; i++) { const [S, h] = neu(); let D, p, art; if (i % 3 === 0) { p = B.kaeufer(S, h)[0]; D = new B.Verkauf(S, h, p); art = 'kauf'; } else if (i % 3 === 1) { const a = M.pick(Object.keys(G.AMT)); D = new G.Gunst(S, h, a); p = D.p; art = 'amt'; } else { p = C.mieter(S); D = new C.Miete(S, h, p); art = 'club'; }
    if (i % 2) { const b = N.bund(S, p, art); b.n = 1; b.love = 50; b.v = i % 5 ? 'paar' : 'verletzt'; b.kon = S.day; } let w = 0; const F = N.funken(D, S, p, art, v => w += v), q = lauf(F, p, q => q.acts.find(a => ['fl', 'flirt', 'fk'].includes(a[0])) || M.pick(q.acts)); if (S.bonds[p.id]?.er) sz++; if (i % 2) assert(w); } console.log('Begebenheiten', sz); assert(sz > 300); }
console.log('ok');
