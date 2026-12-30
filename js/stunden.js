// Bahnhofshotel: Stundenzimmer, selbstständige Escorts als Vertragspartner, Behörden.
// Alle Partner sind erwachsen (25+), arbeiten auf eigene Rechnung und können jederzeit absagen oder gehen.
import { clamp, pick, rr, ri, rnd, pay, sum, addXp, rooms, occupied, roomPrice, hooks, S_earn as earn } from './sim.js';
import { CHAR_SEX, NAMES } from './data.js';

export const PERMIT = 6500, PERMIT_DAYS = 6, ENTRY = 3500, ALARM = 900;
export const blankSh = () => ({ on: false, share: 2, rate: 35, permit: 0, entry: false, alarm: false, partners: [], pool: [], poolDay: 0, heat: 0, raids: 0, closed: 0, seen: 0, uses: 0, total: 0, last: null });
export const sh = h => h.sh ??= blankSh();
export const restricted = h => h.site.loc.tour > 75 || (h.city === 'muenchen' && h.site.loc.tour > 40);
export const legal = h => sh(h).permit === 'ja';
export const active = h => h.open && h.sh?.on && !h.sh.closed;
const total = h => sum(rooms(h));
export const maxShare = h => Math.max(1, Math.floor(total(h) * .7));
// Reservierte Zimmer je Kategorie, einfachste zuerst
export function reserved(h) { const out = [0, 0, 0, 0, 0]; if (!active(h)) return out; let n = Math.min(h.sh.share, maxShare(h)); rooms(h).forEach((r, t) => { const k = Math.min(n, r); out[t] = k; n -= k; }); return out; }
export const usable = h => { const o = occupied(h); return rooms(h).reduce((s, r, t) => s + Math.min(reserved(h)[t], Math.max(0, r - o[t])), 0); };
export const extraClean = h => active(h) ? (h.sh.uses || 0) / 15 : 0;
export const papers = p => p.papers === true;

const CH = { f: ['Business_Female_03', 'Female_Adult_11', 'Female_Adult_14', 'Female_Adult_15', 'Business_Female_01'], m: ['Business_Male_02', 'Male_Adult_08', 'Male_Adult_12', 'Business_Male_06'] };
export const STYLE = {
  klar: { n: 'Geschäftlich', d: 'mag klare Zahlen, keine Komplimente', hi: ['Tasche auf den Tisch, Blick auf die Uhr. „Zehn Minuten. Ich arbeite auf eigene Rechnung, und ich verhandle nur mit dem Chef. Das sind Sie?“', '„Ich habe drei Hotels auf der Liste. Ihres ist das zweite. Überzeugen Sie mich.“'] },
  charme: { n: 'Charmant', d: 'verhandelt mit einem Lächeln', hi: ['{N} setzt sich auf die Schreibtischkante statt auf den Stuhl. „Man sagt, hier entscheidet einer allein. Ich mag kurze Wege.“ Der Blick wandert einmal an dir hinunter und wieder hinauf.', '„Also Sie sind der Chef.“ Eine Pause, ein halbes Lächeln. „Ich hatte jemanden mit mehr Bauch erwartet.“'] },
  vorsicht: { n: 'Vorsichtig', d: 'achtet auf Sicherheit und Respekt', hi: ['{N} bleibt zuerst in der Tür stehen und prüft, ob sie offen bleibt. „Im letzten Haus kam niemand, als ich gerufen habe. Ich frage deshalb lieber vorher.“', '„Bevor wir über Geld reden: Wer sitzt nachts an der Rezeption? Und hört mich dort jemand?“'] },
  profi: { n: 'Mit allen Wassern gewaschen', d: 'pokert gern', hi: ['„Nettes Haus. Ein bisschen müde um die Augen.“ {N} streicht mit einem Finger über den Schreibtisch und zeigt dir den Staub. „Dafür zahle ich natürlich weniger.“', '„Sie brauchen mich dringender als ich Sie“, sagt {N} freundlich. „Ich habe unten in Ihre leere Lobby geschaut.“'] },
};
const nm = (t, p) => t.replaceAll('{N}', p.name.split(' ')[0]);
export function makePartner(S, likes = 'alle') {
  const sex = rnd() < .8 ? 'f' : 'm', ch = pick(CH[sex]), type = rnd() < .4 ? 'escort' : 'zimmer';
  return { id: 'e' + S.nid++, name: pick(NAMES[sex]) + ' ' + pick(NAMES.l), sex: CHAR_SEX[ch], ch, age: ri(25, 49), type, style: pick(Object.keys(STYLE)), papers: rnd() < .55, known: false, n: type === 'escort' ? ri(2, 3) : ri(3, 6), want: type === 'escort' ? ri(48, 80) : ri(24, 40), trust: 45, days: 0 };
}
export function pool(S, h) { const s = sh(h); if (!s.pool.length || S.day - s.poolDay >= 4) { s.pool = Array.from({ length: 3 }, () => makePartner(S)); s.poolDay = S.day; } return s.pool; }

// ---------- Verhandlung, Zug um Zug ----------
export class Deal {
  constructor(S, h, p) { this.S = S; this.h = h; this.p = p; this.fee = null; this.t = 45; this.round = 0; this.done = {}; this.reg = false; }
  start() { return { text: [nm(pick(STYLE[this.p.style].hi), this.p), this.p.type === 'escort' ? '„Wenige Termine, gute Kundschaft, niemand bleibt länger als nötig. Ich brauche ein ordentliches Zimmer und Leute, die nicht glotzen.“' : '„Ich brauche ein Zimmer, wenn ich es brauche. Sauber, abschließbar, frische Wäsche. Meine Gäste und meine Preise gehen niemanden etwas an.“'], acts: this.acts() }; }
  limit() { const p = this.p; return Math.round(p.want * (.85 + this.t / 180)); }
  acts() {
    const p = this.p, d = this.done, s = sh(this.h), A = [];
    if (this.fee === null || !d.fee2) { const w = p.want; A.push(['fee', `„${Math.round(w * 1.35)} € pro Nutzung.“`, Math.round(w * 1.35)], ['fee', `„${w} €, fair für beide.“`, w]); if (this.fee === null) A.push(['fee', `„${Math.round(w * .8)} €, wenn Sie bleiben.“`, Math.round(w * .8)]); }
    if (!d.papers) A.push(['papers', '„Ihre Anmeldung würde ich gern sehen.“']); else if (!papers(p) && !this.reg) A.push(['reg', '„Melden Sie sich an, ich übernehme die Gebühr.“ (120 €)']);
    const early = this.fee === null; if (!d.safe && (!early || p.style === 'vorsicht')) A.push(['safe', s.alarm ? '„In jedem Zimmer gibt es einen Notrufknopf.“' : `„Ich lasse Notrufknöpfe einbauen.“ (${ALARM} €)`]);
    if (!d.charm && (!early || p.style !== 'vorsicht')) A.push(['charm', '„Ich hatte mir den Termin trockener vorgestellt.“']);
    if (!d.press && !early) A.push(['press', '„Ohne mich stehen Sie heute Nacht am Bahnhof.“']);
    if (this.fee !== null) A.unshift(['deal', `Handschlag: ${this.fee} € pro Nutzung`]); return A;
  }
  end(kind, text) { return { mode: 'ende', kind, text }; }
  choose(a) {
    const p = this.p, s = sh(this.h), N = p.name.split(' ')[0], st = p.style; let x = []; this.round++;
    if (a[0] === 'stop') return this.end('nein', [`„Dann nicht“, sagt ${N}, ohne beleidigt zu sein. „Die Karte lasse ich trotzdem da.“`]);
    if (a[0] === 'deal') { s.pool = s.pool.filter(q => q !== p); Object.assign(p, { fee: this.fee, trust: clamp(this.t), days: 0 }); s.partners.push(p); addXp(this.S, 15); return this.end('ja', [pick([`${N} schlägt ein, fest und kurz. „Auf gute Nachbarschaft, Chef.“`, `„Abgemacht.“ ${N} nimmt sich einen Kugelschreiber aus deinem Becher und behält ihn. „Den Rest sehen wir.“`]), st === 'charme' && this.t > 65 ? 'An der Tür noch ein Blick über die Schulter. „Schade, dass wir jetzt Geschäftspartner sind. Privat wäre es auch interessant geworden.“' : 'Der Vertrag gilt, bis einer von euch absagt.']); }
    if (a[0] === 'fee') {
      const v = a[2], lim = this.limit(); if (this.fee !== null) this.done.fee2 = 1;
      if (v <= lim) { this.t += v < p.want ? 12 : v === p.want ? 5 : 0; this.fee = v; x = [v < p.want ? pick(['Eine Augenbraue geht nach oben. „So günstig? Wo ist der Haken?“ Es gibt keinen, und das spricht sich herum.', '„Damit kann ich arbeiten.“ Die Schultern sinken ein Stück.']) : pick(['„Einverstanden“, nach einer Kunstpause, die nur Show ist.', '„Das ist der Preis, den ich mir aufgeschrieben hatte.“ Ein Zettel wird umgedreht. Es stimmt.'])]; }
      else { this.t -= st === 'profi' ? 5 : 11; x = [pick(['„Dafür bekomme ich nebenan ein Zimmer mit Fenster.“', st === 'profi' ? 'Lachen, laut und echt. „Der war gut. Und jetzt den richtigen Preis.“' : 'Kopfschütteln. „Das verdiene ich an einem Dienstag nicht.“'])]; }
    }
    if (a[0] === 'papers') { this.done.papers = 1; p.known = true; if (papers(p)) { this.t += 5; x = ['Der Ausweis liegt schneller auf dem Tisch, als du die Hand ausstrecken kannst. „Gültig bis nächstes Jahr. Gut, dass Sie fragen. Die anderen fragen nie.“']; } else { this.t -= 6; x = [pick(['Schweigen. „Ist abgelaufen.“ Noch mehr Schweigen. „Gut. Es gab nie eine.“', '„Sagen wir so: Das Amt und ich haben uns noch nicht kennengelernt.“'])]; } }
    if (a[0] === 'reg') { const ok = this.t > 38; if (ok) { this.reg = true; pay(this.S, this.h, 'Stundenzimmer', 120); p.papers = this.S.day + 4; this.t += 6; x = ['„Sie zahlen das? Wirklich?“ Ein Nicken. „Dann gehe ich am Montag hin. In vier Tagen haben Sie es schriftlich.“']; } else { this.t -= 6; x = ['„Ich kenne Sie seit fünf Minuten. Meinen Namen bekommt so schnell keine Behörde.“']; this.reg = true; } }
    if (a[0] === 'safe') { this.done.safe = 1; if (!s.alarm) { s.alarm = true; pay(this.S, this.h, 'Stundenzimmer', ALARM); } this.t += st === 'vorsicht' ? 24 : 12; x = [st === 'vorsicht' ? '{N} atmet aus, zum ersten Mal, seit die Tür offen steht. „Das hat mir noch keiner angeboten. Meistens fragt man mich, warum ich so kompliziert bin.“' : '„Und es kommt dann auch jemand? Gut. Das ist mehr wert als eine Minibar.“']; }
    if (a[0] === 'charm') { this.done.charm = 1; const g = { charme: 20, profi: 6, klar: -9, vorsicht: -7 }[st]; this.t += g; x = [{ charme: '„Trocken kann ich auch. Aber dann hätten Sie weniger davon.“ {N} beugt sich vor, um den Vertrag zu lesen, und lässt sich dabei Zeit. „Paragraf drei gefällt mir. Sie auch, ein bisschen.“', profi: '„Schmeicheln Sie ruhig weiter, das kostet Sie nichts. Rabatt gibt es trotzdem keinen.“', klar: '„Komplimente rechne ich nach Stunden ab.“ Der Stift klickt. „Zurück zum Preis.“', vorsicht: '{N} rückt den Stuhl eine Handbreit zurück. „Lassen wir das bitte. Ich bin wegen des Zimmers hier.“'}[st]]; }
    if (a[0] === 'press') { this.done.press = 1; this.t -= st === 'profi' ? 4 : 22; x = [st === 'profi' ? '„Oh, jetzt wird es dramatisch.“ {N} applaudiert mit zwei Fingern. „Und ohne mich steht Ihr Haus heute Nacht leer. Unentschieden.“' : '„Ich stand schon an schlimmeren Orten als am Bahnhof. Und an besseren als hier.“ Die Jacke wird zugeknöpft.']; }
    if (this.t < 22) { s.pool = s.pool.filter(q => q !== p); return this.end('nein', [...x.map(t => nm(t, p)), `${N} steht auf. „Das wird nichts mit uns.“ Die Tür fällt leise zu. Leise ist schlimmer als laut.`]); }
    if (this.round > 7 && this.fee === null) return this.end('nein', [...x.map(t => nm(t, p)), '„Zehn Minuten sind um. Rufen Sie mich an, wenn Sie einen Preis haben.“']);
    return { text: x.map(t => nm(t, p)), acts: this.acts() };
  }
}

// ---------- Betrieb ----------
export function shTick(S, h) {
  if (!active(h) || (S.min !== 900 && S.min !== 1410)) return; const s = h.sh, l = h.site.loc, night = S.min === 1410; if (!night) s.uses = 0;
  let room = usable(h) * (night ? 3 : 2); const q = clamp(h.clean, 30, 100) / 80;
  const walk = Math.max(0, Math.round((.4 + l.transit * .025 + l.night * .025) * (35 / s.rate) ** 1.6 * rr(.6, 1.3) * q * (night ? 1.2 : .8))), n = Math.min(room, walk); room -= n; if (n) earn(S, h, 'Stundenzimmer', n * s.rate); s.uses += n;
  for (const p of s.partners) { const k = Math.min(room, Math.round(p.n * (night ? .65 : .35) * rr(.6, 1.4) * (.6 + .4 * q) * (s.alarm ? 1.05 : 1))); room -= k; s.uses += k; if (k) earn(S, h, 'Stundenzimmer', k * p.fee); p.trust = clamp(p.trust + (h.clean > 65 ? .5 : -2.5) + (s.alarm ? .2 : -.4) + (k || !p.n ? 0 : -1)); }
}
export function shDay(S, h) {
  const s = h.sh; if (!s) return;
  if (typeof s.permit === 'number' && s.permit > 0 && S.day >= s.permit) { s.permit = 'ja'; hooks.message('Erlaubnis erteilt', `${h.name} darf Zimmer jetzt offiziell an Escorts vermieten. Angemeldete Partner sind damit legal, der Rest bleibt riskant.`); }
  if (s.closed && !--s.closed) hooks.toast(`Die Stundenzimmer in ${h.name} dürfen wieder öffnen.`);
  if (!active(h)) { s.heat = clamp(s.heat - 2.5); s.uses = 0; return; }
  const u = s.uses; s.total += u; s.last = { uses: u, rev: h.day.rev.Stundenzimmer || 0 }; if (u) pay(S, h, 'Wäsche', u * 6);
  let bad = 0; for (const p of s.partners) { p.days++; if (typeof p.papers === 'number' && S.day >= p.papers) { p.papers = true; hooks.toast(`${p.name} ist jetzt angemeldet.`); } if (!papers(p)) bad++; }
  const black = s.partners.length && !legal(h), crowd = Math.max(0, u - 14);
  s.heat = clamp(s.heat - 2.6 + (black ? 1.8 + s.partners.length * 1.1 : 0) + bad * (legal(h) ? 1.3 : .7) + crowd * (black ? .28 : .1) + (black && restricted(h) ? 1.5 : 0));
  h.rating = Math.max(1, h.rating - (s.entry ? .0012 : .003) * Math.min(u, 20)); if (h.manager) h.manager.stress = clamp(h.manager.stress + (black ? 2 : .5));
  for (const p of s.partners.filter(p => p.trust < 15)) { s.partners = s.partners.filter(q => q !== p); hooks.toast(`${p.name} zieht weiter: „Sauber und sicher war abgemacht.“`); }
  if (!black && !bad) { s.seen = 0; return; }
  if (s.heat > 32 && !s.seen) { s.seen = 1; hooks.message('Streife vor der Tür', `Zwei Beamte trinken Kaffee gegenüber von ${h.name} und schreiben Kennzeichen auf. ${legal(h) ? 'Lass dir Anmeldungen zeigen.' : restricted(h) ? 'Hier im Sperrbezirk gibt es keine Erlaubnis. Weniger Partner, weniger Aufsehen.' : 'Beantrage die Erlaubnis oder nimm Tempo raus.'}`); }
  if (s.heat > 50 && rnd() < (s.heat - 45) / 220) raid(S, h);
}
export function raid(S, h) {
  const s = h.sh, L = legal(h); s.raids++; s.heat = 28; s.seen = 0; const bad = s.partners.filter(p => !papers(p));
  if (L) { const f = 900 + bad.length * 800; pay(S, h, 'Bußgeld', f); s.partners = s.partners.filter(papers); h.rating = Math.max(1, h.rating - .05); hooks.message('Kontrolle', `Deine Erlaubnis stimmt, aber ${bad.length === 1 ? 'eine Anmeldung fehlt' : bad.length + ' Anmeldungen fehlen'}. ${f.toLocaleString('de-DE')} € Bußgeld, die Zusammenarbeit mit den Betroffenen ist beendet.`); return; }
  const f = [0, 4500, 14000, 32000][Math.min(3, s.raids)], d = [0, 6, 20, 60][Math.min(3, s.raids)]; pay(S, h, 'Bußgeld', f); s.closed = d; s.partners = []; h.rating = Math.max(1, h.rating - .18 * Math.min(3, s.raids)); h.guests.forEach(g => g.sat = clamp(g.sat - 18));
  const kick = s.raids >= 3 && h.own === 'miete';
  hooks.message(s.raids === 1 ? 'Razzia' : s.raids === 2 ? 'Zweite Razzia' : 'Dritte Razzia', `Blaulicht um halb drei, Gäste in Bademänteln auf dem Gehweg. ${f.toLocaleString('de-DE')} € Strafe, Stundenzimmer für ${d} Tage versiegelt, alle Partner sind weg.${kick ? ` Der Vermieter kündigt dir ${h.name} fristlos.` : s.raids === 2 ? ' Beim nächsten Mal steht das ganze Hotel auf dem Spiel.' : ''}`);
  if (kick) { S.hotels = S.hotels.filter(x => x !== h); S.lost = h.id; hooks.lost?.(h); }
}
// Übernachtungsgäste merken etwas, je besser das Zimmer, desto mehr
export const annoy = (h, g) => !active(h) ? 0 : Math.min(16, (h.sh.uses || 0) * [0, .25, .55, 1.1, 1.7][g.tier] * (g.seg === 'party' ? .4 : 1) * (h.sh.entry ? .4 : 1));

export const SH_EVENTS = [
  { id: 'sh_laut', sh: 1, t: 'Lärm in Zimmer 12', d: 'Ein Kunde will nicht gehen und wird laut. {P} hat den Knopf gedrückt oder gerufen, so genau war das durch die Tür nicht zu hören.', o: [['Selbst hingehen und ihn hinausbegleiten', { trust: 16, xp: 20 }, 'Du stellst dich in die Tür, ruhig und breit. Er geht. {P} sagt lange nichts, dann: „Danke, Chef.“'], ['Polizei rufen', { trust: 8, heat: 10 }, 'Der Mann wird abgeholt. Die Beamten sehen sich beim Gehen gründlich um.'], ['Abwarten', { trust: -30 }, 'Es wird irgendwann still. Am nächsten Morgen grüßt dich niemand.']] },
  { id: 'sh_nachbar', sh: 1, t: 'Die Nachbarschaft schreibt', d: 'Elf Unterschriften und ein sehr langer Satz über „Verkehr zu jeder Tageszeit“.', o: [['Zum Kaffee einladen (200 €)', { cash: -200, heat: -12, xp: 15 }, 'Nach dem zweiten Stück Kuchen geht es nur noch um die Parkplätze.'], ['Brief zurückschicken, mit Rotstift', { heat: 14 }, 'Du hast drei Kommafehler gefunden. Und elf Feinde.'], ['Eine Woche leiser treten', { heat: -18, cash: -500 }, 'Weniger Betrieb, weniger Blicke hinter den Gardinen.']] },
  { id: 'sh_mann', sh: 1, t: 'Ein Mann mit zu vielen Ausweisen', d: 'Er will vier Zimmer für „seine Mädchen“, zahlt bar und das Doppelte. Die Ausweise der Frauen behält er in der Jackentasche. Eine von ihnen sieht dich an und sofort wieder weg.', o: [['Polizei und Beratungsstelle anrufen', { heat: -20, xp: 60, trust: 12, rep: .03 }, 'Du bietest Kaffee an, bis es klopft. Zwei Tage später liegt eine Karte ohne Absender im Fach: „Danke.“'], ['Ihn rauswerfen und das Kennzeichen melden', { heat: -10, xp: 35, trust: 6 }, 'Er flucht bis zur Straßenecke. Dort wartet schon die Streife, die du gerufen hast.']] },
  { id: 'sh_presse', sh: 1, t: 'Bekanntes Gesicht im Hinterausgang', d: 'Ein Stadtrat mit Sonnenbrille, bei Regen. Ein Reporter hat ein Foto und fragt nach einer Bestätigung.', o: [['„Kein Kommentar. Zu niemandem.“', { trust: 14, heat: 3 }, 'Diskretion ist in diesem Geschäft die härteste Währung.'], ['Bestätigen und kassieren (2.000 €)', { cash: 2000, trust: -28, heat: 16, rep: -.05 }, 'Seite drei. Deine Partner lesen auch Zeitung.'], ['Den Stadtrat warnen', { heat: -14, trust: 5 }, 'Er vergisst dir das nicht. Das Ordnungsamt hat plötzlich andere Schwerpunkte.']] },
  { id: 'sh_kollege', sh: 1, t: '{P} bringt jemanden mit', d: '„Zuverlässig, angemeldet, gute Kundschaft. Ich lege die Hand ins Feuer.“', o: [['Zur gleichen Miete aufnehmen', { partner: 1, xp: 10 }, 'Ein Händedruck mehr, eine Schublade mehr im Schlüsselschrank.'], ['Erst mal keine weiteren', { heat: -4 }, '„Verstehe ich. Klein ist unauffällig.“']] },
];
export const shText = (h, t) => t.replaceAll('{P}', h.sh?.partners[0]?.name.split(' ')[0] || 'Jemand');
export function shApply(S, h, x) { const s = h.sh; if (!s) return; if (x.heat) s.heat = clamp(s.heat + x.heat); if (x.trust) s.partners.forEach(p => p.trust = clamp(p.trust + x.trust)); if (x.partner) { const p = makePartner(S); Object.assign(p, { papers: true, known: true, fee: s.partners[0]?.fee || p.want, trust: 60 }); s.partners.push(p); } }
export function askPermit(S, h) { const s = sh(h); if (s.permit || restricted(h) || S.cash < PERMIT) return false; pay(S, h, 'Erlaubnis', PERMIT); s.permit = S.day + PERMIT_DAYS; return true; }
