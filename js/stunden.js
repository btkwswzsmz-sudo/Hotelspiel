// Bahnhofshotel: Stundenzimmer, selbstständige Escorts als Vertragspartner, Behörden.
// Alle Partner sind erwachsen (25+), arbeiten auf eigene Rechnung und können jederzeit absagen oder gehen.
import { schutz } from './gunst.js';
import { clamp, pick, rr, ri, rnd, pay, sum, addXp, rooms, occupied, roomPrice, hooks, S_earn as earn } from './sim.js';
import { CHAR_SEX, NAMES } from './data.js';
import { fresh } from './frisch.js';
import * as X2 from './mehr_haus.js';
const any = a => fresh(a, rnd);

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
  vorsicht: { n: 'Vorsichtig', d: 'achtet auf Sicherheit und Respekt', hi: ['{N} bleibt zuerst in der Tür stehen und prüft, ob sie offen bleibt. „Im letzten Haus kam niemand, als ich gerufen habe. Ich frage deshalb lieber vorher.“', '„Bevor wir über Geld reden: Ich habe unten gefragt, ob nachts jemand an der Rezeption sitzt, der mich hört. Man hört mich. Sonst wäre ich schon wieder weg.“'] },
  profi: { n: 'Mit allen Wassern gewaschen', d: 'pokert gern', hi: ['„Nettes Haus. Ein bisschen müde um die Augen.“ {N} streicht mit einem Finger über den Schreibtisch und zeigt dir den Staub. „Dafür zahle ich natürlich weniger.“', '„Sie brauchen mich dringender als ich Sie“, sagt {N} freundlich. „Ich habe unten in Ihre leere Lobby geschaut.“'] },
};
const nm = (t, p) => t.replaceAll('{N}', p.name.split(' ')[0]);
export function makePartner(S, likes = 'alle') {
  const sex = rnd() < .8 ? 'f' : 'm', ch = pick(CH[sex]), type = rnd() < .4 ? 'escort' : 'zimmer';
  return { id: 'e' + S.nid++, name: pick(NAMES[sex]) + ' ' + pick(NAMES.l), sex: CHAR_SEX[ch], ch, age: ri(25, 49), type, style: pick(Object.keys(STYLE)), papers: rnd() < .55, known: false, n: type === 'escort' ? ri(2, 3) : ri(3, 6), want: type === 'escort' ? ri(48, 80) : ri(24, 40), trust: 45, days: 0 };
}
export function pool(S, h) { const s = sh(h); if (!s.pool.length || S.day - s.poolDay >= 4) { s.pool = Array.from({ length: 3 }, () => makePartner(S)); s.poolDay = S.day; } return s.pool; }

// ---------- Verhandlung, Zug um Zug ----------
// Thema: Fragen des Chefs, Antwort je Stil als [Text, Vertrauen, Miene]
const TALK = {
  klar: { q: ['„Reden wir offen. Wofür genau brauchen Sie das Zimmer?“', '„Kein Drumherum: Es geht um Sex gegen Geld, richtig?“'], a: {
    klar: ['„Sex gegen Geld. Oder sehe ich nach Klavierunterricht aus?“ Der Stift klickt. „Ich verkaufe Zeit und Können, Sie vermieten Zimmer. Mein Geld kommt vom Gast, Ihres von mir. Zwei getrennte Kassen, keine Prozente.“', 9, 'ernst'],
    charme: ['„Um Sex, ja. Das Wort beißt nicht.“ Ein langer Blick. „Ich nur auf Wunsch. Manche zahlen für eine Stunde Haut, manche für eine Stunde Zuhören. Anstrengend sind nur die, die beides verwechseln.“', 8, 'flirt'],
    vorsicht: ['„Ich schlafe mit Männern und Frauen für Geld, seit vier Jahren, freiwillig.“ Der Blick bleibt fest. „Ich sage das lieber laut. Wer dabei wegsieht, sieht auch weg, wenn ich Hilfe brauche. Sie haben nicht weggesehen.“', 14, 'warm'],
    profi: ['„Endlich ein klares Wort. Der Letzte hat zehn Minuten von ‚Entspannungsdienstleistungen‘ geredet.“ {N} schlägt die Beine übereinander. „Sex, bar bezahlt, im Voraus, auf die Minute. Ich bin gut darin, und ich bin nicht billig.“', 9, 'laecheln'] } },
  ablauf: { q: ['„Wie läuft so ein Termin bei Ihnen ab?“', '„Ich will wissen, was in meinem Haus passiert. In groben Zügen.“'], a: {
    klar: ['„Anruf, Termin, Vorkasse. Dusche ist Pflicht, für beide. Dann wird besprochen, was geht und was nicht, und dann geht die Tür zu.“ Kurze Pause. „Und genau da endet Ihre Neugier, Chef.“', 6, 'ernst'],
    charme: ['„Erst ein Glas Wasser, dann ein bisschen reden, dann schauen, wer von beiden zuerst rot wird. Meistens nicht ich.“ {N} spielt mit dem Knopf am Ärmel. „Und dann mache ich das Licht so, dass jeder schön ist. Den Rest malen Sie sich bitte allein aus. Ich sehe, Sie haben schon angefangen.“', 8, 'flirt'],
    vorsicht: ['„Ich sehe mir jeden erst in der Lobby an. Wer getrunken hat, geht wieder. Ich schreibe einer Freundin die Zimmernummer und die Uhrzeit. Wenn ich mich nicht melde, ruft sie zuerst Sie an und dann die Polizei.“', 8, 'ernst'],
    profi: ['„Wie beim Zahnarzt: aufgeregt rein, erleichtert raus. Nur dass bei mir hinterher niemand eine taube Backe hat.“ {N} grinst. „Vierzig Minuten Betrieb, zwanzig Minuten Komplimente. Die Komplimente kosten extra.“', 7, 'froh'] } },
  regeln: { q: ['„Was sind Ihre Regeln?“', '„Was machen Sie grundsätzlich nicht?“'], a: {
    klar: ['„Ohne Kondom läuft nichts, da diskutiere ich nicht, es ist außerdem Gesetz. Keine Betrunkenen. Kein Küssen auf den Mund. Und niemand sagt mir, dass ich eigentlich etwas Besseres verdient hätte.“', 8, 'ernst'],
    charme: ['„Drei Regeln.“ {N} zählt sie an deinen Fingern ab, nicht an den eigenen. „Nur mit Gummi. Nur, was ich vorher erlaubt habe. Und wer sich verliebt, zahlt trotzdem.“ Der dritte Finger wird einen Moment länger festgehalten.', 9, 'flirt'],
    vorsicht: ['„Mein Nein gilt sofort, auch mittendrin, auch wenn schon bezahlt ist. Das Geld gibt es dann zurück, mich nicht.“ {N} sieht dich an. „Wenn Ihnen das zu kompliziert ist, gehe ich gleich wieder.“', 10, 'ernst'],
    profi: ['„Die Liste ist länger als Ihre Speisekarte, und im Gegensatz zu der ist sie aktuell.“ Ein Zettel, laminiert. Ganz unten steht unterstrichen: Kondompflicht, kein Alkohol, kein Anfassen ohne Frage. „Die meisten lesen nur die Preise.“', 7, 'skeptisch'] } },
  haus: { q: ['„Meine Regeln: nur Erwachsene, nur freiwillig, nur mit Kondom. Sonst ist Schluss.“'], a: {
    klar: ['„Das sind auch meine Regeln.“ Zum ersten Mal ein Nicken ohne Rechnung dahinter. „Schreiben Sie es in den Vertrag. Ganz oben.“', 11, 'warm'],
    charme: ['„Streng.“ {N} lässt das Wort auf der Zunge liegen. „Steht Ihnen. Und ich bin mit jedem Punkt einverstanden, auch mit denen, die Sie sich noch ausdenken.“', 9, 'flirt'],
    vorsicht: ['„Sagen Sie das noch einmal.“ Du sagst es noch einmal. {N} setzt sich endlich richtig hin. „In drei Häusern habe ich darum gebeten. Sie sind der Erste, der es von selbst sagt.“', 17, 'warm'],
    profi: ['„Ein Chef mit Rückgrat. Ich dachte, die wären ausgestorben.“ Die Ironie fehlt, das fällt euch beiden auf. „Einverstanden.“', 10, 'laecheln'] } },
  gaeste: { q: ['„Wer kommt zu Ihnen?“', '„Muss ich mir Ihre Kundschaft wie im Film vorstellen?“'], a: {
    klar: ['„Vertreter, Ehemänner, ein Pfarrer, zwei Witwer, eine Zahnärztin. Montags mehr als freitags. Fragen Sie nicht nach Namen, dann muss ich nicht lügen.“', 5, 'ruhig'],
    charme: ['„Leute wie Sie.“ Pause, genau lang genug. „Gut angezogen, ein bisschen zu fleißig, und seit Monaten hat sie niemand mehr richtig angesehen. Keine Sorge. Ich sage nicht, dass ich etwas bemerkt habe.“', 7, 'flirt'],
    vorsicht: ['„Fast nur Stammgäste. Neue nur auf Empfehlung.“ {N} dreht am Ring. „Einer bringt jedes Mal Kuchen mit. Seine Frau ist gestorben. Manchmal liegen wir nur da, und er hält meine Hand. Er zahlt trotzdem die volle Stunde.“', 9, 'traurig'],
    profi: ['„Ganz normale Leute. Im Film sind sie schöner, in echt behalten die meisten die Socken an.“ {N} verdreht die Augen. „Letzte Woche wollte einer, dass ich ihm seine Steuererklärung vorlese. Langsam. Ich habe den Aufschlag für Fachliteratur genommen.“', 8, 'froh'] } },
  diskret: { q: ['„Wie halten wir das vor den anderen Gästen klein?“', '„Meine anderen Gäste sollen nichts merken.“'], a: {
    klar: ['„Da fällt nichts auf. Meine kommen einzeln, mit Aktentasche, und gehen durch den Hinterausgang. Bezahlt wird oben, geredet wird nirgends.“', 6, 'ruhig'],
    charme: ['„Ich kann sehr leise sein.“ {N} beugt sich vor, bis nur noch du es hörst. „Und wenn nicht, schieben wir es auf die Heizungsrohre. Alte Häuser stöhnen eben.“', 7, 'flirt'],
    vorsicht: ['„Diskret ja, unsichtbar nein. Ihr Nachtportier muss wissen, dass ich da bin. Wer unsichtbar ist, den vermisst auch keiner.“', 7, 'ernst'],
    profi: ['„Schätzchen, ich war auf der Hochzeit eines Kunden. Als entfernte Verwandtschaft. Ich habe eine Rede gehalten.“ Kein Muskel zuckt. „Es haben Leute geweint.“', 8, 'laecheln'] } },
  risiko: { q: ['„Und wenn die Polizei fragt?“', '„Was, wenn es hier eine Razzia gibt?“'], a: {
    klar: ['„Mit Erlaubnis und Anmeldung zeigen wir Papiere und trinken Kaffee. Ohne zahlen Sie zuerst, dann ich, und danach ist Ihr Haus zu. Rechnen Sie es durch. Ich habe es getan.“', 6, 'ernst'],
    charme: ['„Dann ziehe ich mir etwas an und bin sehr höflich. Zwei Beamte kenne ich beim Vornamen.“ Ein unschuldiger Augenaufschlag. „Dienstlich. Bei dem einen zumindest.“', 5, 'flirt'],
    vorsicht: ['„Ich habe weniger Angst vor der Polizei als vor manchem Gast. Machen Sie es offiziell, dann kann ich sie im Notfall auch rufen, ohne dass Sie nervös werden.“', 8, 'ernst'],
    profi: ['„Beim letzten Mal bin ich im Bademantel zur Wache mitgefahren. Fünf Sterne für den Kaffee, zwei für das Ambiente.“ Dann, ohne Witz: „Holen Sie sich die Erlaubnis. Schwarz ist nur am Anfang billig.“', 7, 'skeptisch'] } },
  warum: { q: ['„Darf ich fragen, warum Sie das machen?“'], a: {
    klar: ['„Weil ich rechnen kann. Drei Abende hier sind ein Monat im Büro. Und im Büro hat mich auch jeder angestarrt, nur ohne Bezahlung.“', 3, 'ruhig'],
    charme: ['„Weil ich es mag, wie Menschen aussehen, wenn sie aufhören, sich zusammenzureißen.“ Ein Schulterzucken, das nicht ganz so leicht ist, wie es aussieht. „Und weil ich mir die Tage selbst einteile. Heute zum Beispiel habe ich mir Sie eingeteilt.“', 7, 'flirt'],
    vorsicht: ['„Fragen dürfen Sie. Ich antworte, wenn wir uns länger kennen.“ Aber es klingt nicht wie eine Tür, die zugeht. „Es war meine Entscheidung. Mehr müssen Sie heute nicht wissen.“', 4, 'skeptisch'],
    profi: ['„Tragische Kindheit, krankes Pferd, suchen Sie sich etwas aus.“ Dann ein Lachen. „Weil ich gut darin bin, Chef. Fragen Sie Ihren Klempner auch, warum er Rohre mag?“', 4, 'froh'] } },
};
// Geplänkel in drei Stufen: [was du sagst, je Stil: Text, Vertrauen, Miene]
const BANTER = [
  [['„Ich hatte mir den Termin trockener vorgestellt.“', '„Steht im Vertrag auch, dass Sie mich so ansehen?“'], { charme: ['„Ein bisschen Vergnügen darf bei einer Verhandlung schon sein.“ {N} beugt sich vor, um den Vertrag zu lesen, und lässt sich dabei Zeit. „Paragraf drei gefällt mir. Sie auch, ein bisschen.“', 14, 'flirt'], profi: ['„Schmeicheln Sie ruhig weiter, das kostet Sie nichts. Rabatt gibt es trotzdem keinen.“', 6, 'skeptisch'], klar: ['„Komplimente rechne ich nach Stunden ab.“ Der Stift klickt. „Zurück zum Preis.“', -7, 'ernst'], vorsicht: ['{N} rückt den Stuhl eine Handbreit zurück. „Lassen wir das bitte. Ich bin wegen des Zimmers hier.“', -7, 'skeptisch'] }],
  [['„Sie bringen mich aus dem Konzept. Machen Sie das mit Absicht?“', '„Ich vergesse in Ihrer Nähe die Zahlen. Ist das Ihre Taktik?“'], { charme: ['„Natürlich mit Absicht. Ich bin Profi.“ Ein Schuh wippt unter dem Tisch und streift deinen. „Der Schuh war jetzt Zufall. Oder auch nicht. Finden Sie es heraus, aber erst nach der Unterschrift.“', 11, 'flirt'], profi: ['„Sicher. Und es wirkt ja. Mehr davon können Sie sich nicht leisten, Chef, ich habe Ihre Lobby gesehen.“ {N} zwinkert. „Fragen Sie noch einmal, wenn Sie renoviert haben.“', 8, 'froh'], klar: ['„Noch so ein Satz, und die Miete sinkt um fünf Euro.“ Es dauert einen Moment, bis du merkst, dass das ein Scherz war. Der erste.', 5, 'laecheln'], vorsicht: ['„Ich habe Sie vorhin gebeten, das zu lassen.“ Die Stimme ist leise. {N} ist aufgestanden, und die Hand liegt schon auf der Türklinke.', -16, 'sauer'] }],
  [['„Bei Ihnen vergesse ich gleich, wer hier wem etwas vermietet.“'], { charme: ['„Dann erinnere ich Sie: Sie mir das Zimmer.“ {N} zieht den Vertrag langsam über den Tisch, und deine Hand liegt noch darauf. „Und Ihre Gedanken bekomme ich gerade gratis dazu.“', 9, 'flirt'], profi: ['„So fängt es an, und am Ende tragen Sie mir die Koffer.“ {N} klopft dir auf die Schulter, fast zärtlich. „Unterschreiben Sie, bevor Sie sich noch blamieren.“', 7, 'laecheln'], klar: ['Ein Seufzen. Dann, sehr trocken: „Sie sind nicht mein Typ. Aber Sie sind der erste Vermieter, der mich zum Lachen bringt. Fast.“', 6, 'laecheln'], vorsicht: ['„Das war das dritte Mal.“ Mehr sagt {N} nicht.', -22, 'sauer'] }],
];
export class Deal {
  constructor(S, h, p) { this.S = S; this.h = h; this.p = p; this.fee = null; this.t = 45; this.round = 0; this.done = {}; this.reg = false; this.ban = 0; this.q = Object.fromEntries(Object.keys(TALK).map(k => [k, any([...TALK[k].q, ...X2.TALK2[k].q])])); this.bt = [0, 1, 2].map(i => any([...BANTER[i][0].map(q => [i, 0, q]), ...X2.BANTER2[i][0].map(q => [i, 1, q])])); this.order = Object.keys(TALK).filter(k => k !== 'klar').sort(() => rnd() - .5); }
  start() { return { mood: { klar: 'ernst', charme: 'flirt', vorsicht: 'skeptisch', profi: 'laecheln' }[this.p.style], text: [nm(any([...STYLE[this.p.style].hi, ...X2.HI2.start[this.p.style]]), this.p), this.p.type === 'escort' ? any(['„Wenige Termine, gute Kundschaft, niemand bleibt länger als nötig. Ich brauche ein ordentliches Zimmer und Leute, die nicht glotzen.“', '„Meine Gäste sagen vorher Guten Tag und hinterher Danke. Dasselbe erwarte ich von einem Haus.“', '„Ich arbeite selbstständig, auf Termin und nur mit wem ich will. Das Zimmer muss still sein.“', '„Zwei Abende die Woche, keine Laufkundschaft. Ich zahle pünktlich und hinterlasse nicht einmal eine schmutzige Tasse.“', '„Ich suche kein Mitleid und keinen Chef. Ich suche ein Zimmer mit gutem Schloss.“']) : any(['„Ich brauche ein Zimmer, wenn ich es brauche. Sauber, abschließbar, frische Wäsche. Meine Gäste und meine Preise gehen niemanden etwas an.“', '„Kurz und knapp: Zimmer, Schlüssel, Handtücher. Um den Rest kümmere ich mich selbst.“', '„Ich arbeite für mich, nicht für Sie. Wenn das klar ist, können wir über die Miete reden.“', '„Im letzten Haus hat der Portier mitgezählt. Das mache ich nicht noch einmal mit.“', '„Bei mir entscheidet niemand außer mir. Ich brauche nur vier Wände, die das genauso sehen.“'])], acts: this.acts() }; }
  limit() { const p = this.p; return Math.round(p.want * (.85 + this.t / 180)); }
  acts() {
    const p = this.p, d = this.done, s = sh(this.h), A = [], w = p.want, ask = k => A.push(['talk', this.q[k], k]);
    if (!d.klar) ask('klar'); const rest = this.order.filter(k => !d[k]); for (const k of rest.slice(0, d.klar ? 2 : 1)) ask(k);
    if (this.ban < 3 && !(p.style === 'vorsicht' && this.ban > 1)) A.push(['charm', this.bt[this.ban][2]]);
    if (!d.papers) { if (this.round) A.push(['papers', '„Ihre Anmeldung würde ich gern sehen.“']); } else if (!papers(p) && !this.reg) A.push(['reg', '„Melden Sie sich an, ich übernehme die Gebühr.“ (120 €)']);
    if (!d.safe && this.round) A.push(['safe', s.alarm ? '„In jedem Zimmer gibt es einen Notrufknopf.“' : `„Ich lasse Notrufknöpfe einbauen.“ (${ALARM} €)`]);
    const X = this.round ? [...A.slice(0, 2), A[2 + this.round % Math.max(1, A.length - 2)]].filter(Boolean) : A.slice(0, 4); if (this.fee === null && this.round) X.push(this.no ? ['fee', `„${Math.round(w * .8)} €, wenn Sie bleiben.“`, Math.round(w * .8)] : ['fee', `„Zur Miete: ${Math.round(w * 1.35)} € pro Nutzung.“`, Math.round(w * 1.35)], ['fee', `„Zur Miete: ${w} €, fair für beide.“`, w]);
    if (this.fee !== null) { X.unshift(['deal', `Handschlag: ${this.fee} € pro Nutzung`]); if (!d.press && this.fee < w * 1.2) X.push(['press', '„Ohne mich stehen Sie heute Nacht am Bahnhof.“']); } return X;
  }
  end(kind, text, mood) { return { mode: 'ende', kind, text: text.map(t => nm(t, this.p)), mood }; }
  choose(a) {
    const p = this.p, s = sh(this.h), st = p.style; let x = [], mood = 'ruhig'; this.round++;
    if (a[0] === 'stop') return this.end('nein', ['„Dann nicht“, sagt {N}, ohne beleidigt zu sein. „Die Karte lasse ich trotzdem da.“'], 'ruhig');
    if (a[0] === 'deal') { s.pool = s.pool.filter(q => q !== p); Object.assign(p, { fee: this.fee, trust: clamp(this.t), days: 0 }); s.partners.push(p); addXp(this.S, 15); return this.end('ja', [pick(['{N} schlägt ein, fest und kurz. „Auf gute Nachbarschaft, Chef.“', '„Abgemacht.“ {N} nimmt sich einen Kugelschreiber aus deinem Becher und behält ihn. „Den Rest sehen wir.“', '{N} probiert den Schlüssel gleich aus, hinein, hinaus, noch einmal. „Klemmt ein bisschen. Mit Gefühl geht es.“ Die Pause danach ist volle Absicht.']), st === 'charme' && this.t > 65 ? 'An der Tür noch ein Blick über die Schulter. „Schade, dass wir jetzt Geschäftspartner sind. Privat wäre es auch interessant geworden.“' : 'Der Vertrag gilt, bis einer von euch absagt.'], st === 'charme' ? 'flirt' : 'froh'); }
    if (a[0] === 'talk') { this.done[a[2]] = 1; const [t, v, m] = any([TALK[a[2]].a[st], X2.TALK2[a[2]].a[st]]); this.t += v * .6; x = [t]; mood = m; }
    if (a[0] === 'fee') {
      const v = a[2], lim = this.limit();
      if (v <= lim) { this.t += v < p.want ? 12 : v === p.want ? 5 : 0; this.fee = v; mood = 'froh'; x = [v < p.want ? any([...X2.FEE2.hi, 'Eine Augenbraue geht nach oben. „So günstig? Wo ist der Haken?“ Es gibt keinen, und das spricht sich herum.', '„Damit kann ich arbeiten.“ Die Schultern sinken ein Stück.']) : any([...X2.FEE2.ok, '„Einverstanden“, sagt {N} nach einer Kunstpause, die nur Show ist.', '„Das ist der Preis, den ich mir aufgeschrieben hatte.“ Ein Zettel wird umgedreht. Es stimmt.', '„Dafür muss ich mich eine Viertelstunde lang sehr interessiert zeigen. Machbar.“'])]; }
      else { this.no = (this.no || 0) + 1; this.t -= st === 'profi' ? 9 : 16; mood = 'skeptisch'; x = [any([...X2.FEE2.no, '„Dafür bekomme ich nebenan ein Zimmer mit Fenster.“', '„Für das Geld erwarte ich die ganze Etage. Mit Zimmerservice.“', st === 'profi' ? 'Lachen, laut und echt. „Der war gut. Und jetzt den richtigen Preis.“' : 'Kopfschütteln. „So viel bleibt mir an einem ruhigen Dienstag nicht einmal übrig.“'])]; }
    }
    if (a[0] === 'papers') { this.done.papers = 1; p.known = true; if (papers(p)) { this.t += 5; mood = 'laecheln'; x = ['Der Ausweis liegt schneller auf dem Tisch, als du die Hand ausstrecken kannst. „Beruf: genau das, was Sie denken. Gültig bis nächstes Jahr. Gut, dass Sie fragen. Die anderen fragen nie.“']; } else { this.t -= 6; mood = 'traurig'; x = [pick(['Erst kommt gar nichts, dann ein leises „Ist abgelaufen“. Du wartest noch ein wenig. „Also gut. Es gab nie eine.“', '„Sagen wir so: Das Amt und ich haben uns noch nicht kennengelernt.“'])]; } }
    if (a[0] === 'reg') { const ok = this.t > 38; this.reg = true; if (ok) { pay(this.S, this.h, 'Stundenzimmer', 120); p.papers = this.S.day + 4; this.t += 6; mood = 'warm'; x = ['„Sie zahlen das? Wirklich?“ Ein Nicken. „Dann gehe ich am Montag hin. In vier Tagen haben Sie es schriftlich.“']; } else { this.t -= 6; mood = 'skeptisch'; x = ['„Ich kenne Sie seit fünf Minuten. Meinen Namen bekommt so schnell keine Behörde.“']; } }
    if (a[0] === 'safe') { this.done.safe = 1; if (!s.alarm) { s.alarm = true; pay(this.S, this.h, 'Stundenzimmer', ALARM); } this.t += st === 'vorsicht' ? 24 : 12; mood = 'warm'; x = [st === 'vorsicht' ? '{N} atmet aus, zum ersten Mal, seit ihr hier sitzt. „Das hat mir noch keiner angeboten. Meistens fragt man mich, warum ich so kompliziert bin.“' : '„Und es kommt dann auch jemand? Gut. Das ist mehr wert als eine Minibar.“']; }
    if (a[0] === 'charm') { const [i, z] = this.bt[this.ban++], [t, v, m] = (z ? X2.BANTER2 : BANTER)[i][1][st]; this.t += v; x = [t]; mood = m; }
    if (a[0] === 'press') { this.done.press = 1; this.t -= st === 'profi' ? 4 : 26; mood = st === 'profi' ? 'froh' : 'sauer'; x = [st === 'profi' ? '„Oh, jetzt wird es dramatisch.“ {N} applaudiert mit zwei Fingern. „Ich brauche ein Zimmer, und Sie brauchen jemanden, der es bezahlt. Unentschieden.“' : '„Ich habe schon schlimmere Orte überstanden. Und bessere gesehen als diesen.“ Die Jacke wird zugeknöpft.']; }
    this.t = clamp(this.t); const bye = () => { s.pool = s.pool.filter(q => q !== p); };
    if (this.t < 22 || this.no > 2) { bye(); return this.end('nein', [...x, '{N} steht auf. „Das wird nichts mit uns.“ Die Tür fällt leise zu. Leise ist schlimmer als laut.'], 'sauer'); }
    if (this.round > 8 && this.fee === null) return this.end('nein', [...x, '„Meine Zeit ist um, und die ist nun einmal mein Geschäft. Rufen Sie mich an, wenn Sie einen Preis haben.“'], 'muede');
    return { text: x.map(t => nm(t, p)), acts: this.acts(), mood };
  }
}

// ---------- Gespräche mit Partnern ----------
export const HI = {
  gut: ['„Chef. Setzen Sie sich, Sie sehen müde aus. Bei mir kostet Sitzen nichts.“', '{N} hat das Bügelbrett zum Schreibtisch gemacht und zählt Scheine. „Zehn Minuten Pause. Fünf davon gehören Ihnen.“', '„Sie klopfen immer an.“ {N} hält dir die Tür auf. „Wissen Sie, wie selten das ist?“'],
  ok: ['„Was gibt es?“ Freundlich, aber mit einem Auge auf der Uhr.', '{N} liegt quer auf dem Bett, die Beine an der Wand. „Reden Sie, ich höre auch mit den Füßen in der Luft zu.“'],
  schlecht: ['„Wenn Sie so weitermachen, bin ich nächste Woche weg.“', '{N} macht die Tür nur einen Spalt auf. „Ist es wichtig?“'],
};
export const NIGHTS = [
  ['„Der von gestern hat zwei Stunden gebucht und nach zwanzig Minuten geschlafen. Er schnarcht. Ich habe gelesen und mich sehr gut bezahlt gefühlt.“', 'froh', [['„Welches Buch?“', '„Einen Krimi. Der Hoteldirektor war es.“', 6, 'laecheln'], ['„Dann war es ja fast ein normales Hotelzimmer.“', '„Das Schönste an Ihrem Haus sind die Kissen, sagt er. Ich nehme es nicht persönlich.“', 5, 'froh']]],
  ['„Ein Paar, verheiratet, zwölf Jahre. Sie wollten zu dritt sein und haben sich nach fünf Minuten nur noch gegenseitig angesehen.“ {N} lächelt schief. „Ich habe die Tür leise zugemacht. Überflüssig war ich selten so gern.“', 'warm', [['„Haben sie trotzdem bezahlt?“', '„Doppelt. Und einen Blumenstrauß geschickt. Der steht bei Ihnen an der Rezeption.“', 7, 'froh'], ['„Das ist fast romantisch.“', '„Sagen Sie es nicht weiter. Mein Ruf.“', 7, 'flirt']]],
  ['„Einer wollte mehr, als ausgemacht war. Ich habe Nein gesagt, er hat so getan, als hätte er es nicht gehört. Beim zweiten Mal war ich lauter.“ {N} reibt sich das Handgelenk. „Er ist gegangen. Alles gut. Fast.“', 'ernst', [['„Name. Er bekommt Hausverbot, für immer.“', '„So habe ich Sie eingeschätzt.“ Ein langer Atemzug. „Danke, dass ich das nicht erklären musste.“', 15, 'warm'], ['„Soll ich die Polizei rufen? Ich sage aus.“', '„Heute nicht. Aber dass Sie gefragt haben, merke ich mir.“', 14, 'warm'], ['„Das gehört doch zum Beruf.“', '„Nein“, sagt {N}. „Genau das gehört nicht dazu.“ Danach ist es sehr still im Zimmer.', -30, 'sauer']]],
  ['„Mein Stammgast vom Donnerstag hat gekündigt. Er hat sich verliebt. In eine Bibliothekarin.“ {N} sucht eine Zigarette, findet einen Kaugummi. „Ich habe ihm beigebracht, wie man küsst. Und jetzt erntet sie.“', 'laecheln', [['„Sie könnten Kurse geben.“', '„Gebe ich. Dienstags. Sie wären übrigens ein vielversprechender Anfänger.“', 7, 'flirt'], ['„Sind Sie traurig?“', '„Ein bisschen. Er hat immer den Kuchen mitgebracht.“', 8, 'traurig']]],
  ['„Die Nacht war ruhig. Dafür hatte ich heute drei Termine, alle vor dem Mittagessen. Die Vormittage gehören den Ehrlichen, die Nächte den Einsamen.“ {N} streicht das Laken glatt, das schon glatt ist. „Und Sie? Vormittag oder Nacht?“', 'flirt', [['„Ich bin der Vermieter.“', '„Das ist keine Antwort. Das ist ein Versteck.“', 5, 'flirt'], ['„Nacht. Eindeutig Nacht.“', '„Dachte ich mir. Man sieht es an den Augenringen. Sie stehen Ihnen.“', 7, 'warm']]],
  ['„Laut. Ihre Wände sind zu dünn: Zimmer zwölf hört mich, ich höre Zimmer zwölf. Gestern haben wir uns gegenseitig applaudiert.“', 'froh', [['Lachen und Schaumstoff versprechen.', '„Nehmen Sie den dicken. Zimmer zwölf hat Ausdauer.“', 7, 'froh'], ['„Vielleicht spielen Sie mir etwas vor, damit ich es beurteilen kann.“', '„Gern. Zum üblichen Preis, im Voraus, wie alle anderen auch.“', 4, 'skeptisch']]],
  ['„Eine Frau, Ende fünfzig, erstes Mal in ihrem Leben, dass sie dafür bezahlt. Sie hat vor Aufregung meine Schuhe geputzt.“ {N} sieht aus dem Fenster. „Am Ende hat sie gelacht, bis ihr die Tränen kamen, und gesagt, sie hätte das vor dreißig Jahren tun sollen.“', 'warm', [['„Sie machen das gern.“', '„An solchen Tagen, ja. An anderen ist es Arbeit. Wie bei Ihnen.“', 9, 'warm'], ['„Und die Schuhe?“', '„Glänzen. Sie darf wiederkommen.“', 6, 'froh']]],
];
NIGHTS.push(...X2.NIGHTS2); for (const k of ['gut', 'ok', 'schlecht']) HI[k].push(...X2.HI2[k]);
export const night = () => any(NIGHTS);
export const nmOf = nm;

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
  const alt = s.heat, ruhe = schutz(S, h, 'polizei'); s.heat = clamp(s.heat - 2.6 + (black ? 1.8 + s.partners.length * 1.1 : 0) + bad * (legal(h) ? 1.3 : .7) + crowd * (black ? .28 : .1) + (black && restricted(h) ? 1.5 : 0));
  if (ruhe && s.heat > alt) s.heat = alt + (s.heat - alt) * .4;
  h.rating = Math.max(1, h.rating - (s.entry ? .0012 : .003) * Math.min(u, 20)); if (h.manager) h.manager.stress = clamp(h.manager.stress + (black ? 2 : .5));
  for (const p of s.partners.filter(p => p.trust < 15)) { s.partners = s.partners.filter(q => q !== p); hooks.toast(`${p.name} zieht weiter: „Sauber und sicher war abgemacht.“`); }
  if (!black && !bad) { s.seen = 0; return; }
  if (s.heat > 32 && !s.seen) { s.seen = 1; hooks.message('Streife vor der Tür', `Zwei Beamte trinken Kaffee gegenüber von ${h.name} und schreiben Kennzeichen auf. ${legal(h) ? 'Lass dir Anmeldungen zeigen.' : restricted(h) ? 'Hier im Sperrbezirk gibt es keine Erlaubnis. Weniger Partner, weniger Aufsehen.' : 'Beantrage die Erlaubnis oder nimm Tempo raus.'}`); }
  if (s.heat > 50 && rnd() < (s.heat - 45) / 220) { if (ruhe && rnd() < .7) { s.heat = 30; const N = h.gunst.polizei.name; hooks.message('Ein Anruf um Mitternacht', `${N} nennt keinen Namen und legt nach vier Worten wieder auf: „Morgen früh. Aufräumen. Tschüss.“ Als am Morgen geklingelt wird, findet niemand etwas, nur sehr frische Bettwäsche.`); } else raid(S, h); }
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
  { id: 'sh_verliebt', sh: 1, t: 'Rosen für Zimmer 8', d: 'Ein Stammkunde steht mit vierzig Rosen und einem Ring in der Lobby. Er habe genug bezahlt, sagt er laut, jetzt wolle er {P} heiraten. {P} steht auf der Treppe und schüttelt sehr langsam den Kopf.', o: [['Ihn zur Seite nehmen und einen Kaffee ausgeben', { trust: 12, xp: 15 }, '„Das Lächeln war doch echt“, sagt der Stammkunde. „Das Lächeln war im Preis drin“, sagst du, so sanft es geht. Er lässt die Rosen da.'], ['{P} entscheiden lassen', { trust: 8, xp: 10 }, '{P} gibt ihm einen Kuss auf die Stirn. „Nein, mein Lieber. Und nächsten Dienstag auch nicht.“ Er nickt, als hätte er es gewusst.'], ['„Glückwunsch!“, rufen und Sekt öffnen', { trust: -22 }, 'Niemand lacht. {P} trinkt den Sekt allein, aus der Flasche, und sieht dich dabei an.']] },
  { id: 'sh_ehefrau', sh: 1, t: '„Ist mein Mann hier?“', d: 'Eine Frau im Regenmantel, das Handy mit seinem Standort in der Hand. Oben, in Zimmer 5, ist ihr Mann seit zwanzig Minuten bei {P}.', o: [['„Über Gäste gebe ich keine Auskunft. Auch nicht über Ihren.“', { trust: 12, xp: 12 }, 'Sie sieht dich lange an. „Das ist auch eine Antwort.“ Dann bestellt sie einen Whisky und wartet. Du rufst oben an.'], ['Oben anrufen und zum Hinterausgang raten', { trust: 9, heat: 3 }, 'Er rennt mit einem Schuh über den Hof. Den anderen bringt {P} am nächsten Tag ins Fundbüro.'], ['„Zimmer fünf, zweite Tür links.“', { trust: -26, heat: 8, rep: -.03 }, 'Man hört es bis auf die Straße. Danach hört man in deinem Haus lange gar nichts mehr.']] },
  { id: 'sh_wette', sh: 1, t: 'Junggesellenabschied an der Rezeption', d: 'Sechs Männer, ein Bräutigam im Hasenkostüm. Sie wollen „das volle Programm“ und fragen nach {P}. {P} mustert die Truppe und flüstert dir zu: „Der Hase will nach Hause. Die anderen fünf haben nur Angst vor ihren Frauen.“', o: [['Bar statt Bett: Runde Schnaps, Karaoke', { cash: 420, trust: 8, xp: 15 }, 'Der Hase singt eine Ballade und weint. {P} sitzt daneben und kassiert Trinkgeld für das Taschentuch.'], ['{P} fragen, ob das ein Auftrag ist', { trust: 10, cash: 180 }, '„Eine Stunde Tanzen, angezogen, und keiner fasst an.“ Die sechs halten sich daran. Einer bedankt sich schriftlich.'], ['Alle hochschicken, Hauptsache Umsatz', { cash: 600, trust: -30, heat: 9 }, '{P} schließt von innen ab. Allein. „Ich suche mir meine Gäste selbst aus, Chef.“']] },
  { id: 'sh_laut', sh: 1, t: 'Lärm in Zimmer 12', d: 'Ein Kunde will nicht gehen und wird laut. {P} hat den Knopf gedrückt oder gerufen, so genau war das durch die Tür nicht zu hören.', o: [['Selbst hingehen und ihn hinausbegleiten', { trust: 16, xp: 20 }, 'Du stellst dich in die Tür, ruhig und breit. Er geht. {P} sagt lange nichts, dann: „Danke, Chef.“'], ['Polizei rufen', { trust: 8, heat: 10 }, 'Der Mann wird abgeholt. Die Beamten sehen sich beim Gehen gründlich um.'], ['Abwarten', { trust: -30 }, 'Es wird irgendwann still. Am nächsten Morgen grüßt dich niemand.']] },
  { id: 'sh_nachbar', sh: 1, t: 'Die Nachbarschaft schreibt', d: 'Elf Unterschriften und ein sehr langer Satz über „Verkehr zu jeder Tageszeit“.', o: [['Zum Kaffee einladen (200 €)', { cash: -200, heat: -12, xp: 15 }, 'Nach dem zweiten Stück Kuchen geht es nur noch um die Parkplätze.'], ['Brief zurückschicken, mit Rotstift', { heat: 14 }, 'Du hast drei Kommafehler gefunden. Und elf Feinde.'], ['Eine Woche leiser treten', { heat: -18, cash: -500 }, 'Weniger Betrieb, weniger Blicke hinter den Gardinen.']] },
  { id: 'sh_mann', sh: 1, t: 'Ein Mann mit zu vielen Ausweisen', d: 'Er will vier Zimmer für „seine Mädchen“, zahlt bar und das Doppelte. Die Ausweise der Frauen behält er in der Jackentasche. Eine von ihnen sieht dich an und sofort wieder weg.', o: [['Polizei und Beratungsstelle anrufen', { heat: -20, xp: 60, trust: 12, rep: .03 }, 'Du bietest Kaffee an, bis es klopft. Zwei Tage später liegt eine Karte ohne Absender im Fach: „Danke.“'], ['Ihn rauswerfen und das Kennzeichen melden', { heat: -10, xp: 35, trust: 6 }, 'Er flucht bis zur Straßenecke. Dort wartet schon die Streife, die du gerufen hast.']] },
  { id: 'sh_presse', sh: 1, t: 'Bekanntes Gesicht im Hinterausgang', d: 'Ein Stadtrat mit Sonnenbrille, bei Regen. Ein Reporter hat ein Foto und fragt nach einer Bestätigung.', o: [['„Kein Kommentar. Zu niemandem.“', { trust: 14, heat: 3 }, 'Diskretion ist in diesem Geschäft die härteste Währung.'], ['Bestätigen und kassieren (2.000 €)', { cash: 2000, trust: -28, heat: 16, rep: -.05 }, 'Seite drei. Deine Partner lesen auch Zeitung.'], ['Den Stadtrat warnen', { heat: -14, trust: 5 }, 'Er vergisst dir das nicht. Das Ordnungsamt hat plötzlich andere Schwerpunkte.']] },
  { id: 'sh_kollege', sh: 1, t: '{P} bringt jemanden mit', d: '„Zuverlässig, angemeldet, gute Kundschaft. Dafür lege ich die Hand ins Feuer“, sagt {P}.', o: [['Zur gleichen Miete aufnehmen', { partner: 1, xp: 10 }, 'Ein Händedruck mehr, eine Schublade mehr im Schlüsselschrank.'], ['Erst mal keine weiteren', { heat: -4 }, '„Verstehe ich. Klein ist unauffällig.“']] },
];
SH_EVENTS.push(...X2.SH_EVENTS2);
export const shText = (h, t) => t.replaceAll('{P}', h.sh?.partners[0]?.name.split(' ')[0] || 'Jemand');
export function shApply(S, h, x) { const s = h.sh; if (!s) return; if (x.heat) s.heat = clamp(s.heat + x.heat); if (x.trust) s.partners.forEach(p => p.trust = clamp(p.trust + x.trust)); if (x.partner) { const p = makePartner(S); Object.assign(p, { papers: true, known: true, fee: s.partners[0]?.fee || p.want, trust: 60 }); s.partners.push(p); } }
export function askPermit(S, h) { const s = sh(h); if (s.permit || restricted(h) || S.cash < PERMIT) return false; pay(S, h, 'Erlaubnis', PERMIT); s.permit = S.day + PERMIT_DAYS; return true; }
