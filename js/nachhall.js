// Nachhall: was zwischen dir und einer Person war, wirkt weiter. Beziehungsstand, Morgen danach, Aussprache, Telefonbuch, Gefallen.
// Ein ehrliches Nein oder „nur diese Nacht“ schadet nie. Verletzt ist nur, wer belogen, vergessen oder benutzt wurde.
import { zieh } from './verlauf.js';
import { MORGENDS, ERWISCHT } from './verlauf_flirt.js';
import { fresh } from './frisch.js';
import { newBond } from './flirt.js';
import { MOTIVE, motiv, anrede } from './motive.js';
export { motiv, anrede };
const rnd = Math.random, any = a => fresh(a, rnd), clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const mische = L => L.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// ---------- Bund: hält Person, Herkunft und Erinnerungen fest ----------
export function bund(S, p, art) {
  const b = S.bonds[p.id] ||= newBond(rnd, p); if (art && (!b.art || b.art === 'gast')) b.art = art; if (p.w) b.w ??= p.w; b.p ??= { id: p.id, name: p.name, sex: p.sex, age: b.age, ch: p.ch, ...(p.typ ? { typ: p.typ } : {}), ...(p.w ? { w: p.w } : {}), ...(p.x ? { x: p.x } : {}) };
  b.will ??= hash(p.id + p.name) % 100 < (b.t === 'romantisch' || b.t === 'hingebungsvoll' ? 75 : 35) ? 'mehr' : 'leicht'; b.v ??= 'offen'; b.alt ??= []; b.kon ??= S.day; return b;
}
export const mag = (S, p) => S.likes === 'alle' || S.likes === p.sex;
const seit = (S, b) => S.day - Math.max(b.last || 0, b.kon || 0);
export function stand(S, b) { if (!b || !(b.n || b.tel || b.er)) return null; if (b.v === 'verletzt') return 'verletzt'; if (b.v === 'paar' && seit(S, b) > 25) return 'wartet'; if (b.v === 'paar' && b.love > 45) return 'verliebt'; return b.love > 14 || b.v === 'paar' ? 'gut' : 'offen'; }
export const STAND = { verliebt: 'hat dich sehr gern', gut: 'freut sich auf dich', offen: 'ist neugierig auf dich', wartet: 'wartet schon lange auf ein Zeichen', verletzt: 'ist verletzt' };
// Wirkung auf Verhandlungen: Sympathie, Verhandlungsdruck, Startpreis
export const WIRK = { verliebt: [20, 16, .97], gut: [12, 9, 1], offen: [4, 2, 1], wartet: [-8, -5, 1], verletzt: [-22, -14, 1.06] };
export function waehle(S, p, ok = () => true) { const b = S.bonds[p.id], alt = b?.alt || [], neu = S.motive ??= []; let L = MOTIVE.filter(m => (m.sx === '*' || m.sx === p.sex) && !alt.includes(m.id)); if (!L.length) L = MOTIVE.filter(m => (m.sx === '*' || m.sx === p.sex) && m.id !== b?.er?.m); if (L.some(ok)) L = L.filter(ok); else { const A = MOTIVE.filter(m => (m.sx === '*' || m.sx === p.sex) && ok(m)); if (A.length) L = A; } const f = L.filter(m => !neu.includes(m.id)); if (f.length) L = f; const m = L[Math.floor(rnd() * L.length)]; neu.push(m.id); while (neu.length > 6) neu.shift(); return m; }
export function merke(S, b, m, ort = '') { b.er = { m: m.id, tag: S.day, ort }; b.alt ??= []; if (!b.alt.includes(m.id)) b.alt.push(m.id); while (b.alt.length > 9) b.alt.shift(); }
export const erinnert = b => b?.er && motiv(b.er.m);
export const szene = (m, i, du) => [anrede(m.e[i][0], du), m.e[i][1].map(a => [anrede(a[0], du), anrede(a[1], du), a[2]])];

// ---------- Wiedersehen im Geschäft ----------
export const WIEDER = {
  verliebt: ['{N} steht schon auf, bevor die Tür ganz offen ist. „Ich habe heute Morgen dreimal das Hemd gewechselt“, gesteht {er}. „Für einen Geschäftstermin.“', '„Ich sollte jetzt streng sein“, sagt {N} und küsst dich erst auf die eine Wange, dann auf die andere, dann daneben.', '{N} hat zwei Tassen hingestellt, so nah nebeneinander, dass die Henkel sich berühren. „Setz dich. Setzen Sie sich. Ach, setz dich.“', 'Noch auf der Treppe hörst du {N} summen. Als du hereinkommst, hört es auf, und dafür fängt das Lächeln an.', '{N} hält dir die Hand hin, ganz geschäftlich, und lässt sie dann einfach in deiner liegen. „Ich dachte, ich schaffe das förmlich“, sagt {er}. „Ich schaffe es nicht.“', '„Ich habe geübt, dich nicht anzustarren“, sagt {N}. „Vor dem Spiegel. Da ging es noch.“'],
  gut: ['„Du schon wieder“, sagt {N}, und das Lächeln ist längst da, wo der Ernst hinsollte.', '{N} schließt die Tür hinter dir. „Ich hatte gehofft, dass du selbst kommst und nicht deine Buchhaltung.“', '„Wir kennen uns“, sagt {N} fürs Protokoll. Dann zu dir, leiser: „Ziemlich gut sogar.“', '{N} hat deinen Lieblingsplatz freigeräumt, den am Fenster. „Zufall“, behauptet {er}.', '„Ich habe deine Schritte erkannt“, sagt {N}. „Ich finde, das sollte mir zu denken geben.“', '{N} schiebt dir zur Begrüßung ein halbes Stück Schokolade hin. „Die andere Hälfte war schwach“, sagt {er}. „So wie ich.“'],
  offen: ['{N} sieht auf und erkennt dich sofort. „Das Gespräch von neulich“, sagt {er}. „Ich hatte das Gefühl, wir waren noch nicht fertig.“', '„Da sind Sie ja wieder.“ {N} rückt den Stuhl zurecht, etwas näher als beim letzten Mal.', '{N} wird einen Hauch rot, als du hereinkommst. „Ich habe gerade an Sie gedacht“, sagt {er}. „An das Haus. An Sie und das Haus.“', '„Ich wollte Sie schon anrufen“, sagt {N}. „Dreimal. Beim dritten Mal hatte ich sogar einen Grund. Ich habe ihn vergessen.“', 'Ihr sagt gleichzeitig Guten Tag und müsst beide lachen. Seit dem letzten Mal ist etwas zwischen euch liegen geblieben, und keiner hat es weggeräumt.', '{N} hat zwei Gläser hingestellt und eins davon schnell wieder weggeräumt. Jetzt stellt {er} es doch wieder hin. „Setzen Sie sich“, sagt {er}. „Bitte.“'],
  wartet: ['„Oh“, sagt {N}. „Du lebst.“ Es ist als Scherz gedacht und kommt nur zur Hälfte so an.', '{N} sieht auf den Kalender, dann auf dich. „Ich dachte schon, ich hätte mir das alles eingebildet.“'],
};
export const GESCHAEFT = ['„Im Geschäft bleiben wir beim Sie“, schlägt {N} vor. „Sonst verliere ich die Zahlen. Und den Rest.“', '„Ab hier wieder Sie“, sagt {N} und zieht sich den Kragen gerade. „Beim Du kann ich nicht Nein sagen.“'];

// ---------- Aussprache ----------
const KL_AUF = [
  ['„Ich habe überlegt, ob ich überhaupt aufmache.“ {N} bleibt stehen, die Arme verschränkt. „Du bist damals einfach verschwunden. Kein Zettel, kein Anruf. Ich habe dich für jemand anderen gehalten.“', 'weg'], ['„Weißt du, was das Dumme ist?“, sagt {N}. „Ich hatte mich gefreut. Tagelang. Wie ein Kind.“ {Er} sieht an dir vorbei. „Das ist jetzt vorbei. Also: Was willst du?“', '*'],
  ['{N} lächelt nicht. „Du hattest gesagt, du rufst an. Ich habe das Telefon mit in die Badewanne genommen. Es ist jetzt kaputt. Das ist kein Bild. Es ist wirklich kaputt.“', 'anruf'], ['„Ich war dir gut genug für eine Nacht und für einen besseren Preis“, sagt {N} ruhig. Das Ruhige ist das Schlimme daran. „Sag mir, dass ich mich irre.“', 'nutzen'],
];
const KL_ACT = [
  ['„Du hast recht. Ich habe mich schäbig benommen, und es tut mir leid. Ohne Aber.“', .8, ['{N} wartet auf das Aber. Es kommt keins. Nach einer Weile lösen sich die Arme. „Gut“, sagt {er}. „Das war schwerer als Blumen, oder?“', '„Ohne Aber“, wiederholt {N} und muss sich kurz räuspern. „Dann setz dich. Aber rechne nicht damit, dass ich es dir leicht mache.“']],
  ['„Ich hatte Angst, dass es mehr wird. Also bin ich gelaufen.“', .6, ['„Und?“, fragt {N}. „Ist es weniger geworden?“ Du schüttelst den Kopf. „Bei mir auch nicht“, sagt {er} leise.', '{N} atmet lange aus. „Das hätte ich sogar verstanden. Du hättest es mir nur sagen müssen.“ Eine Hand legt sich kurz auf deine.']],
  ['Den Mantel ausziehen, dich hinsetzen und erst einmal nur zuhören', .75, ['Es dauert eine Stunde. {N} lässt nichts aus. Am Ende sagt {er}: „Du hast mich kein einziges Mal unterbrochen“, und es klingt schon wieder nach dem Menschen von damals.', '{N} redet, erst laut, dann leiser, dann fast gar nicht mehr. „So“, sagt {er} am Schluss. „Jetzt ist es draußen. Jetzt kannst du bleiben.“']],
  ['„Es war doch nur eine Nacht.“', .08, ['Lange Stille. „Weißt du was“, sagt {N} dann, „vielleicht hast du recht.“ Es klingt nicht verziehen. Es klingt erledigt, und das ist immerhin ein Anfang.']],
  ['„Können wir das überspringen? Ich bin geschäftlich hier.“', .05, ['„Geschäftlich“, sagt {N}. Dann, zu deiner Überraschung, ein kurzes Lachen. „Wenigstens lügst du nicht mehr.“']],
];
const KL_NEIN = ['„Nein“, sagt {N}. „So einfach nicht.“ Es ist kein Zorn darin. Nur eine Tür, die heute zu bleibt.', '{N} hört dir zu und nickt am Ende. „Ich glaube dir sogar. Es hilft nur noch nicht.“', '„Komm in ein paar Tagen wieder“, sagt {N}. „Oder lass es. Aber tu nicht so, als wäre nichts gewesen.“'];
export const KL_BLUMEN = 120;
// Am Telefon sieht man sich nicht: gleiche Reihenfolge wie KL_AUF und KL_ACT, aber nur, was man hören kann
const KL_TEL = {
  auf: { weg: '„Ich habe überlegt, ob ich überhaupt rangehe“, sagt {N}. „Du bist damals einfach verschwunden. Kein Zettel, kein Anruf. Ich habe dich für jemand anderen gehalten.“', '*': '„Weißt du, was das Dumme ist?“, sagt {N}. „Ich hatte mich gefreut. Tagelang. Wie ein Kind.“ Es rauscht kurz in der Leitung. „Das ist jetzt vorbei. Also: Was willst du?“',
    anruf: '„Du hattest gesagt, du rufst an“, sagt {N}. „Ich habe das Telefon sogar mit in die Badewanne genommen. Das hier ist ein neues. Das alte liegt noch im Schaum.“ Es klingt nicht nach einem Scherz.', nutzen: '„Ich war dir gut genug für eine Nacht und für einen besseren Preis“, sagt {N} ruhig. Das Ruhige ist das Schlimme daran. „Sag mir, dass ich mich irre.“' },
  act: { 2: 'Die Tür zumachen, dich hinsetzen und erst einmal nur zuhören', 4: '„Können wir das überspringen? Ich rufe geschäftlich an.“' },
  re: [['{N} wartet auf das Aber. Es kommt keins. „Gut“, sagt {er} nach einer Weile. „Das war schwerer als Blumen, oder?“', '„Ohne Aber“, wiederholt {N} und muss sich kurz räuspern. „Dann bleib dran. Aber rechne nicht damit, dass ich es dir leicht mache.“'],
    ['„Und?“, fragt {N}. „Ist es weniger geworden?“ „Nein“, sagst du. „Bei mir auch nicht“, sagt {er} leise.', '{N} atmet lange aus. „Das hätte ich sogar verstanden“, sagt {er}. „Du hättest es mir nur sagen müssen.“ Die Stimme ist wieder wärmer.'],
    ['Es dauert eine Stunde. {N} lässt nichts aus. Am Ende sagt {er}: „Du hast mich kein einziges Mal unterbrochen“, und es klingt schon wieder nach dem Menschen von damals.', '{N} redet, erst laut, dann leiser, dann fast gar nicht mehr. „So“, sagt {er} am Schluss. „Jetzt ist es draußen. Jetzt kannst du dranbleiben.“']],
  nein: ['„Nein“, sagt {N}. „So einfach nicht.“ Es ist kein Zorn darin. Nur ein leises Klicken, und die Leitung ist tot.', '{N} hört dir bis zum Ende zu. „Ich glaube dir sogar“, sagt {er}. „Es hilft nur noch nicht.“', '„Ruf in ein paar Tagen wieder an“, sagt {N}. „Oder lass es. Aber tu nicht so, als wäre nichts gewesen.“'],
};
export function klaer(b, tel = false) { const L = KL_AUF.filter(k => k[1] === b.warum), A = L.length ? L : [KL_AUF[1]], g = mische(KL_ACT.slice(0, 3)).slice(0, 2), s = KL_ACT[3 + Math.floor(rnd() * 2)]; return { text: [any(A.map(x => tel ? KL_TEL.auf[x[1]] : x[0]))], mood: 'traurig', acts: mische([...g, s]).map(a => [KL_ACT.indexOf(a), a]).map(([i, a]) => ['kl', tel && KL_TEL.act[i] || a[0], i]) }; }
export function klaere(S, b, i, plus = 0, tel = false) { const a = KL_ACT[i], ok = rnd() < a[1] + plus; b.kon = S.day; if (ok) { b.v = 'leicht'; b.trust = Math.max(b.trust, 42); b.love = Math.max(b.love, 16); b.nutz = 0; b.ver = 0; } else b.love = Math.max(0, b.love - 2); return [ok, any(ok ? tel && KL_TEL.re[i] || a[2] : tel ? KL_TEL.nein : KL_NEIN)]; }

// ---------- Der Morgen danach ----------
const MO_FRAGE = ['{N} stützt sich auf den Ellenbogen und sieht dich an. „Und jetzt?“, fragt {er}. Kein Vorwurf darin. Nur die Frage.', '„Sag mir nur eins“, murmelt {N} in dein Schlüsselbein. „Was war das? Für dich, meine ich.“', 'Draußen fährt eine Straßenbahn vorbei. {N} rückt noch ein Stück näher. „Bevor wir wieder vernünftig werden: Sehen wir uns wieder?“', '{N} fährt mit einem Finger deinen Arm hinunter. „Du musst nichts Schönes sagen“, sagt {er}. „Nur etwas Wahres.“'];
const MO_ACT = {
  mehr: ['„Ich will dich wiedersehen. Nicht nur nachts.“', '„Für mich war das ein Anfang.“', '„Frühstück? Heute, und nächste Woche wieder?“', '„Ich bin noch gar nicht fertig mit dir. Ich weiß nicht einmal, wie du deinen Kaffee trinkst.“'],
  leicht: ['„Eine wunderschöne Nacht. Mehr will ich nicht versprechen, das wäre gelogen.“', '„Lass es uns leicht nehmen. Wenn es wieder passt, dann passt es.“', '„Ich mag dich. Aber ich suche gerade nichts Festes.“'],
  ruf: ['„Ich rufe dich an.“', '„Ich melde mich. Ganz sicher.“', '„Gib mir ein paar Tage, dann hörst du von mir.“'],
  weg: ['Nicht antworten, warten, bis {er} wieder schläft, und leise gehen', 'Ausweichen und später mit den Schuhen in der Hand verschwinden', 'So tun, als müsstest du nur kurz telefonieren'],
};
const MO_RE = {
  mehrmehr: ['{N} sagt nichts. {Er} zieht dir nur die Decke über den Kopf und kommt hinterher. Das Frühstück wird sehr spät.', '„Dann musst du wissen, wie ich meinen Kaffee trinke“, sagt {N}. „Schwarz, mit einem Zucker, von dem ich behaupte, dass ich ihn nicht nehme.“ {Er} hat aufgehört, cool auszusehen. Es steht {ihm} gut.', '„Gut“, sagt {N} zu schnell, wird rot und sagt es noch einmal, langsamer. „Gut.“'],
  mehrleicht: ['{N} lächelt und legt dir einen Finger auf den Mund. „Langsam. Ich mag dich. Ich mag auch mein eigenes Bett. Lass es uns herausfinden, ohne einen Namen dafür.“', '„Du bist süß“, sagt {N} und meint es. „Ich bin schlecht in Montagen. Aber freitags bin ich sehr gut.“'],
  leichtmehr: ['{N} nickt eine Spur zu lange. „Danke, dass du es sagst“, meint {er} dann. „Die meisten sagen es erst nach drei Wochen.“ Beim Abschied umarmt {er} dich trotzdem, fest.', '„Schade“, sagt {N}. Dann wieder dieses Lächeln, etwas schiefer. „Aber ehrlich. Ruf an, wenn dir leicht zumute ist. Ich sehe dann, ob es mir auch so geht.“'],
  leichtleicht: ['„Gott sei Dank“, sagt {N} und lässt sich zurück ins Kissen fallen. „Ich hatte schon Angst, du bringst Blumen.“ Ihr lacht, bis jemand an die Wand klopft.', '„Genau so“, sagt {N}, küsst dich auf die Stirn und klaut dir das letzte Stück Toast. „Wir werden uns hervorragend verstehen.“'],
  ruf: ['{N} sieht dich an, als würde {er} den Satz wiegen. „Dann ruf an“, sagt {er}. „Ich zähle nicht. Doch, ich zähle.“', '„Das sagen sie alle“, meint {N} und schreibt dir trotzdem die Nummer auf den Unterarm. „Überrasch mich.“'],
  wegmehr: ['Die Tür klickt leise, aber nicht leise genug. Durch den Spalt siehst du noch, wie {N} wach daliegt und an die Decke sieht.', 'Unten in der Lobby merkst du, dass du deinen Schal vergessen hast. Du gehst nicht zurück. Um acht hängt er an deiner Bürotür, sorgfältig gefaltet, ohne Zettel.'],
  wegleicht: ['Im Flur holt dich eine Nachricht ein: „Du schleichst wie ein Nilpferd. Beim nächsten Mal sag einfach Tschüss.“ Dahinter ein Nilpferd.', 'Als du an der Treppe bist, ruft es aus dem Zimmer: „Schuhe! Du hast meinen linken!“ Du hast tatsächlich {seinen} linken.'],
};
const MO_TEL = ['Auf dem Nachttisch liegt ein Zettel mit einer Nummer. Die letzte Ziffer ist ein kleines Herz, vermutlich eine Acht.', '„Meine Nummer“, sagt {N} und schiebt dir einen Zettel hin. Darauf steht über den Ziffern: „Nicht verlieren!“', '{N} hält dir einen Stift hin und dreht dir den Rücken zu. „Schreib deine Nummer drauf“, sagt {er}. „Ich finde schon einen Spiegel.“ Die eigene schreibt {er} dir dann doch lieber auf einen Zettel.'];
// Spätere gemeinsame Morgen
const MO_SPAET = [
  ['{N} steht in der Küche und brät Eier, sehr ernst, sehr schwarz. „Setz dich. Sie sind gleich so weit.“ Sie waren vor zehn Minuten so weit.', [['Zwei Portionen essen', '{N} sieht dir bei jedem Bissen zu. „Du liebst mich“, stellt {er} erschrocken fest. „Niemand isst das freiwillig.“', 8], ['„Ich lade dich zum Frühstück ein. Irgendwohin.“', '„Danke“, sagt {N} und wirft die Pfanne mitsamt Eiern in die Spüle.', 6], ['Den Rauchmelder abmontieren, mit Vorsprung', '„Du kennst mich zu gut“, sagt {N}. Keine vier Sekunden später hätte das Ding gepiept.', 7]]],
  ['„Erzähl mir, was du geträumt hast“, verlangt {N}, noch mit geschlossenen Augen. „Schnell, bevor du es erfindest.“', [['Es wirklich erzählen', 'Es kommt ein Pferd darin vor und dein Mathelehrer. {N} deutet es zu deinen Gunsten.', 8], ['„Von dir.“', '„Lügner“, murmelt {N} glücklich und rutscht näher. Es ist egal, ob es stimmt.', 7], ['„Von meiner Steuererklärung.“', '„Oh nein“, sagt {N} und nimmt dich in den Arm. „Und ich lag daneben und habe nichts gemerkt.“', 6]]],
  ['{N} hat die Zeitung geholt und liest dir dein eigenes Horoskop vor. „Heute sollten Sie im Bett bleiben.“ {Er} blättert um. „Bei mir steht dasselbe.“', [['„Dann kann man nichts machen.“', 'Die Zeitung landet auf dem Boden. Im Büro ruft man dreimal an und gibt dann auf.', 9], ['„Zeig her.“', 'Da steht: „Vorsicht bei Milchprodukten.“ {N} sieht aus dem Fenster und pfeift.', 7], ['Aufstehen', 'Du schaffst es bis zur Bettkante. Das ist ein neuer Rekord.', 7]]],
  ['„Du redest im Schlaf“, sagt {N}. „Heute Nacht hast du jemandem Zimmer zwölf versprochen. Mit Ausblick. Auf mich.“', [['„Und? Wurde das Zimmer genommen?“', '„Ich habe für dich abgesagt“, sagt {N}. „Das Zimmer ist belegt.“', 8], ['„Was sage ich sonst noch?“', '{N} überlegt, wird ein bisschen verlegen und küsst dich auf die Schläfe. „Schöne Sachen. Die behalte ich.“', 9], ['„Du schnarchst.“', '„Ich schnurre“, korrigiert {N}.', 6]]],
  ['{N} liegt wach und schaut dich an, offenbar schon länger. „Du hast da eine Falte“, sagt {er} und zeichnet sie mit dem Finger nach. „Die war beim ersten Mal noch nicht da. Ich glaube, die ist von mir.“', [['„Dann mach noch eine.“', '„Lachfalten brauchen Zeit“, sagt {N}. „Ich habe welche.“ Ob {er} die Zeit meint oder die Falten, bleibt offen.', 9], ['„Das ist ein Kissenabdruck.“', 'Ihr wartet zehn Minuten. Sie bleibt. {N} triumphiert.', 7], ['Eine bei {ihm} suchen und küssen', 'Es sind drei. {N} hält still wie jemand, der gerade Geschenke auspackt.', 9]]],
  ['Am Fußende sitzt eine Taube. Das Fenster stand offen. {N} flüstert: „Nicht bewegen. Sie hält uns für Möbel.“', [['Möbel sein', 'Ihr seid zwölf Minuten lang ein sehr glückliches Sofa.', 9], ['Der Taube das Croissant anbieten', 'Die Taube nimmt das ganze Croissant. {N} ist beeindruckt. „So viel Selbstbewusstsein vor acht Uhr.“', 8], ['„Kennt ihr euch?“', '„Flüchtig“, sagt {N}. Die Taube geht wortlos.', 7]]],
];
const MO_BUCH = ['Ins Telefonbuch eintragen', 'Die Nummer speichern', '„Die behalte ich.“', 'Das Telefon herausholen und tippen', '„Lies sie mir vor. Langsam. Ich will nichts falsch tippen.“'], MO_OHNE = ['Es bei diesem einen Mal belassen', '„Lassen wir es so schön, wie es war.“', 'Lächeln und den Zettel liegen lassen', '„Wenn wir uns wiedersehen, dann zufällig.“'];
// Morgenszenen, in denen schon alle wach sind: Nur sie passen, wenn der Morgen bereits eine Weile läuft
const SCHON_WACH = [3, 5, 7, 8];
export class Morgen {
  constructor(S, b, kind) { this.S = S; this.b = b; this.kind = kind; this.neu = b.v === 'offen' || !b.v || b.v === 'leicht' && b.n > 3 && rnd() < .25; }
  start() {
    const b = this.b, m = erinnert(b), T = []; if (this.kind === 'warm') return { text: [any(MO_TEL)], mood: 'laecheln', acts: mische([['tel', any(MO_BUCH)], ['ohne', any(MO_OHNE)]]) }; if (m && b.er.tag === this.S.day && !b.er.mo) { b.er.mo = 1; T.push(anrede(any(m.mo), true)); }
    // Erst passiert etwas, das nur zu diesem Morgen gehört, dann kommt vielleicht die Frage, wie es weitergeht
    if (this.neu) { const i = zieh(this.S, 'mo', MORGENDS.map((_, i) => i)), q = this.erste = MORGENDS[i]; return { text: [...T, q[0]], mood: 'laecheln', acts: mische(q[1]).map(a => ['mz', a[0], a]) }; }
    if (!this.neu) { const q = any([...MO_SPAET, ...MORGENDS]); this.q = q; return { text: [q[0]], mood: 'warm', acts: mische(q[1]).map(a => ['mo', a[0], a]) }; }
  }
  frage(T) {
    return { text: [...T, any(MO_FRAGE)], mood: 'warm', acts: mische([['mehr'], ['leicht'], ['ruf'], ['weg']]).map(a => [a[0], any(MO_ACT[a[0]])]) };
  }
  choose(a) {
    const b = this.b, S = this.S, k = a[0], w = b.will || 'leicht'; let t, m = 'warm'; b.kon = S.day;
    if (k === 'mz') { b.love = clamp(b.love + a[2][2] / 2); if (b.zw !== S.day && rnd() < .45) { b.zw = S.day; const i = zieh(S, 'mo', MORGENDS.map((_, i) => i), i => SCHON_WACH.includes(i) && MORGENDS[i] !== this.erste), q = MORGENDS[i]; return { text: [a[2][1], any(['Eine halbe Stunde später.', 'Dann ist es kurz still.', 'Der Kaffee ist inzwischen kalt.', 'Draußen wird es lauter, drinnen nicht.']) + ' ' + q[0]], mood: 'froh', acts: mische(q[1]).map(a => ['mz', a[0], a]) }; } return this.frage([a[2][1]]); }
    if (k === 'tel') { b.tel = 1; return { mode: 'ende', tel: 1, text: [any(['Eingetragen. {N} schaut dir dabei über die Schulter. „Mit Ausrufezeichen, bitte.“', 'Du speicherst sie. Dein Telefon will eine Kategorie wissen. Du lässt das Feld leer und lächelst.'])], mood: 'froh' }; }
    if (k === 'ohne') return { mode: 'ende', text: [any(['Du lässt es bei diesem einen Morgen. Auch das ist eine Art, etwas schön zu lassen.', '„Der Zufall kann das besser als wir“, sagst du. {N} hebt die Tasse darauf.'])], mood: 'ruhig' };
    if (k === 'mo') { b.love = clamp(b.love + a[2][2]); t = a[2][1]; m = 'froh'; }
    if (k === 'mehr') { b.v = w === 'mehr' ? 'paar' : 'leicht'; b.love = clamp(b.love + (w === 'mehr' ? 14 : 5)); t = any(MO_RE['mehr' + w]); m = w === 'mehr' ? 'froh' : 'laecheln'; }
    if (k === 'leicht') { b.v = 'leicht'; b.trust = clamp(b.trust + 8); b.love = clamp(b.love + (w === 'mehr' ? -4 : 8)); t = any(MO_RE['leicht' + w]); m = w === 'mehr' ? 'traurig' : 'froh'; }
    if (k === 'ruf') { b.v = 'leicht'; b.ver = S.day; b.tel = 1; b.love = clamp(b.love + 3); return { mode: 'ende', tel: 1, text: [any(MO_RE.ruf)], mood: 'laecheln' }; }
    if (k === 'weg') { if (w === 'mehr') { b.v = 'verletzt'; b.warum = 'weg'; b.love = clamp(b.love - 25); } else { b.v = 'leicht'; b.love = clamp(b.love - 6); } return { mode: 'ende', text: [any(MO_RE['weg' + w])], mood: w === 'mehr' ? 'traurig' : 'skeptisch' }; }
    if (b.tel) return { mode: 'ende', text: [t], mood: m }; return { text: [t, any(MO_TEL)], mood: m, acts: mische([['tel', any(MO_BUCH)], ['ohne', any(MO_OHNE)]]) };
  }
}
// ---------- Tageslauf: Versprechen und Schweigen ----------
export function nachhallDay(S, melde) {
  for (const b of Object.values(S.bonds)) { if (!b.p || S.bonds[b.id] !== b) continue; const N = b.name;
    if (b.ver && S.day - b.ver > 10) { const n = (b.kon || 0) <= b.ver; b.ver = 0; if (n) { if (b.will === 'mehr') { b.v = 'verletzt'; b.warum = 'anruf'; b.love = clamp(b.love - 18); melde(`${N}: „Du wolltest anrufen. Schon gut. Ich brauche keine Antwort.“`); } else { b.love = clamp(b.love - 5); melde(`${N}: „Zehn Tage. Ich habe gewettet, dass du zwölf brauchst. Ruf an, dann teile ich den Gewinn.“`); } } }
    if (b.v === 'paar') { const d = seit(S, b); if (d === 26) melde(`${N}: „Ich will nicht stören. Ich wollte nur wissen, ob es uns noch gibt.“`); if (d > 48) { b.v = 'verletzt'; b.warum = '*'; b.love = clamp(b.love - 25); melde(`${N} hat dir deinen Schlüssel zurückgeschickt. Ohne Brief.`); } }
    if (!b.tel && seit(S, b) > (b.n ? 240 : 60) && b.love < 40) delete S.bonds[b.id]; }
}

// ---------- Telefon ----------
const HALLO = {
  verliebt: ['Es klingelt nicht einmal ganz. „Endlich“, sagt {N}. „Ich habe das Telefon seit gestern nicht aus der Hand gelegt.“', '„Ich muss Schluss machen“, sagt {N} zu jemand anderem. „So“, sagt {er} dann viel leiser zu dir. „Jetzt gehöre ich dir.“'],
  gut: ['„Na, du“, sagt {N}, und du hörst das Lächeln. „Genau deine Stimme hat mir heute noch gefehlt.“', '„Sag nichts“, sagt {N} statt einer Begrüßung. „Ich erkenne dich am Atmen. Das ist bedenklich, oder?“'],
  offen: ['„Hallo? Ach, du bist es.“ Du hörst das Lächeln, noch bevor {N} weiterspricht. „Ich war nicht sicher, ob du dich meldest.“', '„Das ist ja eine Überraschung“, sagt {N}. Man hört, dass es eine schöne ist.'],
  wartet: ['Es klingelt lange. „Wer ist da?“, fragt {N}, obwohl {er} es genau weiß.', '„Du hast meine Nummer also noch“, sagt {N}. „Ich dachte, die wäre dir ins Wasser gefallen.“'],
};
const AN_EINEM_ORT = [0, 2, 5]; // Wohnung mit Handwerker, Meer, Bibliothek: höchstens eines davon je Anruf
const PLAUDERN = [
  ['„Lenk mich ab“, sagt {N}. „Ich warte seit einer Stunde auf einen Handwerker und fange an, die Tapete zu mögen.“', [['Eine Geschichte aus dem Hotel erzählen, die mit dem Schwan', '„Im Aufzug?“, keucht {N}. „Und er hat den Knopf selbst gedrückt?“ Der Handwerker klingelt. {N} macht nicht auf.', 8], ['„Beschreib mir die Tapete.“', '{N} beschreibt sie. Es wird zunehmend unklar, ob es noch um die Tapete geht.', 9], ['„Soll ich vorbeikommen und den Handwerker spielen?“', '„Hast du Werkzeug?“ „Eine Zange.“ „Das ist sehr verführerisch“, sagt {N} trocken.', 8]]],
  ['„Was hast du gerade an?“, fragt {N}. „Ich frage, weil ich eine Wette mit mir laufen habe.“', [['Ehrlich antworten: Schürze, Gummistiefel, Wasserrohrbruch', 'Am anderen Ende fällt etwas herunter. „Damit“, sagt {N}, „hätte ich nie gewonnen. Bleib so.“', 9], ['„Weniger, als du denkst.“', 'Lange Stille. „Du machst mir den ganzen Tag kaputt“, sagt {N}. „Bitte weiter.“', 10], ['„Erst du.“', '„Den Bademantel aus deinem Hotel“, sagt {N}. „Ich wollte es dir irgendwann beichten.“', 8]]],
  ['„Hörst du das?“ {N} hält das Telefon irgendwohin. Es rauscht. „Das ist das Meer. Ich bin einfach losgefahren. Vier Stunden. Ich habe nicht einmal Strümpfe dabei.“', [['„Wovor bist du weggelaufen?“', '{N} erzählt es dir. Es dauert, bis die Flut kommt. Am Ende sagt {er}: „Jetzt kann ich zurückfahren.“', 11], ['„Halt das Telefon noch mal hin.“', 'Ihr hört zu zweit zehn Minuten lang dem Meer zu. Es ist das teuerste und beste Gespräch der Woche.', 10], ['„Bring mir einen Stein mit.“', 'Drei Tage später liegt er auf deinem Schreibtisch. Er ist hässlich. Du stellst ihn neben das Telefon.', 9]]],
  ['„Schnelle Frage“, sagt {N}. „Du darfst einen Tag lang ich sein. Was machst du als Erstes?“', [['„In den Spiegel schauen. Bis mittags.“', '{N} lacht so, dass {er} husten muss. „Und nachmittags?“ „Auch.“', 9], ['„Mich anrufen und sagen, was du dich nicht traust.“', 'Kurz ist nur Atmen in der Leitung. „Das ist gemein“, sagt {N}. „Weil es stimmt.“', 10], ['„Endlich deine Steuer.“', '„Ich habe mich gerade verliebt“, sagt {N}. „In die Vorstellung.“', 7]]],
  ['„Ich habe über deinen Satz nachgedacht“, sagt {N}. „Den vom letzten Mal. Du weißt nicht mehr, welchen, oder?“', [['„Nein. Aber sag ihn mir. Dann sage ich ihn noch einmal.“', '{N} sagt ihn. Du wiederholst ihn. Es ist ein kleiner Satz, und am Telefon ist er riesig.', 10], ['„Der mit dem Käse?“', '„Der mit dem Käse“, bestätigt {N} feierlich. „Er hat mein Leben verändert. Ich esse jetzt anders.“', 8], ['„Doch. Und er gilt noch.“', 'Man kann hören, wie jemand sich langsam auf den Boden setzt, Rücken an der Wand. „Gut“, sagt {N}. „Gut.“', 10]]],
  ['„Du musst flüstern“, flüstert {N}. „Ich bin in der Bibliothek.“ „Warum gehst du dann ran?“ „Weil du es bist. Sag mir etwas, das hier garantiert in keinem Buch steht.“', [['Es sagen, sehr leise', 'Ein Stuhl kratzt. Jemand macht „Pscht“. „Ich muss jetzt gehen“, haucht {N}. „Ich habe Hausverbot, glaube ich.“', 10], ['Die Speisekarte vorlesen, sehr langsam', '„Pochiert“, wiederholt {N} tonlos. „Sag noch einmal ‚pochiert‘.“', 9], ['„Leih mir ein Buch aus. Eins, in dem du etwas unterstrichen hast.“', 'Zwei Tage später liegt es an der Rezeption. Seite 114. Du liest sie im Stehen und musst dich dann setzen.', 10]]],
  ['„Mein Tag in drei Wörtern“, sagt {N}. „Regen. Akten. Du. Das dritte kam gerade erst dazu.“', [['„Meiner: Rohr, Rechnung, endlich.“', '„Mit ‚endlich‘ meinst du hoffentlich mich“, sagt {N}. Du lässt dir mit der Antwort eine Sekunde zu viel Zeit und wirst ausgelacht.', 9], ['„Hast du heute schon gegessen?“', '„Das hat mich seit Jahren niemand gefragt“, sagt {N}. „Nein. Jetzt schon. Warte, ich hole Brot.“ Du hörst zu, wie {er} isst. Es ist erstaunlich gemütlich.', 10], ['„Tausch die Reihenfolge.“', '„Du, dann der Regen und erst dann die Akten?“ {N} überlegt. „Stimmt“, sagt {er}. „In dieser Reihenfolge hätte ich den Tag viel besser ausgehalten.“', 9]]],
  ['„Ich muss dir etwas gestehen“, sagt {N}. „Ich habe deinen Namen gegoogelt. Du hast 2011 einen Tortenwettbewerb verloren.“', [['„Gegen eine Neunzigjährige. Sie hat betrogen.“', '„Mit Rum, steht hier.“ Ihr rekonstruiert den Fall. {N} ist sicher, dass du ihn wiederaufnehmen lassen kannst.', 9], ['„Ich habe dich auch gesucht. Man findet nichts.“', '„Dann“, sagt {N}, „musst du mich weiter persönlich befragen.“', 9], ['„Ich backe dir die Torte. Dann urteilst du selbst.“', '„Ein Bestechungsversuch“, sagt {N} beglückt. „Ich bin sehr empfänglich.“', 9]]],
];
const GEF = {
  immo: { q: ['„Du kennst doch jedes Haus in der Stadt. Hast du etwas für mich?“', '„Rein beruflich: Kommt gerade etwas Schönes auf den Markt?“'], ja: ['„Eins“, sagt {N}. „Steht noch in keinem Exposé. Ich vertrete den Eigentümer. Komm vorbei, bevor ich es mir anders überlege, und bring einen Stift mit.“', 'Papier raschelt. „Offiziell gibt es das Haus noch gar nicht“, sagt {N}. „Inoffiziell habe ich den Schlüssel in der Hand. Dir mache ich einen anderen Preis als den anderen.“'] },
  kauf: { q: ['„Ich verkaufe vielleicht ein Haus. Ich wollte, dass du es als Erstes erfährst.“'], ja: ['„Von dir?“ {N} überlegt keine drei Sekunden. „Dann weiß ich wenigstens, was darin passiert ist. Ich komme mit dem Scheckbuch.“', '„Ich biete mehr als die anderen“, sagt {N}. „Nicht aus Vernunft. Das bleibt bitte unter uns.“'] },
  amt: { q: ['„Ich hätte dich gern ein paar Tage lang auf meiner Seite. Nichts Verbotenes.“'], ja: ['„Nichts Verbotenes“, wiederholt {N}. „Gut. Dann rufe ich vorher an, wenn etwas ist. So, wie man es unter Freunden macht.“', '„Ich schaue nicht weg“, sagt {N}. „Aber ich schaue zuerst dich an. Das ist schon viel.“'] },
  miete: { q: ['„Können wir noch einmal über meine Miete reden? Außer der Reihe?“'], ja: ['„Außer der Reihe“, seufzt {N}. „Das ganze Ding mit dir ist außer der Reihe. Komm vorbei.“'] },
  gast: { q: ['„Kennst du Leute, die gerade ein gutes Hotel suchen?“', '„Erzähl deinen Freunden von uns. Vom Haus, meine ich.“'], ja: ['„Ich kenne nur Leute mit Geschmack“, sagt {N}. „Wie viele Zimmer hast du?“', '„Ich habe das Haus schon überall empfohlen“, gesteht {N}. „Ich habe nur nicht gesagt, warum ich so lächle.“'] },
  team: { q: ['„Wie ist die Stimmung im Haus? Ehrlich, von dir will ich es wissen.“'], ja: ['{N} erzählt dir, wo es klemmt, ohne Namen zu nennen. Am nächsten Tag stehst du mit Kuchen im Pausenraum und weißt, wo du anfangen musst.'] },
};
GEF.club = GEF.selbst = GEF.gast;
const GEF_NEIN = ['„Heute nicht“, sagt {N}. „Frag mich noch einmal, wenn wir uns zwischendurch auch einmal nur so gesprochen haben.“', '„Ich habe gerade nichts“, sagt {N}. „Das ist die Wahrheit und keine Strafe.“'];
const GEF_NUTZ = ['Am anderen Ende wird es still. „Merkst du es eigentlich?“, fragt {N}. „Du rufst nur noch an, wenn du etwas brauchst.“ Dann knackt es in der Leitung.', '„Weißt du, wie ich mir vorkomme?“, sagt {N}. „Wie eine Auskunft mit Frühstück.“ {Er} legt auf, nicht einmal laut.'];
export const GEF_PAUSE = 14;
export class Anruf {
  // x: { miete, kauf: Gefallen dieser Art ist gerade möglich }
  constructor(S, b, x = {}) { this.S = S; this.b = b; this.x = x; this.d = {}; this.n = 0; }
  gefallen() { const b = this.b, A = [], art = GEF[b.art] ? b.art : 'gast'; if (this.x.miete) A.push('miete'); if (art === 'kauf' ? this.x.kauf : true) A.push(art === 'kauf' && !this.x.kauf ? 'gast' : art); return A[0]; }
  // Oft erwischst du {N} mitten in etwas
  start() {
    const q = this.los(), S = this.S; if (!q.acts || q.acts[0]?.[0] === 'kl' || rnd() < .3) return q; const i = zieh(S, 'te', ERWISCHT.map((_, i) => i)), e = ERWISCHT[i]; this.vor = 1; return { ...q, text: q.text.join('').length > 170 || e[0].startsWith('Es klingelt') ? [e[0]] : [q.text[0], e[0]], acts: mische(e[1]).map(a => ['pa', a[0], a]) };
  }
  los() {
    const S = this.S, b = this.b, s = stand(S, b) || 'offen', m = erinnert(b); if (s === 'verletzt') return klaer(b, true); const erst = b.ver ? ['„Du hast angerufen“, sagt {N}. „Du hast es gesagt, und du hast es getan. Weißt du, wie selten das ist?“'] : [];
    if (b.ver) { b.love = clamp(b.love + 8); b.trust = clamp(b.trust + 6); b.ver = 0; } b.kon = S.day; if (s === 'wartet') b.love = clamp(b.love - 4);
    return { text: erst.length ? erst : [m && !b.er.tl && s !== 'wartet' ? (b.er.tl = 1, anrede(any(m.tl), true)) : any(HALLO[s])], mood: s === 'wartet' ? 'skeptisch' : pickM(), acts: this.acts() };
  }
  acts() { const d = this.d, b = this.b, S = this.S, A = []; if ((d.p || 0) < 2) A.push(['pl', any(d.p ? ['„Erzähl mir noch etwas, das ich nicht weiß.“', '„Leg nicht auf. Ich habe noch vier Minuten Zeit.“', '„Was geht dir sonst noch durch den Kopf?“', '„Noch eins. Dann lasse ich dich in Ruhe.“', '„Bleib noch kurz dran.“', '„Und sonst? Ich will noch nicht auflegen.“', '„Erzähl weiter. Irgendwas.“'] : ['„Ich habe keinen Grund. Das ist der Grund.“', '„Hast du kurz? Oder lang?“', '„Heute war ein Tag, an dem man jemanden anrufen muss.“', '„Erzähl mir irgendetwas. Hauptsache, du redest.“', '„Ich wollte nur deine Stimme hören.“', '„Was gibt es Neues bei dir?“', '„Ich musste gerade an dich denken.“'])]); if (mag(S, b)) A.push(['date', S.day - (b.last || -9) < 2 ? '„Noch einmal? Heute schon wieder?“' : any(['„Hast du heute Abend schon etwas vor? Jetzt ja.“', '„Telefonieren ist schön. Mit dir im selben Raum ist schöner.“', '„Acht Uhr, Hintereingang, und bring nichts mit außer Zeit.“', '„Ich will dich sehen. Heute. Wenn du auch willst.“', '„Ich habe ein Zimmer für uns reserviert. Welches, verrate ich nicht.“', '„Komm heute Abend zu mir. Ins Hotel. Nur wir zwei.“', '„Zieh dir etwas Schönes an. Oder etwas Bequemes. Ich hole dich ab.“'])]); if (!d.g) { const g = this.gefallen(); A.push(['gef', any(GEF[g].q), g]); } return [...A, ['aus', any(['„Pass auf dich auf.“', '„Ich denke später weiter an dich. Jetzt klingelt die Rezeption.“', '„Auf bald. Das ist eine Drohung.“', 'Einen Kuss ins Telefon geben und dich verabschieden', '„Bis zum nächsten Mal.“', '„Ich muss los. Bis bald.“', '„Leg du zuerst auf.“'])]]; }
  weiter(T, mood) { return { text: T, mood, acts: this.acts() }; }
  choose(a) {
    const S = this.S, b = this.b, k = a[0]; this.n++;
    if (k === 'kl') { const [ok, t] = klaere(S, b, a[2], 0, true); return ok ? this.weiter([t], 'warm') : { mode: 'ende', text: [t], mood: 'traurig' }; }
    if (k === 'stop' || k === 'aus') return { mode: 'ende', text: [any(['„Du zuerst.“ „Nein, du zuerst.“ Ihr seid beide erwachsen, und trotzdem dauert es vier Minuten.', '„Bis dann“, sagt {N}. Es klackt nicht. Ihr hört euch noch einen Moment beim Schweigen zu.', '„Ruf wieder an“, sagt {N}. „Auch ohne Grund. Besonders ohne Grund.“'])], mood: 'laecheln' };
    if (k === 'pl') { this.d.p = (this.d.p || 0) + 1; b.nutz = 0; const ort = x => AN_EINEM_ORT.includes(PLAUDERN.indexOf(x)), q = any(PLAUDERN.filter(x => !((this.vor || this.d.ort) && ort(x)))); if (ort(q)) this.d.ort = 1; return { text: [q[0]], mood: pickM(), acts: mische(q[1]).map(a => ['pa', a[0], a]) }; }
    if (k === 'pa') { b.love = clamp(b.love + (b.anr === S.day && this.d.p < 2 ? 1 : a[2][2] / 2)); b.anr = S.day; return this.weiter([a[2][1]], 'froh'); }
    if (k === 'date') { if (S.day - (b.last || -9) < 2) return this.weiter([any(['„Ich habe noch Muskelkater“, sagt {N}. „Vom Lachen. Auch vom Lachen. Gib mir einen Tag.“', '„Morgen“, sagt {N}. „Heute muss ich so tun, als hätte ich einen Beruf.“'])], 'froh'); b.nutz = 0; return { mode: 'ende', kind: 'date', text: [any(['„Gib mir eine Stunde“, sagt {N}. Eine Schranktür geht auf. „Besser zwei. Ich habe gerade gesehen, was in meinem Schrank ist.“', '„Ja“, sagt {N}, noch bevor du fertig bist. Dann, etwas würdevoller: „Ich sehe nach, ob ich Zeit habe. Ja.“', '„Sag mir nur, ob ich gute Schuhe brauche oder gar keine“, sagt {N}.'])], mood: 'flirt' }; }
    if (k === 'gef') { this.d.g = 1; const g = a[2], s = stand(S, b) || 'offen', frei = S.day - (b.gef || -99) >= GEF_PAUSE; b.nutz = (b.nutz || 0) + 1; if (b.nutz > 2 && b.will === 'mehr') { b.v = 'verletzt'; b.warum = 'nutzen'; b.love = clamp(b.love - 20); return { mode: 'ende', text: [any(GEF_NUTZ)], mood: 'traurig' }; } const ok = frei && rnd() < { verliebt: 1, gut: .92, offen: .5, wartet: .15 }[s]; if (!ok) return this.weiter([any(GEF_NEIN)], 'ruhig'); b.gef = S.day; return { mode: 'ende', kind: 'gef', art: g, stufe: { verliebt: 3, gut: 2 }[s] || 1, text: [any(GEF[g].ja)], mood: 'laecheln' }; }
    return this.weiter([], 'ruhig');
  }
}
const pickM = () => ['laecheln', 'flirt', 'warm', 'froh'][Math.floor(rnd() * 4)];
export const ART_N = { immo: 'Immobilien', kauf: 'Käufer für Hotels', amt: 'Behörden und Nachbarn', club: 'Club und Veranstaltungen', selbst: 'Selbstständig', gast: 'Gast', team: 'Aus deinem Team' };
export const buch = S => Object.values(S.bonds).filter(b => b.tel).sort((a, b) => b.love - a.love);

// ---------- Andere Gespräche: gelingt ein Flirt, passiert etwas zwischen euch. Und wer dich schon kennt, fängt nicht bei null an ----------
// wirk(v): Sympathie im laufenden Gespräch
export function funken(D, S, p, art, wirk = () => {}) {
  let q0 = null, st = null, i = 0, m = null;
  return new Proxy(D, { get(_, k) {
    if (k === 'start') return () => {
      const b = S.bonds[p.id], s = stand(S, b); if (!s) return D.start(); if (s === 'verletzt') { st = 'klaer'; return klaer(b); }
      wirk(WIRK[s][0] * .6); const q = D.start(); if (q.mode) return q; const e = erinnert(b), T = [e && !b.er.wi && b.er.tag !== S.day && s !== 'wartet' ? (b.er.wi = 1, anrede(any(e.wi), true)) : any(WIEDER[s])]; if (!b.beimSie && b.n) { b.beimSie = 1; T.push(any(GESCHAEFT)); } b.kon = S.day; q0 = q; st = 'hallo'; return { text: T, mood: s === 'wartet' ? 'skeptisch' : 'warm', acts: [['weiter', 'Weiter']] };
    };
    if (k === 'choose') return a => {
      if (a[0] === 'stop') { st = null; return D.choose(a); }
      if (st === 'klaer') { st = null; const [ok, t] = klaere(S, S.bonds[p.id], a[2]); wirk(ok ? 10 : -14); q0 = D.start(); st = 'hallo'; return { text: [t], mood: ok ? 'warm' : 'ernst', acts: [['weiter', ok ? 'Weiter' : 'Trotzdem zur Sache kommen']] }; }
      if (st === 'hallo') { st = null; return q0; }
      if (st === 'vor') { st = 'szene'; const e = szene(m, i++, false); return { text: [e[0]], mood: 'flirt', acts: mische(e[1]).map(x => ['fk', x[0], x]) }; }
      if (st === 'szene') { st = null; if (a[0] !== 'fk') return D.choose(a); const b = bund(S, p, art); b.love = clamp(b.love + 3); merke(S, b, m); wirk(2); return { ...q0, text: [a[2][1]], mood: 'flirt' }; }
      const q = D.choose(a); if (['fl', 'flirt', 'charme'].includes(a[0]) && q && !q.mode && !D.d?.korb && (a[0] !== 'charme' || q.mood === 'flirt') && i < 2 && mag(S, p)) { m ??= waehle(S, p); q0 = q; st = 'vor'; return { text: q.text, mood: 'flirt', acts: [['weiter', 'Weiter']] }; } return q; };
    const v = D[k]; return typeof v === 'function' ? v.bind(D) : v;
  }, set(_, k, v) { D[k] = v; return true; } });
}
