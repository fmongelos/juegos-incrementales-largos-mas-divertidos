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
  const sucias = [], sellos = Array.from({ length: N }, () => []);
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
  // Sello de túnel: la unión de un círculo por celda abierta, con su canto claro y su filo, y dentro el fondo.
  // Cuesta un recorte y un estampado, frente a rehacer contornos, texturas y adornos.
  function sella(t, celdas) {
    const q = t.g, y0 = t.n * CH, camino = new Path2D(), R = C * 0.42, M = C / 2 + 0.5;   // R + medio filo = media casilla
    let cmin = 99, cmax = -1, rmin = 1e9, rmax = -1;
    const abierta = (c, r) => c >= 0 && c < COLS && r >= 2 && !lleno[V.g.ver(c, r)];
    for (let k = 0; k < celdas.length; k += 2) {
      const c = celdas[k], r = celdas[k + 1], x = (c + 0.5) * C, y = (r + 0.5 - y0) * C;
      camino.moveTo(x + R, y); camino.arc(x, y, R, 0, Math.PI * 2);
      // medios pasillos con medio píxel de solape: en iPhone dos rectángulos a tope dentro de un recorte dejan una raya
      const este = abierta(c + 1, r), sur = abierta(c, r + 1);
      if (este) camino.rect(x, y - R, M, R * 2);
      if (abierta(c - 1, r)) camino.rect(x - M, y - R, M, R * 2);
      if (sur) camino.rect(x - R, y, R * 2, M);
      if (abierta(c, r - 1)) camino.rect(x - R, y - M, R * 2, M);
      if (este && sur && abierta(c + 1, r + 1)) camino.rect(x, y, C, C);
      cmin = Math.min(cmin, c); cmax = Math.max(cmax, c); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r);
    }
    const col = (MUNDOS[V.mundo.id] || MUNDOS[V.mundo.base] || MUNDOS.huerto).estratos[estrato(rmin)];
    q.setTransform(dpr, 0, 0, dpr, 0, 0);
    // nada fuera de las casillas que el dibujo fino va a repintar: si no, quedaban cantos cruzando el túnel
    q.save(); q.beginPath(); q.rect(cmin * C, (rmin - y0) * C, (cmax - cmin + 1) * C, (rmax - rmin + 1) * C); q.clip();
    q.lineWidth = C * 0.4; q.strokeStyle = col[2]; q.stroke(camino);
    q.lineWidth = C * 0.18; q.strokeStyle = col[3]; q.stroke(camino);
    q.save(); q.clip(camino);
    const X = Math.max(0, cmin - 1) * CP, Y = Math.max(0, rmin - y0 - 1) * CP, W = (Math.min(COLS, cmax + 2) - Math.max(0, cmin - 1)) * CP, A = (rmax - y0 + 2) * CP - Y;
    q.setTransform(1, 0, 0, 1, 0, 0);
    const sy = (y0 * CP) % alto + Y;
    if (A > 0) q.drawImage(fondo, ox + X, sy, W, A, X, Y, W, A);
    q.restore(); q.restore();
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
      CP = vista.CP;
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
        // el sello de la celda y de sus vecinas abiertas (para que su filo no cruce el túnel ya hecho)
        if (abierta) for (let n = ((Math.max(0, r - 1)) / CH) | 0; n <= (((r + 1) / CH) | 0); n++) {
          if (trozos[n % N].n !== n) continue;
          const l = sellos[n % N];
          for (let y = Math.max(2, r - 1); y <= r + 1; y++) for (let x = c0; x <= c1; x++) if (!lleno[V.g.ver(x, y)]) l.push(x, y);
        }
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
