// Kontakte: Polizei, Presse, Nachbarschaft. Jede Person hat eigene Schwächen und Prinzipien. Bestechung wirkt, hat aber Folgen.
// Wer im Gegenzug einen Abend anbietet, fragt vorher die Person, um die es geht. Personal wird nie dazu herangezogen.
import { clamp, pick, rr, ri, rnd, pay, addXp, hooks, S_earn as earn, rooms, occupied, sum } from './sim.js';
import { NAMES, CHAR_SEX } from './data.js';
import { fresh } from './frisch.js';
const any = a => fresh(a, rnd);
export const AMT = {
  polizei: { n: 'Polizei', rang: { f: ['Hauptkommissarin', 'Revierleiterin'], m: ['Hauptkommissar', 'Revierleiter'] }, d: 'Sieht bei Stundenzimmern weniger genau hin und warnt vor Razzien', p: 1500, tage: 14 },
  presse: { n: 'Presse', rang: { f: ['Lokalreporterin', 'Klatschkolumnistin'], m: ['Lokalreporter', 'Klatschkolumnist'] }, d: 'Schreibt freundlich oder gar nicht', p: 900, tage: 12 },
  nachbar: { n: 'Nachbarschaft', rang: { f: ['Sprecherin der Hausgemeinschaft', 'Frau vom Balkon gegenüber'], m: ['Sprecher der Hausgemeinschaft', 'Mann vom Balkon gegenüber'] }, d: 'Hört nichts, sieht nichts, unterschreibt nichts', p: 400, tage: 20 },
};
// Schwächen: womit man die Person erreicht. hint: verrät sie beim Plaudern
export const HANG = {
  geld: { n: 'Geld', h: { polizei: '„Wissen Sie, was ein Reihenhaus kostet? Ich weiß es. Ich zahle seit elf Jahren und besitze jetzt die Küche.“', presse: '„Zeilenhonorar.“ {N} spricht das Wort aus wie eine Krankheit. „Ich habe gestern gleich zweimal über denselben Kreisverkehr geschrieben, weil ich die Heizung bezahlen muss.“', nachbar: '„Die Mieterhöhung liegt seit Montag auf dem Tisch. Ich lese sie immer nur bis zur Zahl.“' } },
  naechte: { n: 'Übernachtungen', h: { polizei: '„Ich habe seit März nicht durchgeschlafen. Drei Kinder, ein Hund, eine Schwiegermutter. Ihre Betten sehen aus wie ein Geständnis.“', presse: '{N} streicht mit der Hand über das Sofa. „In meiner Wohnung zieht es. In meiner Beziehung auch. Ein Wochenende hier, und ich würde wieder Adjektive benutzen.“', nachbar: '„Vierzig Jahre schaue ich auf Ihre Fenster. Ich weiß, wie die Vorhänge von außen aussehen. Nur von außen.“' } },
  dienst: { n: 'Verwöhnprogramm', h: { polizei: '{N} lässt den Nacken knacken, es klingt wie ein Ast. „Schreibtisch, Streifenwagen, Schreibtisch. Mich hat seit Jahren niemand mehr angefasst, ohne Handschellen zu wollen.“', presse: '„Ich lebe von Automatenkaffee und der Hoffnung.“ Der Blick bleibt an der Speisekarte hängen, dann am Schild zum Spa.', nachbar: '„Mein Rücken“, sagt {N}. Es folgt eine Viertelstunde Rücken. Am Ende kennst du jeden Wirbel mit Vornamen.' } },
  ehre: { n: 'Anerkennung', h: { polizei: '„Zweiunddreißig Dienstjahre. Zum Jubiläum gab es einen Kugelschreiber. Er schreibt nicht.“', presse: '„Mein Roman ist fertig. Achthundert Seiten.“ Eine sehr lange Pause. „Fragen Sie ruhig, wovon er handelt.“', nachbar: '„Früher hat man mich hier gegrüßt. Mit Namen. Heute grüßt mich nur noch der Paketbote, und der meint die Klingel.“' } },
  abend: { n: 'Gesellschaft', h: { polizei: '„Ich bin seit zwei Jahren geschieden.“ {N} sieht auf den Vorhang zum Salon und dann sehr schnell woandershin. „Rein dienstliche Frage: Muss man da angemeldet sein?“', presse: '„Ich schreibe über Affären, seit ich keine mehr habe.“ {N} beißt in den Stift. „Wer sitzt da eigentlich hinter Ihrem Vorhang, und mag die Person Menschen mit Tinte an den Fingern?“', nachbar: '„Abends wird es still drüben bei mir.“ {N} rückt den Kragen zurecht, der schon gerade sitzt. „Man hört dann, wie bei Ihnen gelacht wird.“' } },
};
export const ART = { korrupt: 'Hält jede Hand für offen, vor allem die eigene', biegsam: 'Hat Grundsätze und gelegentlich Urlaub davon', streng: 'Trägt die Dienstvorschrift im Herzen' };
const art = m => m < 34 ? 'korrupt' : m < 70 ? 'biegsam' : 'streng';
export function person(S, amt) { const sex = pick(['f', 'm']), H = Object.keys(HANG).sort(() => rnd() - .5); return { id: 'k' + S.nid++, amt, name: pick(NAMES[sex]) + ' ' + pick(NAMES.l), sex, age: ri(34, 61), ch: pick(Object.keys(CHAR_SEX).filter(c => CHAR_SEX[c] === sex)), rang: pick(AMT[amt].rang[sex]), moral: ri(8, 95), hang: H.slice(0, amt === 'nachbar' ? 1 : 2), kennt: [], weiss: false, rel: 30, bis: 0, mal: 0, talk: 0, gier: 1, groll: 0 }; }
export const kontakte = (S, h) => h.gunst ??= { polizei: person(S, 'polizei'), presse: person(S, 'presse'), nachbar: person(S, 'nachbar'), akte: 0, ruhe: 0 };
export const schutz = (S, h, amt) => (h.gunst?.[amt]?.bis || 0) > S.day;
const pr = (S, h, p) => Math.round(AMT[p.amt].p * p.gier * (.7 + p.moral / 110) * (.8 + (h.areas.lobby || 1) * .15) / 50) * 50;

const HALLO = {
  polizei: ['{N} dreht die Dienstmütze in den Händen. „Ich war gerade in der Gegend.“ Die Gegend besteht seit einer Stunde aus deiner Lobby.', '„Kein Einsatz, nur Neugier“, sagt {N} und setzt sich so, dass beide Ausgänge im Blick sind.', '{N} liest den Fluchtplan an der Wand, von links nach rechts, dann rückwärts. „Schönes Haus. Viele Türen.“'],
  presse: ['„Off the record“, sagt {N} und legt das Aufnahmegerät so hin, dass du sehen kannst, dass es aus ist. Vermutlich.', '{N} hat schon einen Kaffee, einen Keks und die Vornamen von zwei Kellnern. „Erzählen Sie mir etwas, das ich nicht schreiben darf.“', '„Meine Leser lieben Hotels.“ Ein Lächeln mit Zähnen. „Vor allem das, was nach elf passiert.“'],
  nachbar: ['{N} steht mit einem Fernglas in der Lobby. „Für die Vögel“, sagt {er}. Es ist Nacht.', '„Ich will mich nicht beschweren.“ {N} zieht eine Liste aus der Tasche. Sie ist nummeriert und laminiert.', '{N} riecht an den Blumen am Empfang und nickt. „Echt. Hätte ich nicht gedacht. Man redet ja so.“'],
};
const WIEDER = ['{N} wartet schon und hat den bequemeren Stuhl genommen. „Unser Stuhl“, sagt {er}. Du überlegst, wann aus dem Stuhl euer Stuhl wurde.', '„Schon wieder Sie“, sagt {N}. Es klingt freundlicher als beim letzten Mal.', 'Ihr nickt euch zu wie Leute, die voneinander etwas wissen. Weil es so ist.'];
const PLAUSCH = ['Ihr redet über Baustellen, Tauben und die Frage, ob früher alles schlechter war. Einigkeit in allen Punkten.', '{N} lacht über deine Geschichte mit dem Dackel im Aufzug, erst höflich, dann richtig.', '„Sie sind anders als der Vorbesitzer“, stellt {N} fest. „Der hat nie gefragt, wie es mir geht.“', 'Nach dem zweiten Kaffee zeigt dir {N} Fotos. Drei Kinder oder drei Katzen, das Licht war schlecht.'];
const EHRLICH = {
  polizei: ['„Kommen Sie mit. Ich zeige Ihnen alles, auch den Keller.“', 'Du öffnest jede Tür. {N} öffnet noch zwei, die du vergessen hattest. Am Ende: „Wissen Sie, wie selten mir jemand von sich aus die Schlüssel gibt?“'],
  presse: ['„Schreiben Sie, was Sie sehen. Ich zeige es Ihnen.“', '{N} spricht mit dem Nachtportier, einem Gast und der Köchin. „Verdammt“, sagt {er} schließlich. „Das wird ja nett.“'],
  nachbar: ['„Erzählen Sie mir der Reihe nach, was Sie stört. Ich schreibe mit.“', 'Punkt drei sind die Mülltonnen, Punkt sieben ist Einsamkeit, auch wenn da „Lieferverkehr“ steht. Du notierst beides.'],
};
// Gemeinsame Lösung ohne Umschlag: hält, solange du dein Wort hältst
const LOESUNG = {
  polizei: ['„Eine Lösung für beide: Ich halte mein Haus sauber, Sie klopfen, bevor Sie stürmen.“', '„Klopfen statt Stürmen.“ {N} streckt die Hand aus. „Das wäre in zweiunddreißig Jahren die erste Abmachung, die ich meiner Mutter erzählen kann. Aber wehe, ich finde etwas.“'],
  presse: ['„Sie bekommen jede gute Geschichte zuerst. Dafür rufen Sie an, bevor Sie eine schlechte drucken.“', '„Exklusiv?“ {N} hat schon den Stift in der Hand. „Einverstanden. Ich frage nach, Sie antworten ehrlich. Das ist ja fast Journalismus.“'],
  nachbar: ['„Lieferungen erst ab acht, Musik bis elf, und meine Nummer hängt an Ihrem Kühlschrank.“', '{N} faltet die laminierte Liste, was erstaunlich viel Kraft kostet. „Das hätte uns drei Anwälte gespart. Ich backe. Mögen Sie Streusel?“'],
};
// Was du selbst anbieten kannst
const SELBST = {
  polizei: ['„Ich koche für Sie. Persönlich, heute, in meiner Küche.“', 'Du kochst, es brennt nur ein bisschen an. {N} isst zwei Teller, krempelt die Ärmel hoch und spült ab, während du abtrocknest. „Ich habe heute Abend nichts gesehen“, sagt {er}. „Außer Ihnen mit Schürze.“'],
  presse: ['„Eine Nacht lang begleiten Sie mich. Alle Türen, alle Fragen, nur wir zwei.“', 'Um vier Uhr früh sitzt ihr auf dem Dach, die Schuhe neben euch. {N} hat drei Seiten vollgeschrieben und reißt zwei davon wieder heraus. „Die gehören nicht in die Zeitung“, sagt {er} und steckt sie ein.'],
  nachbar: ['„Samstag repariere ich Ihren Balkon. Mit eigenen Händen.“', 'Du stehst in Handschuhen auf der Leiter, {N} hält sie fest und kommentiert. Am Ende wackelt nichts mehr außer euren Knien vom Likör. „Sie haben da Farbe“, sagt {er} und wischt sie dir von der Wange, sehr gründlich.'],
};
const FLIRT = [['„Hat Ihnen heute schon jemand gesagt, dass Sie viel zu gut aussehen für schlechte Nachrichten?“', '„Ich verstehe jedes zweite Wort nicht. Ich sehe Ihnen die ganze Zeit beim Reden zu.“', '„Wenn Sie so weiterlächeln, gestehe ich gleich etwas.“'], ['„Sie beobachten mich. Finden Sie, was Sie suchen?“', '„Ihr oberster Knopf ist im Dienst. Der darf doch auch mal Pause machen.“', 'Ihnen etwas Unsichtbares vom Ärmel zupfen'], ['„Wie lange müssen wir noch so tun, als ginge es um die Akte?“', '„Ich bin gerade sehr froh, dass zwischen uns ein Tisch steht. Und ein bisschen traurig.“']];
const FLIRT_JA = ['{N} verliert den Faden, findet ihn wieder und wickelt ihn um den Finger. „Das ist jetzt nicht im Protokoll.“', 'Eine Röte vom Kragen bis zu den Ohren. „Sie sind unmöglich“, sagt {N}, und rückt den Stuhl ein Stück näher.', '„Vorsicht“, sagt {N} leise. „Ich bin sehr gut im Verhör. In beide Richtungen.“', '{N} lacht, sieht weg und sieht wieder hin. Es ist das zweite Hinsehen, auf das es ankommt.', 'Unter dem Tisch berühren sich zwei Knie. Keines davon zieht sich zurück. Oben redet ihr weiter über Parkplätze.'];
const FLIRT_NEIN = ['„Nett“, sagt {N}. „Und jetzt wieder zum Thema.“ Klar, freundlich, Tür zu. Du bist wieder beim Thema.', '{N} hebt die Hand mit dem Ehering, ohne ein Wort. Du hebst die Kaffeetasse. Verstanden.'];
export class Gunst {
  constructor(S, h, amt) { this.S = S; this.h = h; this.k = kontakte(S, h); this.p = this.k[amt]; this.amt = amt; this.n = 0; this.d = {}; this.risk = 0; }
  get rel() { return this.p.rel; }
  start() { const p = this.p, neu = !p.talk; p.talk = this.S.day || 1; return { text: [any(neu ? HALLO[this.amt] : WIEDER), ...(p.groll > 0 ? ['Der Ton ist kühler. Die Sache vom letzten Mal sitzt noch mit am Tisch.'] : [])], mood: p.rel > 60 ? 'laecheln' : p.groll ? 'skeptisch' : 'ruhig', acts: this.acts() }; }
  frei() { const h = this.h; return sum(rooms(h)) - sum(occupied(h)) > 0; }
  begleiter() { const h = this.h, L = [...(h.sh?.on ? h.sh.partners.filter(p => p.trust > 45) : [])]; return L[0]; }
  mag() { const l = this.S.likes; return l === 'alle' || l === this.p.sex; }
  // Abgelehnt ist abgelehnt: Jedes Angebot kommt nur einmal auf den Tisch, nach dem vierten Nein ist das Gespräch vorbei
  nein(k, q) { const N = this.nope ??= []; N.push(k); if (N.length < 4) return q; return this.ende('weg', [q.text[0], any(['„Viermal Nein“, sagt {N} und knöpft die Jacke zu. „Mehr habe ich für heute nicht dabei.“', '{N} steht auf. „Schlafen Sie eine Nacht darüber. Ich auch. Dann sehen wir uns mit anderen Augen.“'])], 'ruhig'); }
  acts() {
    const p = this.p, d = this.d, A = [], h = this.h;
    if ((d.plausch || 0) < 2) A.push(['plausch', d.plausch ? '„Und sonst? Ganz unter uns.“' : pick(['„Kaffee? Oder etwas, das wie Kaffee aussieht?“', '„Setzen Sie sich. Wie war Ihr Tag?“'])]);
    if (!d.ehrlich) A.push(['ehrlich', EHRLICH[this.amt][0]]);
    if (!d.fuehl && this.n && !p.weiss) A.push(['fuehl', pick(['„Man könnte sich ja gegenseitig das Leben leichter machen.“', '„Rein theoretisch: Was wäre Ihnen Ruhe wert?“'])]);
    if (this.mag() && this.n && (d.flirt || 0) < 3 && !(d.korb)) A.push(['flirt', any(FLIRT[Math.min(2, d.flirt || 0)])]); if ((d.flirt || 0) > 1 && p.rel > 55) A.unshift(['privat', '„Vergessen wir kurz, wer wir beruflich sind. Ein Glas, oben, ohne Akten.“']);
    if (this.n && !d.angebot) A.push(['bieten', 'Zur Sache kommen: ein Angebot machen']);
    return A;
  }
  angebote() {
    const p = this.p, c = pr(this.S, this.h, p), a = this.h.areas, A = [['geld', `Ein Umschlag, dezent: ${c} €`, c], ['geld', `Ein dickerer Umschlag: ${Math.round(c * 1.8 / 50) * 50} €`, Math.round(c * 1.8 / 50) * 50]];
    A.push(['loesung', LOESUNG[this.amt][0]]); A.push(['selbst', SELBST[this.amt][0]]);
    if (this.frei()) A.push(['naechte', '„Drei Nächte im besten Zimmer. Der Name steht nirgends.“']); if (a.spa || a.rest) A.push(['dienst', a.spa ? '„Ein Nachmittag im Spa, Massage inklusive. Jede Woche.“' : '„Ein Tisch, jeden Freitag, ohne Rechnung.“']);
    A.push(['ehre', { polizei: '„Wir benennen den Salon nach Ihnen. Mit Schild. Messing.“', presse: '„Lesen Sie bei uns aus Ihrem Roman. Vor Publikum.“', nachbar: '„Ehrengast, Stammplatz, und alle grüßen Sie mit Namen.“' }[this.amt]]); const b = this.begleiter(); if (b) A.push(['abend', `„Ich könnte ${b.name.split(' ')[0]} fragen, ob ein Abend mit Ihnen vorstellbar wäre.“`]);
    A.sort((x, y) => (p.kennt.includes(y[0]) ? 1 : 0) - (p.kennt.includes(x[0]) ? 1 : 0)); const U = A.filter(x => !(this.nope || []).includes(x[0] + (x[2] || 0))); return [...U.slice(0, 7), ["zurueck", 'Doch lieber nicht']];
  }
  ende(kind, text, mood) { return { mode: 'ende', kind, text, mood }; }
  choose(a) {
    const p = this.p, S = this.S, h = this.h, d = this.d; let x = [], m = 'ruhig'; this.n++;
    if (a[0] === 'stop') return this.ende('weg', ['„Man sieht sich“, sagt {N}. In dieser Stadt ist das eine Tatsache, keine Drohung.'], 'ruhig');
    if (a[0] === 'plausch') { d.plausch = (d.plausch || 0) + 1; p.rel = clamp(p.rel + 6); const H = p.hang.filter(k => !p.kennt.includes(k))[0]; if (H && (d.plausch > 1 || rnd() < .55)) { p.kennt.push(H); x = [HANG[H].h[this.amt]]; m = H === 'abend' ? 'warm' : H === 'ehre' ? 'traurig' : 'muede'; } else { x = [any(PLAUSCH)]; m = 'froh'; } }
    if (a[0] === 'ehrlich') { d.ehrlich = 1; const legal = !(h.sh?.on && h.sh.partners.length && h.sh.permit !== 'ja'); x = [EHRLICH[this.amt][1]]; m = 'warm'; p.rel = clamp(p.rel + (legal ? 13 : 4) + p.moral / 12); p.groll = Math.max(0, p.groll - 1); if (this.amt === 'polizei' && h.sh) { h.sh.heat = clamp(h.sh.heat - (legal ? 12 : -5)); if (!legal) { x.push('Vor den Stundenzimmern wird {N} langsamer. „Und hierfür haben Sie sicher eine Erlaubnis.“ Du hast sicher einen trockenen Hals.'); m = 'skeptisch'; } } if (this.amt === 'presse' && legal) { h.rating = clamp(h.rating + .02, 1, 5); h.gossip = clamp(h.gossip - 6); } if (this.amt === 'nachbar') { h.gossip = clamp(h.gossip - 4); if (h.sh) h.sh.heat = clamp(h.sh.heat - 5); } }
    if (a[0] === 'fuehl') { d.fuehl = 1; p.weiss = true; const A = art(p.moral); x = [{ korrupt: any(['„Theoretisch.“ {N} lässt das Wort im Mund herumgehen wie einen guten Schnaps. „Ich liebe Theorie. Vor allem in kleinen Scheinen.“', '{N} schließt leise die Tür. „Endlich redet hier mal jemand Klartext.“']), biegsam: any(['{N} schweigt so lange, dass du die Heizung hörst. „Das habe ich jetzt nicht gehört. Aber sprechen Sie ruhig weiter.“', '„Ich bin nicht so eine Person“, sagt {N}. Dann, nach einem Schluck: „Normalerweise.“']), streng: any(['Die Tasse wird abgestellt, sehr genau in die Mitte der Untertasse. „Überlegen Sie sich den nächsten Satz gut.“', '„Ich mag Sie“, sagt {N}. „Deshalb vergesse ich das jetzt. Einmal.“']) }[A]]; m = { korrupt: 'flirt', biegsam: 'skeptisch', streng: 'ernst' }[A]; if (A === 'streng') { p.rel = clamp(p.rel - 8); this.risk += 1; } }
    if (a[0] === 'bieten') { d.angebot = 1; return { text: [any(['Du beugst dich vor. {N} auch. Zwischen euch liegt nur noch ein Tisch und das Strafgesetzbuch.', 'Du schiebst die Zuckerdose zur Seite. Jetzt geht es ums Geschäft, und beide wissen es.'])], mood: 'skeptisch', acts: this.angebote() }; }
    if (a[0] === 'zurueck') { d.angebot = 0; x = ['„… einen Keks?“, sagst du. {N} nimmt den Keks. „Gute Entscheidung. Sehr guter Keks.“']; m = 'laecheln'; p.rel = clamp(p.rel + 2); }
    if (a[0] === 'flirt') { d.flirt = (d.flirt || 0) + 1; const gut = rnd() * 100 < 40 + p.rel * .5 + (p.hang.includes('abend') ? 25 : 0) - p.groll * 12; p.rel = clamp(p.rel + (gut ? 8 : -4)); if (gut) { x = [any(FLIRT_JA)]; m = pick(['flirt', 'laecheln', 'staunen']); } else { d.korb = 1; x = [any(FLIRT_NEIN)]; m = 'ernst'; } }
    if (a[0] === 'privat') { if (rnd() * 100 < p.rel + 12) { p.rel = clamp(p.rel + 10); return { mode: 'ende', kind: 'privat', flirt: 1, text: [any(['{N} sieht auf die Uhr, dann auf dich, dann nimmt {er} die Uhr ab. „Bis morgen früh bin ich nicht im Dienst.“', '„Das ist unvernünftig“, sagt {N} und steht schon. „Ich habe seit Jahren nichts Unvernünftiges mehr getan. In welche Etage müssen wir?“'])], mood: 'flirt' }; } d.korb = 1; d.flirt = 3; x = ['„Nein.“ Ein warmes Nein, mit Bedauern darin. „Fragen Sie mich, wenn einer von uns den Beruf gewechselt hat.“ Du nickst, und es bleibt freundlich.']; m = 'warm'; }
    if (HANG[a[0]] || a[0] === 'selbst' || a[0] === 'loesung') return this.angebot(a);
    return { text: x, mood: m, acts: this.acts() };
  }
  angebot(a) {
    const p = this.p, S = this.S, h = this.h, k = a[0], c = a[2] || 0, mag = p.hang.includes(k), base = pr(S, h, p); let w = { geld: c / base * (mag ? 46 : 27), naechte: mag ? 52 : 26, dienst: mag ? 48 : 25, ehre: mag ? 50 : 16, abend: mag ? 58 : 12 }[k];
    if (k === 'selbst') { const lust = p.hang.includes('abend') || p.hang.includes('ehre'); w = (lust ? 46 : 24) + p.rel * .15; }
    if (k === 'loesung') { w = 20 + p.moral * .72 + (this.d.ehrlich ? 16 : 0) + (this.d.plausch || 0) * 4; }
    if (k === 'dienst' && !this.v) { const L = h.staff.filter(s => (h.areas.spa ? ['wellness', 'massage'].includes(s.role) : s.role === 'service') && !s.off && !s.train && s.age >= 25); if (L.length) { this.frage = a; return { mode: 'vermitteln', art: 'dienst', wer: pick(L) }; } }
    if (k === 'abend' && !this.v) { this.frage = a; return { mode: 'vermitteln', art: 'abend', wer: this.begleiter() }; }
    if (this.v) { w += this.v.q; this.b = this.v.wer; }
    const ja = w + p.rel * .45 + rr(-8, 8) - p.groll * 8 > 30 + p.moral * .62;
    if (ja) {
      if (c) pay(S, h, 'Gefälligkeiten', c); if (k === 'naechte') pay(S, h, 'Gefälligkeiten', 240); if (k === 'dienst') pay(S, h, 'Gefälligkeiten', this.v ? this.v.cost : 180); if (k === 'abend') { pay(S, h, 'Gefälligkeiten', this.v.cost); this.b.trust = clamp(this.b.trust + 5); } p.wort = k === 'loesung';
      p.bis = Math.max(p.bis, S.day) + AMT[p.amt].tage + (mag ? 5 : 0); p.mal++; p.gier *= k === 'geld' ? 1.3 : 1.12; p.rel = clamp(p.rel + (mag ? 14 : 6)); p.womit = k; this.k.akte += ({ geld: 2, naechte: 1, dienst: 1, ehre: .2, abend: 1.6, selbst: .4, loesung: 0 })[k]; addXp(S, 18);
      if (p.amt === 'polizei' && h.sh) { h.sh.heat = clamp(h.sh.heat - 24); h.sh.seen = 0; } if (p.amt === 'presse') { h.gossip = clamp(h.gossip - 22); h.rating = clamp(h.rating + .03, 1, 5); h.boost = Math.max(h.boost, 1.2); h.boostDays = Math.max(h.boostDays, 4); } if (p.amt === 'nachbar') { h.gossip = clamp(h.gossip - 10); if (h.sh) h.sh.heat = clamp(h.sh.heat - 14); }
      const T = { loesung: [LOESUNG[p.amt][1]], selbst: [SELBST[p.amt][1]], geld: ['Der Umschlag liegt noch auf dem Tisch, dann nicht mehr. Du hast nicht einmal geblinzelt.', '„Was für ein Umschlag?“, fragt {N} und knöpft die Jacke zu.'], naechte: ['{N} prüft den Schlüssel, als könnte er eine Falle sein. „Hat das Zimmer eine Badewanne?“ Es hat. „Dann haben wir uns nie getroffen.“'], dienst: ['„Jede Woche?“ Die Schultern sinken schon bei der Vorstellung. „Ich war nie hier. Freitag um vier.“'], ehre: ['{N} sieht sehr lange aus dem Fenster. „Das hat noch niemand für mich getan.“ Es ist keine Bestechung, sagt ihr euch. Es ist nur sehr nett mit sehr genauem Zeitpunkt.'], abend: [`${this.b?.name.split(' ')[0]} wirft einen Blick um die Ecke, lächelt und nickt dir zu. „Der sieht aus, als bräuchte er ein Gespräch. Und danach vielleicht keins mehr. Meine Entscheidung, mein Preis.“`.replace('Der sieht', p.sex === 'f' ? 'Die sieht' : 'Der sieht').replace('bräuchte er', p.sex === 'f' ? 'bräuchte sie' : 'bräuchte er'), 'Um Mitternacht kommt {N} mit falsch geknöpftem Hemd aus dem Salon und grüßt die Topfpflanze.'] }[k];
      return this.ende('ja', [...(k === 'abend' ? T : [any(T)]), `Bis Tag ${p.bis} habt ihr eine Abmachung.`], k === 'abend' || k === 'selbst' ? 'flirt' : k === 'ehre' || k === 'loesung' ? 'warm' : 'laecheln');
    }
    if (k === 'loesung' || k === 'selbst') { this.d.angebot = 0; p.rel = clamp(p.rel - 2); return this.nein(k + c, { text: [k === 'loesung' ? '„Klingt vernünftig. Klingt nach sehr viel Vertrauen.“ {N} wiegt den Kopf. „Dafür kennen wir uns zu wenig. Zeigen Sie mir erst das Haus. Alles davon.“' : '„Das ist nett.“ {N} meint es sogar so. „Aber dann müsste ich danach noch ich selbst sein, und das wird schwierig.“'], mood: 'laecheln', acts: this.acts() }); }
    this.risk++; p.groll++; p.rel = clamp(p.rel - 14); const streng = p.moral > 66;
    if (streng && (this.risk > 1 || rnd() < .55)) { this.k.akte += 3; const f = { polizei: 2600, presse: 0, nachbar: 0 }[p.amt]; if (f) pay(S, h, 'Bußgeld', f); if (p.amt === 'polizei' && h.sh) h.sh.heat = clamp(h.sh.heat + 18); if (p.amt !== 'polizei') { h.gossip = clamp(h.gossip + 20); h.rating = clamp(h.rating - .06, 1, 5); } p.bis = 0;
      return this.ende('auf', [any({ polizei: ['{N} zieht einen Block heraus und schreibt sehr leserlich. „Versuchte Bestechung. Mit Durchschlag. Der ist für Sie.“ 2.600 € und ein Aktenzeichen.'], presse: ['Am nächsten Morgen Seite drei: „Was ein Hotelchef mir gestern anbot, und warum ich lieber diesen Text schreibe.“ Er ist leider sehr gut geschrieben.'], nachbar: ['Am Abend hängt ein Zettel in jedem Hausflur der Straße: „So viel sind wir diesem Hotel wert.“ Dein Angebot steht darunter, auf den Cent.'] }[p.amt])], 'sauer'); }
    this.d.angebot = 0; return this.nein(k + c, { text: [any(mag ? ['{N} schluckt. Man sieht, wie sehr es passt. „Nein“, sagt {er} schließlich, und es kostet etwas. „Noch nicht. Ich kenne Sie kaum.“'] : ['„Damit?“ {N} wirkt fast beleidigt, und zwar von der Auswahl. „Sie haben mir gar nicht zugehört.“', '{N} schiebt es mit einem Finger zurück. „Falsche Tür, Chef.“'])], mood: 'skeptisch', acts: this.acts() });
  }
}
// Wann das eigene Wort gebrochen ist
export const WORT = { polizei: h => h.sh?.on && h.sh.partners.length > 0 && h.sh.permit !== 'ja' || (h.sh?.heat || 0) > 55 || (h.club?.dreck || 0) > 0, presse: h => h.gossip > 55, nachbar: h => h.gossip > 50 || h.clean < 45 };
export const WORT_T = { polizei: 'Bedingung: keine Escorts ohne Erlaubnis, keine dunklen Geschäfte im Club', presse: 'Bedingung: Gerüchte unter 55 halten', nachbar: 'Bedingung: sauberes Haus, wenig Gerede' };
// ---------- Vermittlung: erst mit der Person reden, die die Leistung erbringt ----------
const BED = {
  dienst: [['„Nur im hellen Raum, Tür angelehnt, und wenn jemand Witze macht, ist Schluss.“', 60, 6], ['„Dafür habe ich freitags ab sechs frei. Da spielt meine Band. Wir sind schlecht, aber laut.“', 40, 5], ['„Zuschlag, wie an Feiertagen. Mein Rücken ist auch ein Rücken.“', 140, 8], ['„Er oder sie sagt Bitte und Danke. Das steht dann auch so im Kalender.“', 30, 4]],
  abend: [['„Wir trinken zuerst etwas an der Bar. Öffentlich. Dann entscheide ich, ob es weitergeht.“', 0, 4], ['„Mein voller Satz, vorher, bar. Und ob es beim Reden bleibt, bestimme ich.“', 160, 9], ['„Keine Dienstwaffe, kein Diktiergerät, keine Fragen nach meinem Nachnamen.“', 40, 6], ['„Wenn ich einmal huste, klopfst du. Wenn ich zweimal huste, klopfst du nie wieder.“', 60, 10]],
};
export class Vermittlung {
  constructor(S, h, wer, art, kunde) { this.S = S; this.h = h; this.w = wer; this.art = art; this.k = kunde; this.z = art === 'abend' ? wer.trust : wer.mood; this.b = fresh(BED[art], rnd); this.grund = art === 'abend' ? wer.fee * 4 : 90; this.d = {}; }
  tx(t) { return t.replaceAll('[K]', this.k.name).replaceAll('[S]', this.k.sex === 'f' ? 'sie' : 'ihn'); }
  start() { return this.q([this.art === 'abend' ? any(['{N} lehnt am Türrahmen und mustert [K] durch den Spalt. „Hm. Gute Hände, schlechte Schuhe. Was willst du mir sagen, Chef?“', '„[K]? Aus der Stadt?“ {N} zieht eine Augenbraue hoch. „Und du fragst mich vorher. Das ist neu in der Branche.“']) : any(['{N} trocknet sich die Hände ab. „Jede Woche [K]. Und auf dem Plan steht dann was? Weltfrieden?“', '„[K], in meiner Schicht?“ {N} rechnet im Kopf. „Eine Behandlung wie für alle anderen. Oder wird da etwas anderes erwartet?“'])], this.art === 'abend' ? 'flirt' : 'skeptisch'); }
  q(t, m) { const A = []; if (!this.d.frei) A.push(['frei', this.art === 'abend' ? '„Du kannst Nein sagen. Dann erzähle ich etwas von einem vollen Kalender.“' : '„Eine ganz normale Behandlung. Und du darfst Nein sagen.“']); if (!this.d.bed) A.push(['bed', '„Was bräuchtest du, damit es für dich gut ist?“']); else A.push(['ja', `„Genau so machen wir es.“ (${this.grund + this.b[1]} €)`]); A.push(['ja0', `„Zum üblichen Satz?“ (${this.grund} €)`]); if (!this.d.druck) A.push(['druck', '„Es wäre wichtig für das Haus. Sehr wichtig.“']); A.push(['stop', 'Es sein lassen']); return { text: t.map(x => this.tx(x)), mood: m, acts: A }; }
  ende(ok, t, m, cost = 0, q = 0) { return { mode: 'ende', ok, cost, q: q, text: t.map(x => this.tx(x)), mood: m }; }
  plus(v) { this.z = clamp(this.z + v); if (this.art === 'abend') this.w.trust = clamp(this.w.trust + v / 2); else this.w.mood = clamp(this.w.mood + v / 2); }
  choose(a) {
    if (a[0] === 'stop') { this.plus(3); return this.ende(false, ['„Auch gut“, sagt {N}. „Danke, dass du gefragt hast und nicht bestellt.“'], 'warm'); }
    if (a[0] === 'frei') { this.d.frei = 1; this.plus(14); return this.q([any(['{N} atmet aus, und die Schultern kommen ein Stück herunter. „Gut. Dann denke ich ehrlich darüber nach.“', '„Dass du das sagst, macht das Ja wahrscheinlicher. Gemeiner Trick. Ich mag ihn.“'])], 'warm'); }
    if (a[0] === 'druck') { this.d.druck = 1; this.plus(-22); return this.q([any(['„Für das Haus.“ {N} wiederholt es langsam. „Das Haus hat keinen Rücken und keine Meinung. Ich habe beides.“', 'Der Blick wird kühl. „Frag mich noch einmal. Aber anders.“'])], 'sauer'); }
    if (a[0] === 'bed') { this.d.bed = 1; this.plus(8); return this.q([this.b[0], 'Du notierst es, Wort für Wort.'], 'ernst'); }
    const mit = a[0] === 'ja', c = this.grund + (mit ? this.b[1] : 0), ok = this.z + (mit ? 30 : 0) + rr(-12, 12) > 62; this.plus(ok ? 4 : -2);
    return ok ? this.ende(true, [this.art === 'abend' ? any(['{N} zupft sich den Kragen zurecht. „Gib mir zehn Minuten. Und stell [S] an die Bar, dort ist das Licht freundlicher.“', '„Abgemacht. Mein Abend, mein Tempo.“ Ein Lächeln über die Schulter. „Der Rest geht dich nichts an.“']) : any(['„Freitag um vier. Ich bringe das gute Öl mit und [K] hoffentlich gute Manieren.“', '„In Ordnung. Aber wenn es kitzelt, lache ich laut.“'])], 'laecheln', c, mit ? this.b[2] : 0) : this.ende(false, [any(['{N} schüttelt den Kopf. „Nein. Nicht für [K], nicht heute. Such etwas anderes, ihr findet schon eine Lösung.“', '„Mein Bauch sagt Nein.“ Mehr braucht es nicht. Du nickst.'])], 'ernst');
  }
}
Gunst.prototype.weiter = function (v, wer) { this.v = null; if (!v.ok) { this.d.angebot = 0; return { text: ['Zurück am Tisch sagst du, der Kalender sei leider voll. {N} trägt es mit Fassung und nimmt sich noch einen Keks.'], mood: 'ruhig', acts: this.acts() }; } this.v = { ...v, wer }; const q = this.angebot(this.frage); this.v = null; return q; };
// ---------- Tag für Tag ----------
export function gunstDay(S, h) {
  const k = h.gunst; if (!k) return; if (k.ruhe) k.ruhe--; k.akte = Math.max(0, k.akte - .12);
  for (const a in AMT) { const p = k[a]; if (!p) continue; if (p.wort && p.bis > S.day && WORT[a](h)) { p.bis = 0; p.wort = false; p.groll += 2; p.rel = clamp(p.rel - 18); hooks.toast(`${p.name}: „Wir hatten eine Abmachung. Ihr Teil fehlt.“`); } if (p.groll && rnd() < .12) p.groll--; if (p.bis === S.day + 1 && !p.gesagt) { p.gesagt = 1; hooks.nachforderung?.(h, a); } if (p.bis > S.day + 2) p.gesagt = 0; }
  if (schutz(S, h, 'presse')) h.gossip = clamp(h.gossip - 1.6); if (schutz(S, h, 'nachbar')) { h.gossip = clamp(h.gossip - .8); if (h.sh) h.sh.heat = clamp(h.sh.heat - .8); }
  if (!k.ruhe && k.akte > 4 && rnd() < (k.akte - 3) / 130) { k.ruhe = 25; const f = Math.round(2500 + k.akte * 900); hooks.ermittlung?.(h, f); if (!hooks.ermittlung) auffliegen(S, h, f, 0); }
}
export const ERMITTLUNG = { t: 'Interne Ermittlung', d: 'Zwei Leute in grauen Mänteln stellen einen Karton auf deinen Schreibtisch. Darin: Quittungen, ein Messingschild und ein Foto von dir mit einem Umschlag. „Wir sammeln“, sagt die Frau. „Möchten Sie etwas beitragen?“' };
export function auffliegen(S, h, f, i) {
  const k = h.gunst, alle = () => { for (const a in AMT) { k[a].bis = 0; k[a].groll++; } };
  if (i === 0) { pay(S, h, 'Bußgeld', f); alle(); k.akte = 0; h.rating = clamp(h.rating - .08, 1, 5); return `Du legst alles offen: ${f.toLocaleString('de-DE')} € Strafe, alle Abmachungen sind geplatzt. Dafür ist die Akte zu.`; }
  if (i === 1) { if (rnd() < .5) { k.akte *= .5; addXp(S, 40); return 'Du sagst drei Stunden lang nichts, aber sehr freundlich. Sie nehmen den Karton wieder mit. Das Foto lassen sie da, als Lesezeichen.'; } pay(S, h, 'Bußgeld', f * 2); alle(); k.akte = 0; h.rating = clamp(h.rating - .16, 1, 5); h.gossip = clamp(h.gossip + 15); return `Jemand anders hat geredet. ${(f * 2).toLocaleString('de-DE')} € Strafe, und dein Name steht in der Zeitung, richtig geschrieben.`; }
  const a = Object.keys(AMT).filter(a => k[a].mal).sort((x, y) => k[y].mal - k[x].mal)[0] || 'polizei', p = k[a]; h.gunst[a] = person(S, a); k.akte *= .3; for (const b in AMT) if (b !== a) k[b].rel = clamp(k[b].rel - 20); return `Du nennst einen Namen: ${p.name}. ${p.rang}, bis heute. Du gehst straffrei aus. In der Stadt spricht sich herum, was dein Wort wert ist. Auf dem Posten sitzt jetzt jemand Neues.`;
}
