// Comprueba que los personajes se animan de verdad: 8 cuadros seguidos (30 por segundo), alineados entre sí
// (la mejor traslación y giro), deben seguir siendo distintos dentro de la silueta. Una lámina que solo se
// mueve o se inclina da casi cero. Uso: node tools/comprobar-animacion.mjs [id ...]   (mínimo: 12 %)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TIPOS = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.html': 'text/html' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(RAIZ, u);
  if (u === '/_p.html') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<body>'); return; }
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['bolo'];
const b = await pw.chromium.launch(); let mal = 0;
try {
  const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/_p.html`);
  for (const id of ids) {
    const res = await p.evaluate(async (id) => {
      const { personaje } = await import('/src/arte/personajes.js'), { precarga } = await import('/src/arte/imagenes.js');
      await precarga(['pj_' + id, 'pj_mordi']);
      const T = 72, cuadro = (o, t) => { const c = document.createElement('canvas'); c.width = c.height = 3 * T; const g = c.getContext('2d', { willReadFrequently: true }); personaje(g, 1.5 * T, 1.5 * T, 56, t, o); return c; };
      // c girado y corrido respecto al centro
      const mueve = (c, a, dx, dy) => { const d = document.createElement('canvas'); d.width = d.height = c.width; const g = d.getContext('2d', { willReadFrequently: true }); g.translate(c.width / 2 + dx, c.height / 2 + dy); g.rotate(a); g.drawImage(c, -c.width / 2, -c.height / 2); return g.getImageData(0, 0, d.width, d.height).data; };
      const distinto = (a, b) => { let n = 0, dif = 0; for (let i = 0; i < a.length; i += 8) { if (a[i + 3] < 128 && b[i + 3] < 128) continue; n++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 90) dif++; } return dif / (n || 1); };
      const out = {};
      for (const [nombre, ang] of [['derecha', 0], ['abajo', Math.PI / 2], ['arriba', -Math.PI / 2]]) {
        const o = { id, ang, estado: 'muerde', vel: 0.8, sombra: false }, C = [];
        for (let f = 0; f < 8; f++) C.push(cuadro(o, 2 + f / 30));
        let suma = 0, minimo = 1;
        for (let f = 1; f < 8; f++) {
          const a = mueve(C[f - 1], 0, 0, 0);
          let mejor = 1, en = [0, 0, 0];
          for (let r = -0.3; r <= 0.3; r += 0.1) for (let x = -9; x <= 9; x += 3) for (let y = -9; y <= 9; y += 3) { const v = distinto(a, mueve(C[f], r, x, y)); if (v < mejor) { mejor = v; en = [r, x, y]; } }
          for (let r = -1; r <= 1; r++) for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) mejor = Math.min(mejor, distinto(a, mueve(C[f], en[0] + r * 0.04, en[1] + x, en[2] + y)));
          suma += mejor; minimo = Math.min(minimo, mejor);
        }
        out[nombre] = [Math.round((suma / 7) * 100), Math.round(minimo * 100)];
      }
      return out;
    }, id);
    for (const [n, [media, min]] of Object.entries(res)) { const ok = media >= 12; if (!ok) mal++; console.log(`${ok ? 'ok ' : 'MAL'} ${id} ${n}: ${media} % de la silueta cambia entre cuadros (mínimo ${min} %)`); }
  }
} finally { await b.close(); srv.close(); }
process.exit(mal ? 1 : 0);
