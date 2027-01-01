// Der rote Faden einer Flirtszene: Ein Zustand läuft durch den ganzen Abend mit, Text und Bild richten sich beide danach.
// d Decke: 1 ihr liegt darunter, -1 sie liegt auf dem Boden
// k Kleidung: 0 wie gekommen, 1 gelockert, 2 abgelegt (im Bild dann immer bis zum Hals zugedeckt oder nur das Gesicht)
// l Lage: 0 ihr steht oder sitzt, 1 ihr liegt. q: es gab schon einen Kuss. Kein Wert geht je zurück, außer ein neuer Abschnitt beginnt.
import { blatt, figur } from './face.js';
export const neu = (x = {}) => ({ k: 0, l: 0, q: 0, ...x });
const erz = t => t.replace(/„[^“]*“/g, ' '), flach = x => typeof x === 'string' ? x : JSON.stringify(x);
// ---------- Was die Figur im Bild wirklich trägt (private Kleidung) ----------
const ART = { hemd: 'fu1 fg4 mu1 ms1 mk2 mr3 mb2 mg1 mg5 mg7', kostuem: 'fu3 fg1 fg2 fs3', top: 'fu2 fg6', traeger: 'fr2 fr3 fb1 fb2 fb3 fg3', seide: 'fs2', rolli: 'fk1 ft1 fg7 ms2 mt1 mr1 mg4 mt3', jeans: 'fs1 ft2 fg5 fk3 mu3 mt2 mr2 mg3 mk3', strick: 'fk2 fr1 ft3', anzug: 'mu2 mb1 mg2 mb3', jacke: 'mk1 mg6 ms3' };
export const KLEIDUNG = Object.fromEntries(Object.entries(ART).flatMap(([k, v]) => v.split(' ').map(f => [f, k])));
// K Knöpfe, C Kragen, H Hemd, B Bluse, R Rock, D Kleid, T Träger, S Krawatte, A Ausschnitt
const HAT = { hemd: 'KCHBR', kostuem: 'KCBR', top: 'RA', traeger: 'DTRA', seide: 'DRC', rolli: 'C', jeans: 'KC', strick: 'K', anzug: 'KCHS', jacke: 'KCH', tracht: 'K' };
export const traegt = p => { const [id, b] = blatt(p, 'abend'), a = b === 't' ? 'tracht' : KLEIDUNG[id] || 'rolli'; return { a, hat: k => (a !== 'hemd' || k !== 'B' && k !== 'R' || id[0] === 'f') && [...k].some(x => HAT[a].includes(x)) }; };
const TEILE = [[/Krawatte|Schlips/, 'S'], [/Bluse/, 'B'], [/Träger(?!in)/, 'T'], [/\bRock\b|\bRocks\b/, 'R'], [/\bKleid\b|\bKleid[es]s?\b|Reißverschluss/, 'D'], [/Uniform|Dienstkleidung/, '-'], [/Seidenhemd|Die Seide ist/, 'HD'], [/Manschett/, 'HS'], [/Hemd/, 'H'], [/Kn[oö]pf/, 'K'], [/Kragen/, 'C']];
// Nur was die Figur selbst trägt, zählt. Deine eigenen Sachen sieht man nicht
const ihrs = t => erz(t).replace(/(dein|euer|eure|Dein)[a-zäöü]*\s+(?:[a-zäöü]+\s+)?\p{Lu}[\p{L}-]*/gu, ' ').split(/(?<=[.!?…])\s+/).filter(s => /\{N\}|\{[a-zA-Z]+\}/.test(s) && !/\b(dir|dich)\b[^.]*(Hemd|Knopf|Knöpf|Kragen|Manschett)/.test(s)).join(' ');
export const steht = (t, tr) => { if (!tr) return true; const s = ihrs(t); return !TEILE.some(([r, k]) => r.test(s) && !tr.hat(k)); };
// ---------- Begebenheiten: welche zu welcher Kleidung passt ----------
const MOTIV = { rock: 'hemd kostuem', reiss: 'traeger seide', strumpf: 'hemd kostuem top traeger seide tracht', nadel: 'hemd kostuem', wein: 'hemd kostuem', schuh: 'hemd kostuem top traeger seide tracht', traeger: 'traeger', hemd: 'anzug', regen: 'hemd jacke', guertel: 'hemd jacke anzug', aermel: 'hemd jacke', kragen: 'anzug' };
export const motivPasst = (m, tr) => !tr || !MOTIV[m.id] || MOTIV[m.id].split(' ').includes(tr.a);
// Nach diesen Szenen trägt die Figur etwas anderes als im Bild: Dann zeigt das Spiel nur noch das Gesicht
export const WECHSEL = { wein: 'p', regen: 'b', aermel: 'b' };
// ---------- Was vorbei ist, kommt nicht wieder ----------
const ANGEZOGEN = /Hemd|Kragen|Kn[oö]pf|Gürtel|Reißverschl|Manschett|Revers|Ärmel|Saum\b|\bRock\b|\bKleid\b|Bluse|Krawatte|\bBund\b|Träger|Stoff|[Aa]uszieh|[Zz]ieh mich aus|ausziehst|Jacke|Mantel|Schuh|Hosen|Uniform|entblättert|auspacken|Kostüm|ohne das hier|weniger an/;
const AUFRECHT = /steht auf|zieht dich hoch|Setz dich|[Ss]etzt sich|lehnt (sich )?(an|gegen) (der|die) (Tür|Wand)|(gegen|an) die (Tür|Wand)|an der Tür|[Tt]anz|Treppe|Stuhl|Sofa|Sessel|Polster|\bTisch\b|Spiegel|geht um dich herum|drei Schritte|dreht dir den Rücken zu|Fensterbrett|Du sitzt|rückwärts zum Bett|aufs Bett|sinkt auf das Bett|bis zum Bett|ins Bett|zum Bett|Fußende|[Ii]hn\} herumdrehen|Vorhang/;
const LIEGEND = /Ihr liegt|still liegen|kniet auf dem Bett|ins Kissen drück|auf dem Laken|Bettpfosten|streckt sich aus|Decke über euch|Bettrand|wenn du liegst“|ins Laken|verrutschte Laken|Beine haben sich verheddert/;
const VORHER = /Keiner küsst|erste Kuss|„Ich will dich küssen|ob du dich traust|als würdest du küssen|dass ich dich küsse\?|ich küsse dich“|mich küssen\. Wenn nicht|Darf ich etwas ausprobieren/;
// Passt dieser Baustein an die Stelle, an der ihr gerade seid?
export function geht(z, x, tr) { if (!z || !x) return true; const t = flach(x); if (z.k > 1 && ANGEZOGEN.test(t)) return false; if (z.l ? AUFRECHT.test(t) : LIEGEND.test(t)) return false; if (z.q && VORHER.test(t)) return false; return steht(Array.isArray(x) ? flach(x[0]) + ' ' + flach(x.slice(1)) : t, tr); }
const LEGT = /(auf das|aufs|ins) Bett|Matratze gibt|[Ii]hr liegt|[Ll]iegst du auf|liegt (halb )?auf dir|landet auf dir|rollt sich auf dich|Decke über euch|ins Laken|im Kissen|auf dem Teppich/, LEGT_AB = /\bnackt(?! Fuß|e Schulter|en Schulter|er Fuß)|Haut auf Haut|das Letzte\b|hängt am Bettpfosten|Das Hemd fällt|ein Kleidungsstück|halb ausgezogen|Stück für Stück ausziehen|entblättert|Stoff gleitet von|Hemd von den Schultern/;
// Der Zustand nach einem erzählten Stück. Nur was passiert, zählt, nicht was jemand sagt oder sich ausmalt
export function schritt(z, t, liegen = true) { const s = erz(flach(t)); if (/\bküsst?\b|\bküssen\b|\bKuss\b|Küsse\b/.test(s)) z.q = 1; if (liegen && LEGT.test(s)) z.l = 1; if (/Decke[^.]{0,20} auf dem Boden/.test(s)) z.d = -1; else if (/\bDecke\b/.test(s) && z.l) z.d = 1; if (LEGT_AB.test(s)) z.k = 2; else if (/Kn[oö]pf|Gürtel|Schuhe|Hemd/.test(s)) z.k = Math.max(z.k, 1); return z; }
// ---------- Der Weg vom Stehen zum Liegen wird immer erzählt ----------
export const HINLEGEN = ['Irgendwann sitzt ihr auf der Bettkante, dann sitzt ihr nicht mehr. {N} hebt die Decke an und macht dir Platz.', 'Drei Schritte sind es bis zum Bett. Ihr braucht dafür ungefähr zehn, weil keiner den anderen loslassen will.', '{N} zieht dich an beiden Händen rückwärts, bis die Matratze im Weg ist. Dann liegt ihr nebeneinander und lacht über die Landung.', 'Das Bett knarrt, als ihr euch hinlegt. „Es meldet sich nur kurz“, sagt {N} und rückt zu dir unter die Decke.', '{N} knipst die große Lampe aus und die kleine an. Ihr legt euch hin, und die Decke ist gerade breit genug, wenn man sich Mühe gibt.', 'Ihr schlagt die Decke zurück wie eine Seite in einem Buch, das ihr beide schon lange lesen wolltet.'];
// ---------- Welches Ausziehen zu welcher Kleidung und Lage passt (Reihenfolge wie KLEID in nah.js) ----------
const KL = [['H', 0], ['K', 0], ['DT', 1], ['', 1], ['', 1], ['K', 1], ['', 0], ['TAHB', 0], ['', 0], ['', 1]];
export const kleidOk = (z, tr) => i => { const [n, auf] = KL[i] || ['', 0]; return !(auf && z.l) && (!n || !tr || tr.hat(n)); };
// ---------- Bild zum Zustand ----------
// bett: zugedeckt im Bett, nah: angezogen, aber ganz dicht, gesicht: nur Gesicht und Hals
// Wer das Haar offen trägt, trägt es auch im Bett offen: Diese Figuren haben es in den Badebildern hochgesteckt, darum bleibt dort das Abendbild unter der Decke
const OFFEN = new Set('fs2 fb1 fb2 fb3 fg1 fg3 fg5'.split(' '));
export function sicht(z, p) { if (!z) return { art: '' }; const kl = p && OFFEN.has(figur(p)) ? null : 'bad'; if (z.g) return { art: 'gesicht', kl: z.g === 'b' ? kl : null }; if (z.l) return z.d < 0 ? { art: 'gesicht', kl: z.k > 1 ? kl : null } : z.k > 1 || z.d ? { art: 'bett', kl: z.k > 1 ? kl : null } : { art: 'nah' }; return z.k > 1 ? { art: 'gesicht', kl } : { art: '' }; }
// Am Morgen danach: erst zugedeckt im Bett, und wer einmal aufgestanden ist, trägt den Bademantel
export const morgens = (t, auf) => { const hoch = /Küche|Spüle|Pfanne|Fenster|steht|Tür\b|Spiegel|Dusche|Zahnb|Tablett|am Tisch|sucht|zieht sich an|barfuß|Mantel/.test(t), bett = /Kissen|\bBett\b|\bDecke\b|Ellenbogen|Schlüsselbein|schläft|Laken|Wecker/.test(t); return (auf ? bett && !hoch : !hoch) ? neu({ k: 2, l: 1, q: 1 }) : neu({ q: 1 }); };
