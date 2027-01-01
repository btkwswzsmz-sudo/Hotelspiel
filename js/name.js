// Die Figuren sprechen dich mit Namen an. Der Name kommt erst beim Anzeigen in die Sprechblase (stage.show), die Texte bleiben, wie sie sind.
// Per Du immer der Vorname, per Sie je nach Wunsch Vorname, „Herr …“ oder „Frau …“. Höchstens einmal pro Seite und nie auf jeder Seite.
const SIE = /(?<![.!?…]\s|^)\b(Sie|Ihnen|Ihr|Ihre[mnrs]?)\b/, DU = /\b([Dd]u|[Dd]ich|[Dd]ir|[Dd]eine?[mnrs]?)\b/, IHR = /\b(euch|eure?[mnrs]?|ihr)\b/;
export const vorname = S => { const n = (S?.player || '').trim().split(/\s+/)[0]; return !n || /^du$/i.test(n) ? '' : n; };
export function nenne(S, du) { const v = vorname(S), h = (S?.nach || '').trim(); return !du && h && (S.anr === 'Herr' || S.anr === 'Frau') ? S.anr + ' ' + h : v; }
// Mit wem spricht die Figur gerade? Am Telefon, mit dem Hund oder dem Kellner bist nicht du gemeint
const ANDERE = /Telefon|Hörer|Handy|Hund|Kater|Katze|Papagei|Kellner|Barkeeper|Barfrau|Fahrer|Wirt|Koch\b|Köchin|Nachbar|Mutter|Tante|Postbote|Publikum|Lautsprecher|Funkgerät|Diktier|Selbstgespräch|Spiegelbild|Croupier/, REGIE = /\b(zu|zum|zur|in|ins)\b (?!dir\b|dein)|ahmt|liest|singt|zitiert|diktiert|Handy|Telefon|Zimmerdecke|sich selbst/;
// Wörter, nach denen ein Name immer stimmt
const KURZ = /^(Guten (?:Morgen|Tag|Abend)|Gute Nacht|Hallo|Moin|Servus|Hey|Hi|Na|Danke|Vielen Dank|Ja|Nein|Doch|Ach|Oh|Also gut|Also|Gut|Stimmt|Genau|Einverstanden|Abgemacht|Angenommen|Respekt|Vorsicht|Entschuldigung|Verzeihung|Willkommen|Willkommen zurück|Schlaf gut|Bis morgen|Bis bald|Bis später|Wissen Sie|Weißt du|Hören Sie|Hör zu|Sagen Sie|Sag mal|Ehrlich|Und jetzt|Im Ernst|Wirklich|Natürlich|Bitte)([.!?…,])(?=\s|$)/;
const BITTE = /^(Komm|Bleib|Küss|Warte|Sieh|Schau|Mach|Sag|Geh|Gib|Halt|Lass|Schlaf|Erzähl|Versprich|Vergiss|Setz|Nimm|Hör)\b/;
const NICHT = /\b(heiß(?:en|t|e)|Namen?s?|vorgestellt|nenn\p{L}*|Herr|Frau|Herrn|Liebling|Schatz)\b|\b[Ww]er (sind Sie|bist du|hat Sie|hat dich)\b/u;
const saetze = t => t.match(/[^.!?…]+(?:[.!?…]+|$)\s*/g) || [t];
// Setzt den Namen in eine Rede ein. Gibt null zurück, wenn es keine Stelle gibt, an der er natürlich klingt
export function einsetzen(t, n, du, gruss) {
  if (!n || NICHT.test(t) || /[‚‘„“{}]/.test(t) || t.includes(n) || IHR.test(t) && !DU.test(t)) return null;
  const L = saetze(t), k = L[0].match(KURZ); if (k && !(k[2] === ',' && /^(Und jetzt|Wirklich|Natürlich|Ehrlich|Im Ernst|Genau|Gut|Stimmt|Bitte|Angenommen)$/.test(k[1]))) { L[0] = L[0].replace(KURZ, (_, a, z) => `${a}, ${n}${z}`); return L.join(''); }
  const passt = s => { const m = s.match(/^(.*?)([.!?…]+)(\s*)$/su); if (!m) return 0; const a = m[1], w = a.trim().split(/[\s-]+/), z = w.at(-1);
    if (w.length < 3 || a.length > 74 || /[:;]/.test(a) || (a.match(/,/g) || []).length > 1 || /,\s*\S+$/.test(a) || m[2].includes('…')) return 0;
    if (/^\p{Lu}/u.test(z) && !/^(Sie|Ihnen)$/.test(z) || /^\d|^(und|oder|nicht wahr)$/.test(z)) return 0; // nach einem Hauptwort klänge der Name wie dessen Beiname
    return (du ? DU.test(a) || BITTE.test(a) : SIE.test(a)) ? (m[2][0] === '?' ? 3 : BITTE.test(a) ? 2 : 1) : 0; };
  const W = L.map(passt), b = Math.max(...W); if (!b) return null; const i = W.lastIndexOf(b); L[i] = L[i].replace(/([.!?…]+)(\s*)$/, `, ${n}$1$2`); return L.join('');
}
// Q: zerlegte Seite, Z: Merkzettel der Szene, bekannt: Die Person kennt deinen Namen schon, bevor du etwas gesagt hast
export function ansprechen(Q, S, Z, bekannt = true, rnd = Math.random) {
  if (!vorname(S)) return Q; Z.n = (Z.n ?? (bekannt ? rnd() < .5 ? 2 : 1 : 0)) + 1; const offen = Z.n >= 3 && (Z.war ? rnd() < .5 : true) || Z.n > 5;
  for (let i = 0; i < Q.length; i++) { const q = Q[i]; if (q.w !== 'p') continue; if (DU.test(q.t)) Z.du = true; else if (SIE.test(q.t)) Z.du = false; if (!offen || Z.du === undefined || q.r && REGIE.test(q.r) || Q[i - 1]?.w === 'e' && ANDERE.test(Q[i - 1].t) || Q[i + 1]?.w === 'x' || Q[i - 1]?.w === 'x') continue;
    const t = einsetzen(q.t, nenne(S, Z.du), Z.du); if (t) { Z.n = 0; Z.war = 1; return Q.map((x, j) => j === i ? { ...x, t } : x); } }
  return Q;
}
