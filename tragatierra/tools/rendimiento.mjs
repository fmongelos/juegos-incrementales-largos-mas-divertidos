// Coste por fotograma excavando en frenesí, mundo por mundo, con CPU x4 y siempre la misma partida.
//   node tools/rendimiento.mjs [--mundo huerto] [--cuadros 420] [--fotos carpeta]   (CHROME=/ruta, TT_RAIZ=/otra/copia)
// JS = update + emitir dibujos; raster = rasterizar el lienzo (sin GPU va en la CPU: en un móvil con GPU pesa mucho menos).
import http from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let playwright; try { playwright = require('playwright'); } catch { playwright = require('/opt/node22/lib/node_modules/playwright'); }

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const RAIZ = (process.env.TT_RAIZ || new URL('..', import.meta.url).pathname).replace(/\/?$/, '/');
const CUADROS = +arg('cuadros', 420), FOTOS = arg('fotos'), SOLO = arg('mundo');
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer(async (q, r) => {
  const ruta = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\.\./g, '');
  try { const b = await readFile(RAIZ + (ruta === '/' ? 'index.html' : ruta.slice(1))); r.writeHead(200, { 'content-type': TIPOS[ruta.split('.').pop()] || 'text/html' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise((ok) => srv.listen(0, ok));
const URL_ = `http://localhost:${srv.address().port}/index.html#debug`;
if (FOTOS) await mkdir(FOTOS, { recursive: true });
const nav = await playwright.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

// Antes de que cargue el juego: azar con semilla, reloj y fotogramas gobernados desde aquí, y contadores.
function sondas() {
  let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const real = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
  let reloj = 1000, cola = [];
  performance.now = () => reloj;
  window.requestAnimationFrame = (f) => { cola.push(f); return cola.length; };
  window.cancelAnimationFrame = () => {};
  const lienzos = [], crea = document.createElement.bind(document);
  document.createElement = (t, o) => { const e = crea(t, o); if (t === 'canvas') lienzos.push(new WeakRef(e)); return e; };
  const n = {}, suma = (k, v = 1) => { n[k] = (n[k] || 0) + v; };
  let cuenta = false;
  const P = CanvasRenderingContext2D.prototype;
  const envuelve = (m, f) => { const o = P[m]; P[m] = function (...a) { if (cuenta) { suma('ops'); f?.(this, a); } return o.apply(this, a); }; };
  const area = (g, w, h) => { const m = g.getTransform(); return Math.min(g.canvas.width * g.canvas.height, Math.abs((m.a * m.d - m.b * m.c) * w * h)); };
  const modo = (g) => { if (g.globalCompositeOperation !== 'source-over') suma('mezcla'); if (g.filter !== 'none') suma('filter'); if (g.shadowBlur > 0 && g.shadowColor !== 'rgba(0, 0, 0, 0)') suma('sombra'); };
  envuelve('drawImage', (g, a) => { const c = a[0], w = a.length === 9 ? a[7] : a[3] ?? c.width, h = a.length === 9 ? a[8] : a[4] ?? c.height; suma('drawImage'); suma('mpx', area(g, w, h) / 1e6); modo(g); });
  envuelve('fillRect', (g, a) => { suma('mpx', area(g, a[2], a[3]) / 1e6); modo(g); });
  for (const m of ['fill', 'stroke', 'strokeRect']) envuelve(m, (g) => { suma('trazos'); modo(g); });
  for (const m of ['fillText', 'strokeText']) envuelve(m, () => suma('texto'));
  for (const m of ['createLinearGradient', 'createRadialGradient', 'createPattern']) envuelve(m, () => suma('degradado'));
  envuelve('clip', () => suma('clip')); envuelve('save', () => suma('save')); envuelve('restore');
  envuelve('getImageData', () => suma('lectura'));
  for (const m of ['beginPath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'ellipse', 'rect', 'closePath', 'translate', 'rotate', 'scale', 'setTransform']) envuelve(m);
  const P2 = window.Path2D; window.Path2D = class extends P2 { constructor(...a) { super(...a); if (cuenta) suma('path2d'); } };

  window.__sonda = {
    n, cuenta(v) { cuenta = v; },
    // un fotograma del juego dentro de un fotograma real del navegador
    cuadro(antes) {
      return new Promise((ok) => raf((ts) => {
        antes?.(); reloj += 1000 / 60;
        const l = cola; cola = [];
        const t0 = real(); for (const f of l) f(reloj); const t1 = real();
        document.getElementById('lienzo').getContext('2d').getImageData(0, 0, 1, 1);   // obliga a rasterizar ya
        const t2 = real();
        const c = cuenta; cuenta = false; cuenta = c;
        ok([t1 - t0, t2 - t1, ts]);
      }));
    },
    memoria() { let px = 0, k = 0, mayor = 0; for (const r of lienzos) { const c = r.deref(); if (c) { px += c.width * c.height; k++; mayor = Math.max(mayor, c.width * c.height); } } return { mb: (px * 4) / 1048576, lienzos: k, mayor: (mayor * 4) / 1048576 }; },
  };
}

// Dentro de la página: conduce `num` fotogramas con el dedo zigzagueando.
async function conduce({ desde, num }) {
  const cv = document.getElementById('lienzo'), T = window.__tt, r = [];
  const ev = (tipo, x, y) => cv.dispatchEvent(new PointerEvent(tipo, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
  for (let i = desde; i < desde + num; i++) {
    const u = i / 60, w = innerWidth, h = innerHeight;
    const [js, ras, ts] = await window.__sonda.cuadro(() => {
      const V = T.V; if (!V) return;
      if (V.fase === 'mutacion') { T.mandos.elige(0); return; }
      V.J.furia = 1; V.J.e = 30;
      if (i % 90 === 0) ev('pointerdown', w / 2, h * 0.7);
      ev('pointermove', w / 2 + Math.sin(u * 1.7) * w * 0.38, h * 0.66 + Math.sin(u * 3) * h * 0.06);
    });
    r.push([js, ras, ts]);
  }
  return { r, fase: T.V?.fase, prof: T.V?.J.max | 0 };
}

async function mide(mundo) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await ctx.addInitScript(sondas);
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await p.goto(URL_, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__tt);
  const cdp = await ctx.newCDPSession(p);
  await p.evaluate(async (mundo) => {
    const T = window.__tt, q = T.estado.perfil;
    q.aliados = { miga: { nivel: 10, formas: {} }, pelusa: { nivel: 10, formas: {} } }; q.equipo = ['miga', 'pelusa']; q.arbol = { bocaza: 4, iman: 4, manada: 1, panza: 7, patas: 5 }; q.atajos = { 'huerto-atajo2': true }; q.viajes = 9; q.mundo = mundo; q.ajustes.historia = true;
    T.semilla(7); T.mandos.viajar();
    for (let i = 0; i < 90; i++) await window.__sonda.cuadro();   // telón: dibujos que se preparan a trocitos
  }, mundo);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(conduce, { desde: 0, num: 60 });
  await cdp.send('Performance.enable');
  const metricas = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const a = await metricas();
  const tandas = [], fotos = [];
  let fin;
  for (let k = 0; k < 3; k++) {
    fin = await p.evaluate(conduce, { desde: 60 + (k * CUADROS) / 3, num: CUADROS / 3 }); tandas.push(...fin.r);
    if (FOTOS) { await writeFile(`${FOTOS}/${mundo}-${k}.png`, Buffer.from((await p.evaluate(() => document.getElementById('lienzo').toDataURL())).split(',')[1], 'base64')); await p.screenshot({ path: `${FOTOS}/${mundo}-${k}-pantalla.png` }); fotos.push(k); }
  }
  const b = await metricas();
  await cdp.send('HeapProfiler.collectGarbage');
  const mem = await p.evaluate(() => window.__sonda.memoria());
  // conteo de operaciones, aparte para no ensuciar los tiempos
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.evaluate(() => window.__sonda.cuenta(true));
  await p.evaluate(conduce, { desde: 60 + CUADROS, num: 180 });
  const ops = await p.evaluate(() => { window.__sonda.cuenta(false); return window.__sonda.n; });
  const dpr = await p.evaluate(() => window.__tt.estado.vista.dpr);
  await ctx.close();
  const est = (l) => { const s = l.slice().sort((x, y) => x - y); return [s.reduce((x, y) => x + y, 0) / s.length, s[(s.length * 0.95) | 0], s.at(-1)]; };
  const n = tandas.length;
  return {
    mundo, js: est(tandas.map((t) => t[0])), raster: est(tandas.map((t) => t[1])), total: est(tandas.map((t) => t[0] + t[1])),
    intervalo: est(tandas.slice(1).map((t, i) => t[2] - tandas[i][2]).filter((x, i) => (i + 1) % (CUADROS / 3))),
    layout: ((b.LayoutDuration + b.RecalcStyleDuration - a.LayoutDuration - a.RecalcStyleDuration) * 1000) / n,
    mem, dpr, prof: fin.prof, ops: Object.fromEntries(Object.entries(ops).map(([k, v]) => [k, v / 180])), errores,
  };
}

const { default: datos } = await import(RAIZ + 'src/datos/index.js');
const f = (l) => l.map((x) => x.toFixed(1).padStart(5)).join(' ');
const res = [];
for (const m of datos.MUNDOS.map((m) => m.id).filter((id) => !SOLO || id === SOLO)) res.push(await mide(m));
console.log('ms/fotograma  (media  p95  max), CPU x4, ' + CUADROS + ' fotogramas');
console.log('mundo     |        JS       |      raster     |   JS+raster     |  intervalo real | estilo+layout | lienzos MB (n) | dpr  prof');
for (const r of res) console.log(`${r.mundo.padEnd(9)} | ${f(r.js)} | ${f(r.raster)} | ${f(r.total)} | ${f(r.intervalo)} | ${r.layout.toFixed(2).padStart(13)} | ${r.mem.mb.toFixed(1).padStart(6)} (${r.mem.lienzos}) | ${r.dpr}  ${r.prof}`);
const CLAVES = ['ops', 'drawImage', 'mpx', 'trazos', 'degradado', 'clip', 'save', 'texto', 'path2d', 'sombra', 'filter', 'mezcla', 'lectura'];
console.log('\npor fotograma (media de 180): ' + CLAVES.join(' | '));
for (const r of res) console.log(`${r.mundo.padEnd(9)} ` + CLAVES.map((k) => `${k}=${(r.ops[k] || 0).toFixed(k === 'mpx' ? 2 : 1)}`).join(' '));
const errores = res.flatMap((r) => r.errores);
if (errores.length) console.log('errores:', [...new Set(errores)].slice(0, 8));
await nav.close(); srv.close();
