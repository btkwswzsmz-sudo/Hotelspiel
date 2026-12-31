// Eigene Sprachausgabe im Gerät: rechnet in einem Worker aus Text gesprochene Sprache (Modell Supertonic 3, zehn künstliche Stimmen).
import * as ort from '../vendor/ort/ort.js';
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { mjs: new URL('../vendor/ort/ort-motor.js', import.meta.url).href }; ort.env.logLevel = 'error';
const W = new URL('../assets/stimme/', import.meta.url), CACHE = 'stimmen-modell'; let S = null, Z, ST, stop = 0;
const b64 = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const q = atob(s), b = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) b[i] = q.charCodeAt(i); return b; };
const teil = async pfad => { // aus dem Speicher des Browsers, sonst laden und dort ablegen
  let C = null; try { C = await caches.open(CACHE); const h = await C.match(pfad); if (h) return new Uint8Array(await h.arrayBuffer()); } catch {}
  const r = await fetch(pfad); if (!r.ok) throw new Error('Datei fehlt, ' + r.status); let b = b64(await r.json()); if (b[0] === 0x1f && b[1] === 0x8b) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); try { await C?.put(pfad, new Response(b.slice())); } catch {} return b;
};
async function laden() {
  const pl = new URL('plan.json', W).href; let P; try { const r = await fetch(pl); P = await r.json(); try { await (await caches.open(CACHE)).put(pl, new Response(JSON.stringify(P))); } catch {} } catch (x) { P = await (await (await caches.open(CACHE)).match(pl)).json(); }
  const D = {}, Q = P.d.slice(); let da = 0, b = new Uint8Array(Q[0][1]), o = 0;
  for (const t of P.t) {
    const q = await teil(new URL(t, W).href + '?' + P.v); let i = 0; da += q.length; postMessage({ k: 'lade', p: Math.min(.98, da / P.summe) });
    while (i < q.length && Q.length) { const m = Math.min(q.length - i, b.length - o); b.set(q.subarray(i, i + m), o); i += m; o += m; if (o < b.length) break; const n = Q.shift()[0]; if (n === 'motor') ort.env.wasm.wasmBinary = b.buffer; else if (n === 'zeichen' || n === 'stile') D[n] = b; else D[n] = await ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false }); b = Q.length ? new Uint8Array(Q[0][1]) : null; o = 0; }
  }
  if (Q.length) throw new Error('unvollständig');
  Z = new Int32Array(D.zeichen.buffer); const f = new Float32Array(D.stile.buffer, 48); ST = i => ({ ttl: new ort.Tensor('float32', f.slice(i * 12800, (i + 1) * 12800), [1, 50, 256]), dp: new ort.Tensor('float32', f.slice(128000 + i * 128, 128000 + (i + 1) * 128), [1, 8, 16]) }); S = D;
}
const putz = t => { t = t.normalize('NFKD').replace(/[–—‑]/g, '-').replace(/[„“”«»]/g, '"').replace(/[‚‘’´`]/g, "'").replace(/…/g, '...').replace(/[^\u0020-\u024f\u0300-\u036f€<>/]/g, ' ').replace(/\s+/g, ' ').trim(); return /[.!?;:,'")\]}]$/.test(t) ? t : t + '.'; };
async function sag({ t, sid, tempo, runden = 6 }, me) {
  const x = Array.from('<de>' + putz(t) + '</de>', c => Z[c.codePointAt(0)] ?? -1).filter(i => i >= 0), n = x.length, ids = new ort.Tensor('int64', BigInt64Array.from(x, BigInt), [1, n]), tm = new ort.Tensor('float32', new Float32Array(n).fill(1), [1, 1, n]), s = ST(sid);
  const d = Object.values(await S.dauer.run({ text_ids: ids, style_dp: s.dp, text_mask: tm }))[0].data[0] / tempo, emb = Object.values(await S.text.run({ text_ids: ids, style_ttl: s.ttl, text_mask: tm }))[0];
  const L = Math.ceil(d * 44100 / 3072), lm = new ort.Tensor('float32', new Float32Array(L).fill(1), [1, 1, L]); let a = new Float32Array(144 * L); for (let i = 0; i < a.length; i++) a[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283185 * Math.random());
  let l = new ort.Tensor('float32', a, [1, 144, L]); const T = new ort.Tensor('float32', new Float32Array([runden]), [1]);
  for (let i = 0; i < runden; i++) { await new Promise(r => setTimeout(r)); if (me !== stop) return null; l = Object.values(await S.klang.run({ noisy_latent: l, text_emb: emb, style_ttl: s.ttl, text_mask: tm, latent_mask: lm, total_step: T, current_step: new ort.Tensor('float32', new Float32Array([i]), [1]) }))[0]; }
  await new Promise(r => setTimeout(r)); if (me !== stop) return null; const w = Object.values(await S.welle.run({ latent: l }))[0].data; return w.slice(0, Math.min(w.length, Math.floor(d * 44100)));
}
let kette = Promise.resolve();
onmessage = e => { const m = e.data; if (m.k === 'halt') { stop++; return; } if (m.k === 'laden') { kette = laden().then(() => postMessage({ k: 'bereit' }), x => postMessage({ k: 'fehler', t: String(x?.message || x) })); return; }
  const me = stop; kette = kette.then(async () => { if (me !== stop) return; const t0 = performance.now(); try { const w = await sag(m, me); if (w) postMessage({ k: 'ton', id: m.id, w, ms: performance.now() - t0 }, [w.buffer]); } catch (x) { postMessage({ k: 'fehler', id: m.id, t: String(x?.message || x) }); } }); };
