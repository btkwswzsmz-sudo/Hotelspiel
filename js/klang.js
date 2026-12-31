// Ton im Gespräch: Musik, Raumgeräusch und kleine Klänge entstehen im Gerät (keine Tondateien, läuft offline).
// Stimmen: zehn eigene, im Gerät gerechnete Stimmen (js/stimme_werk.js, einmal laden) oder, solange sie fehlen, die deutschen Systemstimmen des Geräts lesen die Dialoge vor, je Figur mit eigener Stimmlage.
const get = k => { try { return localStorage.getItem('hotel-' + k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem('hotel-' + k, v); } catch {} };
export const ton = { musik: get('musik') !== '0', stimme: get('stimme') !== '0', eigen: get('eigen') === '1' };
let A, out, bus, room, verb, timer, amb = [], step = 0, next = 0, ort = 'lobby', laune = 'ruhig', on = false, ducked = false;
const hz = n => 440 * 2 ** ((n - 69) / 12), rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];

function ctx() {
  if (A) return A; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; A = new C(); out = A.createDynamicsCompressor(); out.connect(A.destination);
  bus = A.createGain(); bus.gain.value = 0; bus.connect(out); room = A.createGain(); room.gain.value = 0; room.connect(out);
  const n = A.sampleRate * 1.8 | 0, b = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * (1 - i / n) ** 3; }
  verb = A.createConvolver(); verb.buffer = b; const w = A.createGain(); w.gain.value = .35; verb.connect(w); w.connect(bus); return A;
}
// iOS gibt Ton und Stimme erst nach einer Berührung frei.
globalThis.addEventListener?.('pointerdown', () => { if (ton.musik || eigen.z === 'bereit') { ctx(); if (A?.state !== 'running') A?.resume?.().catch(() => {}); } if (!warm && ton.stimme && window.speechSynthesis) { warm = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } }, { capture: true });
globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden) { stumm(); A?.suspend?.(); } else if (on && ton.musik) A?.resume?.(); });
let warm = false;

function note(t, n, d, v, type = 'sine', cut = 1800, to = bus) {
  const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = type; o.frequency.value = hz(n); o.detune.value = rnd() * 6 - 3; f.type = 'lowpass'; f.frequency.value = cut;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(f); f.connect(g); g.connect(to); if (to === bus) g.connect(verb); o.start(t); o.stop(t + d + .05);
}
const epiano = (t, n, d, v) => { note(t, n, d, v, 'sine', 3000); note(t, n + 12, d * .4, v * .22, 'sine', 4000); note(t, n, d * .7, v * .18, 'triangle', 1200); };
function pad(t, n, d, v) { const o = A.createOscillator(), p = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = p.type = 'triangle'; o.frequency.value = p.frequency.value = hz(n); p.detune.value = 9; f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(0, t + d); o.connect(f); p.connect(f); f.connect(g); g.connect(bus); g.connect(verb); for (const x of [o, p]) { x.start(t); x.stop(t + d + .05); } }
let noiseBuf; const noise = () => { if (!noiseBuf) { const n = A.sampleRate * 3; noiseBuf = A.createBuffer(1, n, A.sampleRate); const d = noiseBuf.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .97 + (rnd() * 2 - 1) * .03; d[i] = l * 6; } } const s = A.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.loopStart = 0; return s; };
function besen(t, v) { const s = noise(), f = A.createBiquadFilter(), g = A.createGain(); f.type = 'highpass'; f.frequency.value = 5200; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .16); s.connect(f); f.connect(g); g.connect(bus); s.start(t, rnd() * 2); s.stop(t + .2); }

// Akkorde: Grundton, Töne. Drei Stimmungen, dazu Tempo und Instrumente je Ort.
const AKK = {
  hell: [[[48, [64, 67, 71, 74]], [45, [60, 64, 67, 71]], [50, [60, 65, 69, 72]], [43, [59, 65, 69, 74]]], [[41, [60, 64, 69, 72]], [43, [59, 62, 67, 71]], [40, [62, 67, 71, 74]], [45, [60, 64, 67, 72]]]],
  warm: [[[50, [60, 65, 69, 76]], [43, [59, 65, 69, 76]], [48, [59, 64, 67, 74]], [45, [61, 67, 70, 76]]], [[46, [62, 65, 69, 72]], [45, [60, 64, 67, 72]], [43, [58, 62, 65, 69]], [48, [58, 64, 69, 74]]]],
  ernst: [[[45, [60, 64, 69, 71]], [41, [60, 64, 69, 72]], [38, [57, 62, 65, 69]], [40, [56, 62, 64, 71]]]],
};
const FARBE = { froh: 'hell', laecheln: 'hell', ruhig: 'hell', staunen: 'hell', flirt: 'warm', warm: 'warm', muede: 'warm', ernst: 'ernst', skeptisch: 'ernst', sauer: 'ernst', traurig: 'ernst' };
const ORT = { lobby: { bpm: 76, besen: 0, bass: 0 }, bar: { bpm: 68, besen: 1, bass: 1 }, lounge: { bpm: 58, besen: 1, bass: 1 }, room: { bpm: 52, besen: 0, bass: 0 }, club: { bpm: 118, besen: 1, bass: 1, kick: 1 }, casino: { bpm: 64, besen: 1, bass: 1 } };
let folge = AKK.hell[0], farbe = 'hell';
function takt() {
  if (!A || !on) return; if (next < A.currentTime) next = A.currentTime + .08; const O = ORT[ort] || ORT.lobby, b = 60 / O.bpm;
  while (next < A.currentTime + .7) {
    const s = step % 16, bar = Math.floor(s / 4), k = s % 4; if (s === 0) { farbe = FARBE[laune] || 'hell'; folge = pick(AKK[farbe]); } const [r, C] = folge[bar], t = next;
    if (k === 0) { C.forEach(n => pad(t, n - 12, b * 4.3, ort === 'room' ? .02 : .012)); if (rnd() < .85) C.forEach((n, i) => epiano(t + i * (ort === 'room' ? .09 : .025), n, 2.6, .035)); if (!O.bass) note(t, r - 0, 2.4, .07, 'sine', 500); }
    else if (rnd() < (farbe === 'ernst' ? .22 : .42)) epiano(t + (rnd() < .4 ? b * .66 : 0), pick(C) + (rnd() < .4 ? 12 : 0), 1.7, .028);
    if (O.kick) note(t, 29, .22, .3, 'sine', 160); if (O.bass) note(t, [r, r + 7, r + 12, r + (rnd() < .5 ? 7 : 10)][k] - 12, .8, .11, 'triangle', 420); if (O.besen) { besen(t, k % 2 ? .05 : .025); if (k % 2) besen(t + b * .66, .02); }
    step++; next += b;
  }
}
function umgebung(o) {
  amb.forEach(x => { try { x.stop(); } catch {} }); amb = []; const L = o === 'room' ? [[260, .5, .05]] : o === 'lobby' ? [[420, .8, .06], [1100, 1.4, .012]] : [[380, .8, .1], [950, 1.5, .03]];
  for (const [f, q, v] of L) { const s = noise(), F = A.createBiquadFilter(), g = A.createGain(), l = A.createOscillator(), lg = A.createGain(); F.type = 'bandpass'; F.frequency.value = f; F.Q.value = q; g.gain.value = v; l.frequency.value = .13 + rnd() * .3; lg.gain.value = v * .45; l.connect(lg); lg.connect(g.gain); s.connect(F); F.connect(g); g.connect(room); s.start(0, rnd() * 2); l.start(); amb.push(s, l); }
}
let detail = 0; function kleinkram() { if (!on || !A || A.currentTime < detail) return; const t = A.currentTime + .1; detail = t + 6 + rnd() * 9; if (ort === 'bar' || ort === 'lounge' || ort === 'casino') { const n = 93 + Math.floor(rnd() * 6); note(t, n, .5, .012, 'sine', 9000, room); note(t + .07, n + 5, .6, .009, 'sine', 9000, room); } else if (ort === 'lobby' && rnd() < .5) { note(t, 88, 1.4, .012, 'sine', 9000, room); note(t, 95, 1, .006, 'sine', 9000, room); } }

const KLANG = { froh: [[72, 0], [76, .09], [79, .18]], laecheln: [[72, 0], [76, .1]], flirt: [[69, 0], [76, .12], [81, .26]], warm: [[65, 0], [72, .14]], staunen: [[67, 0], [73, .08], [79, .16]], skeptisch: [[66, 0], [65, .16]], ernst: [[57, 0]], sauer: [[50, 0], [51, .02], [44, .12]], traurig: [[69, 0], [67, .2], [64, .42]], muede: [[62, 0], [57, .25]] };
export function stimmung(m) { laune = m; if (on && A && ton.musik && KLANG[m]) KLANG[m].forEach(([n, d]) => epiano(A.currentTime + .04 + d, n, 1.1, .05)); }
export function tipp() { if (on && A && ton.musik) note(A.currentTime + .005, 84, .09, .03, 'triangle', 2600); }
// Klänge am Spieltisch, alles gerechnet: Kugel, Karten, Jetons
let roll = null; export function spielton(k, v = 1) {
  if (!ton.musik || !ctx() || A.state !== 'running') return; const t = A.currentTime + .005, zisch = (d, f, q, a) => { const s = noise(), F = A.createBiquadFilter(), g = A.createGain(); F.type = 'bandpass'; F.frequency.value = f; F.Q.value = q; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(F); F.connect(g); g.connect(out); s.start(t, rnd() * 2); s.stop(t + d + .02); };
  if (k === 'roll') { spielton('stopp'); const s = noise(), F = A.createBiquadFilter(), g = A.createGain(); F.type = 'bandpass'; F.frequency.value = 900; F.Q.value = 2.2; g.gain.value = 0; s.connect(F); F.connect(g); g.connect(out); s.start(t, rnd() * 2); roll = { s, F, g }; }
  if (k === 'tempo' && roll) { roll.F.frequency.setTargetAtTime(420 + 900 * v, t, .08); roll.g.gain.setTargetAtTime(.34 * v, t, .06); }
  if (k === 'stopp' && roll) { roll.g.gain.setTargetAtTime(0, t, .05); try { roll.s.stop(t + .3); } catch {} roll = null; }
  if (k === 'klack') { note(t, 91 + rnd() * 5, .07, .16 * v, 'triangle', 6000, out); note(t, 60, .05, .12 * v, 'square', 900, out); }
  if (k === 'karte') zisch(.13, 3100, .8, .9 * v); if (k === 'flip') { zisch(.06, 1700, 1, .8 * v); }
  if (k === 'chip') { note(t, 98 + rnd() * 4, .06, .1 * v, 'triangle', 9000, out); note(t + .035, 101 + rnd() * 3, .05, .07 * v, 'triangle', 9000, out); }
  if (k === 'gewinn') [72, 76, 79, 84].forEach((n, i) => note(t + i * .09, n, .7, .09, 'triangle', 5000, out)); if (k === 'pech') [62, 58].forEach((n, i) => note(t + i * .16, n, .6, .08, 'triangle', 1400, out));
}
const blende = () => { if (!A) return; const t = A.currentTime, m = on && ton.musik; bus.gain.cancelScheduledValues(t); room.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(m ? (ducked ? .32 : .85) : 0, t, .35); room.gain.setTargetAtTime(m ? (ducked ? .3 : .7) : 0, t, .5); };
export function beginn(o) { ort = ORT[o] ? o : 'lobby'; on = true; if (!ton.musik || !ctx()) return; A.resume?.().catch(() => {}); step = 0; next = 0; detail = A.currentTime + 4; umgebung(ort); clearInterval(timer); timer = setInterval(() => { takt(); kleinkram(); }, 180); takt(); blende(); }
export function ende() { stumm(); on = false; blende(); clearInterval(timer); setTimeout(() => { if (!on) { amb.forEach(x => { try { x.stop(); } catch {} }); amb = []; } }, 1800); }
export function schalte(k) { ton[k] = !ton[k]; put(k, ton[k] ? '1' : '0'); if (k === 'stimme') { if (!ton.stimme) stumm(); } else if (ton.musik && on) beginn(ort); else blende(); return ton[k]; }

// ---------- Stimmen ----------
const FRAU = /anna|petra|helena|katja|hedda|vicki|marlene|amala|seraphina|louisa|elke|klarissa|maja|tanja|gisela|sandy|shelley|flo|female|grandma/i, MANN = /martin|markus|viktor|yannick|stefan|conrad|killian|hans|daniel|florian|ralf|kasper|christoph|bernd|klaus|reed|rocko|eddy|male|grandpa/i, ALBERN = /grandma|grandpa|flo\b|eddy|reed|rocko|sandy|shelley|eloquence/i;
const hash = s => { let h = 7; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const guete = v => (/premium/i.test(v.name + v.voiceURI) ? 4 : /enhanced|erweitert|neural|natural|siri/i.test(v.name + v.voiceURI) ? 3 : 1) - (ALBERN.test(v.name) ? 2 : 0) + (v.localService ? .5 : 0);
export function stimmen() { const L = (window.speechSynthesis?.getVoices() || []).filter(v => /^de/i.test(v.lang)).sort((a, b) => guete(b) - guete(a)), m = v => MANN.test(v.name) && !/female/i.test(v.name); return { alle: L, m: L.filter(m), f: L.filter(v => FRAU.test(v.name) && !m(v)) }; }
export function stimmeFuer(p, V = stimmen()) {
  const h = hash(p.name), S = V[p.sex === 'm' ? 'm' : 'f'], best = S.filter(v => guete(v) >= guete(S[0]) - .6), v = best.length ? best[h % best.length] : V.alle[0], alt = Math.max(0, ((p.age || 35) - 35) / 100);
  return { voice: v, pitch: Math.max(.5, (p.sex === 'm' ? (S.length ? .94 : .62) : (S.length ? 1.04 : 1.2)) + (h % 9 - 4) * .025 - alt), rate: .97 + (h >> 4) % 5 * .02 - alt * .3 };
}
let lauf = 0;
export function stumm() { lauf++; werk?.postMessage({ k: 'halt' }); spielt.forEach(q => { try { q.onended = null; q.stop(); } catch {} }); spielt = []; offen.clear(); if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) speechSynthesis.cancel(); ducked = false; blende(); }
// ---------- Eigene Stimmen ----------
let werk = null, spielt = [], nr = 0, faktor = .8; const offen = new Map(); export const eigen = { z: 'aus', p: 0, t: '' }; let melde = () => {}; export const beiStimme = f => { melde = f; };
export function eigeneLaden() { // Bleibt die Marke stehen, ist die Seite beim letzten Laden abgestürzt: dann nicht noch einmal von allein versuchen
  if (werk) return; if (!globalThis.Worker) { eigen.z = 'fehler'; eigen.t = 'Dieses Gerät kann das leider nicht.'; return; } ton.eigen = true; put('eigen', '1'); put('eigen-marke', '1'); eigen.z = 'laedt'; eigen.p = 0; const fehl = t => { werk?.terminate(); werk = null; eigen.z = 'fehler'; eigen.t = t; put('eigen-marke', '0'); melde(); };
  werk = new Worker(new URL('./stimme_werk.js', import.meta.url), { type: 'module' }); werk.onerror = e => fehl(e.message || 'Laden nicht möglich');
  werk.onmessage = ({ data: m }) => { if (m.k === 'lade') { eigen.p = m.p; melde(); } else if (m.k === 'bereit') { eigen.z = 'bereit'; put('eigen-marke', '0'); melde(); } else if (m.k === 'fehler' && m.id === undefined) fehl(m.t); else { const f = offen.get(m.id); offen.delete(m.id); if (m.w) faktor = faktor * .6 + m.ms / (m.w.length / 44.1) * .4; f?.(m.w || null); } }; werk.postMessage({ k: 'laden' }); melde();
}
export function eigeneAus() { stumm(); werk?.terminate(); werk = null; eigen.z = 'aus'; ton.eigen = false; put('eigen', '0'); melde(); }
export function eigeneStart() { if (!ton.eigen) return; if (get('eigen-marke') === '1') { ton.eigen = false; put('eigen', '0'); put('eigen-marke', '0'); eigen.z = 'fehler'; eigen.t = 'Beim letzten Laden ist dem Gerät der Speicher ausgegangen.'; return; } eigeneLaden(); }
// Stimme je Person, immer dieselbe: 0 bis 4 Frauen, 5 bis 9 Männer. Die dunklen, rauchigen kommen häufiger vor.
export const eigeneStimme = p => { const h = hash(p.name) >> 3, alt = (p.age || 35) > 46, L = p.sex === 'm' ? alt ? [6, 9, 8] : [8, 5, 6, 8, 7, 9, 5] : alt ? [4, 2, 4, 0] : [2, 4, 0, 2, 1, 4, 3]; return L[Math.abs(h) % L.length]; };
// Zahlen als Wörter, sonst verhaspelt sich das Modell bei Preisen
const EINER = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'], ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const klein = n => n < 20 ? EINER[n] : n < 100 ? (n % 10 ? EINER[n % 10] + 'und' : '') + ZEHNER[Math.floor(n / 10)] : EINER[Math.floor(n / 100)] + 'hundert' + (n % 100 ? klein(n % 100) : '');
export const zahlwort = n => n >= 1e6 ? (Math.floor(n / 1e6) === 1 ? 'eine Million' : klein(Math.floor(n / 1e6)) + ' Millionen') + (n % 1e6 ? ' ' + zahlwort(n % 1e6) : '') : n >= 1000 ? klein(Math.floor(n / 1000)) + 'tausend' + (n % 1000 ? ' ' + zend(n % 1000) : '') : zend(n); const zend = n => klein(n) + (n % 100 === 1 ? 's' : '');
export const sprechbar = t => t.replace(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(\s*€)?/g, (_, a, k, e) => { const n = +a.replace(/\./g, ''), w = n > 999999999 ? a : e && n === 1 ? 'ein' : zahlwort(n); return w + (k ? ' Komma ' + [...k].map(z => zahlwort(+z)).join(' ') : '') + (e ? ' Euro' : ''); }).replace(/\s*%/g, ' Prozent').replace(/€/g, 'Euro').replace(/m²/g, 'Quadratmeter').replace(/Exposé/g, 'Exposee').replace(/Séparée/g, 'Separee');
export const haeppchen = t => { const L = []; for (const s of t.match(/[^.!?…]+[.!?…]*["']?\s*/g) || [t]) { const v = L[L.length - 1]; if (v !== undefined && (v.length < 26 || s.trim().length < 9) && v.length + s.length < 170) L[L.length - 1] = v + s; else L.push(s); } return L.map(s => s.trim()).filter(Boolean); };
// Tempo, Pause danach, Wärme: Flirt klingt langsam, tief und nah
const ART = { flirt: [.82, .5, 5], warm: [.87, .4, 4], traurig: [.86, .45, 2], muede: [.86, .4, 2], ernst: [.93, .28, 1], skeptisch: [.95, .25, 0], ruhig: [.96, .22, 1], laecheln: [.98, .2, 1], froh: [1.04, .15, 0], staunen: [1.03, .15, 0], sauer: [1.04, .15, 0] };
function selbst(p, T, mood, reden) {
  const me = lauf, sid = eigeneStimme(p), [tempo, pause, waerme] = ART[mood] || ART.ruhig, L = T.flatMap(q => { const h = haeppchen(sprechbar(q.t)), z = { lachen: '<laugh>', seufzen: '<sigh>', atem: '<breath>' }[q.laut]; return (h.length ? h : ['']).map((t, i) => ({ t: i || !z ? t : (z + ' ' + t).trim(), leise: q.leise })).filter(x => x.t); }); ctx(); if (!A) return false; A.resume?.().catch(() => {}); let zeit = 0, i = 0; ducked = true; blende();
  const fertig = () => { if (me !== lauf) return; ducked = false; blende(); reden(false); }, runden = faktor > 1.5 ? 4 : faktor > 1 ? 5 : mood === 'flirt' || mood === 'warm' ? 8 : 6;
  const hol = () => { if (me !== lauf) return; if (i >= L.length) return; const k = i++, id = ++nr; offen.set(id, w => {
    if (me !== lauf) return; if (w) { const b = A.createBuffer(1, w.length, 44100); b.copyToChannel(w, 0); const q = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), n = A.createGain(); q.buffer = b; f.type = 'lowshelf'; f.frequency.value = 230; f.gain.value = waerme; g.gain.value = L[k].leise ? 1.25 : 1.9; n.gain.value = L[k].leise ? .16 : waerme > 3 ? .1 : .03; q.connect(f); f.connect(g); g.connect(out); g.connect(n); n.connect(stimmRaum()); zeit = Math.max(A.currentTime + .03, zeit); q.start(zeit); setTimeout(() => me === lauf && reden(true), (zeit - A.currentTime) * 1000); zeit += b.duration + pause; spielt.push(q); if (k === L.length - 1) q.onended = fertig; } else if (k === L.length - 1) setTimeout(fertig, Math.max(0, zeit - A.currentTime) * 1000);
    hol(); }); werk.postMessage({ k: 'sag', id, t: L[k].t, sid, tempo: L[k].leise ? tempo * .93 : tempo, runden }); };
  hol(); return true;
}
let sr; const stimmRaum = () => { if (!sr) { sr = A.createConvolver(); sr.buffer = verb.buffer; sr.connect(out); } return sr; };
// Hörbare Nähe: Seufzen, Atemholen, leises Lachen. Bei Systemstimmen entsteht das aus Rauschen im Gerät, die eigenen Stimmen können es selbst
const LAUT = [['lachen', /\b(lacht|lachend|kichert|prustet|gluckst|schmunzelt|Lachen)\b/], ['seufzen', /\b(seufzt|seufzend|Seufzer|Seufzen|stöhnt|stöhnend|atmet (?:hörbar |lang |tief |schwer |langsam )?aus|haucht)\b/], ['atem', /\b(Atem|atmet|Luft|flüstert|raunt|murmelt|atemlos|heiser)\b/]];
export const lautIn = t => LAUT.find(l => l[1].test(t))?.[0] || '';
// Aus den Teilen einer Seite wird, was zu hören ist: nur die Worte der Figur und, wenn es knistert, ihr Atem dazwischen
export function hoerbar(L, mood) {
  const nah = mood === 'flirt' || mood === 'warm', T = []; let laut = '', n = 0;
  for (const q of L) {
    if (q.w === 'e') { const l = lautIn(q.t); if (l && (nah || l === 'lachen')) { laut = l; } continue; } if (q.w !== 'p') { laut = ''; continue; }
    const l = (q.r && lautIn(q.r)) || laut || (nah && n === 0 && q.t.length % 3 === 0 ? 'atem' : ''); laut = ''; T.push({ rede: true, t: q.t.replace(/[„“‚‘]/g, '').replace(/\u00ad/g, ''), laut: (nah || l === 'lachen') && l || '', leise: /flüster|haucht|raunt|murmel|leise/.test(q.r || '') }); n++;
  }
  if (laut && nah) T.push({ rede: true, t: '', laut }); return T;
}
function hauch(t, d, v, von, bis, form = 'aus') { const s = noise(), f = A.createBiquadFilter(), h = A.createBiquadFilter(), g = A.createGain(); f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + d); h.type = 'highpass'; h.frequency.value = 380; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * (form === 'ein' ? .75 : .22)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(h); h.connect(g); g.connect(out); g.connect(stimmRaum()); s.start(t, rnd() * 2); s.stop(t + d + .05); spielt.push(s); }
export function atem(art, sex) { if (!ctx()) return 0; A.resume?.().catch(() => {}); const t = A.currentTime + .04, k = sex === 'm' ? .8 : 1; if (art === 'lachen') { for (let i = 0; i < 4; i++) hauch(t + i * .17, .13, .5 - i * .09, 1500 * k, 900 * k); return .75; } hauch(t, .5, .28, 900 * k, 1900 * k, 'ein'); if (art === 'atem') return .6; hauch(t + .6, 1.15, .5, 1500 * k, 520 * k); return 1.8; }
export function sprich(p, text, mood, reden = () => {}) {
  stumm(); if (!ton.stimme) return; const T = hoerbar(text, mood); if (!T.length) return; if (eigen.z === 'bereit') { selbst(p, T, mood, reden); return; } if (!window.speechSynthesis) return; const V = stimmen(), me = lauf, F = stimmeFuer(p, V);
  const M = { flirt: [-.05, -.1], warm: [-.03, -.08], froh: [.06, .05], staunen: [.1, .04], sauer: [-.04, .08], ernst: [-.05, -.03], traurig: [-.06, -.12], muede: [-.07, -.14] }[mood] || [0, 0];
  const los = i => { if (me !== lauf) return; if (i >= T.length) { ducked = false; blende(); reden(false); return; } const q = T[i]; if (q.laut && !q.war) { q.war = 1; const d = atem(q.laut, p.sex); return void setTimeout(() => los(i), d * 1000); } if (!q.t) return los(i + 1); const u = new SpeechSynthesisUtterance(q.t), W = F; u.lang = 'de-DE'; if (W.voice) u.voice = W.voice; u.pitch = Math.max(.5, W.pitch + (q.rede ? M[0] : 0)); u.rate = W.rate + (q.rede ? M[1] : 0); u.volume = q.leise ? .7 : 1; if (q.leise) u.rate *= .92; u.onstart = () => me === lauf && reden(q.rede); u.onend = () => los(i + 1); u.onerror = () => { if (me === lauf) { ducked = false; blende(); reden(false); } }; aktiv = u; speechSynthesis.speak(u); };
  ducked = true; blende(); setTimeout(() => los(0), 60);
}
let aktiv; // hält die laufende Ansage fest, sonst verwirft Safari sie
