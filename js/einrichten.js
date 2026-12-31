// Oberfläche: Rundgang, Stil wählen mit Vorschau im Raum, Einzelheiten, Preise
import * as M from './sim.js';
import { AREAS, ROOMS, TIERS, SEGMENTS } from './data.js';
import { STILE, WAND, BODEN, STOFF, LICHT } from './stildaten.js';
import { stil } from './stildaten.js';
let X; export const init = x => { X = x; };
const kindOf = m => m.kind, base = m => m.kind === 'spiel' ? 'lounge' : m.kind === 'club' ? (m.w > 8 ? 'bar' : 'lounge') : m.kind;
const ort = m => m.kind === 'room' ? `Zimmer ${m.no}` : m.kind === 'kitchen' ? 'Küche' : AREAS[m.area].name;
export const tour = () => X.hv.mods.filter(m => m.area !== 'terrasse').sort((a, b) => a.y - b.y || a.x - b.x);
export function zeige(m) { const { sel, hv } = X; if (sel.v) hv.refresh(true); hv.look(m, 1, 1); Object.assign(sel, { area: m.area, floor: m.floor, m, v: null, tt: 0 }); }
function gehe(d) { const L = tour(), m0 = X.sel.m, i = L.findIndex(m => m.x === m0?.x && m.y === m0?.y); zeige(L[(i + d + L.length) % L.length]); X.open('bau'); }
export const mod = () => { const { hv, sel } = X; const L = tour(), m = sel.m && L.find(m => m.x === sel.m.x && m.y === sel.m.y); if (m && m.area === sel.area && (m.floor === sel.floor)) return m; return L.find(m => m.area === sel.area && (sel.floor === undefined || m.floor === sel.floor) && m.kind !== 'kitchen') || L.find(m => m.area === sel.area); };
export const leiste = m => { const { act, E } = X; return `<div class="gang"><button aria-label="Vorheriger Raum" ${act(() => gehe(-1))}>‹</button><b>${E(ort(m))}<small>${m.kind === 'room' ? `Etage ${m.floor + 1}` : m.y < -4 ? 'Zweites Untergeschoss' : m.y < 0 ? 'Untergeschoss' : m.y ? 'Oberste Etage' : 'Erdgeschoss'}</small></b><button aria-label="Nächster Raum" ${act(() => gehe(1))}>›</button></div>`; };
const keyOf = (m, one) => m.kind === 'room' ? `f${m.floor}${one ? 'r' + (+String(m.no).slice(-1) - 1) : ''}` : m.kind === 'kitchen' ? 'kitchen' : m.area;
const farbe = v => v.length === 3 ? `linear-gradient(135deg,${v[1]} 50%,${v[2]} 50%)` : typeof v[1] === 'string' ? v[1] : `url(assets/tex/${v[1][0]}.webp)`;
const swatch = v => v.length === 3 || typeof v[1] === 'string' ? `background:${farbe(v)}` : v[1][1] === '#ffffff' ? `background-image:${farbe(v)};background-size:90px` : `background:${v[1][1]}`;

export function auswahl(m) {
  const { S, H, hv, sel, act, E, eur, draw } = X, room = m.kind === 'room', cur = m.t; let t = sel.tt || cur; const kind = kindOf(m);
  if (!t) t = 1; const neu = t !== cur, one = room && sel.one && !neu, key = keyOf(m, one), T = STILE[m.kind] || STILE[t];
  const alt = neu ? { t, s: 0 } : (one ? H.look?.[key]?.t === t && H.look[key] : 0) || M.looksOf(H, keyOf(m), t), v = sel.v || { ...alt, t }, st = T[v.s || 0], more = JSON.stringify({ ...v, t: 0 }) !== JSON.stringify({ ...alt, t: 0 });
  const bau = neu ? (room ? M.floorCost(H, m.floor, t) : M.areaCost(H, m.area, t)) : 0, lc = more ? M.lookCost(H, key, t, v, alt, one) : 0, cost = bau + lc, no = neu ? (room ? M.canFloor(S, H, m.floor, t) : M.canArea(S, H, m.area, t)) : '';
  const probe = n => { sel.v = n; hv.probe(m, base(m) + t, t, n); draw(); }, zurueck = () => { sel.v = null; sel.tt = 0; hv.refresh(true).then(() => { const q = mod(); if (q) hv.look(q, 1, 1); }); draw(); };
  const kauf = async () => { if (S.cash < cost) return X.toast('Zu wenig Geld.'); if (neu && !(room ? M.buyFloor(S, H, m.floor, t) : M.buyArea(S, H, m.area, t))) return X.toast((no || 'Das geht gerade nicht') + '.'); if (more) M.setLook(S, H, key, { ...v, t }, lc); sel.v = null; sel.tt = 0; await X.rebuilt(); X.toast(`${st.n} ist eingerichtet.`); if (X.tab === 'bau') draw(); X.save(); };
  const reihe = (n, k, L) => `<h3>${n}</h3><div class="sw"><button class="orig" aria-pressed="${v[k] === undefined}" ${act(() => { const n = { ...v }; delete n[k]; probe(n); })}>Wie im Stil</button>${L.map((x, i) => `<button aria-label="${x[0]}" title="${x[0]}" aria-pressed="${v[k] === i}" style="${swatch(x)}" ${act(() => probe({ ...v, [k]: i }))}></button>`).join('')}</div>`;
  const tiers = `<div class="tiers">${[1, 2, 3, 4].map(q => { const n = room ? M.canFloor(S, H, m.floor, q) : M.canArea(S, H, m.area, q); return `<button aria-pressed="${q === t}" class="${n && q !== cur ? 'no' : ''}" ${act(() => { sel.tt = q; sel.one = 0; if (q === cur) zurueck(); else probe({ t: q, s: 0 }); })}>${room ? ROOMS.names[q] : TIERS[q]}<span>${q === cur ? 'aktuell' : !room && q < cur ? '' : /Level/.test(n) ? n : X.keur(room ? M.floorCost(H, m.floor, q) : M.areaCost(H, m.area, q)) + ' €'}</span></button>`; }).join('')}</div>`;
  const lieb = st.mag.map(s => SEGMENTS[s].name).join(', ');
  return `${m.kind === 'kitchen' ? '' : tiers}${room && !neu && cur ? `<div class="seg wide" style="margin-top:10px"><button aria-pressed="${!sel.one}" ${act(() => { sel.one = 0; zurueck(); })}>Ganze Etage</button><button aria-pressed="${!!sel.one}" ${act(() => { sel.one = 1; zurueck(); })}>Nur Zimmer ${m.no}</button></div>` : ''}
    <h3>Zehn Einrichtungen, ${room ? ROOMS.names[t] : TIERS[t]}</h3><div class="stile">${T.map((x, i) => { const L = { t, s: i }; return `<button aria-pressed="${(v.s || 0) === i}" ${act(() => probe(L))}><img alt="" data-th="${base(m) + t}|${kind}|${t}|${i}"><b>${E(x.n)}</b></button>`; }).join('')}</div>
    <p><b>${E(st.n)}</b>: ${E(st.d)}.</p><p class="mut">${E(room ? ROOMS.packs[t] : m.kind === 'kitchen' ? 'Küche zum Restaurant' : AREAS[m.area].packs[t])}. Gefällt besonders: ${lieb}.</p>
    ${neu || more ? `<div class="row kauf"><button class="btn go" ${no || S.cash < cost ? 'disabled' : ''} ${act(kauf)}>${no ? E(no) : S.cash < cost ? `Zu wenig Geld (${eur(cost)})` : `So einrichten: ${eur(cost)}`}</button><button class="btn alt" style="flex:none" ${act(zurueck)}>Verwerfen</button></div>` : ''}
    <details ${sel.det ? 'open' : ''}><summary ${act(() => { sel.det = !sel.det; })}>Einzelheiten selbst mischen</summary>${m.kind === 'garage' || m.kind === 'pool' ? '' : reihe('Boden', 'b', BODEN)}${reihe('Wände', 'w', WAND)}${reihe(m.kind === 'garage' ? 'Farbe der Fahrzeuge' : 'Stoffe und Möbel', 'f', STOFF)}${reihe('Licht', 'l', LICHT)}${m.kind === 'garage' ? '' : `<h3>Dekoration</h3><div class="seg wide"><button aria-pressed="${v.d !== 0}" ${act(() => { const n = { ...v }; delete n.d; probe(n); })}>Mit Deko</button><button aria-pressed="${v.d === 0}" ${act(() => probe({ ...v, d: 0 }))}>Aufgeräumt</button></div>`}</details>`;
}
let lauf = 0;
export async function bilder() { const me = ++lauf; for (const e of document.querySelectorAll('#sheet img[data-th]')) { const [k, kind, t, s] = e.dataset.th.split('|'); if (me !== lauf || !e.isConnected) return; try { e.src = await X.hv.bild(k, kind, +t, { t: +t, s: +s }); } catch (x) { console.warn(x); } await new Promise(r => setTimeout(r, 8)); } }

// ---------- Preise ----------
export function preise() {
  const { S, H, act, eur } = X, r = M.rooms(H), $ = s => document.querySelector(s), P = (t) => M.roomPrice(H, t), neu = () => { for (let t = 1; t < 5; t++) { const e = $('#pt' + t); if (e) e.textContent = eur(P(t)); } };
  if (!M.roomCount(H)) return '<h3>Übernachtungspreise</h3><p class="mut">Noch keine Zimmer</p>';
  return `<h3>Übernachtungspreise</h3>${r.map((k, t) => { if (!k) return ''; const b = M.basePrice(H, t) * H.price, v = H.pt[t]; return `<div class="pr"><b>${ROOMS.names[t]}</b><span class="mut">üblich ${eur(M.basePrice(H, t))}</span><b id="pt${t}">${eur(P(t))}</b><input type="range" aria-label="Preis ${ROOMS.names[t]}" min="50" max="200" value="${Math.round(v * 100)}" ${act(x => { H.pt[t] = x / 100; neu(); })}></div>`; }).join('')}
    <div class="pr"><b>Alle Zimmer</b><span class="mut">${H.manager ? 'der Manager passt es täglich an' : 'Preisniveau'}</span><b id="pf">${Math.round(H.price * 100)} %</b><input type="range" aria-label="Preisniveau" min="60" max="170" value="${Math.round(H.price * 100)}" ${act(x => { H.price = x / 100; $('#pf').textContent = x + ' %'; neu(); })}></div>
    <div class="pr"><b>Wochenende</b><span class="mut">Freitag und Samstag</span><b id="pw">+${Math.round((H.we || 0) * 100)} %</b><input type="range" aria-label="Wochenendaufschlag" min="0" max="80" step="5" value="${Math.round((H.we || 0) * 100)}" ${act(x => { H.we = x / 100; $('#pw').textContent = `+${x} %`; neu(); })}></div><p class="mut">Den Preis einer einzelnen Etage stellst du beim Ausbau dieser Etage ein. Gäste vergleichen: Was ihnen gefällt, darf mehr kosten.</p>`;
}
export function etagenpreis(m) { const { H, act, eur } = X, t = m.t, i = m.floor; if (!t) return ''; return `<h3>Preis dieser Etage</h3><div class="pr"><b>${ROOMS.names[t]}</b><span class="mut">${M.perFloor(H, t)} Zimmer, ${H.guests.filter(g => g.fl === i).length} belegt</span><b id="pe">${eur(M.roomPrice(H, t, i))}</b><input type="range" aria-label="Preis dieser Etage" min="60" max="180" value="${Math.round((H.pf[i] ?? 1) * 100)}" ${act(x => { H.pf[i] = x / 100; document.querySelector('#pe').textContent = eur(M.roomPrice(H, t, i)); })}></div>`; }
