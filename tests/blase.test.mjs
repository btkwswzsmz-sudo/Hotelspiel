// Wer sagt was: Sprecher, Erzählung, Schauplätze und Kopfkino
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { zerlege } from '../js/blase.js'; import { ortIn, orte, ORTNAME, buehne } from '../js/detail.js'; import { KOPF } from '../js/nah.js'; import { g } from '../js/flirt.js'; import { nochmal } from '../js/frisch.js'; import { lautIn } from '../js/klang.js'; import * as M from '../js/sim.js';
const p = { name: 'Sophie Sommer', sex: 'f' }, z = t => zerlege(t, p).map(x => [x.w, x.n || '', x.r || '', x.t]);
assert.deepEqual(z('„Komm rein“, flüstert Sophie. „Es regnet.“'), [['p', '', 'flüstert', 'Komm rein. Es regnet.']]);
assert.deepEqual(z('„Gern“, sagst du. „Dann los“, sagt sie.').map(x => x[0]), ['du', 'p']);
assert.deepEqual(z('„Wir gehen“, bestimmt Sophie und legt dir die Hand auf den Rücken.').map(x => x[0]), ['p', 'e']);
assert.equal(z('„Zahlen, bitte“, sagt der Kellner.')[0][1], 'Der Kellner');
assert.deepEqual(z('Du nimmst ihre Hand. „Tut es noch weh?“ „Überall“, sagt sie.').map(x => x[0]), ['e', 'du', 'p']); assert.deepEqual(z('„Hast du geschaut?“ „Nein.“ „Ich schon“, sagt Sophie.').map(x => x[0]), ['p', 'du', 'p']);
// Alle Texte im Spiel: keine Anführungszeichen mehr in den Blasen, nichts Leeres
let n = 0; const J = new URL('../js/', import.meta.url); for (const f of fs.readdirSync(J)) { if (/figuren|stimme|klang|main|leben|blase|detail|frisch/.test(f)) continue; for (const m of fs.readFileSync(new URL(f, J), 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { const t = m[1]; if (!t.includes('„') || t.length < 19 || t.length > 500 || /=>|', '|\$\{|\(\)|\], \[|;\S/.test(t) || t.match(/„/g).length !== t.match(/“/g)?.length) continue; n++; for (const x of zerlege(g(t, p), p)) { assert(x.t && /[\p{L}\d]/u.test(x.t) || x.w !== 'e', t); if (x.w !== 'e') assert(!/[„“]/.test(x.t), t); } } } assert(n > 4000, 'Texte ' + n);
// Schauplätze
for (const [t, k] of [['Es regnet. Ihr steht unter dem Vordach.', 'tuer'], ['Ihr sitzt in einem kleinen Café.', 'cafe'], ['Sie zieht dich in den Aufzug.', 'lift'], ["Im Flur streitet der Staubsauger mit einer Steckdose.", null], ['Sie lächelt.', null]]) assert.equal(ortIn(t), k, t); assert.equal(orte.length, 20); for (const k of orte) { assert(ORTNAME[k]); assert(buehne(k).x < 5 && buehne(k).y < 4); }
for (const q of KOPF) { assert([1, 2, 3].includes(q.s) && q.a.length >= 3, q.t[0]); }
assert.match(nochmal('Regen. „Kommst du mit?“'), /„Kommst du mit\?“/); assert.equal(nochmal(''), ''); assert.equal(lautIn('seufzt leise'), 'seufzen');
assert.equal(g('{Seinen} {Seinem}', p), 'Ihren Ihrem');
{ let d = 0; for (let i = 0; i < 40; i++) { const S = M.newGame({ cash: 1e6 }); S.apps = []; for (let j = 0; j < 8; j++) S.apps.push({ ...M.makePerson(S, 'empfang') }); const V = S.apps.map(x => x.name.split(' ')[0]); d += V.length - new Set(V).size; } assert.equal(d, 0, 'doppelte Vornamen'); }
console.log(n, 'Texte zugeordnet, Schauplätze ok');
