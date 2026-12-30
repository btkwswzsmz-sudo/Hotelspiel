// Miete und Kaufpreis verhandeln: Eigentümer und Makler mit eigenem Kopf, echte Argumente, kreative Verträge, Abbruch möglich.
import { clamp, pick, rr, ri, rnd, pay, addXp, siteTerms } from './sim.js';
import { NAMES, CHAR_SEX } from './data.js';
import { fresh } from './frisch.js';
export { NEIGUNG } from './handel_texte.js';
import { NEIGUNG, WEGE_H, EINWAND, FEIL, FLIRT, FL_JA, FL_NEIN, FL_FRAGE, FL_ZURUECK, FL_FORT, FL_WIEDER, FL_WEITER, NACH, NACH_OHNE } from './handel_texte.js';
import { stand, WIRK, WIEDER, GESCHAEFT, waehle, merke, bund, erinnert, motiv, anrede, szene, klaer, klaere } from './nachhall.js';
const any = a => fresh(a, rnd);
// Typen: d Kurztext, hi Begrüßung, will was die Person wirklich bewegt, mag Gewicht der Argumente
export const TYP = {
  erbin: { n: { f: 'Erbin', m: 'Erbe' }, d: 'hängt am Haus, nicht am Geld', mag: { vision: 26, leer: 8, mangel: 6, lage: 4, dauer: 16, bar: 4, sanier: 24, flirt: 9 }, hi: ['{N} streicht über den Türrahmen, in den jemand Kindergrößen geritzt hat. „Da war ich sieben. Erzählen Sie mir, was Sie hier vorhaben. Aber ehrlich.“', '„Meine Tante hat hier Klavier unterrichtet. Schlecht. Man hört es noch.“ {N} lauscht, und du ertappst dich dabei, mitzulauschen.'], will: '„Ich will vorbeigehen können und Licht sehen“, sagt {N}. „Mehr eigentlich nicht. Der Rest ist Notar.“' },
  fonds: { n: { f: 'Fondsmanagerin', m: 'Fondsmanager' }, d: 'rechnet schneller, als du redest', mag: { vision: 3, leer: 24, mangel: 16, lage: 15, dauer: 20, bar: 12, sanier: 14, flirt: 3 }, hi: ['{N} legt ein Tablet auf den Tisch und dreht es nicht zu dir um. „Sie haben zwölf Minuten. Elf, wenn Sie noch lange so freundlich schauen.“', '„Rendite“, sagt {N} statt Guten Tag. „Überzeugen Sie mich mit einer Zahl. Danach dürfen Sie Adjektive benutzen.“'], will: '„Leerstand steht im Quartalsbericht. In Rot. Ich trage ungern Rot im Bericht.“ {N} sieht kurz auf. „Privat schon.“' },
  loewe: { n: { f: 'Bauunternehmerin', m: 'Bauunternehmer' }, d: 'laut, herzlich, haut gern auf den Tisch', mag: { vision: 10, leer: 10, mangel: 22, lage: 8, dauer: 8, bar: 24, sanier: 20, flirt: 10 }, hi: ['Ein Händedruck wie eine Baugenehmigung. „So! Sie wollen meine Bude. Alle wollen meine Bude. Was krieg ich?“', '{N} klopft gegen eine Wand, die Wand klopft zurück. „Tragend. Wie ich. Also, reden wir.“'], will: '„Unter uns: Mich nervt der Kasten. Jede Woche ruft wer an, weil es tropft. Machen Sie, dass keiner mehr anruft.“' },
  witwe: { n: { f: 'Witwe', m: 'Witwer' }, d: 'hat Zeit, Kuchen und Menschenkenntnis', mag: { vision: 17, leer: 5, mangel: 7, lage: 3, dauer: 24, bar: 2, sanier: 16, flirt: 15 }, hi: ['Es gibt Kuchen. Es gibt sehr viel Kuchen. „Erst essen Sie“, sagt {N}. „Wer mit leerem Magen verhandelt, lügt.“', '{N} sieht dich über den Brillenrand an, von den Schuhen aufwärts. „Geputzt. Der Letzte kam in Turnschuhen. Der Letzte hat das Haus nicht bekommen.“'], will: '„Einen, der bleibt.“ {N} schiebt dir das nächste Stück hin. „Ich habe genug Leute gehen sehen.“' },
  makler: { n: { f: 'Maklerin', m: 'Makler' }, d: 'lebt von der Courtage und vom Lächeln', mag: { vision: 6, leer: 14, mangel: 12, lage: 13, dauer: 12, bar: 14, sanier: 12, flirt: 14 }, hi: ['„Ein Juwel“, sagt {N}. Hinter {ihm} fällt ein Stück vom Juwel auf den Boden. „Mit Potenzial.“', '{N} riecht nach Zitrone und Erfolg. „Es gibt noch zwei andere Interessenten.“ Ein Blick auf die leere Straße. „Sie sind sehr leise.“'], will: '„Ganz ehrlich? Ich will den Schlüssel loswerden. Ich habe ihn schon zweimal verloren.“ {N} beißt sich auf die Lippe. „Das haben Sie nicht gehört.“' },
};
export const ZUST = { gut: ['Bezugsfertig', 'Leitungen, Dach und Fenster sind in Ordnung.'], sanier: ['Sanierungsbedürftig', 'Es tropft, es zieht, und im Keller wohnt etwas. Dafür ist der Vermieter gesprächsbereit.'], moebl: ['Teilweise ausgestattet', 'Der Vorgänger hat Lobby, Bar und zwei Etagen Möbel dagelassen. Der Eigentümer will sie mitvermieten.'] };
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 1103515245 + 12345) >>> 0) >>> 8) / 16777216; };
export function objekt(S, city, idx, s) {
  const O = S.objekte ??= {}, k = city + idx; if (O[k]) return O[k]; const R = hash(k + (S.saat ??= ri(1, 9999))); R(); const r = R(), z = r < .36 ? 'sanier' : r < .62 ? 'moebl' : 'gut', sex = R() < .5 ? 'f' : 'm', typ = Object.keys(TYP)[Math.floor(R() * 5)], C = Object.keys(CHAR_SEX).filter(c => CHAR_SEX[c] === sex);
  return O[k] = { z, leer: Math.floor(R() * 22) + (z === 'sanier' ? 6 : 0), sperre: 0, p: { id: 'e' + S.nid++, name: NAMES[sex][Math.floor(R() * 20)] + ' ' + NAMES.l[Math.floor(R() * 24)], sex, age: typ === 'witwe' ? 52 + Math.floor(R() * 14) : 31 + Math.floor(R() * 26), ch: C[Math.floor(R() * C.length)], typ } };
}
// Preise am Markt: sanierungsbedürftig billiger, möbliert teurer
export function markt(city, s, o) { const t = siteTerms(city, s), f = o?.z === 'sanier' ? .86 : 1, rent = Math.round(t.rent * f / 5) * 5; return { ...t, rent, deposit: rent * 20, buy: Math.round(t.buy * f / 1000) * 1000 }; }
export const sanierKosten = t => Math.round(t.rent * 38 / 100) * 100;
const ORTE = { tour: 'Sehenswürdigkeiten', transit: 'Bahnhof', biz: 'Büros', fair: 'Messe', night: 'Nachtleben' };

export class Handel {
  // nach: laufender Mietvertrag wird neu verhandelt
  constructor(S, city, s, o, mode, nach = null) { this.S = S; this.s = s; this.o = o; this.p = o.p; this.mode = mode; this.nach = nach; this.t = markt(city, s, o); if (nach) this.t = { ...this.t, rent: nach.rent, deposit: 0 }; this.y = TYP[this.p.typ]; this.sym = 46 + (nach ? clamp((nach.rating - 3) * 12, -10, 18) : 0); this.geduld = 100; this.druck = 0; this.d = {}; this.n = 0; this.f = 1; this.plan = null; this.funke = 0; this.zaeh = ri(0, 1);
    // Was zwischen euch war, sitzt mit am Tisch
    this.b = S.bonds?.[o.p.id]; this.st = stand(S, this.b); if (this.st) { const [a, b, f] = WIRK[this.st]; this.sym = clamp(this.sym + a); this.druck += b; this.f = f; } if (o.vor && !nach) this.f = Math.min(this.f, o.vor.f); }
  preis(f = this.f) { return this.mode === 'kauf' ? Math.round(this.t.buy * f / 1000) * 1000 : Math.max(5, Math.round(this.t.rent * f / 5) * 5); }
  geld(v) { return Math.round(v).toLocaleString('de-DE') + ' €'; }
  zahl() { return this.geld(this.preis()) + (this.mode === 'kauf' ? '' : ' am Tag') + (this.plan ? `, ${PLAN[this.plan].k}` : ''); }
  // Der Spieler ist Kunde und sagt als Erstes, was er will
  auftakt() {
    const k = this.mode === 'kauf', z = this.geld(this.preis()); if (this.nach) return [['auf', `„Ich bin seit Langem Ihr Mieter und möchte weniger zahlen als ${z} am Tag.“`, 0], ['auf', '„Ich bleibe gern Ihr Mieter. Lassen Sie uns über einen besseren Vertrag reden.“', 1], ['deal', `Alles beim Alten lassen: ${this.zahl()}`]];
    return [['auf', k ? `„Ich möchte Ihr Haus kaufen, aber ${z} sind mir zu viel.“` : `„Ich möchte Ihr Haus mieten, aber ${z} am Tag sind mir zu viel.“`, 0], ['auf', k ? '„Ich interessiere mich für Ihr Haus und möchte daraus ein Hotel machen. Was können Sie mir beim Preis anbieten?“' : '„Ich suche ein Haus für mein Hotel, und Ihres gefällt mir. Was können Sie mir bei der Miete anbieten?“', 1], ['auf', k ? '„Ich bin ernsthafter Käufer. Vorher möchte ich über Preis und Zustand reden.“' : '„Ich wäre gern Ihr Mieter. Vorher möchte ich über Preis und Zustand reden.“', 2], ['deal', `Ohne Verhandeln zusagen: ${this.zahl()}`]];
  }
  start() {
    const W = this.weg(), m = this.nach ? null : this.o.merk; this.szenen = W.a.map(L => any(L)); this.fl0 = 0;
    if (this.st === 'verletzt') { const k = klaer(this.b); if (m) { this.f = Math.max(m.f, 1); this.szenen = this.szenen.slice(0, 1); } return k; }
    if (m) { this.f = Math.min(m.f, this.f); this.druck = Math.max(m.druck, this.druck); this.sym = clamp(Math.max(m.sym + 4, this.sym)); this.szenen = this.szenen.slice(0, 1); if (m.fl) { this.m = motiv(m.fl.m); this.stufe = m.fl.s; this.d.genug = 1; } }
    if (this.st) return this.anknuepfen(!!m); if (m) return this.zeig([any(FEIL.wieder)], 'laecheln', () => this.weiter());
    if (this.o.z === 'sanier') this.druck += 12; if (this.o.leer > 9) this.druck += 8; const k = this.mode === 'kauf';
    // Mal beginnt das Gespräch mit deinem Anliegen, mal steckt ihr sofort mitten in der Szene
    if (rnd() < .5) return { text: [any(this.y.hi), this.nach ? `„Sie wollen über die Miete reden. ${this.geld(this.t.rent)} am Tag. Alle wollen über die Miete reden.“` : any([`„${k ? 'Der Kaufpreis steht im Exposé' : 'Die Miete steht im Exposé'}: ${this.zahl()}.“`, `„Sie haben das Exposé gelesen“, sagt {N}. „${this.zahl()}. Und trotzdem sind Sie gekommen.“`, `Auf dem Tisch liegt das Exposé. Jemand hat ${this.zahl()} rot eingekreist.`])], mood: pick(['laecheln', 'skeptisch', 'ruhig']), acts: this.auftakt() };
    return this.zeig([this.nach ? `Du willst weniger Miete zahlen. Bisher sind es ${this.zahl()}.` : any([`Du willst dieses Haus ${k ? 'kaufen' : 'mieten'}, aber nicht für ${this.zahl()}.`, `Dein Termin: ein Haus, das du ${k ? 'kaufen' : 'mieten'} willst, und ein Preis von ${this.zahl()}, der dir zu hoch ist.`])], 'ruhig', () => this.weiter());
  }
  // Ihr kennt euch: kein neuer Anfang, sondern da weiter, wo ihr aufgehört habt
  anknuepfen(m) {
    const b = this.b, e = erinnert(b), T = [any(WIEDER[this.st])]; if (e && this.st !== 'wartet' && b.er.tag !== this.S.day && !b.er.wi) { b.er.wi = 1; T[rnd() < .5 ? 0 : 1] = anrede(any(e.wi), true); }
    if (!b.beimSie && b.n) { b.beimSie = 1; T.push(any(GESCHAEFT)); } b.kon = this.S.day; if (this.o.vor && !this.nach) T.push(`„Mein Preis für dich steht schon im Vertrag: ${this.zahl()}. Den Rest musst du dir verdienen“, sagt {N}.`);
    if (T.length > 2 || T.join('').length > 260) { const r = T.splice(1), F = r.map(t => this.fuell(t)), q = m ? { text: [`Zuletzt standet ihr bei ${this.zahl()}.`], ...this.feilen() } : this.weiter(); q.text = q.text.map(t => this.fuell(t)); this.naechst = { text: F, mood: 'laecheln', acts: [['weiter', 'Weiter']], dann: q }; return { text: T.map(t => this.fuell(t)), mood: this.st === 'wartet' ? 'skeptisch' : 'flirt', acts: [['weiter', 'Weiter']] }; }
    return this.zeig(T, this.st === 'wartet' ? 'skeptisch' : this.st === 'verliebt' ? 'flirt' : 'laecheln', () => m ? { text: [`Zuletzt standet ihr bei ${this.zahl()}.`], ...this.feilen() } : this.weiter());
  }
  weg() { const H = this.S.hwege ??= [], L = Object.keys(WEGE_H).filter(k => k !== 'mieter' && !H.includes(k)), k = this.nach ? 'mieter' : this.p.typ === 'witwe' && !H.includes('essen') && rnd() < .5 ? 'essen' : pick(L); H.push(k); while (H.length > 4) H.shift(); this.wegart = k; const W = WEGE_H[k]; return this.nach && rnd() < .6 ? { a: [...W.a, pick([WEGE_H.essen.a[0], WEGE_H.wette.a[0], WEGE_H.essen.a[1]])] } : W; }
  haus() { return this.nach || this.S.hotels.filter(h => h.open).sort((a, b) => b.rating - a.rating)[0]; }
  fuell(t) { const h = this.haus(); return t.replaceAll('{P}', this.zahl()).replaceAll('{G}', this.zahl()).replaceAll('{DIEMIETE}', this.mode === 'kauf' ? 'Der Kaufpreis' : 'Die Miete').replaceAll('{LEER}', this.o.leer === 1 ? 'einem Monat' : `${this.o.leer} Monaten`).replaceAll('{VIERTEL}', this.s.near).replaceAll('{HOTEL}', h?.name || '').replaceAll('{STERNE}', h ? h.rating.toFixed(1).replace('.', ',') : ''); }
  passt(c) { const h = this.haus(); return !c || (c === 'haus' ? !!h && h.rating >= 3.5 : c === 'neu' ? !(h && h.rating >= 3.5) : c === 'leer' ? this.o.leer > 1 : true); }
  // Reaktion und nächste Szene zusammen, wenn es auf das Handy passt, sonst nacheinander
  zeig(T, mood, dann) { T = T.filter(Boolean).map(t => this.fuell(t)); const q = dann(); if (q.mode === 'ende') return { ...q, text: [...T, ...q.text] }; const N = q.text; if ([...T, ...N].join('').length > 330) { this.naechst = q; return { text: T, mood, acts: [['weiter', 'Weiter']] }; } return { ...q, text: [...T, ...N] }; }
  mag() { return this.S.likes === 'alle' || this.S.likes === this.p.sex; }
  charme(satz) { if (!this.mag() || this.d.korb || this.fl0) return []; return this.d.genug === 1 && this.m ? [['fl', anrede(any(this.m.ruf), false)]] : this.d.genug ? [] : [['fl', satz]]; }
  echo() { const L = this.eL ??= misch([...this.m.echo]); return L.length ? anrede(L.pop(), false) : ''; }
  hall(T) { if (this.m && this.d.genug && (this.stufe || 0) > 2 && (this.d.echo || 0) < 2 && rnd() < .55) { this.d.echo = (this.d.echo || 0) + 1; return [...T, this.echo()]; } return T; }
  weiter() { const z = this.szenen.shift(); return z ? this.szene(z) : this.feilen(); }
  szene(z) { this.z = z; const A = z[2].filter(a => this.passt(a[4])).map(a => ['w', this.fuell(a[0]), a]); return { text: z[0].map(t => this.fuell(t)), mood: z[1], acts: [...misch(A), ...(rnd() < .8 ? this.charme(z[3]) : [])] }; }
  // Untergrenze: so weit lässt sich die Person mit dem bisher Gesagten bewegen
  boden() { return 1 - clamp(2 + this.druck * .3 + (this.sym - 46) * .1, 0, 27) / 100; }
  antwort(a) {
    const n = NEIGUNG[this.p.typ][a[1]] ?? 1, gut = n + (this.sym - 50) / 35 + rr(-.7, .7) >= 1.25; if (gut) { this.druck += 8 + n * 3; this.sym = clamp(this.sym + 3 + n); } else { this.druck += 2; this.sym = clamp(this.sym - 4); this.geduld -= 23; }
    return [gut, this.fuell(gut ? a[2] : a[3])];
  }
  // ---- Feilschen: Zahl, Gegenangebot, Einwand mit passenden Antworten, letztes Wort ----
  plaene() {
    if (this.nach || this.plan || this.planNein) return []; const k = this.mode === 'kauf', A = []; if (this.o.z === 'sanier') A.push(['plan', k ? '„Ich saniere auf meine Kosten. Dafür zahle ich ein Viertel weniger.“' : '„Ich saniere auf meine Kosten. Dafür zahle ich 75 Tage keine Miete.“', 'sanier']); if (this.o.z === 'moebl') A.push(['plan', `„Ich übernehme die Einrichtung und kann sofort eröffnen. Dafür zahle ich ${k ? '10' : '22'} % mehr.“`, 'moebl']);
    A.push(['plan', k ? '„Ich zahle die Hälfte jetzt und den Rest in Raten.“' : '„Ich zahle 60 Tage die halbe Miete und danach 12 % mehr.“', 'staffel']); if (!k) A.push(['plan', '„Ich zahle nur die halbe Miete, dafür bekommen Sie 7 % von meinem Umsatz.“', 'umsatz']); return A;
  }
  feilen() {
    this.runde = 0; const k = this.mode === 'kauf', am = k ? '' : ' am Tag', Z = [.72, .83, .93].map(f => Math.min(f + rr(-.02, .02), this.f - .02)).map(f => ['geb', any([`„Ich biete Ihnen ${this.geld(this.preis(f))}${am}.“`, `„${this.geld(this.preis(f))}${am}. Das ist mein Angebot.“`, `„Bei ${this.geld(this.preis(f))}${am} unterschreibe ich.“`]), f]), P = misch(this.plaene()).slice(0, this.o.z === 'gut' ? 1 : 2);
    return { text: [this.fuell(any(FEIL.frage))], mood: 'skeptisch', acts: [...Z, ...P, ['deal', `Zusagen: ${this.zahl()}`]] };
  }
  einwand() {
    this.ew ??= misch(Object.keys(EINWAND).filter(k => k === 'miete' ? this.nach : k === 'leer' ? this.o.leer > 1 && !this.nach : !(this.nach && ['ruf', 'markt', 'tempo'].includes(k)))); const E = EINWAND[this.ew.shift() || 'zweifel'], A = misch(E[1].filter(a => this.passt(a[4]))).map(a => ['arg', this.fuell(a[0]), a]);
    return { text: this.fuell(any(E[0])), acts: [...A, ...this.abschluss()] };
  }
  abschluss() { const b = this.f, w = Math.max(.6, (this.meins ?? b - .1)), mi = (b + w) / 2, L = [['deal', `Einverstanden: ${this.zahl()}`]]; if (!this.mitteWeg && this.preis(mi) < this.preis(b)) L.unshift(['mitte', `„Treffen wir uns in der Mitte: ${this.geld(this.preis(mi))}.“`, mi]); return L; }
  letztes(T, mood) {
    this.am = 'letzt'; const w = Math.max(.6, Math.min(this.f - .03, this.meins ?? this.f - .07)); return this.zeig(T, mood, () => ({ text: [this.fuell(any(FEIL.letzt))], mood: 'ernst', acts: [['deal', `Einverstanden: ${this.zahl()}`], ['ult', `„${this.geld(this.preis(w))}, oder ich gehe.“`, w], ...misch(this.plaene()).slice(0, 1), ['spaeter', '„Ich schlafe eine Nacht darüber und melde mich.“'], ...this.charme(any(CHARME))] }));
  }
  runden(T, mood) { this.runde++; if (this.geduld > 0) T = this.hall(T); if (this.geduld <= 0) return this.raus([...T, any(FEIL.raus)], 'sauer'); if (this.runde > 2 + this.zaeh || this.geduld < 22) return this.letztes(T, mood); const e = this.einwand(); return this.zeig(T, mood, () => ({ text: [e.text], mood: pick(['skeptisch', 'ernst', 'ruhig']), acts: [...e.acts, ...(rnd() < .5 ? this.charme(any(CHARME)) : [])] })); }
  senk() { const b = this.boden(), alt = this.preis(); this.f = Math.max(Math.min(this.f, b), this.f - Math.max(.02, (this.f - b) * .6)); return this.preis() < alt; }
  einig(T) { this.am = 'einig'; return { text: T.map(t => this.fuell(t)), mood: pick(['froh', 'laecheln', 'warm']), acts: [['deal', `Unterschreiben: ${this.zahl()}`], ...(this.plan ? [] : misch(this.plaene()).slice(0, 1)), ['spaeter', '„Ich nehme den Vertrag mit und lese ihn in Ruhe.“'], ...this.charme(any(CHARME))] }; }
  merken() { if (!this.nach) this.o.merk = { f: this.f, druck: this.druck, sym: this.sym, tag: this.S.day, fl: this.m && this.d.genug === 1 ? { m: this.m.id, s: this.stufe } : null }; }
  raus(text, mood) { this.o.sperre = this.S.day + 5; this.o.merk = null; return { mode: 'ende', kind: 'abbruch', text: text.map(t => this.fuell(t)), mood }; }
  spaeter(T = []) { this.merken(); return { mode: 'ende', kind: 'spaeter', text: [...T, any(FEIL.spaeter)].map(t => this.fuell(t)), mood: 'ruhig' }; }
  // ---- Flirt ----
  flirt(T) {
    // Eigener Ablauf je Gespräch: Knistern, eine kleine Begebenheit, auf die ihr später beide anspielt, dann Nähe
    if (!this.folge) { this.m ??= waehle(this.S, this.p); const e = [0, 1].map(i => { const x = szene(this.m, i, false); return [[x[0]], 'flirt', x[1]]; }); this.folge = rnd() < .6 ? [any(FLIRT[0]), e[0], any(FLIRT[1]), e[1], any(FLIRT[2])] : [any(FLIRT[0]), any(FLIRT[1]), e[0], e[1], any(FLIRT[2])]; }
    if (this.fl0 > this.folge.indexOf(this.folge.find(x => x[0][0] === szene(this.m, 0, false)[0]))) merke(this.S, bund(this.S, this.p, 'immo'), this.m); const z = this.folge[this.fl0 - 1]; if (!z) { this.am = 'frage'; return this.zeig(T, 'flirt', () => ({ text: [any(FL_FRAGE)], mood: 'flirt', acts: [['fort', '„Lass den Vertrag liegen. Heute Abend will ich nur dich.“'], ['erst', this.am0 === 'einig' || this.plan || this.f < 1 ? `„Erst unterschreiben wir, dann gehört der Abend uns.“ (${this.zahl()})` : '„Erst das Geschäft, dann du. Sonst denke ich heute Nacht an Quadratmeter.“'], ['wieder', '„Heute sind wir vernünftig. Aber ich will dich wiedersehen.“']] })); } return this.zeig(T, 'flirt', () => ({ text: z[0], mood: z[1], acts: [...misch(z[2]).map(a => ['kn', a[0], a]), ['genug', any(['Lächeln und zum Geschäft zurückkehren', '„Moment. Wir haben hier noch einen Vertrag.“', 'Tief durchatmen und nach den Unterlagen greifen'])]] })); }
  zurueck(T, mood = 'laecheln') { const f = this.fl0; this.d.genug = this.d.korb || this.d.genug || this.d.wieder || this.d.abend ? 2 : 1; this.fl0 = 0; this.stufe = f + 1; if (this.halt) { const q = this.halt; this.halt = null; return this.zeig(T, mood, () => ({ ...q, text: [T.join('').length > 60 ? '' : any(['Die Frage von vorhin steht noch im Raum.', 'Auf dem Tisch wartet immer noch das Geschäft.', 'Einen Moment lang ist es still. Dann seid ihr wieder beim Haus.'])], acts: q.acts.filter(a => a[0] !== 'fl') })); } return this.zeig(T, mood, () => this.weiter()); }
  choose(a) {
    const k = a[0]; this.n++; if (this.n > 46) return this.spaeter(); const q = this.zug(a, k); if (q.acts && !['fl', 'kn', 'weiter'].includes(k)) this.jetzt = q; return q;
  }
  zug(a, k) {
    if (k === 'weiter') { const q = this.naechst; if (q.dann) { this.naechst = q.dann; return q; } if (q.acts) this.jetzt = q; return q; }
    if (k === 'stop' || k === 'spaeter') return this.spaeter(); if (k === 'deal') return this.fertig();
    if (k === 'auf') { const w = a[2]; let x, m; if (w === 0) { this.druck += 4; this.geduld -= 3; m = 'skeptisch'; x = any(['„Zu viel“, wiederholt {N}. „Das sagen alle. Dann kommen Sie einmal mit, und Sie sagen mir hinterher, was es wert ist.“', '„Direkt sind Sie ja.“ {N} verschränkt die Arme. „Gut. Dann bin ich es auch.“', '„Mir ist es zu wenig“, sagt {N}. „Damit haben wir beide schon einmal angefangen.“']); } else if (w === 1) { this.sym = clamp(this.sym + 6); m = 'laecheln'; x = any(['„Das kommt darauf an, wer Sie sind“, sagt {N}. „Finden wir es heraus.“', '„Mit Ihnen kann man offenbar reden“, sagt {N} und rückt einen Stuhl zurecht.', '„Gefällt“, wiederholt {N}. „Das Wort höre ich gern. Es macht mich weich. Nutzen Sie es nicht aus.“']); } else { this.sym = clamp(this.sym + 3); this.geduld = 100; m = 'ruhig'; x = any(['„Vernünftig“, sagt {N}. „Vernünftige Leute sind selten. Meistens sind sie Lehrer.“', '„Gut. Dann reden wir wie Erwachsene“, sagt {N}. „Das habe ich lange nicht gemacht.“']); } return this.zeig([x], m, () => this.weiter()); }
    if (k === 'w') { const [gut, t] = this.antwort(a[2]); if (this.geduld <= 0) return this.raus([t, any(FEIL.raus)], 'sauer'); return this.zeig([t], gut ? pick(['laecheln', 'warm', 'froh', 'staunen']) : pick(['skeptisch', 'ernst']), () => this.weiter()); }
    if (k === 'geb') {
      const f = a[2], b = this.boden(); this.meins = f; if (f >= b) { this.f = f; addXp(this.S, 4); return this.einig([any(FEIL.ja)]); }
      const T = []; if (b - f > .13) { this.geduld -= 16; this.sym = clamp(this.sym - 4); T.push(any(FEIL.hart)); } this.senk(); T.push(any(FEIL.gegen)); return this.runden(T, b - f > .13 ? 'sauer' : 'skeptisch');
    }
    if (k === 'arg') { const [gut, t] = this.antwort(a[2]), runter = this.senk(); return this.runden([t, any(runter ? gut ? FEIL.runter : FEIL.gegen : FEIL.bleibt)], gut ? pick(['laecheln', 'staunen', 'warm']) : 'skeptisch'); }
    if (k === 'mitte') { this.mitteWeg = 1; if (a[2] >= this.boden() - .02) { this.f = a[2]; return this.einig([any(FEIL.ja)]); } this.senk(); return this.runden([any(FEIL.gegen)], 'skeptisch'); }
    if (k === 'ult') { const b = this.boden(); if (a[2] >= b - .015 || rnd() < clamp(this.sym - 25, 0, 70) / 100 * (a[2] > b - .1 ? .7 : .2)) { this.f = a[2]; return this.einig([any(FEIL.ultjaja)]); } this.merken(); return { mode: 'ende', kind: 'spaeter', text: [any(FEIL.ultnein)], mood: 'ernst' }; }
    if (k === 'plan') { const w = a[2], G = this.y.mag, mag = { sanier: G.sanier + 14, moebl: 34, staffel: 16 + G.dauer * .5, umsatz: 12 + G.vision * .6 }[w], ok = mag + this.druck * .35 + (this.sym - 40) * .5 + rr(-8, 8) > 32; if (ok) { this.plan = w; this.sym = clamp(this.sym + 6); if (this.am !== 'einig') this.senk(); return this.einig([PLAN[w].ja]); } this.planNein = 1; this.geduld -= 8; const T = [any(['„Originell.“ {N} dreht den Vorschlag um, als stünde hinten der Haken. „Aber nein. Reden wir lieber über eine richtige Zahl.“', '„So etwas habe ich einmal unterschrieben“, sagt {N}. „Einmal. Bleiben wir bei einfachen Zahlen.“'])]; if (this.am === 'einig') return this.einig(T); this.senk(); return this.runden([...T, any(FEIL.gegen)], 'skeptisch'); }
    if (k === 'kl') { const [ok, t] = klaere(this.S, this.b, a[2]); if (ok) { this.st = 'gut'; this.f = 1; this.sym = clamp(this.sym + 24); this.druck += 14; } return this.zeig([t, ok ? '' : any(['„Über das Haus können wir trotzdem reden“, sagt {N}. „Aber zu meinem Preis: {P}.“', '{N} schiebt dir das Exposé hin. Die Zahl darauf ist frisch durchgestrichen und größer geworden: {P}.'])], ok ? 'warm' : 'ernst', () => this.weiter()); }
    if (k === 'fl' && this.d.genug === 1 && this.m) { this.halt = this.jetzt; this.am0 = this.am; this.fl0 = this.stufe; this.sym = clamp(this.sym + 3); return this.flirt([any(FL_WEITER)]); }
    if (['bleib', 'nummer', 'geh', 'karte'].includes(k)) return this.schluss(k);
    if (k === 'fl') { this.halt = this.jetzt; this.am0 = this.am; this.o.offen ??= rnd() < .82; if (!this.o.offen) { this.d.korb = 1; this.sym = clamp(this.sym + 1); return this.zurueck([any(FL_NEIN)], 'warm'); } this.d.flirt = this.fl0 = 1; this.funke = 20; this.sym = clamp(this.sym + 5); return this.flirt([any(FL_JA)]); }
    if (k === 'kn') { this.funke += a[2][2]; this.fl0++; this.d.flirt = this.fl0; return this.flirt([a[2][1]]); }
    if (k === 'genug') { this.d.offenerFlirt = 1; return this.zurueck([any(FL_ZURUECK)]); }
    if (k === 'fort') { this.merken(); return { mode: 'ende', kind: 'abend', flirt: true, text: [any(FL_FORT)], mood: 'flirt' }; }
    if (k === 'wieder') { this.d.nummer = this.d.tel = 1; this.d.wieder = 1; return this.zurueck([any(FL_WIEDER), any(FL_ZURUECK)], 'warm'); }
    if (k === 'erst') { this.d.abend = 1; if (this.f < 1 || this.plan) return this.fertig(); return this.zurueck(['„Dann mach schnell“, sagt {N} und setzt sich wieder hin, viel zu gerade. „Ich verhandle ab jetzt sehr unkonzentriert. Billiger werde ich trotzdem nicht.“'], 'flirt'); }
    return this.spaeter();
  }
  // Nach der Unterschrift ist nicht einfach Schluss: Das Geschäft ist erledigt, ihr beide seid es nicht
  fertig() {
    if (this.fest) return this.schluss('geh'); this.fest = 1; addXp(this.S, 12 + Math.round(Math.max(0, 1 - this.f) * 80) + (this.plan ? 12 : 0)); if (!this.nach) { this.o.merk = null; this.o.vor = null; }
    const T = [any(['{N} unterschreibt, pustet auf die Tinte und reicht dir einen Schlüsselbund, schwer wie ein Versprechen.', '„Abgemacht: ' + this.zahl() + '.“ Der Händedruck dauert länger, als er müsste.', '{N} setzt den Namen unter den Vertrag, einmal schwungvoll, einmal leserlich. „Eins davon ist für das Amt.“', 'Zwei Unterschriften, ein Stempel, ein Schnaps. „So macht man das hier“, sagt {N}. Du glaubst {ihm} kein Wort und trinkst trotzdem.'])];
    const nah = this.mag() && !this.d.korb && (this.funke > 15 || this.d.abend || ['verliebt', 'gut'].includes(this.st)); if (!nah && this.sym < 62) return this.schluss('geh', T);
    if (!nah) return { text: [...T, any(NACH_OHNE.t)], mood: 'laecheln', acts: this.b?.tel ? [['geh', any(NACH_OHNE.geh)], ['geh', any(NACH_OHNE.geh2)]] : [['karte', any(NACH_OHNE.karte)], ['geh', any(NACH_OHNE.geh)]] };
    const heiss = this.d.abend || this.funke > 50; return this.zeig(T, 'laecheln', () => ({ text: [any(heiss ? NACH.heiss : NACH.lau), ...(this.m && this.stufe > 2 && rnd() < .5 ? [this.echo()] : [])], mood: 'flirt', acts: misch([['bleib', any(NACH.bleib)], ...(this.b?.tel || this.d.tel ? [] : [['nummer', any(NACH.nummer)]]), ['geh', any(NACH.geh)]]) }));
  }
  schluss(k, T) {
    const heiss = k === 'bleib', R = { bleib: NACH.rBleib, nummer: NACH.rNummer, geh: this.funke > 15 ? NACH.rGeh : NACH_OHNE.r, karte: NACH_OHNE.rKarte }; if (k === 'nummer' || k === 'karte') this.d.tel = 1;
    return { mode: 'ende', kind: 'ja', flirt: heiss, deal: { f: this.f, plan: this.plan, lang: !!this.lang }, text: [...(T || []), ...(T ? [] : [this.fuell(any(R[k]))])], mood: heiss ? 'flirt' : T ? 'froh' : 'warm' };
  }
}
const CHARME = ['„Ich verliere hier gerade den Faden. Das liegt an Ihren Augen, nicht an den Zahlen.“', '„Können wir kurz aufhören zu rechnen? Ich möchte Sie einfach einmal ansehen.“', '„Wenn Sie so streng schauen, will ich gar nicht mehr gewinnen.“', '„Sie haben Mörtel im Haar. Es steht Ihnen unverschämt gut.“', '„Darf ich etwas sagen, das nichts mit dem Haus zu tun hat? Sie gefallen mir.“', '„Ich könnte Ihnen stundenlang beim Neinsagen zuhören.“'];
const misch = L => L.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
export const PLAN = {
  sanier: { k: 'mietfrei gegen Sanierung', d: 'Du sanierst sofort und zahlst 75 Tage keine Miete. Beim Kauf: ein Viertel Nachlass.', ja: '„Sie zahlen das Dach, ich zahle mit Geduld.“ {N} rechnet und nickt. „Fünfundsiebzig Tage ohne Miete. Wenn es am sechsundsiebzigsten noch tropft, komme ich mit dem Eimer.“' },
  moebl: { k: 'mit Einrichtung, 22 % Aufschlag', d: 'Lobby, Bar und zwei Etagen sind schon eingerichtet.', ja: '„Alles bleibt stehen, sogar der Flügel.“ {N} ist sichtlich froh, ihn nicht tragen zu müssen. „Dafür zweiundzwanzig Prozent mehr. Sie eröffnen praktisch morgen.“' },
  staffel: { k: 'in Stufen', d: 'Miete: 60 Tage zur Hälfte, danach 12 % mehr. Kauf: die Hälfte sofort, der Rest in 120 Raten.', ja: '„Klein anfangen, groß werden.“ {N} malt eine Treppe auf das Papier. „Auf der letzten Stufe sitze ich und halte die Hand auf.“' },
  umsatz: { k: 'mit Umsatzbeteiligung', d: 'Halbe Miete, dafür 7 % vom Tagesumsatz.', ja: '„Dann will ich aber, dass Ihre Bar voll ist“, sagt {N}. „Jeden Abend. Ich komme nachsehen. Mit Freunden. Mit durstigen Freunden.“' },
};

// ---------- Vertrag anwenden ----------
export function kosten(t, mode, D, o) { const f = D?.f ?? 1, rent = Math.round(t.rent * f * (D?.plan === 'moebl' ? 1.22 : 1) / 5) * 5; let buy = t.buy * f; if (D?.plan === 'sanier') buy *= .75; if (D?.plan === 'moebl') buy *= 1.1; const voll = Math.round(buy / 1000) * 1000, jetzt = mode === 'kauf' ? (D?.plan === 'staffel' ? Math.round(voll / 2) : voll) : rent * 20 + (D?.sofort ? 0 : 0); return { rent, voll, jetzt: jetzt + (D?.court ? Math.round(t.rent * 6) : 0) + (D?.plan === 'sanier' ? sanierKosten(t) : 0), rest: mode === 'kauf' && D?.plan === 'staffel' ? voll - Math.round(voll / 2) : 0 }; }
export function anwenden(S, h, t, mode, D, o) {
  const k = kosten(t, mode, D, o); h.vermieter = o.p; h.marode = o.z === 'sanier' && D?.plan !== 'sanier' ? sanierKosten(t) : 0; if (mode === 'miete') { h.rent = k.rent; h.vertrag = { frei: D?.plan === 'sanier' ? S.day + 75 : 0, halb: D?.plan === 'staffel' ? S.day + 60 : 0, staffel: D?.plan === 'staffel', umsatz: D?.plan === 'umsatz' ? .07 : 0, lang: !!D?.lang }; } else { h.value = Math.max(h.value, k.voll); if (k.rest) h.raten = { rest: k.rest, tag: Math.ceil(k.rest / 120) }; }
  if (D?.plan === 'moebl') { h.areas.lobby = 2; h.areas.bar = 2; for (let i = 0; i < Math.min(2, h.floors.length); i++) h.floors[i] = 2; for (const a of ['lobby', 'bar']) h.cond[a] = 82; h.fc = h.fc.map(() => 82); }
}
export function mieteHeute(S, h, umsatz) { const v = h.vertrag; if (!v) return h.rent; if (S.day < v.frei) return 0; let r = h.rent; if (v.staffel) r *= S.day < v.halb ? .5 : 1.12; if (v.umsatz) r = r * .5 + umsatz * v.umsatz; return Math.round(r); }
export function sanieren(S, h) { if (!h.marode || S.cash < h.marode) return false; pay(S, h, 'Sanierung', h.marode); h.marode = 0; h.rating = clamp(h.rating + .08, 1, 5); addXp(S, 25); return true; }
