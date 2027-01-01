// Wer sagt was: zerlegt einen Absatz in gesprochene Worte (mit Sprecher) und Erzählung.
// Ergebnis: [{ w: 'p' Figur | 'du' | 'x' jemand anderes | 'e' Erzählung, t, r: Regieanweisung („leise“), n: Name bei x }]
const Q = /(„(?:[^„“‚‘]|‚[^‘]*‘|„[^“]*“)*“)/, GROSS = s => s.charAt(0).toUpperCase() + s.slice(1);
const NIE = new Set('nicht jetzt selbst sofort zuletzt erst fast laut exakt bestimmt leicht sanft sacht ernst nett gut dort seit mit bereit überrascht belustigt gerührt erstaunt entsetzt erleichtert verliebt gequält gespielt verletzt beleidigt verwirrt entzückt vergnügt begeistert vertraut unverwandt satt zart fest hart kalt matt glatt breit weit knapp verlegt verträumt gereizt zufrieden nun halt sonst'.split(' '));
const IST = /^(ist|hat|sieht|gibt|hält|lässt|nimmt|geht|steht|zieht|legt|wird|muss|kann|will|weiß|tut|fängt|schiebt|\p{Ll}+t|\p{Ll}+(?:ß|iss|eift|ägt))$/u;
const verb = w => IST.test(w) && !NIE.has(w);
// Verben, bei denen das Zitat etwas Geschriebenes oder Benanntes ist, keine Rede
const SCHRIFT = /(steht|stehen|heißt|heißen|liest du|liest man|lautet|Schild|Schilder|Zettel|Karte|Aufschrift|Tafel|Wort|Worte|Titel|Lied|Song|Knopf|Taste|Stempel|Überschrift|Notiz|Nachricht|Plakat|Etikett|geschrieben|gedruckt|namens|genannt|Umschlag|Seite|Datei|Ordner|Spalte)[^.!?„“]{0,45}:?\s*$/;
const NACHSATZ = /^,?\s+(\p{Ll}+)\s+(du|ihr|er|sie|es|jemand|niemand|(?:(?:der|die|das|ein|eine|dein|deine|sein|seine|ihr|ihre|jemand|\p{Lu}\p{L}*)\s+)?(?:\p{Ll}+\s+)?\p{Lu}[\p{L}’-]*)(?![\p{L}])/u;
const REDEN = new Set('sagt fragt ruft flüstert murmelt haucht raunt antwortet meint erklärt gesteht stöhnt brummt korrigiert wiederholt seufzt lacht knurrt gibt bittet befiehlt schlägt verspricht liest singt denkt zischt keucht grinst nickt behauptet verkündet erwidert entgegnet ergänzt beginnt fährt schließt warnt droht lügt schwört jubelt kichert knirscht stellt sagst fragst rufst flüsterst murmelst antwortest raunst gestehst hauchst meinst lachst liest wiederholst schreit schreist weint hustet nuschelt stammelt protestiert staunt freut bestätigt verbessert bemerkt beschließt versichert erzählt berichtet diktiert kommandiert lobt tröstet maunzt schmunzelt strahlt mahnt widerspricht höhnt spottet knarzt gurrt schnurrt schnaubt brüllt faucht hört kommt heißt'.split(' '));
// Von der Fundstelle nur den Namen behalten: „sagt Sophie an der Tür“, „freut sich Sophie“
const subjekt = (m, N) => { if (!m) return m; let s = m[2]; const a = m[0].length - s.length; if (N && s.startsWith(N) && s !== N) s = N; else if (N && /^(sich|dich|dir|euch|mich|mir) /.test(s) && s.split(' ')[1] === N) return [m[0], m[1], N]; else return m; return [m[0].slice(0, a) + s, m[1], s]; };
const KOMMA = /^(dass|wenn|weil|als|aber|sondern|dann|wo|wie|ob|bevor|damit|sonst|was|denn|bis|obwohl|der|die|das|den|dem|wir|ich|du|er|es|man|Sie|ihr|also|nicht wahr|oder)\b/, WENN = /^(Wenn|Als|Weil|Falls|Sobald|Bevor|Solange|Da|Dass|Ob|Wer|Was)\b/;
export function zerlege(text, p = {}) {
  const N = (p.name || '').split(' ')[0], sie = p.sex === 'm' ? 'er' : 'sie', S = text.split(Q), A = []; let letzter = '', offen = null;
  const wer = s => /(Weile|Minute|Sekunden?|Pause|Moment)$/.test(s) ? 'p' : s === 'du' || s === 'ihr' ? 'du' : s === N || s === sie || s === 'es' ? 'p' : s, erz = t => { t = t.replace(/^[\s,;:.…]+(?=\p{L}|„|‚)/u, '').replace(/^[\s,;:.]+$/, '').trim(); if (!t || !/\p{L}/u.test(t)) return; t = GROSS(t); const l = A.at(-1); if (l?.w === 'e' && l.offen) { l.t += ' ' + t; l.offen = 0; } else if (l?.w === 'e') l.t += ' ' + t; else A.push({ w: 'e', t }); };
  const rede = (w, t, dazu) => { const l = A.at(-1), x = w === 'p' || w === 'du' ? w : 'x'; if (l && l.w === x && (x !== 'x' || l.n === GROSS(w)) && (dazu || l.zu)) { const k = l.t; l.t = dazu === ',' ? k.replace(/[.]$/, '') + (/[,;:!?…]$/.test(k.replace(/[.]$/, '')) || !KOMMA.test(t) && !WENN.test(k) ? ' ' : ', ') + t : k + ' ' + t; l.zu = 0; return l; } const n = { w: x, t }; if (x === 'x') n.n = GROSS(w); A.push(n); return n; };
  // Wechselrede ohne Angabe: Steht erst beim übernächsten Satz, wer spricht, gilt das rückwärts abwechselnd
  const spaeter = i => { for (let d = 1; !(S[i + 2 * d - 1] || '').trim() && S[i + 2 * d]; d++) { const m = subjekt((S[i + 2 * d + 1] || '').match(NACHSATZ), N); if (m && (REDEN.has(m[1]) || m[2] === 'du')) { const w = wer(m[2]); return w === 'p' || w === 'du' ? (d % 2 ? w === 'p' ? 'du' : 'p' : w) : null; } } return null; };
  let dazu = null; // schließt das nächste Zitat an das letzte an?
  for (let i = 0; i < S.length; i++) {
    let s = S[i]; if (!s) continue;
    if (i % 2 === 0) { if (!s.trim()) continue; erz(s); dazu = null; offen = null; continue; }
    const vor = S[i - 1] || '', nach = S[i + 1] || '', m = subjekt(nach.match(NACHSATZ), N), inq = m && (REDEN.has(m[1]) || /^,/.test(nach) && (verb(m[1]) || m[1] === 'bestimmt' || m[2] === 'du'));
    // Zitat mitten im Satz: Name, Aufschrift, einzelnes Wort
    const kurz = s.length < 46, mitten = vor.trim() && !/[.!?…:“]\s*$/.test(vor) && !dazu, schrift = SCHRIFT.test(vor) && !inq;
    if (!inq && (schrift && (/:\s*$/.test(vor) || mitten) || mitten && kurz && !/,\s*$/.test(vor) || !vor.trim() && kurz && /^\s+\p{Ll}/u.test(nach) && !m) ) {
      const l = A.at(-1), h = l?.w === 'e' && vor.trim(); const rest = nach.match(/^[^.!?…]*[.!?…]?/)[0]; const stück = (s + rest).trim(); if (h) l.t = l.t.replace(/\.$/, /:\s*$/.test(vor) ? ':' : '.') .replace(/\.$/, m => /:\s*$/.test(vor) ? m : '') + (/^\s*$/.test(l.t.slice(-1)) ? '' : ' ') + stück; else A.push({ w: 'e', t: stück }); S[i + 1] = nach.slice(rest.length); const e = A.at(-1); if (!/[.!?…“]$/.test(e.t)) { if (S[i + 2] && !S[i + 1]) e.offen = 1; } dazu = null; if (!S[i + 1].trim() && S[i + 2] && e.offen) { e.t += ' ' + S[i + 2] + (S[i + 3]?.match(/^[^.!?…]*[.!?…]?/)[0] || ''); S[i + 3] = (S[i + 3] || '').replace(/^[^.!?…]*[.!?…]?/, ''); S[i + 2] = ''; } continue;
    }
    // Sprecher: Nachsatz, Doppelpunkt davor, zwei Zitate direkt hintereinander, sonst die Figur
    let w = 'p', satz = vor.split(/[.!?…]\s+/).at(-1).trim();
    if (inq) w = wer(m[2]); else if (dazu) w = letzter; else if (!/:\s*$/.test(vor) && spaeter(i)) w = spaeter(i); else if (i > 1 && !vor.trim() && S[i - 2]) w = letzter === 'du' ? 'p' : letzter === 'p' ? 'du' : 'p';
    else if (/:\s*$/.test(vor)) { if (/^(Du|Dein|Deine)\b|\b\p{Ll}+st du\b/u.test(satz)) w = 'du'; else { const x = satz.match(/^((?:Der|Die|Das|Ein|Eine|Dein|Deine|Seine?|Ihre?)\s+(?:\p{Ll}+\s+)?\p{Lu}[\p{L}-]+)/u); if (x && !/Stimme|Hand|Mund|Blick|Lippen|Antwort|Gesicht|Finger|Lächeln/.test(x[1]) && !satz.includes(N)) w = x[1].replace(/^\p{Lu}/u, c => c.toLowerCase()); } }
    let t = s.slice(1, -1).trim(), r = '', rest = nach, weiter = null;
    if (inq) {
      rest = nach.slice(m[0].length); const E = rest.match(/^([^.!?…]*)([.!?…]*)/), sub = GROSS(m[2] === 'du' ? 'du' : m[2]); let k = E[1]; const ende = E[2], voll = E[0].length === rest.length && S[i + 2]; const nach2 = rest.slice(E[0].length);
      let tat = ''; const nu = k.match(/^(.*?),\s*(?:und|aber|doch)\s+(.+)$/); if (nu && /\b(ihr|du|es|sie|er|dann|man|[a-zäöü]+ (?:Hand|Stimme|Augen))\b|\p{Lu}/u.test(nu[2]) && !verb(nu[2].split(' ')[0])) { k = nu[1]; tat = GROSS(nu[2]); } if (/^,\s*\p{Ll}/u.test(k) && verb(k.slice(1).trim().split(/[\s,]/)[0]) && !tat) { tat = sub + ' ' + k.replace(/^,\s*/, ''); k = ''; } const teile = k.split(/,?\s+und\s+/); let j = teile.findIndex((x, q) => q && verb(x.split(/[\s,]/)[0]) || q && m[2] === 'du' && /^\p{Ll}+st\b/u.test(x)); if (j > 0 && !tat) { tat = sub + ' ' + teile.slice(j).join(' und '); k = teile.slice(0, j).join(' und '); }
      const komma = /^,/.test(k); k = k.replace(/^[\s,]+|[\s,:]+$/g, '').replace(/^(dann|schließlich|nun)(,?\s+|$)/, ''); const stumm = /^(sagt|sagst|fragt|fragst)$/.test(m[1]); r = [stumm ? '' : m[1], k].filter(Boolean).join(komma && !stumm ? ', ' : ' '); if (/^(gibt|stellt|schlägt|fährt|kommt|hört|freut|fängt|schließt)$/.test(m[1]) && !k) r = ''; if (m[1] === 'heißt') r = k;
      if (m[2] === 'du' && !stumm) r = r.replace(/^\p{Ll}+/u, v => v.replace(/st$/, 't'));
      if (voll && /,\s*$/.test(rest)) weiter = ','; else if (!tat && !nach2.trim()) weiter = '.'; rest = (tat ? tat.replace(/[\s,:]+$/, '') + (ende || (voll ? ':' : '.')) + ' ' : '') + nach2;
      if (!/[.!?…,;:–-]$/.test(t) && weiter !== ',') t += '.';
    } else if (!/[.!?…,;:–-]$/.test(t)) t += '…';
    const l = rede(w, t, dazu); if (r) l.r = l.r ? l.r + ', ' + r : r; letzter = w; dazu = weiter; S[i + 1] = rest.trim() ? rest : '';
    if (weiter) { l.zu = 1; continue; } if (!S[i + 1] && S[i + 2]) dazu = null;
  }
  return A.map(({ w, t, r, n }) => ({ w, t: t.replace(/\s+/g, ' ').replace(/ ([.,!?])/g, '$1').trim(), ...(r && { r }), ...(n && { n }) }));
}
