// Ton im Gespräch: Musik, Raumgeräusch und kleine Klänge entstehen im Gerät (keine Tondateien, läuft offline).
// Stimmen: die deutschen Systemstimmen des Geräts lesen die Dialoge vor, je Figur mit eigener Stimmlage.
const get = k => { try { return localStorage.getItem('hotel-' + k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem('hotel-' + k, v); } catch {} };
export const ton = { musik: get('musik') !== '0', stimme: get('stimme') !== '0' };
let A, out, bus, room, verb, timer, amb = [], step = 0, next = 0, ort = 'lobby', laune = 'ruhig', on = false, ducked = false;
const hz = n => 440 * 2 ** ((n - 69) / 12), rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];

function ctx() {
  if (A) return A; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; A = new C(); out = A.createDynamicsCompressor(); out.connect(A.destination);
  bus = A.createGain(); bus.gain.value = 0; bus.connect(out); room = A.createGain(); room.gain.value = 0; room.connect(out);
  const n = A.sampleRate * 1.8 | 0, b = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * (1 - i / n) ** 3; }
  verb = A.createConvolver(); verb.buffer = b; const w = A.createGain(); w.gain.value = .35; verb.connect(w); w.connect(bus); return A;
}
// iOS gibt Ton und Stimme erst nach einer Berührung frei.
globalThis.addEventListener?.('pointerdown', () => { if (ton.musik) { ctx(); if (A?.state !== 'running') A?.resume?.().catch(() => {}); } if (!warm && ton.stimme && window.speechSynthesis) { warm = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } }, { capture: true });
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
const ORT = { lobby: { bpm: 76, besen: 0, bass: 0 }, bar: { bpm: 68, besen: 1, bass: 1 }, lounge: { bpm: 58, besen: 1, bass: 1 }, room: { bpm: 52, besen: 0, bass: 0 }, club: { bpm: 118, besen: 1, bass: 1, kick: 1 } };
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
let detail = 0; function kleinkram() { if (!on || !A || A.currentTime < detail) return; const t = A.currentTime + .1; detail = t + 6 + rnd() * 9; if (ort === 'bar' || ort === 'lounge') { const n = 93 + Math.floor(rnd() * 6); note(t, n, .5, .012, 'sine', 9000, room); note(t + .07, n + 5, .6, .009, 'sine', 9000, room); } else if (ort === 'lobby' && rnd() < .5) { note(t, 88, 1.4, .012, 'sine', 9000, room); note(t, 95, 1, .006, 'sine', 9000, room); } }

const KLANG = { froh: [[72, 0], [76, .09], [79, .18]], laecheln: [[72, 0], [76, .1]], flirt: [[69, 0], [76, .12], [81, .26]], warm: [[65, 0], [72, .14]], staunen: [[67, 0], [73, .08], [79, .16]], skeptisch: [[66, 0], [65, .16]], ernst: [[57, 0]], sauer: [[50, 0], [51, .02], [44, .12]], traurig: [[69, 0], [67, .2], [64, .42]], muede: [[62, 0], [57, .25]] };
export function stimmung(m) { laune = m; if (on && A && ton.musik && KLANG[m]) KLANG[m].forEach(([n, d]) => epiano(A.currentTime + .04 + d, n, 1.1, .05)); }
export function tipp() { if (on && A && ton.musik) note(A.currentTime + .005, 84, .09, .03, 'triangle', 2600); }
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
export function stumm() { lauf++; if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) speechSynthesis.cancel(); ducked = false; blende(); }
// Gesprochen wird nur, was die Figur sagt. Erzähltext und Sätze des Spielers („…“, sagst du) bleiben stumm.
const VOM_SPIELER = /^[\s,]*[a-zäöüß]+st du(?![a-zäöüß])/;
export const teile = text => text.flatMap(x => x.split(/(„[^“]*“)/).filter((s, i, A) => !(s[0] === '„' && VOM_SPIELER.test(A[i + 1] || '')))).map(s => s.trim()).filter(s => /[A-Za-zÄÖÜäöüß]/.test(s)).map(s => ({ rede: s[0] === '„', t: s.replace(/[„“‚‘]/g, '').replace(/\u00ad/g, '').replace(/^[\s,.;:!?…-]+/, '').trim() }));
export function sprich(p, text, mood, reden = () => {}) {
  stumm(); if (!ton.stimme || !window.speechSynthesis) return; const V = stimmen(), me = lauf, T = teile(text).filter(q => q.rede), F = stimmeFuer(p, V); if (!T.length) return;
  const M = { flirt: [-.05, -.1], warm: [-.03, -.08], froh: [.06, .05], staunen: [.1, .04], sauer: [-.04, .08], ernst: [-.05, -.03], traurig: [-.06, -.12], muede: [-.07, -.14] }[mood] || [0, 0];
  const los = i => { if (me !== lauf) return; if (i >= T.length) { ducked = false; blende(); reden(false); return; } const q = T[i], u = new SpeechSynthesisUtterance(q.t), W = F; u.lang = 'de-DE'; if (W.voice) u.voice = W.voice; u.pitch = Math.max(.5, W.pitch + (q.rede ? M[0] : 0)); u.rate = W.rate + (q.rede ? M[1] : 0); u.volume = q.rede ? 1 : .8; u.onstart = () => me === lauf && reden(q.rede); u.onend = () => los(i + 1); u.onerror = () => { if (me === lauf) { ducked = false; blende(); reden(false); } }; aktiv = u; speechSynthesis.speak(u); };
  ducked = true; blende(); setTimeout(() => los(0), 60);
}
let aktiv; // hält die laufende Ansage fest, sonst verwirft Safari sie
