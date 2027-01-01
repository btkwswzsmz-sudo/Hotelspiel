// Der rote Faden: Verträge halten, Gespräche bauen aufeinander auf, Abende gehen nur vorwärts, Kleidung im Text passt zum Bild
import assert from 'assert';
import * as M from '../js/sim.js'; import * as HA from '../js/handel.js'; import * as N from '../js/nachhall.js'; import * as FL from '../js/flirt.js'; import { useHeard } from '../js/frisch.js'; import { MOTIVE } from '../js/motive.js'; import { KLEID, GLUT, KOPF } from '../js/nah.js'; import { FIG } from '../js/figuren.js'; import { figur } from '../js/face.js';
import { neu, geht, schritt, traegt, motivPasst, kleidOk, sicht, KLEIDUNG, steht, morgens } from '../js/folge.js'; import { WEGE_N } from '../js/naechte.js';
const ort = i => ({ street: 'Testweg ' + i, near: 'Dom', area: 420, floors: 5, loc: { tour: 70, transit: 50, biz: 40, fair: 30, night: 60 }, b: i, x: 0, z: 0 }), rnd = Math.random, pick = L => L[Math.floor(rnd() * L.length)];
const sauber = (t, p) => assert(!/undefined|NaN|[{}]/.test(FL.g(t, p)), t);
// ---------- Verträge ----------
{ const S = M.newGame({ cash: 5e6 }); S.likes = 'alle'; useHeard(S); const Z = {}, z = k => Z[k] = (Z[k] || 0) + 1;
  for (let i = 0; i < 3000; i++) { S.day++; const o = HA.objekt(S, 'koeln', i, ort(i)), mode = i % 4 ? 'miete' : 'kauf'; o.offen = true; let D = new HA.Handel(S, 'koeln', ort(i), o, mode), q = D.start(), n = 0;
    while (q.mode !== 'ende' && n++ < 90) { q.text.filter(Boolean).forEach(t => sauber(t, o.p)); const a = pick(q.acts);
      if (a[0] === 'fl' && D.d.genug === 1) { const R = MOTIVE.flatMap(m => m.ruf).map(r => N.anrede(r, false)); if (R.includes(a[1])) assert(D.mE, 'Anspielung auf etwas, das nie erzählt wurde: ' + a[1]); }
      const erst = a[0] === 'erst', wort = erst && /Unterschreiben/.test(a[1]); q = D.choose(a); if (erst) { z(wort ? 'erst der Vertrag' : 'erst der Preis'); assert.equal(!!o.deal, wort, 'Was auf der Taste steht, muss passieren'); } }
    if (q.kind === 'ja') { z('unterschrieben'); assert.equal(o.deal.m, mode); const T = JSON.parse(JSON.stringify(S)); // auch nach Speichern und Laden
      for (const m of ['miete', 'kauf']) { const x = new HA.Handel(T, 'koeln', ort(i), HA.objekt(T, 'koeln', i, ort(i)), m).start(); assert.equal(x.mode, 'ende'); assert.equal(x.kind, 'hat'); x.text.forEach(t => sauber(t, o.p)); } }
    if (['spaeter', 'abend'].includes(q.kind)) { const m = o.merkA[mode], f = D.f, plan = D.plan, extra = D.extra; assert(m, 'nichts gemerkt'); S.day++; D = new HA.Handel(S, 'koeln', ort(i), o, mode); q = D.start(); let k = 0; while (q.acts?.length === 1 && q.acts[0][0] === 'weiter' && k++ < 6) q = D.choose(q.acts[0]); q.text.filter(Boolean).forEach(t => sauber(t, o.p)); assert(D.f <= f + 1e-9 && D.plan === plan && D.extra === extra, 'Stand verloren'); assert(!D.wo || q.acts);
      if (m.stand === 'einig') { z('einig, dann Vertrag'); assert(q.acts.some(a => a[0] === 'deal' && /Unterschreiben/.test(a[1])), 'Einigung vergessen: ' + q.text.join(' ')); } else z('mitten drin weiter');
      const an = mode === 'kauf' ? 'miete' : 'kauf', a = new HA.Handel(S, 'koeln', ort(i), o, an); assert(!a.heft()[an]); let w = a.start(); w.text.filter(Boolean).forEach(t => sauber(t, o.p)); assert(!a.schonDa, 'Mietpreis auf den Kauf übertragen'); }
    if (q.kind === 'abbruch') { z('Streit'); S.day += 6; const w = new HA.Handel(S, 'koeln', ort(i), o, mode).start(); assert(w.acts.some(a => a[0] === 'ton') || S.bonds[o.p.id], 'Streit vergessen'); } }
  console.log(Z); for (const k of ['unterschrieben', 'erst der Vertrag', 'erst der Preis', 'einig, dann Vertrag', 'mitten drin weiter', 'Streit']) assert(Z[k] > 5, k); }
// Einziehen verbraucht den Vertrag, und der ausgehandelte Preis gilt
{ const S = M.newGame({ cash: 5e6 }), o = HA.objekt(S, 'koeln', 1, ort(1)); o.deal = { m: 'miete', f: .8, plan: null, tag: 1 }; const t = HA.markt('koeln', ort(1), o), h = M.acquire(S, 'koeln', 1, ort(1), 'miete', 'T', o.deal); assert.equal(h.rent, Math.round(t.rent * .8 / 5) * 5); assert.equal(o.deal, null); }
// Eine vertagte Mietverhandlung im eigenen Hotel geht an derselben Stelle weiter
{ const S = M.newGame({ cash: 5e6 }); useHeard(S); const h = M.acquire(S, 'koeln', 1, ort(1), 'miete', 'T'); h.open = true; const o = { ...HA.objekt(S, 'koeln', 1, ort(1)), sperre: 0 }, D = new HA.Handel(S, 'koeln', h.site, o, 'miete', h); D.start(); D.f = .9; D.einig(['x']); D.spaeter(); const q = new HA.Handel(S, 'koeln', h.site, o, 'miete', h).start(); assert(q.acts.some(a => /Unterschreiben/.test(a[1]))); }
// ---------- Kleidung ----------
for (const f in FIG) assert(KLEIDUNG[f], 'ohne Kleidung: ' + f);
for (let i = 0; i < 300; i++) { const p = { name: 'K' + i, sex: i % 2 ? 'f' : 'm', age: 25 + i % 40 }, tr = traegt(p); assert(MOTIVE.filter(m => (m.sx === '*' || m.sx === p.sex) && motivPasst(m, tr)).length >= 5, figur(p)); assert(KLEID.filter((_, i) => kleidOk(neu(), tr)(i)).length >= 5); assert(KLEID.filter((_, i) => kleidOk(neu({ l: 1 }), tr)(i)).length >= 2); }
{ const tr = a => ({ a, hat: k => ({ rolli: 'C', anzug: 'KCHS' })[a].includes(k) || [...k].some(x => ({ rolli: 'C', anzug: 'KCHS' })[a].includes(x)) }); assert(!steht('{N} lockert die Krawatte.', tr('rolli'))); assert(steht('{N} lockert die Krawatte.', tr('anzug'))); assert(steht('{N} öffnet deinen obersten Knopf.', tr('rolli'))); }
const B = neu({ k: 2, l: 1, q: 1 }); assert(!geht(B, '{N} löst deinen Gürtel.') && !geht(B, '„Tanz mit mir“, sagt {er}.') && !geht(B, 'Der erste Kuss ist kaum einer.') && !geht(neu(), 'Ihr liegt nebeneinander.')); assert([...GLUT[4]].filter(t => geht(B, t)).length > 4 && KOPF.filter(k => k.s === 3 && geht(B, k.t)).length > 3);
assert.equal(sicht(B).art, 'bett'); assert.equal(sicht(neu()).art, ''); assert.equal(sicht(neu({ k: 2 })).art, 'gesicht'); assert.equal(sicht(morgens('{N} steht in der Küche und brät Eier.')).art, ''); assert.equal(sicht(morgens('„Was war das?“, murmelt {N} in dein Kissen.')).art, 'bett');
for (const w of WEGE_N) assert(w.every((x, i) => !i || x >= w[i - 1]), 'Abend läuft rückwärts ' + w);
// ---------- Abende gehen nur vorwärts ----------
{ const S = M.newGame({}); S.likes = 'alle'; useHeard(S); let n = 0, rueck = 0, heiss = 0, zug = 0; const bsp = [];
  for (let i = 0; i < 1500; i++) { const b = N.bund(S, { id: 'n' + i, name: 'Kim Test' + i, sex: i % 2 ? 'f' : 'm', age: 35, typ: 'witwe' }, 'immo'), s = new FL.Scene(M.rnd, b, ['zimmer', 'bar', 'salon', 'team'][i % 4], '', S.naechte ??= {}, { S, ...(i % 3 ? { art: 'handel', hitze: 70 } : {}) }); let q = s.start(), c = 0, k = 0, l = 0;
    for (;;) { assert(q.z && q.z.k >= k && (q.z.l >= l || q.mode === 'nacht'), 'Zustand läuft rückwärts'); const T = q.text.filter(Boolean).join(' ').replace(/„[^“]*“/g, ''); if (q.mode !== 'ende') { n++; if (k > 1 && /Gürtel|Kn[oö]pf|Reißverschluss|Krawatte|zieht dir das Hemd|deinem Hemd|Treppe|tanzt/.test(T) || l && /steht auf|an die Tür|gegen die Tür|Tanz|Sofa/.test(T)) { rueck++; if (bsp.length < 4) bsp.push(T.slice(0, 160)); } } if (q.z.l && !l) zug++; k = q.z.k; l = q.z.l; if (q.mode === 'ende') break; assert(c++ < 90 && q.acts.length); q = s.choose(pick(q.acts)); }
    if (q.kind === 'hot') { heiss++; assert(k === 2 && l === 1); } }
  console.log(`${n} Seiten am Abend, ${rueck} Rückschritte, ${heiss} Nächte`, bsp); assert(rueck / n < .006 && heiss > 300); }
console.log('ok');
