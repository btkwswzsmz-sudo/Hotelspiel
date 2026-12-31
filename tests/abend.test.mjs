// Alter Spielstand: Abend mit dem Makler brach ohne eigenes Hotel ab. Er muss vorgemerkt sein, und niemand sonst
import * as M from '../js/sim.js'; import * as HA from '../js/handel.js'; import * as NA from '../js/nachhall.js'; import { MOTIVE } from '../js/motive.js'; import assert from 'assert';
const s = { street: 'x', area: 420, floors: 6, near: 'y', loc: { tour: 60, transit: 60, fair: 40, night: 50, biz: 50 }, x: 0, z: 0 };
const bau = f => { const S = M.newGame({ cash: 1e6 }), o = HA.objekt(S, 'berlin', 2, s), D = new HA.Handel(S, 'berlin', s, o, 'miete'); D.merken(); f(S, o); delete S.abend; return M.migrate(JSON.parse(JSON.stringify(S))); };
const a = bau((S, o) => NA.merke(S, NA.bund(S, o.p, 'immo'), MOTIVE[0])); assert(a.abend?.p.name); assert.equal(bau(() => {}).abend, null);
assert.equal(bau((S, o) => { const b = NA.bund(S, o.p, 'immo'); NA.merke(S, b, MOTIVE[0]); b.tel = 1; }).abend, null);
a.abend = null; assert.equal(M.migrate(a).abend, null); console.log('ok');
