// Toda casilla abierta a la vista tiene que verse abierta, en cada fotograma: la criatura baja, va de lado a lado
// (cruzando las tres tiras) y vuelve a subir por su propio túnel; cada casilla abierta se compara con el fondo.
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
    const paso = async (fase, i, x, y) => {
      const V = T.V; if (!V) return;
      if (V.fase === 'mutacion') T.mandos.elige(0);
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
    return { miradas, tapadas, peorFotograma: peor, primera, subio: Math.round(camino.at(-1)[1] - T.V.J.y) };
  }, { mundo, semilla });
  const ok = r.miradas > 500 && r.tapadas === 0 && !errores.length;
  if (!ok) mal++;
  console.log(ok ? 'bien' : 'MAL ', mundo, semilla, `cpu${CPU}`, JSON.stringify(r), errores.slice(0, 2).join());
  await ctx.close();
}
await nav.close(); srv.close();
process.exit(mal ? 1 : 0);
