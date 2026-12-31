// Toda casilla abierta a la vista tiene que verse abierta, en cada fotograma: la criatura baja, va de lado a lado
// (cruzando las tres tiras) y vuelve a subir por su propio túnel, mientras otros (aliados, explosiones) quitan tierra
// alrededor. Cada casilla abierta se compara con el fondo (ni tapada ni de color liso) y se miran el canto y las esquinas.
//   node tools/tunel.mjs [--mundo huerto] [--cpu 4] [--fps 30]   (CHROME=/ruta, TT_RAIZ=/otra/copia). Sale con 1 si hay tapadas.
// Con --cpu 4 el reloj de juego va a 12 fotogramas por segundo (un teléfono ahogado).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let playwright; try { playwright = require('playwright'); } catch { playwright = require('/opt/node22/lib/node_modules/playwright'); }

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const CPU = +arg('cpu', 1), FPS = +arg('fps', CPU > 1 ? 12 : 30);
const MUNDOS = arg('mundo') ? [arg('mundo')] : ['huerto', 'cristal', 'panal'], SEMILLAS = [7, 21, 1234];
const RAIZ = (process.env.TT_RAIZ || new URL('..', import.meta.url).pathname).replace(/\/?$/, '/');
const TIPOS = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer(async (q, r) => {
  const ruta = decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\.\./g, '');
  try { const b = await readFile(RAIZ + (ruta === '/' ? 'index.html' : ruta.slice(1))); r.writeHead(200, { 'content-type': TIPOS[ruta.split('.').pop()] || 'text/html' }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise((ok) => srv.listen(0, ok));
const nav = await playwright.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let mal = 0;
for (const mundo of MUNDOS) for (const semilla of SEMILLAS) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await ctx.addInitScript(([fps, semilla]) => {
    let s = semilla * 977 + 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let reloj = 1000, cola = [];
    const raf = window.requestAnimationFrame.bind(window), pinta = CanvasRenderingContext2D.prototype.drawImage;
    performance.now = () => reloj;
    window.requestAnimationFrame = (f) => cola.push(f);
    window.__trozos = [];
    const esTrozo = (c) => c.width * 4 === c.height * 15;
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
      // el fondo que se hornea en cada trozo, y de qué punto del fondo sale
      if (a.length === 8 && esTrozo(this.canvas) && img.height > this.canvas.height * 2) { window.__fondo = img; this.canvas.__desde = [a[0] - a[4], a[1] - a[5]]; }
      if (a.length === 2 && this.canvas.id === 'lienzo' && img.width && esTrozo(img)) window.__trozos.push([img, a[1]]);
      return pinta.call(this, img, ...a);
    };
    window.__cuadro = () => new Promise((ok) => raf(() => { reloj += 1000 / fps; window.__trozos.length = 0; const l = cola; cola = []; for (const f of l) f(reloj); ok(); }));
  }, [FPS, semilla]);
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/index.html#debug`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__tt);
  if (CPU > 1) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const r = await p.evaluate(async ({ mundo, semilla }) => {
    const T = window.__tt;
    Object.assign(T.estado.perfil, { viajes: 20, mundo });
    T.semilla(semilla); T.mandos.viajar(); for (let i = 0; i < 20; i++) await window.__cuadro();
    const abiertas = new Set(['vacio', 'gas', 'agua', 'burbuja', 'corriente']);
    const lum = (d, i) => d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1;
    let fondo = null, miradas = 0, tapadas = 0, peor = 0, primera = null;
    const camino = [];
    const FORMAS = [[[0, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]]];
    let cuantos = 0, deOtros = 0;
    const M = (await import('/src/arte/mundos.js')).MUNDOS;
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const cantos = (M[mundo] || M.huerto).estratos.flatMap((e) => [hex(e[2]), hex(e[3])]);
    const liso = hex((M[mundo] || M.huerto).hondo[1]);
    const lejos = (d, i, c) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);
    let planas = 0, cuadradas = 0, sinCanto = 0, esquinas = 0, lados = 0;
    const paso = async (fase, i, x, y) => {
      const V = T.V; if (!V) return;
      if (V.fase === 'mutacion') T.mandos.elige(0);
      // otros también quitan tierra (aliados, explosiones, guardianes): grupos sueltos a la vista, lejos de la criatura
      if (++cuantos % 7 === 0) {
        const c0 = 1 + ((cuantos * 5) % 11), r0 = Math.max(3, Math.floor(V.J.y) + (cuantos % 14 < 7 ? 4 : -5));
        for (const [dx, dy] of FORMAS[(cuantos / 7) % FORMAS.length]) if (V.reg.tipos[V.g.ver(c0 + dx, r0 + dy)].id === 'tierra') { if (V.ctx.rompe(c0 + dx, r0 + dy, 'aliado')) deOtros++; }
      }
      V.J.e = V.J.emax; T.mandos.apunta(Math.max(0.5, Math.min(14.5, x)), y); V.mueveDedo();
      await window.__cuadro();
      if (V.fase !== 'juego') return;
      let faltan = 0;
      for (const [c0, dy] of window.__trozos) {
        if (!window.__fondo || !c0.__desde) continue;
        if (!fondo) { const z = document.createElement('canvas'); z.width = window.__fondo.width; z.height = window.__fondo.height; const q = z.getContext('2d', { willReadFrequently: true }); q.drawImage(window.__fondo, 0, 0); fondo = q.getImageData(0, 0, z.width, z.height); }
        const CP = c0.width / 15, r0 = Math.round((dy + Math.round(T.estado.camara * CP)) / CP / 4) * 4, [ox, oy] = c0.__desde;
        let d = null;
        for (let r = Math.max(3, r0); r < r0 + 4; r++) for (let c = 0; c < 15; c++) {
          if (!abiertas.has(V.reg.tipos[V.g.ver(c, r)].id)) continue;
          d ||= c0.getContext('2d').getImageData(0, 0, c0.width, c0.height).data;
          const px = Math.round((c + 0.5) * CP), py = Math.round((r - r0 + 0.5) * CP);
          const hay = lum(d, (py * c0.width + px) * 4), debe = lum(fondo.data, ((py + oy) * fondo.width + px + ox) * 4);
          miradas++;
          if (hay > Math.max(debe, 45) + 40) { faltan++; primera ||= { fase, fotograma: i, c, r, hay: Math.round(hay), debe: Math.round(debe) }; }
          // el interior es el mismo fondo, no un color liso
          const en = (dx, dy) => { const x = Math.round((c + 0.5 + dx) * CP), y = Math.round((r - r0 + 0.5 + dy) * CP); return x < 0 || y < 0 || x >= c0.width || y >= c0.height ? null : [(y * c0.width + x) * 4, ((y + oy) * fondo.width + x + ox) * 4]; };
          const q0 = en(0, 0);
          if (lejos(d, q0[0], liso) < 4 && lejos(d, q0[0], fondo.data.slice(q0[1], q0[1] + 3)) > 12) { planas++; }
          const tierra = (x, y) => y >= 3 && x >= 0 && x < 15 && V.reg.tipos[V.g.ver(x, y)].id === 'tierra';
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) {   // esquina redondeada: en el pico hay tierra o canto
            if (!tierra(c + sx, r) || !tierra(c, r + sy) || !tierra(c + sx, r + sy)) continue;
            const q = en(sx * 0.47, sy * 0.47); if (!q) continue;
            esquinas++; if (lejos(d, q[0], fondo.data.slice(q[1], q[1] + 3)) < 14) cuadradas++;
          }
          for (const [sx, sy] of [[-1, 0], [1, 0], [0, 1]]) {   // entre el hueco y la tierra, el filo del canto
            if (!tierra(c + sx, r + sy)) continue;
            let mejor = 999; for (let u = 0.3; u <= 0.72; u += 0.03) { const q = en(sx * u, sy * u); if (q) for (const k of cantos) mejor = Math.min(mejor, lejos(d, q[0], k)); }
            if (mejor < 999) { lados++; if (mejor > 22) sinCanto++; }
          }
        }
      }
      tapadas += faltan; peor = Math.max(peor, faltan);
    };
    for (let i = 0; i < 90; i++) { await paso('baja', i, 7.5 + Math.sin(i / 14) * 2, T.V.J.y + 4); camino.push([T.V.J.x, T.V.J.y]); }
    for (let i = 0; i < 90; i++) { await paso('lado', i, i % 60 < 30 ? 14 : 1, T.V.J.y + 0.6); camino.push([T.V.J.x, T.V.J.y]); }
    let k = camino.length - 1;
    for (let i = 0; i < 150 && k > 0; i++) {
      while (k > 0 && Math.hypot(camino[k][0] - T.V.J.x, camino[k][1] - T.V.J.y) < 1.4) k--;
      await paso('sube', i, camino[k][0], camino[k][1]);
    }
    return { deOtros, planas, cuadradas, esquinas, sinCanto, lados, miradas, tapadas, peorFotograma: peor, primera, subio: Math.round(camino.at(-1)[1] - T.V.J.y) };
  }, { mundo, semilla });
  const ok = r.miradas > 500 && r.deOtros > 20 && r.tapadas === 0 && r.planas < r.miradas * 0.005 && r.cuadradas < r.esquinas * 0.1 && r.sinCanto < r.lados * (mundo === 'panal' ? 0.04 : 0.02) && !errores.length;
  if (!ok) mal++;
  console.log(ok ? 'bien' : 'MAL ', mundo, semilla, `cpu${CPU}`, JSON.stringify(r), errores.slice(0, 2).join());
  await ctx.close();
}
await nav.close(); srv.close();
process.exit(mal ? 1 : 0);
