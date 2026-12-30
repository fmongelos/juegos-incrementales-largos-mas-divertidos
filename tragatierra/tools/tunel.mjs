// A 12 fotogramas por segundo (y a ráfagas de un segundo entre dos), lo mordido tiene que verse en el mismo fotograma: compara la rejilla con los
// píxeles de los trozos de terreno que se acaban de pintar en pantalla (sin criatura delante).
//   node tools/tunel.mjs      (CHROME=/ruta, TT_RAIZ=/otra/copia). Sale con 1 si falta túnel.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let playwright; try { playwright = require('playwright'); } catch { playwright = require('/opt/node22/lib/node_modules/playwright'); }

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
for (const [w, h] of [[390, 844], [320, 568]]) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  await ctx.addInitScript(() => {
    let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let reloj = 1000, cola = [];
    const raf = window.requestAnimationFrame.bind(window), pinta = CanvasRenderingContext2D.prototype.drawImage;
    performance.now = () => reloj;
    window.requestAnimationFrame = (f) => cola.push(f);
    window.__trozos = [];
    // los blits de trozos: lienzo apaisado de 15 x 4 casillas puesto sin escalar en el lienzo principal
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
      if (a.length === 2 && this.canvas.id === 'lienzo' && img.width * 4 === img.height * 15) window.__trozos.push([img, a[1]]);
      return pinta.call(this, img, ...a);
    };
    window.__cuadro = () => new Promise((ok) => raf(() => { reloj += 1000 / 12; window.__trozos.length = 0; const l = cola; cola = []; for (const f of l) f(reloj); ok(); }));
  });
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/index.html#debug`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__tt);
  const r = await p.evaluate(async () => {
    const T = window.__tt, cv = document.getElementById('lienzo');
    T.semilla(7); if (!T.V) T.mandos.viajar(); for (let i = 0; i < 40; i++) await window.__cuadro();
    const ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
    const abiertas = new Set(['vacio', 'gas', 'agua', 'burbuja', 'corriente']);
    ev('pointerdown', innerWidth / 2, innerHeight * 0.7);
    let miradas = 0, tapadas = 0, peor = 0, primera = null;
    // 180 fotogramas jugando y 20 ráfagas de un segundo de juego entre fotograma y fotograma (máquina ahogada)
    for (let i = 0; i < 200; i++) {
      const V = T.V; if (V.fase === 'mutacion') T.mandos.elige(0);
      V.J.e = V.J.emax;
      ev('pointermove', innerWidth / 2 + Math.sin(i / 8) * innerWidth * 0.38, innerHeight * 0.72);
      if (i >= 180) { T.mandos.apunta(7.5 + Math.sin(i * 1.7) * 6, V.J.y + 4); V.mueveDedo(); T.avanzar(1); }
      await window.__cuadro();
      if (V.fase !== 'juego' || !window.__trozos.length) continue;
      let faltan = 0;
      for (const [c0, dy] of window.__trozos) {
        const CP = c0.width / 15, g = c0.getContext('2d'), r0 = Math.round((dy + Math.round(T.estado.camara * CP)) / CP / 4) * 4;
        for (let r = Math.max(3, r0); r < r0 + 4; r++) for (let c = 0; c < 15; c++) {
          if (Math.abs(c + 0.5 - V.J.x) > 4 || Math.abs(r + 0.5 - V.J.y) > 5 || !abiertas.has(V.reg.tipos[V.g.ver(c, r)].id)) continue;
          const d = g.getImageData(Math.round((c + 0.5) * CP), Math.round((r - r0 + 0.5) * CP), 1, 1).data;
          miradas++;
          if (d[0] - d[2] > 60 && d[0] * 0.3 + d[1] * 0.6 + d[2] * 0.1 > 115) {   // tierra a la luz (el fondo de cueva es oscuro o grisáceo): sin túnel
            faltan++; primera ||= { fotograma: i, c, r, rgb: [...d.slice(0, 3)] }; }
        }
      }
      tapadas += faltan; peor = Math.max(peor, faltan);
    }
    return { miradas, sinTunel: tapadas, peorFotograma: peor, primera };
  });
  const ok = r.miradas > 200 && r.sinTunel === 0 && !errores.length;
  if (!ok) mal++;
  console.log(ok ? 'bien' : 'MAL ', `${w}x${h}`, JSON.stringify(r), errores.slice(0, 3).join());
  await ctx.close();
}
await nav.close(); srv.close();
process.exit(mal ? 1 : 0);
