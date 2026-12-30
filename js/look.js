// Welche Einrichtung hat welcher Raum? Läuft ohne Grafik. Schlüssel: Bereich, Etage „f0“ oder einzelnes Zimmer „f0r2“.
import { STILE } from './stildaten.js';
export const lkey = m => m.kind === 'room' ? `f${m.floor}` : m.kind === 'kitchen' ? 'kitchen' : m.area;
export const lookOf = (h, m) => { const L = h.look; if (!L || !m.t) return undefined; const v = m.kind === 'room' ? L[`f${m.floor}r${+String(m.no).slice(-1) - 1}`] || L[`f${m.floor}`] : L[lkey(m)]; return v && v.t === m.t ? v : v && v.t !== undefined ? { s: 0 } : v; };
export const stil = (kind, t, s = 0) => (kind === 'spiel' ? STILE.spiel : STILE[t])?.[s] || STILE[1][0];
// Wie gut trifft die Einrichtung den Geschmack eines Gästetyps? -1 bis 1
export const passt = (kind, t, L, seg) => { const x = stil(kind, t, L?.t === t ? L.s : 0); return x.mag.includes(seg) ? 1 : x.k ? -.25 : 0; };
