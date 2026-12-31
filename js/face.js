// Figuren im Gespräch: vorberechnete, gemalte Bilder (assets/figuren). Je Figur und Kleidung ein Blatt mit neun Einstellungen.
// Wer einmal ein Gesicht hat, behält es: Das Buch S.figs merkt sich Name -> Figur. Alle Figuren sind erwachsen.
import { CHAR_SEX } from './data.js';
import { FIG, ZEILEN } from './figuren.js';
import { inTracht, suedlich } from './haus.js';
const TONE = { Business_Female_01: 'd', Male_Adult_12: 't' }, dunkel = t => t === 'd' || t === 't';
const GRUPPE = { empfang: 'U', fahrer: 'U', manager: 'U', service: 'S', kueche: 'K', technik: 'T', reinigung: 'R', wellness: 'R', massage: 'R', sauna: 'R', begleitung: 'B', croupier: 'S', animation: 'B' };
// Einstellungen im Blatt: 0 ruhig, 1 lachend, 2 ernst, 3 nachdenklich, 4 staunend, 5 traurig, 6 verärgert, 7 Flirt nah, 8 Lächeln nah
export const MOODS = { ruhig: [0, 8], laecheln: [8, 1], froh: [1, 8], flirt: [7, 8], warm: [8, 7], skeptisch: [3, 0], ernst: [2, 0], sauer: [6, 2], traurig: [5, 5], staunen: [4, 4], muede: [5, 0] };
const NASS = { bad: 'b', mantel: 'm' };
let buch = {}; const ohne = new WeakMap(), zuletzt = []; let fest = new Set();
let team = false, sued = false; const TRACHT = { service: 1, empfang: 1, begleitung: 1, manager: 1 }, hash = s => { let h = 7; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
export function setBook(S, stadt) { const H = (S.hotels || []).find(h => h.id === S.cur); team = !stadt && inTracht(H); sued = suedlich(stadt ? { city: stadt } : H); buch = S.figs ||= {}; const L = Object.keys(buch); if (L.length > 400) L.slice(0, L.length - 400).forEach(k => delete buch[k]); fest = new Set((S.hotels || []).flatMap(h => [...(h.staff || []), h.manager, ...(h.sh?.partners || []), ...(h.bd?.leute || [])]).filter(Boolean).map(p => p.name)); }
export function figur(p) {
  const sex = p.sex || CHAR_SEX[p.ch] || 'f', key = p.name && p.name + '|' + sex; let id = key ? buch[key] : ohne.get(p); if (id && FIG[id]) return id;
  const g = GRUPPE[p.role || p.job], alter = p.age || 34, dk = dunkel(TONE[p.ch]), W = {}; [...fest].forEach(n => { const f = buch[n + '|' + sex]; if (f) W[f] = (W[f] || 0) + 5; }); zuletzt.forEach((f, i) => W[f] = (W[f] || 0) + 4 * (i + 1) / zuletzt.length);
  let best = 1e9; for (const f in FIG) { const F = FIG[f]; if (F.s !== sex) continue; const s = (g ? (F.g === g ? 0 : 'KT'.includes(g) ? 30 : 9) : F.g === 'G' || F.g === 'B' ? 0 : 5) + Math.abs(F.a - alter) / 7 + (dk && !dunkel(F.t) ? 2.5 : 0) - (F.b.t !== undefined ? team && TRACHT[p.role || p.job] ? 12 : sued ? 1.5 : 0 : 0) + (W[f] || 0) + Math.random() * 1.2; if (s < best) { best = s; id = f; } }
  zuletzt.push(id); if (zuletzt.length > 14) zuletzt.shift(); if (key) buch[key] = id; else ohne.set(p, id); return id;
}
// Kleidung: Rolle passt zur Figur -> Arbeitskleidung, sonst privat
// Im Schwimmbad Bademode (Rolle bad), im Wellnessbereich Bademantel (Rolle mantel)
export const blatt = (p, role = p.role) => { const id = figur(p), F = FIG[id], g = GRUPPE[role]; if (NASS[role]) return [id, NASS[role]]; if (F.b.t !== undefined && (g ? team && TRACHT[role] : (role === 'gast' || role === 'abend') && sued && hash(p.name) % 5 < 2)) return [id, 't']; return [id, g && F.b.a !== undefined && (g === F.g || F.b.p === undefined) ? 'a' : F.b.p !== undefined ? 'p' : 'a']; };
// Mehrere Blätter liegen untereinander in einer Datei: [Datei, Platz, Anzahl]
const ort = (id, k) => { const D = FIG[id].d, e = Object.keys(D).find(e => D[e].includes(k)); return [`assets/figuren/${id}${e}.webp`, D[e].indexOf(k), D[e].length]; };
export const datei = (p, role) => ort(...blatt(p, role))[0];
const MIES = { sauer: 1, ernst: 1, traurig: 1, muede: 1 };
// crop: Miniatur, sonst ganze Ansicht; n wählt bei gleicher Stimmung eine andere Einstellung
export function face(p, { role = p.role, mood = 'ruhig', crop = false, n = 0, cls = '' } = {}) {
  const [id, k] = blatt(p, role);
  if (crop) { const i = FIG[id].b[k], x = (i % 6) * 2 + (MIES[mood] || 0), y = Math.floor(i / 6); return `<i class="face mini ${cls}" aria-hidden="true" style="background-size:1200% ${ZEILEN * 100}%;background-position:${(x / 11 * 100).toFixed(3)}% ${(ZEILEN > 1 ? y / (ZEILEN - 1) * 100 : 0).toFixed(3)}%"></i>`; }
  const L = MOODS[mood] || MOODS.ruhig, c = L[n % 2], [f, i, z] = ort(id, k); return `<i class="face ${cls}" aria-hidden="true" style="background-image:url(${f});background-size:300% ${z * 300}%;background-position:${(c % 3) * 50}% ${((i * 3 + Math.floor(c / 3)) / (z * 3 - 1) * 100).toFixed(3)}%"></i>`;
}
// Kleidung folgt dem Text: Wer dort den Bademantel anzieht, trägt ihn auch im Bild. basis ist die Kleidung, mit der das Gespräch begann
export const ALLTAG = /\bRock\b|Rocks|Kleid(?!er)|Hemd|Bluse|Krawatte|Reißverschl|Knopf|Knöpf|Strumpf|Strümpf|Schuh|Absatz|Absätz|Jacke|Ärmel|Revers|Hose(?!n?boden)|Sakko|Weste|Uniform|Schürze/;
export function gewand(text, jetzt, basis) {
  if (!['gast', 'abend', 'bad', 'mantel'].includes(basis)) return jetzt;
  if (/zieht den Bademantel aus/.test(text)) return 'bad';
  if (/(\bim|\beinen|in den) (Hotel)?[Bb]ademantel|den weißen Bademantel auf|Der Bademantel ist (zu groß|weiß)|zieht euch Rücken an Rücken um|„Beim Zumachen“/.test(text)) return 'mantel';
  return jetzt === 'mantel' && !NASS[basis] && ALLTAG.test(text) ? basis : jetzt;
}
