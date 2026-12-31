// Prueba en móvil simulado: partidas reales con dedo, capturas, guardado y medida de fotograma con CPU x4.
//   node tools/movil.mjs [carpetaCapturas] [440|390|320|cpu]   (CHROME=/ruta opcional)
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let playwright; try { playwright = require('playwright'); } catch { playwright = require('/opt/node22/lib/node_modules/playwright'); }

const RAIZ = new URL('..', import.meta.url).pathname, SAL = process.argv[2] || '/tmp/tt-capturas';
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer(async (q, r) => {
  const ruta = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\.\./g, '');
  try { const b = await readFile(RAIZ + (ruta === '/' ? 'index.html' : ruta.slice(1))); r.writeHead(200, { 'content-type': TIPOS[ruta.split('.').pop()] || 'text/html' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise((ok) => srv.listen(0, ok));
const URL_ = `http://localhost:${srv.address().port}/index.html#debug`;
await mkdir(SAL, { recursive: true });
const nav = await playwright.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const errores = [];

async function movil(w, h) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', (r) => { if (r.status() === 404) errores.push('404 ' + r.url()); });
  await p.goto(URL_); await p.waitForFunction(() => window.__tt);
  const cdp = await ctx.newCDPSession(p);
  return { p, ctx, cdp };
}
const toca = (cdp, tipo, x, y) => cdp.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
// dedo real zigzagueando por debajo de la criatura
async function arrastra(cdp, p, w, h, seg, hasta) {
  await toca(cdp, 'touchStart', w / 2, h * 0.7);
  const ini = Date.now();
  while (Date.now() - ini < seg * 1000) {
    const u = (Date.now() - ini) / 1000;
    await toca(cdp, 'touchMove', w / 2 + Math.sin(u * 1.7) * w * 0.38, h * 0.66 + Math.sin(u * 3) * h * 0.06);
    await p.waitForTimeout(60);
    const fase = await p.evaluate(() => window.__tt.estado.viaje?.fase);
    if (fase === 'mutacion') { if (hasta === 'mutacion') break; await p.waitForTimeout(500); await p.locator('.carta').first().tap(); await toca(cdp, 'touchStart', w / 2, h * 0.7); }
    if (fase === 'fin') break;
  }
  await toca(cdp, 'touchEnd');
}
const foto = (p, n) => p.screenshot({ path: `${SAL}/${n}.png` });
const estado = (p) => p.evaluate(() => { const e = window.__tt.estado; return { pantalla: e.pantalla, viajes: e.perfil.viajes, gemas: e.perfil.gemas, fase: e.viaje?.fase, prof: e.viaje?.prof | 0, gan: e.viaje?.gan | 0 }; });

const QUE = process.argv[3] || 'todo';
for (const [w, h] of [[440, 868], [390, 844], [320, 568]].filter(([w]) => QUE === 'todo' || QUE === String(w))) {
  const t = `${w}x${h}`, { p, ctx, cdp } = await movil(w, h);
  await p.waitForTimeout(400); await foto(p, `${t}-01-inicio`);
  console.log(t, 'arranque', await estado(p));
  await arrastra(cdp, p, w, h, 8); await foto(p, `${t}-02-jugando`);
  await arrastra(cdp, p, w, h, 30, 'mutacion');
  if ((await estado(p)).fase === 'mutacion') { await foto(p, `${t}-03-mutacion`); await p.waitForTimeout(500); await p.locator('.carta').first().tap(); }
  // interrupción: se oculta la pestaña y se mata
  await arrastra(cdp, p, w, h, 4);
  const antes = await estado(p);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.close();
  const q = await ctx.newPage(); q.on('pageerror', (e) => errores.push(e.message));
  await q.goto(URL_); await q.waitForFunction(() => window.__tt);
  const luego = await estado(q);
  console.log(t, 'interrumpido con', antes.gan, 'gemas en el viaje -> tras matar y abrir', luego);
  await foto(q, `${t}-04-mejoras-al-volver`);
  await q.evaluate(() => { const T = window.__tt; T.dar('gemas', 2000); T.abrir('mejoras'); }); await foto(q, `${t}-05-mejoras`);
  await q.waitForTimeout(450); await q.locator('.p-carta.p-comprable').first().tap();
  const g1 = (await estado(q)).gemas, cartas = () => q.evaluate(() => JSON.stringify(window.__tt.estado.perfil.cartas));
  const c1 = await cartas();
  await q.reload(); await q.waitForFunction(() => window.__tt);
  console.log(t, 'recarga tras comprar conserva', g1, '->', (await estado(q)).gemas, c1, '->', await cartas());
  if (c1 === '{}' || c1 !== await cartas()) errores.push('la compra no se guarda');
  for (const n of ['equipo', 'mapa', 'ajustes']) { await q.evaluate((x) => window.__tt.abrir(x), n); await foto(q, `${t}-06-${n}`); }
  // segundo viaje entero, acelerado
  await q.evaluate(() => { const T = window.__tt; T.semilla(3); T.mandos.viajar(); T.mandos.apunta(7, 8); });
  for (let i = 0; i < 80; i++) {
    const f = await q.evaluate((k) => { const T = window.__tt, V = T.V; if (!V) return 'fin'; if (V.fase === 'mutacion') T.mandos.elige(0); V.apunta(7.5 + Math.sin(k) * 5.5, V.J.y + 4); V.mueveDedo(); T.avanzar(1); return V.fase; }, i);
    if (i === 14) await foto(q, `${t}-07-hondo`);
    if (f === 'fin') break;
  }
  await q.waitForTimeout(900); await foto(q, `${t}-08-resultado`);
  console.log(t, 'resultado', await estado(q));
  await ctx.close();
}

// fotograma con CPU x4 en el peor momento (frenesí, aliados, imán, zona honda)
if (QUE === 'todo' || QUE === 'cpu') {
  const { p, cdp, ctx } = await movil(390, 844);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => { const T = window.__tt, q = T.estado.perfil; q.aliados = { miga: { nivel: 10, formas: {} }, pelusa: { nivel: 10, formas: {} } }; q.equipo = ['miga', 'pelusa']; q.cartas = { boca: 8, iman: 8, energia: 10, rapidez: 8, miga: 10 }; q.atajos = { 'huerto-atajo2': true }; q.viajes = 9; T.semilla(7); T.mandos.viajar(); });
  await p.evaluate(() => {
    window.__m = []; let a = 0;
    const f = (ms) => { if (a) window.__m.push(ms - a); a = ms; const V = window.__tt.V; if (V) { if (V.fase === 'mutacion') window.__tt.mandos.elige(0); V.J.furia = 1; V.J.e = 30; } requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
  await arrastra(cdp, p, 390, 844, 3);
  await p.evaluate(() => { window.__m.length = 0; });
  await arrastra(cdp, p, 390, 844, 15);
  await foto(p, '390x844-09-frenesi');
  const m = await p.evaluate(() => { const l = window.__m.slice().sort((x, y) => x - y), V = window.__tt.V; return { media: l.reduce((s, x) => s + x, 0) / l.length, p95: l[(l.length * 0.95) | 0], max: l.at(-1), n: l.length, dpr: window.__tt.estado.vista.dpr, prof: V?.J.max | 0 }; });
  console.log('CPU x4:', JSON.stringify(m));
  // coste propio (sin esperar al monitor) de un paso + dibujo
  await ctx.close();
}
console.log('errores:', errores.length ? [...new Set(errores)].slice(0, 12) : 'ninguno');
await nav.close(); srv.close();
