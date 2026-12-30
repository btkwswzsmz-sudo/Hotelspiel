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
