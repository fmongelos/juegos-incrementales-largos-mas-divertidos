// Terreno del arte (bordes blandos) cacheado en trozos. Al morder solo se repinta el rectángulo tocado.
// Las cosas (gemas, rocas, cofres...) no van en el trozo: se estampan encima cada fotograma.
import { pintaTerreno, MUNDOS } from '../arte/mundos.js';
import { lienzo } from '../arte/materiales.js';
import { COLS } from '../motor/mundo.js';

const CH = 4, N = 13, TIRAS = 3, ANCHO = COLS / TIRAS;   // un trozo se pinta en tres tiras, una por fotograma
const FLUIDOS = new Set(['vacio', 'gas', 'agua', 'burbuja', 'corriente']);
// lo mordido se ve al momento con un sello barato; el dibujo fino del rectángulo llega después, una sola vez
const REPOSO = 450;

export function creaTerreno(fija, adorna) {
  let V = null, fondo = null, cielo = null, ox = 0, alto = 1, CP = 0, C = 24, dpr = 1, lleno = [], tDura = -1;
  const limpia = (s) => { s.x0 = 99; s.x1 = -1; s.y0 = 1e9; s.y1 = -1; };
  const trozos = Array.from({ length: N }, () => ({ n: -1, hechas: 0, c: null, g: null, sucio: Array.from({ length: TIRAS }, () => ({ x0: 99, x1: -1, y0: 1e9, y1: -1 })) }));
  const sucias = [], sellos = Array.from({ length: N }, () => []), barras = [];
  let patron = null;
  let reloj = 0, turno = 0, adelanto = false;
  const solido = (c, r) => r >= 2 && !!lleno[V.g.ver(c, r)];
  const dura = (c, r) => r >= 2 && V.g.ver(c, r) === tDura;
  const estrato = (r) => V.g.estratoDe(r);
  const op = { C: 24, cols: COLS, filas: CH, x0: 0, y0: 0, solido, dura, estrato };

  function pinta(t, x0, y0, w, h) {
    const q = t.g;
    q.setTransform(dpr, 0, 0, dpr, 0, 0);
    q.translate(x0 * C, (y0 - t.n * CH) * C);
    // el fondo va dentro del trozo (opaco): un solo blit por zona de pantalla
    q.save(); q.setTransform(1, 0, 0, 1, 0, 0);
    const X = x0 * CP, Y = (y0 - t.n * CH) * CP, W = w * CP, A = h * CP, sy = (t.n * CH * CP) % alto + Y;
    q.drawImage(fondo, ox + X, sy, W, A, X, Y, W, A);
    if (cielo && y0 < 2) { const k = 2 * CP - cielo.height; q.drawImage(cielo, ox + X, -k, W, 2 * CP, X, 0, W, 2 * CP); }
    q.restore();
    op.fila = t.n * CH + 2;   // tono y hierba no cambian al repintar solo un rectángulo
    op.C = C; op.x0 = x0; op.y0 = y0; op.cols = w; op.filas = h;
    pintaTerreno(q, V.mundo.id, op);
    adorna(q, x0, y0, w, h);
    // las cosas quietas (gemas, rocas, raíces) también van horneadas
    q.save(); q.beginPath(); q.rect(0, 0, w * C, h * C); q.clip();
    for (let r = Math.max(2, y0 - 1); r <= y0 + h; r++) for (let c = Math.max(0, x0 - 1); c <= Math.min(COLS - 1, x0 + w); c++) fija(q, c, r, (c - x0 + 0.5) * C, (r - y0 + 0.5) * C);
    q.restore();
  }
  // Sello de túnel: el mismo hueco (fondo y canto) para quien sea que haya quitado la tierra, en el mismo fotograma.
  // Tres rellenos de la unión de lo abierto alrededor, recortados a las casillas vecinas de lo quitado: canto claro,
  // filo y fondo. Solo discos y barras, sin trazos ni recortes curvos. El dibujo fino llega después.
  function sella(t, celdas) {
    const q = t.g, y0 = t.n * CH, sy = (y0 * CP) % alto;
    const M = MUNDOS[V.mundo.id] || MUNDOS[V.mundo.base] || MUNDOS.huerto, col = M.estratos[estrato(celdas[1])];
    const abierta = (c, r) => c >= 0 && c < COLS && r >= 2 && !lleno[V.g.ver(c, r)];
    // coordenadas en píxeles corridas (ox, sy): así el patrón cae justo donde cae el fondo horneado
    q.setTransform(1, 0, 0, 1, -ox, -sy);
    const X = (c) => ox + c * CP, Y = (r) => sy + (r - y0) * CP;
    let c0 = 99, c1 = -1, r0 = 1e9, r1 = -1;
    for (let k = 0; k < celdas.length; k += 2) { c0 = Math.min(c0, celdas[k]); c1 = Math.max(c1, celdas[k]); r0 = Math.min(r0, celdas[k + 1]); r1 = Math.max(r1, celdas[k + 1]); }
    // un solo recorte recto y una sola pasada, muerda una casilla o veinte; solo las filas de este trozo
    r0 = Math.max(r0, y0); r1 = Math.min(r1, y0 + CH - 1);
    q.save(); q.beginPath(); q.rect(X(c0 - 1), Y(r0 - 1), CP * (c1 - c0 + 3), CP * (r1 - r0 + 3)); q.clip();
    // la forma: una barra redondeada por cada tramo seguido (en filas y en columnas) y los cuadrados de 2x2
    barras.length = 0;
    const x0 = Math.max(0, c0 - 2), x1 = Math.min(COLS - 1, c1 + 2), y1 = r1 + 2;
    for (let y = r0 - 2; y <= y1; y++) for (let x = x0, ini = -1; x <= x1 + 1; x++) {
      if (x <= x1 && abierta(x, y)) { if (ini < 0) ini = x; if (x < x1 && abierta(x, y + 1) && abierta(x + 1, y) && abierta(x + 1, y + 1)) barras.push(x, y, -1, -1); }
      else if (ini >= 0) { barras.push(ini, y, x - 1 - ini, 0); ini = -1; }
    }
    for (let x = x0; x <= x1; x++) for (let y = r0 - 2, ini = null; y <= y1 + 1; y++) {
      if (y <= y1 && abierta(x, y)) { if (ini === null) ini = y; }
      else if (ini !== null) { if (y - ini > 1) barras.push(x, ini, 0, y - 1 - ini); ini = null; }
    }
    for (const [estilo, medio] of [[col[2], 0.56], [col[3], 0.48], [patron, 0.4]]) {
      const R = CP * medio;
      q.fillStyle = estilo; q.beginPath();
      for (let k = 0; k < barras.length; k += 4) {
        const x = X(barras[k] + 0.5), y = Y(barras[k + 1] + 0.5), w = barras[k + 2], h = barras[k + 3];
        if (w < 0) q.rect(x, y, CP, CP);
        else if (q.roundRect) q.roundRect(x - R, y - R, w * CP + R * 2, h * CP + R * 2, R);
        else q.rect(x - R, y - R, w * CP + R * 2, h * CP + R * 2);
      }
      q.fill();
    }
    q.restore();
  }
  // pinta hasta `tiras` tiras que falten del trozo de la fila de trozos n
  function trozo(n, tiras = TIRAS) {
    const t = trozos[n % N];
    if (t.n !== n) { t.n = n; t.hechas = 0; t.sucio.forEach(limpia); V.g.asegurar((n + 1) * CH + 3); }
    for (; tiras > 0 && t.hechas < TIRAS; tiras--, t.hechas++) pinta(t, t.hechas * ANCHO, n * CH, ANCHO, CH);
    return t;
  }

  return {
    // los avisos llegan por celda; se agrupan en un rectángulo por trozo
    repinta(c, r) { sucias.push(c, r); },
    prepara(viaje, vista, f) {
      fondo = f.fondo; cielo = f.cielo; ox = Math.round(vista.ox * vista.dpr); alto = Math.round(f.alto * vista.dpr);
      V = viaje; C = vista.C; dpr = vista.dpr; sucias.length = 0;
      lleno = V.reg.tipos.map((d) => !FLUIDOS.has(d.id)); tDura = V.reg.ids.dura;
      if (CP !== vista.CP) for (const t of trozos) { t.c = lienzo(vista.CP * COLS, vista.CP * CH); t.g = t.c.getContext('2d', { alpha: false }); }
      CP = vista.CP; patron = trozos[0].g.createPattern(fondo, 'repeat');
      for (const t of trozos) t.n = -1;
    },
    // durante el atajo no se pinta lo que pasa volando: se va preparando el destino, tira a tira
    adelanta(g, camY, H) {
      const n0 = Math.max(0, (camY / CH) | 0), n1 = (Math.ceil(camY + H / C) / CH) | 0;
      for (let n = n0; n <= n1; n++) {
        if (trozos[n % N].n === n && trozos[n % N].hechas >= TIRAS) continue;
        g.drawImage(trozo(n, 1).c, 0, 0, 1, 1, 0, 0, 1, 1);   // usarlo obliga a rasterizarlo ya, no al aparecer
        return true;
      }
      return false;
    },
    dibuja(g, camY, yc, H) {
      const ahora = performance.now();
      for (const s of sellos) s.length = 0;
      for (let k = 0; k < sucias.length; k += 2) {
        const c = sucias[k], r = sucias[k + 1];
        if (r < 0) continue;
        const abierta = !lleno[V.g.ver(c, r)];
        const c0 = Math.max(0, c - 1), c1 = Math.min(COLS - 1, c + 1);
        for (let y = r - 1; y <= r + 1; y++) {
          if (y < 0) continue;
          const n = (y / CH) | 0, t = trozos[n % N];
          if (t.n !== n) continue;
          // un rectángulo por tira: lo mordido en dos puntos lejanos no obliga a repintar lo de en medio
          for (let i = (c0 / ANCHO) | 0; i <= ((c1 / ANCHO) | 0); i++) {
            const s = t.sucio[i];
            if (s.x1 < 0) s.desde = ahora;
            if (!abierta) s.desde = 0;   // lo que aparece (una roca, miel) se pinta enseguida
            s.x0 = Math.min(s.x0, Math.max(i * ANCHO, c0)); s.x1 = Math.max(s.x1, Math.min(i * ANCHO + ANCHO - 1, c1));
            s.y0 = Math.min(s.y0, y); s.y1 = Math.max(s.y1, y);
          }
        }
        // sello solo para la casilla recién abierta, en los trozos que la tocan
        if (abierta && r >= 2) for (let n = ((r - 1) / CH) | 0; n <= (((r + 1) / CH) | 0); n++) if (trozos[n % N].n === n) sellos[n % N].push(c, r);
      }
      sucias.length = 0;
      for (let n = 0; n < N; n++) if (sellos[n].length) sella(trozos[n], sellos[n]);
      const r0 = Math.max(0, Math.floor(camY)), r1 = Math.ceil(camY + H / C);
      const n0 = (r0 / CH) | 0, n1 = (r1 / CH) | 0;
      // como mucho un pintado de terreno por fotograma: o un rectángulo mordido o una tira adelantada
      const falta = (n) => n >= 0 && (trozos[n % N].n !== n || trozos[n % N].hechas < TIRAS);
      const urge = !adelanto && falta(n1 + 1);   // si lo de abajo aprieta, se turnan
      adelanto = false;
      let pintado = false;
      for (let k = 0; !urge && k < N * TIRAS; k++) {
        const j = (turno + k) % (N * TIRAS), t = trozos[(j / TIRAS) | 0], s = t.sucio[j % TIRAS];
        if (s.x1 < 0 || ahora - s.desde < REPOSO) continue;
        pinta(t, s.x0, s.y0, s.x1 - s.x0 + 1, s.y1 - s.y0 + 1);
        limpia(s); turno = (j + 1) % (N * TIRAS); pintado = true;
        break;
      }
      let nuevo = false;
      for (let n = n0; n <= n1; n++) if (falta(n)) nuevo = true;
      // en píxeles del lienzo y sin escalar: ni juntas entre trozos ni remuestreo
      const m = g.getTransform(), tx = Math.round(m.e), ty = Math.round(m.f) - Math.round(yc * dpr);
      g.setTransform(1, 0, 0, 1, 0, 0);
      // los dos siguientes (y el de arriba) se adelantan tira a tira, también mientras se muerde
      if (!nuevo && !pintado) for (const n of [n1 + 1, n1 + 2, n0 - 1]) {
        if (!falta(n)) continue;
        g.drawImage(trozo(n, 1).c, 0, 0, 1, 1, 0, 0, 1, 1); adelanto = true; break;   // lo tapan los trozos de abajo
      }
      for (let n = n0; n <= n1; n++) g.drawImage(trozo(n).c, tx, ty + n * CH * CP);
      g.setTransform(m);
    },
  };
}
