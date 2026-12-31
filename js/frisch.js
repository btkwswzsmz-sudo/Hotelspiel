// Gedächtnis gegen Wiederholungen: Das Spiel zieht zuerst Sätze, die noch nie zu hören waren, danach die, die am längsten her sind.
let H = { n: 0, m: {} };
export const useHeard = S => { H = S.heard ??= { n: 0, m: {} }; };
const key = x => { const s = typeof x === 'string' ? x : JSON.stringify(x); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
export const heard = x => { H.m[key(x)] = ++H.n; };
// Kam der Satz vor Kurzem schon? Sonst merken. Für kleine Zwischensätze, die dann einfach entfallen.
export const neulich = (x, n = 340) => { const a = H.m[key(x)]; if (a && H.n - a < n) return true; heard(x); return false; };
// n: so viele ziehen (ohne n genau eins, als Wert statt Liste)
export function fresh(list, rnd = Math.random, n = 0) {
  const L = list.map(x => [x, H.m[key(x)] || 0, rnd()]).sort((a, b) => a[1] - b[1] || a[2] - b[2]); if (n) return L.slice(0, n).map(a => a[0]);
  const neu = L.filter(a => !a[1]), P = neu.length ? neu : L.slice(0, Math.max(1, Math.ceil(L.length / 3))), x = P[Math.floor(rnd() * P.length)][0]; heard(x); return x;
}

// Eine offene Frage noch einmal aufnehmen: nur die Frage selbst, nicht der ganze Absatz von vorhin
const NOCHMAL = ['{N} wartet noch auf deine Antwort. „*“', '„Also noch einmal“, sagt {er}. „*“', '{N} hat die Frage von vorhin nicht vergessen. „*“', '„Sie schulden mir noch eine Antwort“, sagt {er}. „*“', '„Zurück zu vorhin.“ {N} sieht dich an. „*“', '„Wo waren wir? Ach ja.“ {N} legt den Kopf schräg. „*“', '{N} lässt sich nicht ablenken. „*“', '„Schön ausgewichen“, sagt {er}. „*“', 'Dann ist das Thema von eben wieder da. „*“', '{N} tippt mit dem Finger auf den Tisch. „*“', '„Davor war noch etwas offen“, sagt {er}. „*“', '{N} holt Luft und fängt neu an. „*“', '„Noch einmal in Ruhe“, sagt {er}. „*“', 'Eine kleine Pause, dann ist {N} wieder bei der Sache. „*“'];
export function nochmal(t) {
  if (!t) return ''; const B = fresh(['Damit ist wieder offen, was vorhin liegen geblieben ist.', 'Dann ist da noch die Sache von eben.', 'Etwas habt ihr vorhin nicht zu Ende gebracht.', 'Der Faden von vorhin liegt noch da, und einer von euch hebt ihn auf.', 'Zurück zu dem, was noch nicht geklärt ist.']) + ' ' + t;
  const Z = t.match(/„[^“]*“/g)?.findLast(z => z.includes('?')); if (!Z) return B; const L = Z.slice(1, -1).match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g).map(x => x.trim()), i = L.findLastIndex(x => x.endsWith('?')); if (i < 0) return B;
  const k = L[i].length < 26 && i ? L[i - 1] + ' ' + L[i] : L[i]; if (k.length < 20) return B; const du = /\b(du|dich|dir|dein\w*)\b/i.test(t), x = fresh(NOCHMAL.filter(x => !du || !x.includes('Sie schulden'))); return x.replace('*', k[0].toUpperCase() + k.slice(1));
}
